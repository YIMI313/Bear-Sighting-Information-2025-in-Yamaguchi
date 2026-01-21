// ===============================
// kuma-filter.js
// 模式：Dashboard 分析版 (时空热力图 + Chart.js 图表统计)
// 特性：学术风 UI + 自动飞行 + 月度统计图表
// ===============================

const CSV_URL = "https://assets.cms.reearth.io/assets/83/ef9126-cd0f-4f3c-b13f-cf5857f773d9/r7_clean_utf8_fixed.csv";

// 季节性颜色映射表 (RGBA)
const MONTH_COLORS = {
  1:  [33, 150, 243, 150],   // 1月: 蓝
  2:  [3, 169, 244, 150],    // 2月: 浅蓝
  3:  [0, 188, 212, 150],    // 3月: 青
  4:  [76, 175, 80, 150],    // 4月: 绿
  5:  [139, 195, 74, 150],   // 5月: 浅绿
  6:  [205, 220, 57, 150],   // 6月: 黄绿
  7:  [255, 235, 59, 150],   // 7月: 黄
  8:  [255, 193, 7, 150],    // 8月: 琥珀
  9:  [255, 152, 0, 150],    // 9月: 橙
  10: [255, 87, 34, 150],    // 10月: 深橙
  11: [244, 67, 54, 150],    // 11月: 红
  12: [156, 39, 176, 150]    // 12月: 紫
};

// 对应 Chart.js 的颜色格式 (字符串)
const CHART_COLORS = [
  'rgba(33, 150, 243, 0.7)', 'rgba(3, 169, 244, 0.7)', 'rgba(0, 188, 212, 0.7)',
  'rgba(76, 175, 80, 0.7)',  'rgba(139, 195, 74, 0.7)', 'rgba(205, 220, 57, 0.7)',
  'rgba(255, 235, 59, 0.7)', 'rgba(255, 193, 7, 0.7)', 'rgba(255, 152, 0, 0.7)',
  'rgba(255, 87, 34, 0.7)',  'rgba(244, 67, 54, 0.7)', 'rgba(156, 39, 176, 0.7)'
];

const WHITE_GLOW_ICON = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
      <stop offset="0%" style="stop-color:white;stop-opacity:1" />
      <stop offset="40%" style="stop-color:white;stop-opacity:0.8" />
      <stop offset="100%" style="stop-color:white;stop-opacity:0" />
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="30" fill="url(#glow)" />
</svg>
`.trim())}`;

const START_TIME = new Date("2025-01-01T00:00:00Z").getTime();
const END_TIME = new Date("2025-12-31T23:59:59Z").getTime();
const DURATION = END_TIME - START_TIME;

let kumaLayerId = null;

