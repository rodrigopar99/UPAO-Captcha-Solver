class CaptchaSolver {
    constructor() {
        this.captchaInput = null;
        this.captchaImage = null;
        this.isProcessing = false;
        this.autoSolveEnabled = true;
        this.apiKey = null;
        this.initialize();
    }

    async initialize() {
        await this.loadSettings();
        
        if (!this.apiKey) {
            this.showMessage('Configura tu API key de OCR.space primero', 'warning');
            return;
        }
        
        await this.waitForPageLoad();
        
        this.findCaptchaElements();
        this.injectSolveButton();
        this.setupMutationObserver();
        
        if (this.autoSolveEnabled && this.apiKey) {
            this.autoSolve();
        }
    }

    async loadSettings() {
        const result = await chrome.storage.local.get(['autoSolveEnabled', 'apiKey']);
        this.autoSolveEnabled = result.autoSolveEnabled !== false;
        this.apiKey = result.apiKey || null;
    }

    async waitForPageLoad() {
        return new Promise((resolve) => {
            if (document.readyState === 'complete') {
                resolve();
            } else {
                window.addEventListener('load', resolve);
            }
        });
    }

    findCaptchaElements() {
        this.captchaInput = document.querySelector('input[name="txt_img"][id="txt_img"]');
        
        const images = document.querySelectorAll('img');
        this.captchaImage = Array.from(images).find(img => {
            const src = img.src || '';
            return (src.includes('captcha.ashx') || src.includes('/captcha')) &&
                   img.offsetParent !== null &&
                   img.naturalWidth > 0;
        });
    }

    injectSolveButton() {
        if (!this.captchaInput) {
            setTimeout(() => this.injectSolveButton(), 1000);
            return;
        }

        if (document.getElementById('captcha-solver-btn')) {
            return;
        }

        const solveButton = document.createElement('button');
        solveButton.id = 'captcha-solver-btn';
        solveButton.textContent = '🔍 Resolver Captcha';
        solveButton.style.marginLeft = '10px';
        solveButton.style.padding = '5px 10px';
        solveButton.style.cursor = 'pointer';
        solveButton.style.backgroundColor = '#4CAF50';
        solveButton.style.color = 'white';
        solveButton.style.border = 'none';
        solveButton.style.borderRadius = '3px';
        solveButton.style.fontSize = '12px';

        solveButton.addEventListener('click', () => {
            this.solveCurrentCaptcha();
        });

        this.captchaInput.parentNode.insertBefore(solveButton, this.captchaInput.nextSibling);
    }

    setupMutationObserver() {
        const observer = new MutationObserver((mutations) => {
            let captchaChanged = false;
            
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
                    if (mutation.target === this.captchaImage) {
                        captchaChanged = true;
                    }
                }
                
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1) {
                            const newCaptchaImg = node.querySelector && node.querySelector('img[src*="captcha"]');
                            if (newCaptchaImg) {
                                this.captchaImage = newCaptchaImg;
                                captchaChanged = true;
                            }
                        }
                    });
                }
            });
        });

        if (this.captchaImage) {
            observer.observe(this.captchaImage, {
                attributes: true,
                attributeFilter: ['src']
            });
        }

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    async solveCurrentCaptcha() {
        if (!this.captchaImage || !this.captchaInput) {
            this.showMessage('No se pudo encontrar el captcha en la página', 'error');
            return;
        }

        if (!this.apiKey) {
            this.showMessage('Configura tu API key de OCR.space primero', 'warning');
            return;
        }

        if (this.isProcessing) {
            this.showMessage('Ya se está procesando un captcha', 'warning');
            return;
        }

        try {
            this.isProcessing = true;
            this.updateButtonState('Procesando...', true);
            
            const base64Image = await this.getCurrentCaptchaImage();
            
            if (!base64Image) {
                throw new Error('No se pudo obtener la imagen del captcha actual');
            }

            const ocrResult = await this.callOCRSpaceAPI(base64Image);
            
            if (ocrResult && ocrResult.ParsedResults && ocrResult.ParsedResults[0]) {
                const captchaText = ocrResult.ParsedResults[0].ParsedText;
                const cleanedText = this.cleanCaptchaText(captchaText);
                
                this.captchaInput.value = cleanedText;
                
                this.showMessage('¡Captcha resuelto!', 'success');
                
                this.captchaInput.dispatchEvent(new Event('input', { bubbles: true }));
                this.captchaInput.dispatchEvent(new Event('change', { bubbles: true }));
                
            } else {
                throw new Error('No se pudo reconocer el texto del captcha');
            }
            
        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        } finally {
            this.isProcessing = false;
            this.updateButtonState('🔍 Resolver Captcha', false);
        }
    }

    async getCurrentCaptchaImage() {
        return new Promise((resolve, reject) => {
            const img = this.captchaImage;
            
            if (!img.complete || img.naturalWidth === 0) {
                img.onload = () => this.convertImageToBase64(img).then(resolve).catch(reject);
                img.onerror = () => reject(new Error('La imagen del captcha no se pudo cargar'));
            } else {
                this.convertImageToBase64(img).then(resolve).catch(reject);
            }
        });
    }

    async convertImageToBase64(img) {
        return new Promise((resolve, reject) => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                ctx.drawImage(img, 0, 0);
                
                const base64 = canvas.toDataURL('image/png').split(',')[1];
                resolve(base64);
            } catch (error) {
                reject(new Error('Error convirtiendo imagen a base64'));
            }
        });
    }

    async callOCRSpaceAPI(base64Image) {
        const formData = new FormData();
        formData.append('isOverlayRequired', 'false');
        formData.append('base64Image', `data:image/png;base64,${base64Image}`);
        formData.append('language', 'eng');
        formData.append('iscreatesearchablepdf', 'false');
        formData.append('issearchablepdfhidetextlayer', 'false');
        formData.append('OCREngine', '2');

        try {
            const response = await fetch('https://api.ocr.space/Parse/Image', {
                method: 'POST',
                headers: {
                    'apikey': this.apiKey
                },
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.IsErroredOnProcessing) {
                throw new Error(data.ErrorMessage || 'Error en el procesamiento OCR');
            }
            
            return data;
        } catch (error) {
            throw new Error('OCR.space API falló: ' + error.message);
        }
    }

    cleanCaptchaText(text) {
        if (!text) return '';
        
        let cleaned = text.trim();
        cleaned = cleaned.replace(/[\s\r\n\t\f\v]/g, '');
        cleaned = cleaned.replace(/[^A-Z0-9]/gi, '');
        cleaned = cleaned.toUpperCase();
        
        const patterns = [
            /(\d{5}[A-Z])/,
            /(\d{6})/,
            /([A-Z0-9]{5,6})/,
        ];
        
        for (const pattern of patterns) {
            const match = cleaned.match(pattern);
            if (match) {
                return match[0];
            }
        }
        
        return cleaned.substring(0, 6);
    }

    updateButtonState(text, disabled) {
        const button = document.getElementById('captcha-solver-btn');
        if (button) {
            button.textContent = text;
            button.disabled = disabled;
            button.style.backgroundColor = disabled ? '#ff9800' : '#4CAF50';
            button.style.cursor = disabled ? 'not-allowed' : 'pointer';
        }
    }

    showMessage(message, type = 'info') {
        const existingMessage = document.getElementById('captcha-solver-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196F3'
        };

        const messageDiv = document.createElement('div');
        messageDiv.id = 'captcha-solver-message';
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 6px;
            color: white;
            font-size: 14px;
            font-weight: bold;
            z-index: 10000;
            background-color: ${colors[type] || colors.info};
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;

        document.body.appendChild(messageDiv);

        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 3000);
    }

    autoSolve() {
        if (!this.apiKey) {
            this.showMessage('Configura tu API key primero', 'warning');
            return;
        }
        
        this.showMessage('Resolviendo captcha automáticamente...', 'info');
        
        setTimeout(() => {
            this.solveCurrentCaptcha();
        }, 1000);
    }

    async updateApiKey(newApiKey) {
        this.apiKey = newApiKey;
        await chrome.storage.local.set({ apiKey: newApiKey });
    }
}

