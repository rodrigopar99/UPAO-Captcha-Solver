// Service worker simplificado - la lógica principal está en content.js
chrome.runtime.onInstalled.addListener(() => {
  console.log('UPAO Captcha Solver con Puter.ai instalado');
});

// Manejar actualizaciones de pestañas
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url.includes('campusvirtual.upao.edu.pe')) {
    console.log('Página UPAO cargada, inyectando solver...');
  }
});