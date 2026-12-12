/**
 * AirAware Charts Module (Chart.js)
 */

let dashboardChartInstance = null;
let forecast24hChartInstance = null;
let forecast5dChartInstance = null;

function createGradient(ctx, colorStart, colorEnd) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 220);
  gradient.addColorStop(0, colorStart);
  gradient.addColorStop(1, colorEnd);
  return gradient;
}

export function renderDashboardTrendChart(past24h) {
  const canvas = document.getElementById("dashboardTrendChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");
  const labels = past24h.map((p) => p.label);
  const values = past24h.map((p) => p.aqi);

  if (dashboardChartInstance) {
    dashboardChartInstance.destroy();
  }

  dashboardChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Observed US AQI",
          data: values,
          borderColor: "#047857",
          backgroundColor: createGradient(ctx, "rgba(16, 185, 129, 0.28)", "rgba(16, 185, 129, 0.0)"),
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 5,
          pointBackgroundColor: "#065f46"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#064e3b",
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxTicksLimit: 6, color: "#4b6559", font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: "#ebf4ee" },
          ticks: { color: "#4b6559", font: { size: 11 } }
        }
      }
    }
  });
}

export function renderForecast24hChart(next24h) {
  const canvas = document.getElementById("forecast24hChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");
  const labels = next24h.map((p) => p.label);
  const values = next24h.map((p) => p.aqi);

  if (forecast24hChartInstance) {
    forecast24hChartInstance.destroy();
  }

  forecast24hChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Forecasted US AQI",
          data: values,
          borderColor: "#1d4ed8",
          backgroundColor: createGradient(ctx, "rgba(59, 130, 246, 0.22)", "rgba(59, 130, 246, 0.0)"),
          borderWidth: 2.5,
          borderDash: [6, 4],
          fill: true,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 5,
          pointBackgroundColor: "#1d4ed8"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#1e3a8a",
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxTicksLimit: 6, color: "#4b6559", font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: "#ebf4ee" },
          ticks: { color: "#4b6559", font: { size: 11 } }
        }
      }
    }
  });
}

export function renderForecast5dChart(days5) {
  const canvas = document.getElementById("forecast5dChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");
  const labels = days5.map((d) => d.shortDay);
  const avgValues = days5.map((d) => d.avgAqi);
  const maxValues = days5.map((d) => d.maxAqi);

  if (forecast5dChartInstance) {
    forecast5dChartInstance.destroy();
  }

  forecast5dChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Daily Avg AQI (Forecast)",
          data: avgValues,
          borderColor: "#047857",
          backgroundColor: "rgba(16, 185, 129, 0.14)",
          borderWidth: 2.5,
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointBackgroundColor: "#047857"
        },
        {
          label: "Daily Peak AQI (Forecast)",
          data: maxValues,
          borderColor: "#ea580c",
          borderDash: [5, 5],
          borderWidth: 2,
          fill: false,
          tension: 0.3,
          pointRadius: 4,
          pointBackgroundColor: "#ea580c"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "top",
          labels: { boxWidth: 12, font: { size: 11 } }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#4b6559", font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: "#ebf4ee" },
          ticks: { color: "#4b6559", font: { size: 11 } }
        }
      }
    }
  });
}
