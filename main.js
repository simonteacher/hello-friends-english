// Hello Friends English - Electron main process
const { app, BrowserWindow, ipcMain, session, dialog, shell } = require('electron');
const path = require('path');

let autoUpdater = null;
let log = null;
try {
  autoUpdater = require('electron-updater').autoUpdater;
  log = require('electron-log');
  autoUpdater.logger = log;
  log.transports.file.level = 'info';
} catch (e) {
  console.warn('electron-updater not available:', e.message);
}

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    title: 'Hello Friends 화상영어',
    backgroundColor: '#fff6e5',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required'
    }
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));

  // 외부 링크는 기본 브라우저로 (아이가 앱 안에서 인터넷으로 나가지 않도록)
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) e.preventDefault();
  });
}

// 카메라/마이크는 화상수업 화면에서만 사용 (외부로 전송하지 않음)
function setupPermissions() {
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    cb(permission === 'media');
  });
  session.defaultSession.setPermissionCheckHandler((wc, permission) => permission === 'media');
}

// ---------------- 자동 업데이트 ----------------
function send(channel, data) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, data);
}

function setupAutoUpdate() {
  if (!autoUpdater || !app.isPackaged) return; // 개발 모드에서는 건너뜀
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => send('update-status', { state: 'available', version: info.version, notes: info.releaseNotes }));
  autoUpdater.on('download-progress', (p) => send('update-status', { state: 'downloading', percent: Math.round(p.percent) }));
  autoUpdater.on('update-downloaded', (info) => {
    send('update-status', { state: 'ready', version: info.version });
  });
  autoUpdater.on('error', (err) => log && log.warn('update error', err == null ? '' : err.message));

  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(check, 3000);
  setInterval(check, 60 * 60 * 1000); // 1시간마다 확인
}

ipcMain.handle('app-version', () => app.getVersion());
ipcMain.handle('update-install', () => {
  if (autoUpdater) autoUpdater.quitAndInstall(false, true);
});
ipcMain.handle('update-check', async () => {
  if (!autoUpdater || !app.isPackaged) return { state: 'dev' };
  try {
    const r = await autoUpdater.checkForUpdates();
    return { state: 'checked', version: r && r.updateInfo ? r.updateInfo.version : null };
  } catch (e) {
    return { state: 'error', message: e.message };
  }
});
// ---------------- AI ----------------
const AI = require('./ai');
const wrap = (fn) => async (e, ...a) => { try { return { ok: true, data: await fn(...a) }; } catch (err) { return { ok: false, error: String(err && err.message || err) }; } };
ipcMain.handle('ai-config', wrap(() => AI.publicConfig()));
ipcMain.handle('ai-config-set', wrap((p) => AI.setConfig(p)));
ipcMain.handle('ai-chat', wrap((req) => AI.chat(req)));
ipcMain.handle('ai-stt', wrap((bytes, hint) => AI.stt(bytes, hint)));
ipcMain.handle('ai-tts', wrap(async (text, voice) => { const r = await AI.tts(text, voice); return r ? { mime: r.mime, data: new Uint8Array(r.data) } : null; }));
ipcMain.handle('ai-test', wrap(() => AI.test()));
ipcMain.handle('ai-realtime', wrap((sdp, opts) => AI.realtimeCall(sdp, opts)));

ipcMain.handle('confirm', async (e, msg) => {
  const r = await dialog.showMessageBox(win, { type: 'question', buttons: ['예', '아니오'], defaultId: 0, cancelId: 1, message: msg });
  return r.response === 0;
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    setupPermissions();
    createWindow();
    setupAutoUpdate();
  });
}

app.on('window-all-closed', () => app.quit());