// ---------- 1. UI (引入 Chart.js) ----------
reearth.ui.show(
  `
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
    body { margin: 0; padding: 0; overflow: hidden; background: transparent; }

    .control-card {
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      padding: 16px 20px;
      width: 100%;
      max-width: 360px;
      color: #333;
      text-align: left;
    }

    .title-box { border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 15px; }
    .main-title { font-size: 16px; font-weight: 700; color: #222; margin: 0 0 4px 0; }
    .sub-info { font-size: 11px; color: #666; }
    .highlight { color: #d32f2f; font-weight: bold; }

    .control-section {
      background: #f8f9fa; border-radius: 6px; padding: 10px;
      display: flex; flex-direction: column; gap: 8px; margin-bottom: 15px;
    }

    .date-display {
      font-size: 16px; font-weight: 700; color: #333; font-variant-numeric: tabular-nums; text-align: center;
    }

    .play-row { display: flex; align-items: center; gap: 10px; }

    .btn-play {
      background: #444; color: white; border: none; border-radius: 4px;
      width: 32px; height: 32px; font-size: 14px;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-play:hover { background: #222; }
    .btn-play:disabled { background: #ccc; cursor: not-allowed; }

    .slider-container { flex-grow: 1; display: flex; align-items: center; }
    input[type=range] { -webkit-appearance: none; width: 100%; background: transparent; cursor: pointer; }
    input[type=range]:focus { outline: none; }
    input[type=range]::-webkit-slider-runnable-track { width: 100%; height: 4px; background: #ddd; border-radius: 2px; }
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none; height: 14px; width: 14px; border-radius: 50%;
      background: #444; margin-top: -5px; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    }
    .speed-select { font-size: 11px; color: #666; background: transparent; border: none; outline: none; cursor: pointer; margin-left: auto; }

    /* 图表区域样式 */
    .chart-section {
      position: relative;
      height: 120px; /* 固定高度 */
      width: 100%;
    }
    .chart-title {
      font-size: 11px; font-weight: 600; color: #666; margin-bottom: 5px; border-top: 1px solid #eee; padding-top: 10px;
    }
  </style>

  <div style="padding: 10px;">
    <div class="control-card">
      
      <div class="title-box">
        <h1 class="main-title">山口県クマ目撃・時系列マップ</h1>
        <div class="sub-info">
          データ期間: 2025年1月 - 12月 <br>
          目撃件数: <span id="totalDisplay" class="highlight">Loading...</span> 件
        </div>
      </div>

      <div class="control-section">
        <div id="currentDateDisplay" class="date-display">----年--月--日</div>
        <div class="play-row">
          <button id="playBtn" class="btn-play" disabled>▶</button>
          <div class="slider-container">
            <input type="range" id="timeSlider" min="0" max="100" value="0" step="0.1" disabled>
          </div>
        </div>
        <div style="display:flex; align-items:center;">
          <span style="font-size:10px; color:#999;">アニメーション操作</span>
          <select id="speedSelect" class="speed-select">
            <option value="day">1日 / 秒</option>
            <option value="week" selected>1週 / 秒</option>
            <option value="month">1月 / 秒</option>
          </select>
        </div>
      </div>

      <div class="chart-title">月別目撃件数 (Monthly Sightings)</div>
      <div class="chart-section">
        <canvas id="monthlyChart"></canvas>
      </div>

    </div>
  </div>

  <script>
    const CSV_URL_IN_IFRAME = "${CSV_URL}";
    
    const START_TIME = new Date("2025-01-01T00:00:00Z").getTime();
    const END_TIME = new Date("2025-12-31T23:59:59Z").getTime();
    const DURATION = END_TIME - START_TIME;

    let currentTime = START_TIME;
    let isPlaying = false;
    let playTimer = null;
    let speedMultiplier = 604800 * 1000;

    // 图表颜色配置
    const CHART_BG_COLORS = [
      'rgba(33, 150, 243, 0.6)', 'rgba(3, 169, 244, 0.6)', 'rgba(0, 188, 212, 0.6)',
      'rgba(76, 175, 80, 0.6)',  'rgba(139, 195, 74, 0.6)', 'rgba(205, 220, 57, 0.6)',
      'rgba(255, 235, 59, 0.6)', 'rgba(255, 193, 7, 0.6)', 'rgba(255, 152, 0, 0.6)',
      'rgba(255, 87, 34, 0.6)',  'rgba(244, 67, 54, 0.6)', 'rgba(156, 39, 176, 0.6)'
    ];

    async function initData() {
      try {
        const res = await fetch(CSV_URL_IN_IFRAME);
        let text = await res.text();
        if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);

        const lines = text.trim().split(/\\r?\\n/);
        const header = lines[0].split(",");
        const findCol = (name) => header.indexOf(name);
        
        const idx = {
          lat: findCol("緯度"), lng: findCol("経度"), date: findCol("目撃(発見)年月日"),
          police: findCol("警察署"), place: findCol("目撃(発見)場所"), 
          status: findCol("状況"), heads: findCol("頭数"), length: findCol("体長"), time: findCol("目撃(発見)時間")
        };

        const parsedPoints = [];
        // 初始化月度统计数组 (下标0是1月)
        const monthlyCounts = new Array(12).fill(0);

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",");
          if (cols.length < header.length) continue;

          const lat = parseFloat(cols[idx.lat]);
          const lng = parseFloat(cols[idx.lng]);
          const dateStr = cols[idx.date];

          if (isNaN(lat) || isNaN(lng) || !dateStr) continue;
          
          const dateObj = new Date(dateStr); 
          if (isNaN(dateObj.getTime())) continue;
          if (dateObj.getFullYear() !== 2025) continue; 

          const month = dateObj.getMonth() + 1; // 1-12
          // 统计
          monthlyCounts[month - 1]++;

          parsedPoints.push({
            isoTime: dateObj.toISOString(),
            timestamp: dateObj.getTime(),
            month: month,
            dateText: \`\${dateObj.getFullYear()}年\${dateObj.getMonth() + 1}月\${dateObj.getDate()}日\`,
            lat, lng,
            police: idx.police > -1 ? cols[idx.police] : "",
            time: idx.time > -1 ? cols[idx.time] : "",
            place: idx.place > -1 ? cols[idx.place] : "",
            status: idx.status > -1 ? cols[idx.status] : "",
            heads: idx.heads > -1 ? cols[idx.heads] : "",
            length: idx.length > -1 ? cols[idx.length] : ""
          });
        }

        parsedPoints.sort((a, b) => a.timestamp - b.timestamp);

        parent.postMessage({ type: "dataLoaded", points: parsedPoints }, "*");

        document.getElementById("playBtn").disabled = false;
        document.getElementById("timeSlider").disabled = false;
        document.getElementById("totalDisplay").textContent = parsedPoints.length;
        
        updateDisplay(START_TIME);
        
        // ★ 初始化图表
        initChart(monthlyCounts);

      } catch (e) {
        console.error(e);
        document.getElementById("currentDateDisplay").textContent = "Error";
      }
    }

    // ★ 初始化 Chart.js
    function initChart(dataCounts) {
      const ctx = document.getElementById('monthlyChart').getContext('2d');
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
          datasets: [{
            label: '件数',
            data: dataCounts,
            backgroundColor: CHART_BG_COLORS,
            borderWidth: 0,
            borderRadius: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false, // 允许拉伸填满容器
          plugins: {
            legend: { display: false }, // 隐藏图例，太占地
            tooltip: {
               callbacks: {
                 title: (items) => items[0].label + '月',
               }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { display: true, drawBorder: false, color: '#f0f0f0' },
              ticks: { font: { size: 9 }, color: '#999' }
            },
            x: {
              grid: { display: false },
              ticks: { font: { size: 10 }, color: '#666' }
            }
          }
        }
      });
    }

    function startPlayback() {
        if (isPlaying) return;
        isPlaying = true;
        document.getElementById("playBtn").textContent = "⏸";
        const fps = 30;
        const interval = 1000 / fps;
        
        playTimer = setInterval(() => {
            const increment = speedMultiplier / fps; 
            currentTime += increment;
            if (currentTime >= END_TIME) {
                currentTime = END_TIME;
                stopPlayback();
            }
            updateDisplay(currentTime);
            parent.postMessage({ type: "seek", time: currentTime }, "*");
        }, interval);
    }

    function stopPlayback() {
        isPlaying = false;
        document.getElementById("playBtn").textContent = "▶";
        if (playTimer) clearInterval(playTimer);
        playTimer = null;
    }

    function updateDisplay(time) {
        const d = new Date(time);
        document.getElementById("currentDateDisplay").textContent = 
            \`\${d.getFullYear()}年\${d.getMonth() + 1}月\${d.getDate()}日\`;
        const progress = ((time - START_TIME) / DURATION) * 100;
        document.getElementById("timeSlider").value = progress;
    }

    const playBtn = document.getElementById("playBtn");
    const slider = document.getElementById("timeSlider");
    const speedSelect = document.getElementById("speedSelect");

    playBtn.addEventListener("click", () => {
      if (isPlaying) stopPlayback(); else { if (currentTime >= END_TIME) currentTime = START_TIME; startPlayback(); }
    });

    speedSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "day") speedMultiplier = 86400 * 1000;
      else if (val === "week") speedMultiplier = 604800 * 1000;
      else if (val === "month") speedMultiplier = 2592000 * 1000;
    });

    slider.addEventListener("input", (e) => {
      if (isPlaying) stopPlayback(); 
      const percent = parseFloat(e.target.value);
      currentTime = START_TIME + (DURATION * (percent / 100));
      updateDisplay(currentTime);
      parent.postMessage({ type: "seek", time: currentTime }, "*");
    });

    initData();
  </script>
  `,
  { width: 380, height: 460 } // 增加高度以容纳图表
);

