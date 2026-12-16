// Ventana propia del juego en Linux. La abre el lanzador con la dirección del juego como argumento.
const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

const url = process.argv.find((a) => /^http:\/\/127\.0\.0\.1:\d+\/\?k=[0-9a-f]+$/.test(a));
const dir = process.env.FS_DIR;
if (dir) app.setPath('userData', path.join(dir, 'ventana'));
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win;
const full = () => win && win.setFullScreen(!win.isFullScreen());

if (!url || !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // si se abre otra vez, se muestra la ventana que ya estaba
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
      width: 1280, height: 720, minWidth: 800, minHeight: 500, useContentSize: true,
      title: 'Fish Survivors', backgroundColor: '#03131c', icon: path.join(__dirname, 'icon.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, spellcheck: false },
    });
    const same = (u) => { try { return new URL(u).origin === new URL(url).origin; } catch { return false; } };
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', (e) => { if (!same(e.url)) e.preventDefault(); });
    win.webContents.session.setPermissionRequestHandler((w, p, cb) => cb(p === 'pointerLock' || p === 'fullscreen'));
    win.webContents.on('before-input-event', (e, i) => {
      if (i.type === 'keyDown' && (i.key === 'F11' || (i.key === 'Enter' && i.alt))) { e.preventDefault(); if (!i.isAutoRepeat) full(); }
    });
    win.webContents.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit') win.reload(); });
    win.on('closed', () => { win = null; });
    ipcMain.on('full', full);
    ipcMain.on('quit', () => app.quit());
    win.loadURL(url);
  });
  app.on('window-all-closed', () => app.quit());
}
