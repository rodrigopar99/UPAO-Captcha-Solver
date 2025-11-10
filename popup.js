document.addEventListener('DOMContentLoaded', async function() {
  const solveBtn = document.getElementById('solveBtn');
  const autoSolveBtn = document.getElementById('autoSolveBtn');
  const apiKeyInput = document.getElementById('apiKeyInput');
  const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
  const statusDiv = document.getElementById('status');

  let autoSolveEnabled = true;
  let currentApiKey = null;

  await loadInitialState();

  solveBtn.addEventListener('click', async () => {
    await solveCaptcha();
  });

  autoSolveBtn.addEventListener('click', async () => {
    await toggleAutoSolve();
  });

  saveApiKeyBtn.addEventListener('click', async () => {
    await saveApiKey();
  });

  apiKeyInput.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
      await saveApiKey();
    }
  });

  async function loadInitialState() {
    try {
      const result = await chrome.storage.local.get(['autoSolveEnabled', 'apiKey']);
      autoSolveEnabled = result.autoSolveEnabled !== false;
      currentApiKey = result.apiKey || null;

      if (currentApiKey) {
        apiKeyInput.value = '••••••••••••••••';
      }

      updateAutoSolveButton();
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      const response = await chrome.tabs.sendMessage(tab.id, { action: "getStatus" });
      
      if (response && response.status === "ready") {
        if (!response.hasApiKey) {
          showStatus('Configura tu API key para comenzar', 'warning', 0);
        } else {
          showStatus('Listo', 'success', 2000);
        }
      } else {
        showStatus('Conecta a la página de UPAO', 'info');
      }
    } catch (error) {
      showStatus('Abre la página de login de UPAO', 'info');
    }
  }

  async function solveCaptcha() {
    try {
      if (!currentApiKey) {
        showStatus('Primero guarda tu API key', 'warning');
        apiKeyInput.focus();
        return;
      }

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      showStatus('Resolviendo captcha...', 'info');
      
      const response = await chrome.tabs.sendMessage(tab.id, { action: "solveCaptcha" });
      
      if (response) {
        showStatus('Procesando...', 'success');
        setTimeout(() => window.close(), 1500);
      }
    } catch (error) {
      showStatus('Error: ' + error.message, 'error');
    }
  }

  async function toggleAutoSolve() {
    try {
      if (!currentApiKey) {
        showStatus('Primero guarda tu API key', 'warning');
        apiKeyInput.focus();
        return;
      }

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      autoSolveEnabled = !autoSolveEnabled;
      
      const response = await chrome.tabs.sendMessage(tab.id, { 
        action: "toggleAutoSolve", 
        enabled: autoSolveEnabled 
      });
      
      if (response) {
        updateAutoSolveButton();
        showStatus(`Auto-resolver ${autoSolveEnabled ? 'activado' : 'desactivado'}`, 'success', 2000);
      }
    } catch (error) {
      showStatus('Error: ' + error.message, 'error');
    }
  }

  async function saveApiKey() {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showStatus('Ingresa una API key válida', 'error');
      return;
    }

    if (apiKey.length < 10) {
      showStatus('API key parece muy corta', 'warning');
    }

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      await chrome.storage.local.set({ apiKey: apiKey });
      currentApiKey = apiKey;
      
      const response = await chrome.tabs.sendMessage(tab.id, { 
        action: "updateApiKey", 
        apiKey: apiKey 
      });
      
      if (response) {
        apiKeyInput.value = '••••••••••••••••';
        showStatus('✅ API key guardada correctamente', 'success', 3000);
        
        if (autoSolveEnabled) {
          setTimeout(() => {
            solveCaptcha();
          }, 1000);
        }
      }
    } catch (error) {
      showStatus('Error guardando API key: ' + error.message, 'error');
    }
  }

  function updateAutoSolveButton() {
    autoSolveBtn.textContent = `✅ Auto: ${autoSolveEnabled ? 'ON' : 'OFF'}`;
    autoSolveBtn.className = `button toggle-button ${!autoSolveEnabled ? 'off' : ''}`;
    
    solveBtn.disabled = !currentApiKey;
    autoSolveBtn.disabled = !currentApiKey;
  }

  function showStatus(message, type, timeout = 3000) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
    
    if (timeout > 0) {
      setTimeout(() => {
        statusDiv.style.display = 'none';
      }, timeout);
    }
  }
});