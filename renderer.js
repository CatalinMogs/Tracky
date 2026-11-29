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

function updatePerformanceChart(cpuUsage) {
    const chart = performanceChart;

    chart.data.labels.push("");

    chart.data.datasets[0].data.push(cpuUsage);

    if (chart.data.labels.length > 60) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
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
        updatePerformanceChart(stats.cpu);
        document.getElementById("ram-value").textContent = stats.ram;
        document.getElementById("download-value").textContent = formatSpeed(stats.download);
        document.getElementById("upload-value").textContent = formatSpeed(stats.upload);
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

        gpuElement.textContent = Math.round(usage);
    } catch (error) {
        console.error("GPU monitoring error:", error);
        document.getElementById("gpu-value").textContent = "--";
    } finally {
        setTimeout(updateGPU, 6000);
    }
}

async function testGPU() {
    try {
        const gpus = await window.tracky.getGPUInfo();

        console.log("Tracky GPU information:", gpus);
    } catch (error) {
        console.error("GPU detection failed:", error);
    }
}

testGPU();

updateMetrics();
setInterval(updateMetrics, 1000);

updateGPU();