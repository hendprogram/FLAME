// ======================== FETCH FLAME EVERY 500ms ======================== //

setInterval(() => {
  fetch("/flame")
    .then(res => res.json())
    .then(data => {

      const raw = data.raw;
      const status = data.status;

      const time = new Date().toLocaleTimeString();
      const logBox = document.getElementById("log");

      // validasi data
      if (raw === undefined || status === undefined) {
        console.warn("⚠ Flame data invalid:", data);
        logBox.innerHTML += `[${time}] ❌ Flame Data Invalid<br>`;
        logBox.scrollTop = logBox.scrollHeight;
        return;
      }

      // Update teks dashboard
      document.getElementById("flame_raw").textContent = raw;
      document.getElementById("flame_status").textContent =
        status === 0 ? "🔥 API TERDETEKSI!" : "Aman";

      // Ganti warna status
      document.getElementById("flame_status").style.color =
        status === 0 ? "#ff4444" : "#00ff88";

      // Update LOG
      logBox.innerHTML += `[${time}] RAW=${raw} | STATUS=${status}<br>`;
      logBox.scrollTop = logBox.scrollHeight;

      // Update grafik
      updateFlameGraph(raw);
    })
    .catch(err => console.error("⚠ Fetch error:", err));
}, 500);


// ======================== GRAPH FLAME RAW ======================== //

const ctxFlame = document.getElementById("flameChart").getContext("2d");

const flameChart = new Chart(ctxFlame, {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "Flame Sensor RAW",
      data: [],
      borderColor: "#ff6600",
      borderWidth: 2,
      tension: 0.3,
      pointRadius: 0
    }]
  },
  options: {
    responsive: true,
    scales: {
      x: {
        ticks: { color: "#ccc" },
        grid: { color: "#222" }
      },
      y: {
        ticks: { color: "#ccc" },
        grid: { color: "#222" }
      }
    },
    plugins: {
      legend: { labels: { color: "white" } }
    }
  }
});

function updateFlameGraph(raw) {
  const time = new Date().toLocaleTimeString();

  flameChart.data.labels.push(time);
  flameChart.data.datasets[0].data.push(raw);

  if (flameChart.data.labels.length > 20) {
    flameChart.data.labels.shift();
    flameChart.data.datasets[0].data.shift();
  }

  flameChart.update();
}