function initializeExtension() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.captchaSolver = new CaptchaSolver();
        });
    } else {
        window.captchaSolver = new CaptchaSolver();
    }
}

initializeExtension();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (!window.captchaSolver) {
        initializeExtension();
        setTimeout(() => {
            handlePopupMessage(request, sendResponse);
        }, 1000);
        return true;
    }
    
    handlePopupMessage(request, sendResponse);
    return true;
});

function handlePopupMessage(request, sendResponse) {
    switch (request.action) {
        case "solveCaptcha":
            window.captchaSolver.solveCurrentCaptcha();
            sendResponse({ status: "solving" });
            break;
        case "toggleAutoSolve":
            window.captchaSolver.autoSolveEnabled = request.enabled;
            chrome.storage.local.set({ autoSolveEnabled: request.enabled });
            if (request.enabled && window.captchaSolver.apiKey) {
                window.captchaSolver.autoSolve();
            }
            sendResponse({ status: "auto_solve_updated", enabled: request.enabled });
            break;
        case "updateApiKey":
            window.captchaSolver.updateApiKey(request.apiKey);
            sendResponse({ status: "api_key_updated" });
            break;
        case "getStatus":
            sendResponse({ 
                status: "ready",
                hasCaptcha: !!(window.captchaSolver.captchaInput && window.captchaSolver.captchaImage),
                autoSolveEnabled: window.captchaSolver.autoSolveEnabled,
                hasApiKey: !!window.captchaSolver.apiKey
            });
            break;
        default:
            sendResponse({ status: "unknown_action" });
    }
}