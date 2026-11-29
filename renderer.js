let latestGPUUsage = 0;

const ctx = document.getElementById("performance-chart");

const performanceChart = new Chart(ctx, {
    type: "line",

    data: {
        labels: [],
        datasets: [
            {
                label: "CPU",
                data: [],
                borderColor: "#FFFFFF",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                fill: true,
                tension: 0.3
            },
            {
                label: "RAM",
                data: [],
                borderColor: "#A0A0A0",
                backgroundColor: "rgba(160, 160, 160, 0.08)",
                fill: true,
                tension: 0.3
            },
            {
                label: "GPU",
                data: [],
                borderColor: "#606060",
                backgroundColor: "rgba(96, 96, 96, 0.08)",
                fill: true,
                tension: 0.3
            }
        ]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        animation: false,

        scales: {
            y: {
                min: 0,
                max: 100
            }
        }
    }
});

function updatePerformanceChart(cpuUsage, ramUsage, gpuUsage) {
    const chart = performanceChart;

    chart.data.labels.push("");

    chart.data.datasets[0].data.push(cpuUsage);
    chart.data.datasets[1].data.push(ramUsage);
    chart.data.datasets[2].data.push(gpuUsage);

    if (chart.data.labels.length > 30) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
        chart.data.datasets[1].data.shift();
        chart.data.datasets[2].data.shift();
    }

    chart.update("none");
}

function formatSpeed(bytes) {
    if (bytes >= 1024 * 1024) {
        return (bytes / (1024 * 1024)).toFixed(2) + " MB/s";
    }

    if (bytes >= 1024) {
        return (bytes / 1024).toFixed(2) + " KB/s";
    }

    return Math.round(bytes) + " B/s"
}

async function updateMetrics() {
    try {
        const stats = await window.tracky.getSystemStats();

        document.getElementById("cpu-value").textContent = stats.cpu;
        document.getElementById("ram-value").textContent = stats.ram;
        document.getElementById("download-value").textContent = formatSpeed(stats.download);
        document.getElementById("upload-value").textContent = formatSpeed(stats.upload);

        updatePerformanceChart(stats.cpu, stats.ram, latestGPUUsage)
    } catch (error) {
        console.error("Failed to retrieve system stats:", error);
    }
}

async function updateGPU() {
    try {
        const usage = await window.tracky.getGPUUsage();

        const gpuElement = document.getElementById("gpu-value");

        if (typeof usage !== "number" || !Number.isFinite(usage)) {
            gpuElement.textContent - "--";
            return;
        }

        latestGPUUsage = usage;
        gpuElement.textContent = Math.round(usage);
    } catch (error) {
        console.error("GPU monitoring error:", error);
        document.getElementById("gpu-value").textContent = "--";
    } finally {
        setTimeout(updateGPU, 10000);
    }
}

async function loadHardwareInfo() {
    try {
        const hardware = await window.tracky.getHardwareInfo();

        document.getElementById("hardware-cpu").textContent = hardware.cpu;
        document.getElementById("hardware-gpu").textContent = hardware.gpu;
        document.getElementById("hardware-ram").textContent = hardware.ram;
        document.getElementById("hardware-os").textContent = hardware.os;
    
    } catch (error) {
        console.error("Failed to load hardware info:", error);
    }
}

async function updateUptime() {
    try {
        const seconds = await window.tracky.getUptime();

        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);

        document.getElementById("uptime-value").textContent = `${days}d ${hours}h ${minutes}m`;

    } catch (error) {
        console.error("Failed to retrieve uptime:", error);
    }
}

updateMetrics();
setInterval(updateMetrics, 1000);

updateGPU();

loadHardwareInfo();

updateUptime();