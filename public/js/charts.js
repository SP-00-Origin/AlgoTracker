// public/js/charts.js
// Chart.js initializations & Heatmap rendering

document.addEventListener('DOMContentLoaded', () => {
  // ── Parse server data ─────────────────────────────────────
  const _data      = JSON.parse(document.getElementById('chartData').textContent);
  const perDayLabels = _data.perDayLabels;
  const perDayData   = _data.perDayData;
  const topicLabels  = _data.topicLabels;
  const topicValues  = _data.topicValues;
  const diffLabels   = _data.diffLabels;
  const diffValues   = _data.diffValues;
  const heatmapData  = _data.heatmapData;

  // ── Pastel color palette ──────────────────────────────────
  const PASTEL_LINE    = 'rgba(160, 192, 240, 1)';
  const PASTEL_FILL    = 'rgba(214, 232, 255, 0.45)';
  const PIE_COLORS     = ['#D6FFD6', '#fff0c0', '#ffd6d6'];
  const BAR_COLORS     = [
    '#D6E8FF','#FFD6E8','#D6FFD6','#e8d6ff','#ffecd6',
    '#d6fff4','#ffd6ff','#d6e8d6','#f0d6ff','#d6f0ff'
  ];

  // shared defaults
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color = '#5a5a72';

  // ── Line Chart – Problems per day ────────────────────────
  const lineCtx = document.getElementById('lineChart');
  if (lineCtx) {
    new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: perDayLabels.map(d => {
          const dt = new Date(d + 'T00:00:00');
          return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }),
        datasets: [{
          label: 'Problems Solved',
          data: perDayData,
          borderColor: PASTEL_LINE,
          backgroundColor: PASTEL_FILL,
          borderWidth: 2.5,
          pointBackgroundColor: PASTEL_LINE,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
            grid: { color: 'rgba(0,0,0,0.04)' }
          },
          x: {
            grid: { display: false },
            ticks: { maxRotation: 45 }
          }
        }
      }
    });
  }

  // ── Pie Chart – Difficulty distribution ──────────────────
  const pieCtx = document.getElementById('pieChart');
  if (pieCtx) {
    new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: diffLabels,
        datasets: [{
          data: diffValues,
          backgroundColor: PIE_COLORS,
          borderColor: '#fff',
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 14, font: { size: 12 } }
          }
        }
      }
    });
  }

  // ── Bar Chart – Topics distribution ──────────────────────
  const barCtx = document.getElementById('barChart');
  if (barCtx) {
    const topLabels = topicLabels.slice(0, 12);
    const topValues = topicValues.slice(0, 12);

    new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: topLabels,
        datasets: [{
          label: 'Problems',
          data: topValues,
          backgroundColor: topLabels.map((_, i) => BAR_COLORS[i % BAR_COLORS.length]),
          borderColor: 'transparent',
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
            grid: { color: 'rgba(0,0,0,0.04)' }
          },
          x: {
            grid: { display: false },
            ticks: { maxRotation: 45, font: { size: 11 } }
          }
        }
      }
    });
  }

  // ── Heatmap ───────────────────────────────────────────────
  const heatmapGrid = document.getElementById('heatmapGrid');
  if (heatmapGrid && typeof heatmapData !== 'undefined') {
    // heatmapData: array of {date, count} for last 364 days
    // Pad initial cells to align Monday start
    const firstDate = new Date(heatmapData[0].date + 'T00:00:00');
    const dayOfWeek = firstDate.getDay(); // 0=Sunday … 6=Saturday
    // We'll use Sun as first row (0) to Sat (6) → 7 rows
    for (let i = 0; i < dayOfWeek; i++) {
      const empty = document.createElement('div');
      empty.style.visibility = 'hidden';
      empty.classList.add('heatmap-cell');
      heatmapGrid.appendChild(empty);
    }

    heatmapData.forEach(({ date, count }) => {
      const cell = document.createElement('div');
      cell.classList.add('heatmap-cell');

      let level = 0;
      if (count >= 1) level = 1;
      if (count >= 3) level = 2;
      if (count >= 5) level = 3;
      if (count >= 7) level = 4;

      cell.classList.add(`l${level}`);
      cell.title = `${date}: ${count} problem${count !== 1 ? 's' : ''}`;
      heatmapGrid.appendChild(cell);
    });
  }
});
