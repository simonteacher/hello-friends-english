const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hf', {
  version: () => ipcRenderer.invoke('app-version'),
  checkUpdate: () => ipcRenderer.invoke('update-check'),
  installUpdate: () => ipcRenderer.invoke('update-install'),
  confirm: (msg) => ipcRenderer.invoke('confirm', msg),
  onUpdate: (cb) => ipcRenderer.on('update-status', (e, d) => cb(d)),
  ai: {
    config: () => ipcRenderer.invoke('ai-config'),
    setConfig: (p) => ipcRenderer.invoke('ai-config-set', p),
    chat: (req) => ipcRenderer.invoke('ai-chat', req),
    stt: (bytes, hint) => ipcRenderer.invoke('ai-stt', bytes, hint),
    tts: (text, voice) => ipcRenderer.invoke('ai-tts', text, voice),
    test: () => ipcRenderer.invoke('ai-test'),
    realtime: (sdp, opts) => ipcRenderer.invoke('ai-realtime', sdp, opts)
  }
});
