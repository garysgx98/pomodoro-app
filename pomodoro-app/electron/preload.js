const { contextBridge, ipcRenderer } = require('electron')

// 仅暴露白名单 API 给渲染进程，保持 contextIsolation 安全边界
contextBridge.exposeInMainWorld('electronAPI', {
  closeWindow:       () => ipcRenderer.send('window-close'),
  minimizeWindow:    () => ipcRenderer.send('window-minimize'),
  toggleAlwaysOnTop: () => ipcRenderer.send('toggle-always-on-top'),
  getAlwaysOnTop:    () => ipcRenderer.invoke('get-always-on-top'),
  onAlwaysOnTopChanged: (cb) => ipcRenderer.on('always-on-top-changed', (_e, val) => cb(val)),
})
