const si = require("systeminformation");

async function getGPUInfo() {
    const graphics = await si.graphics();

    return graphics.controllers
        .filter(gpu => gpu.vendor && gpu.bus === "PCI")
        .map(gpu => ({
            name: gpu.model || "Unknown GPU",
            vendor: gpu.vendor,
            vram: gpu.vram,
            vramDynamic: gpu.vramDynamic
        }));
}

async function getHardwareInfo() {
    const cpu = await si.cpu();
    const memory = await si.mem();
    const os = await si.osInfo();
    const gpu = await getGPUInfo();

    return {
        cpu: cpu.brand,
        gpu: gpu[0]?.name || "Unknown GPU",
        ram: `${(memory.total / (1024 ** 3)).toFixed(1)} GB`,
        os: `${os.distro} ${os.release}`
    };
}

async function getUptime() {
    const uptime = await si.time();

    return uptime.uptime;
}

async function getSystemStats() {
    const cpu = await si.currentLoad();
    const memory = await si.mem();
    const network = await si.networkStats()

    const download = network.reduce(
        (total, adapter) => total + (adapter.rx_sec || 0), 0
    );

    const upload = network.reduce(
        (total, adapter) => total + (adapter.tx_sec || 0), 0
    );

    return {
        cpu: Math.round(cpu.currentLoad),
        ram: Math.round((memory.used / memory.total) * 100),
        download: download,
        upload: upload
    };
}

module.exports = { getSystemStats, getGPUInfo, getHardwareInfo, getUptime };