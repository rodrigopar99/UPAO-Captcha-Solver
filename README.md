# UPAO Captcha Solver

Una extensión de Chrome que resuelve automáticamente los captchas alfanuméricos en el campus virtual de la Universidad Privada Antenor Orrego (UPAO).

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green?logo=google-chrome)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Características

- **Reconocimiento automático de captchas**: Utiliza la API de OCR.space para resolver captchas
- **Auto-llenado**: Opción para resolver captchas automáticamente al cargar la página
- **Configuración personalizada**: Los usuarios pueden usar su propia API key gratuita
- **Interfaz minimalista**: Botón integrado en la página de login de UPAO
- **Seguro**: No almacena credenciales ni datos personales

## 📦 Instalación


### Instalación manual
1. Descarga o clona este repositorio
2. Descomprime el codigo en una carpeta de tu PC.
3. Abre Chrome y ve a `chrome://extensions/`
4. Activa el "Modo desarrollador" en la esquina superior derecha
5. Haz clic en "Cargar extensión sin empaquetar"
6. Selecciona la carpeta de la extensión

## ⚙️ Configuración

### Obtener API Key gratuita
1. Visita [OCR.space Free API Key](https://ocr.space/ocrapi/freekey)
2. Regístrate y confirma tu correo electrónico
3. Copia tu API key personal

### Configurar la extensión
1. Haz clic en el ícono de la extensión en Chrome
2. Pega tu API key en el campo correspondiente
3. Haz clic en "Guardar API Key"
4. ¡Listo! La extensión está configurada

## 🎯 Uso

### Uso automático
- La extensión se activa automáticamente en la página de login de UPAO
- Resuelve el captcha automáticamente al cargar la página (opción por defecto)

### Uso manual
- Si el auto-llenado está desactivado, haz clic en el botón verde "🔍 Resolver Captcha"
- El texto del captcha se llenará automáticamente en el campo correspondiente

### Controlar auto-llenado
- Usa el botón "✅ Auto: ON/OFF" en el popup para activar/desactivar el auto-llenado


## 🔧 Tecnologías utilizadas

- **Chrome Extensions API**: Manifest V3
- **OCR.space API**: Servicio de reconocimiento óptico de caracteres

## 📋 Requisitos

- Google Chrome versión 88 o superior
- Conexión a internet (para usar la API de OCR.space)
- API key gratuita de OCR.space

## 🛡️ Privacidad y Seguridad

- **No recopilamos datos personales**: La extensión solo procesa imágenes de captchas
- **API externa segura**: Usamos OCR.space, servicio confiable de reconocimiento OCR
- **Datos locales**: La API key se almacena localmente en tu navegador
- **Código abierto**: Todo el código es transparente y verificable

## ❓ Preguntas frecuentes

### ¿La extensión es gratuita?
Sí, la extensión es completamente gratuita. Solo necesitas una API key gratuita de OCR.space.

### ¿Cuántos captchas puedo resolver?
OCR.space ofrece 25,000 requests gratuitos por mes, lo que es más que suficiente para uso personal.

### ¿Funciona en otros sitios web?
No, está específicamente diseñada para el campus virtual de UPAO en `campusvirtual.upao.edu.pe`.

### ¿Qué hago si la extensión no funciona?
1. Verifica que tu API key esté correctamente configurada
2. Asegúrate de estar en la página de login de UPAO
3. Prueba desactivar y reactivar la extensión
4. Si persiste el problema, abre un issue en GitHub

## 🐛 Reportar problemas

Si encuentras algún error o tienes sugerencias:
1. Ve a la pestaña "Issues" de este repositorio
2. Haz clic en "New Issue"
3. Describe el problema detalladamente

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

**Disclaimer**: Esta extensión no está afiliada, respaldada ni patrocinada por la Universidad Privada Antenor Orrego (UPAO). Es un proyecto independiente desarrollado para facilitar el acceso al campus virtual.
