// The Windows window around web/. The page gets no access to the computer: no Node, no file system.
const { app, BrowserWindow, dialog, net, protocol, session, shell } = require("electron");
const path = require("path");
const { pathToFileURL } = require("url");

const WEB = path.join(__dirname, "web");
protocol.registerSchemesAsPrivileged([{ scheme: "studio", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let win;

function open() {
  win = new BrowserWindow({
    width: 1180,
    height: 800,
    minWidth: 420,
    minHeight: 560,
    backgroundColor: "#0a2a33",
    autoHideMenuBar: true,
    title: "HisArchives Studio",
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.removeMenu();
  // Web links open in the normal browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("studio://app/")) event.preventDefault();
  });
  // Closing with unsaved changes asks first.
  win.webContents.on("will-prevent-unload", (event) => {
    const leave = dialog.showMessageBoxSync(win, {
      type: "question",
      buttons: ["Keep editing", "Close without saving"],
      defaultId: 0,
      cancelId: 0,
      message: "You have changes that are not saved.",
    });
    if (leave === 1) event.preventDefault();
  });
  win.loadURL("studio://app/index.html");
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.whenReady().then(() => {
    protocol.handle("studio", (request) => {
      const file = path.normalize(path.join(WEB, decodeURIComponent(new URL(request.url).pathname)));
      if (!file.startsWith(WEB + path.sep)) return new Response("Not found", { status: 404 });
      return net.fetch(pathToFileURL(file).toString());
    });
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, answer) => answer(false));
    open();
  });
  app.on("window-all-closed", () => app.quit());
}
