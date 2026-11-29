const { app, BrowserWindow, ipcMain } = require('electron');
const { getSystemStats, getGPUInfo, getHardwareInfo, getUptime } = require("./monitor");
const { getGPUUsage } = require("./gpu-windows");

ipcMain.handle("get-system-stats", async () => {
    return await getSystemStats();
});

ipcMain.handle("get-gpu-usage", async () => {
    return await getGPUUsage();
});

ipcMain.handle("get-gpu-info", async () => {
    return await getGPUInfo();
});

ipcMain.handle("get-hardware-info", async () => {
    return await getHardwareInfo();
});

ipcMain.handle("get-uptime", async () => {
    return await getUptime();
});

function createWindow() {
    const window = new BrowserWindow({
        width: 1200,
        height: 800,
        backgroundColor: '#0B0D10',
        title: 'Tracky',
        webPreferences: {
            preload: __dirname + "/preload.js",
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    window.loadFile('index.html');
}

app.whenReady().then(createWindow);