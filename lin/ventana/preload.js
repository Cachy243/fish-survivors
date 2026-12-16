const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('nFull', () => ipcRenderer.send('full'));
contextBridge.exposeInMainWorld('nQuit', () => ipcRenderer.send('quit'));