// ---------- 2. Extension 逻辑 ----------

reearth.extension.on("message", (msg) => {
  if (msg.type === "dataLoaded") {
    const points = msg.points || [];
    if (points.length > 0) {
        setupLayer(points);
        flyToPoints(points);
    }
  }
  if (msg.type === "seek") {
    reearth.timeline.setTime({ current: new Date(msg.time) });
  }
});

function setupLayer(points) {
  const start = new Date(START_TIME);
  const stop = new Date(END_TIME);
  reearth.timeline.setTime({ start, stop, current: start });

  const endIso = stop.toISOString();
  const czml = [{ id: "document", name: "Bear Dashboard", version: "1.0" }];

  points.forEach((p, index) => {
    const uniqueId = `kuma-${index}`;
    const availability = `${p.isoTime}/${endIso}`;
    const colorRgba = MONTH_COLORS[p.month] || [255, 255, 255, 150];

    czml.push({
      id: uniqueId,
      name: "Bear Sighting",
      availability: availability, 
      position: { cartographicDegrees: [p.lng, p.lat, 0] },
      billboard: {
        image: WHITE_GLOW_ICON,
        scale: 1.2, 
        color: { rgba: colorRgba }, 
        verticalOrigin: "CENTER"
      },
      properties: {
        police: p.police, date: p.dateText, time: p.time,
        place: p.place, status: p.status, heads: p.heads, length: p.length
      }
    });
  });

  const czmlString = JSON.stringify(czml);
  const encodedCzml = "data:text/plain;charset=UTF-8," + encodeURIComponent(czmlString);

  const layerConfig = {
    type: "simple",
    title: "クマ・ダッシュボード",
    data: { type: "czml", url: encodedCzml },
    marker: {
      interactivity: {
        click: true, hover: true, selectionMode: "single",
        selectedAppearance: {
          style: "point", pointColor: "#ffffff", pointSize: 12, strokeColor: "#333", strokeWidth: 3
        }
      }
    },
    isVisible: true
  };

  if (kumaLayerId) reearth.layers.override(kumaLayerId, layerConfig);
  else kumaLayerId = reearth.layers.add(layerConfig);
}

function flyToPoints(points) {
  if (points.length === 0) return;
  let sumLat = 0, sumLng = 0;
  points.forEach(p => { sumLat += p.lat; sumLng += p.lng; });
  reearth.camera.flyTo({
    lat: sumLat / points.length,
    lng: sumLng / points.length,
    height: 80000,
    heading: 0,
    pitch: -1.2,
    roll: 0
  }, { duration: 2.5 });
}

function handleLayerSelect(layerId, featureId) {
  if (!kumaLayerId || layerId !== kumaLayerId || !featureId) return;
  const feature = reearth.layers.findFeatureById(layerId, featureId);
  if (!feature || !feature.properties) return;
  
  const p = feature.properties;
  const payload = {
    police: p.police, date: p.date, time: p.time,
    place: p.place, status: p.status, heads: p.heads, length: p.length
  };
  
  const target = reearth.extension.list.find(e => e.extensionId === "kuma-detail");
  if (target) reearth.extension.postMessage(target.id, payload);
}

reearth.layers.on("select", handleLayerSelect);