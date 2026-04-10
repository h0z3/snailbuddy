const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('snailAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  sendMessage: (payload) => ipcRenderer.invoke('send-message', payload),
  onInit: (cb) => ipcRenderer.on('init', (_, data) => cb(data)),
  onOpenSettings: (cb) => ipcRenderer.on('open-settings', () => cb()),
  onCapturedImage: (cb) => ipcRenderer.on('captured-image', (_, data) => cb(data)),
  notifySnailClicked: () => ipcRenderer.send('snail-clicked'),
  setIgnoreMouse: (ignore) => ipcRenderer.send('set-ignore-mouse', ignore),
  startCapture: () => ipcRenderer.send('start-capture'),
  captureRegion: (region) => ipcRenderer.send('capture-region', region),
  cancelCapture: () => ipcRenderer.send('capture-cancel'),
})
