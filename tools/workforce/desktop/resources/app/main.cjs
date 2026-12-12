const { app, BrowserWindow, ipcMain, protocol, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const Workforce = require('./service.cjs');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const URL = 'workforce://desk/';
const ASSETS = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/org-layout.js', ['org-layout.js', 'text/javascript; charset=utf-8']],
  ['/renderer.js', ['renderer.js', 'text/javascript; charset=utf-8']],
]);
const stateDir = path.join(ROOT, 'data', 'desktop-profile');
fs.mkdirSync(stateDir, { recursive: true });
app.setPath('userData', stateDir);
app.setAppUserModelId('ANATOMIZED.Workforce');
app.disableHardwareAcceleration();
protocol.registerSchemesAsPrivileged([{ scheme: 'workforce', privileges: { standard: true, secure: true } }]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let window;
  let workforce;
  let shuttingDown = false;
  let allowQuit = false;

  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });

  app.whenReady().then(() => {
    protocol.handle('workforce', request => {
      const target = new global.URL(request.url);
      const asset = target.host === 'desk' && ASSETS.get(target.pathname);
      if (!asset) return new Response('', { status: 404 });
      return new Response(fs.readFileSync(path.join(__dirname, asset[0])), { headers: {
        'content-type': asset[1],
        'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        'x-content-type-options': 'nosniff',
      } });
    });
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, done) => done(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    workforce = new Workforce(ROOT);

    const register = (name, handler) => ipcMain.handle('workforce:' + name, async (event, data) => {
      if (event.sender !== window?.webContents || event.senderFrame?.url !== URL) throw new Error('Invalid application request.');
      try {
        return { ok: true, value: await handler(data) };
      } catch (error) {
        return { ok: false, error: error.message || 'The local request could not be completed.' };
      }
    });
    register('snapshot', () => workforce.snapshot());
    register('preview', input => workforce.preview(input));
    register('start', value => workforce.start(value));
    register('control', value => workforce.control(value));
    register('provider-settings', settings => workforce.saveProviders(settings));
    register('provider-check', id => workforce.probeProvider(id));
    register('custom-provider-check', input => workforce.providers.checkCustom(input));
    register('custom-provider-save', input => workforce.saveCustomProvider(input));
    register('provider-credential', action => {
      if (!['status', 'prompt', 'forget'].includes(action)) throw new Error('Unknown credential operation.');
      const handle = window.getNativeWindowHandle();
      const value = handle.length === 8 ? handle.readBigUInt64LE() : BigInt(handle.readUInt32LE());
      return workforce.providers.vault(action, value.toString(16));
    });
    register('profile', id => workforce.profile(id));
    register('details', id => {
      const row = workforce.record(id);
      if (!row) throw new Error('The run record is unavailable.');
      return workforce.describe(row, true);
    });
    register('open-evidence', async id => {
      const target = id === 'archive' ? workforce.history : workforce.directory(id);
      const error = await shell.openPath(target);
      if (error) throw new Error('Windows could not open the evidence folder.');
    });

    const icon = path.join(ROOT, 'desktop', 'workforce.ico');
    window = new BrowserWindow({
      title: 'AN-ATOMIZED Workforce', width: 1370, height: 910, minWidth: 900, minHeight: 630,
      backgroundColor: '#0b111a', autoHideMenuBar: true,
      show: process.env.ANATOMIZED_TEST_HIDE !== '1', icon: fs.existsSync(icon) ? icon : undefined,
      webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true,
        nodeIntegration: false, webSecurity: true, spellcheck: false },
    });
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', (event, target) => { if (target !== URL) event.preventDefault(); });
    window.loadURL(URL);
  });

  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', event => {
    if (allowQuit || !workforce) return;
    event.preventDefault();
    if (shuttingDown) return;
    shuttingDown = true;
    workforce.shutdown().finally(() => { allowQuit = true; app.quit(); });
  });
}
