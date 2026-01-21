// ===============================
// kuma-detail.js
// 风格：统一化 UI (Clean Document Style)
// 布局：标签左对齐 + 内容右侧
// ===============================

reearth.ui.show(
  `
  <div
    style="
      padding: 0;
      margin: 0;
      font-family: 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif;
      height: 100%;
      box-sizing: border-box;
      color: #374151;
    "
  >
    <div
      id="kuma-detail-root"
      style="
        display:none; /* 初始隐藏 */
        background: #ffffff;
        border-radius: 8px; /* 统一圆角 8px */
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); /* 统一阴影 */
        padding: 24px;
        width: 100%;
        max-width: 320px;
        box-sizing: border-box;
        position: relative;
      "
    >
      <button
        id="detail-close"
        style="
          position: absolute;
          top: 16px;
          right: 16px;
          border: none;
          background: transparent;
          color: #9ca3af;
          font-size: 20px;
          cursor: pointer;
          padding: 0;
          line-height: 1;
        "
        onmouseover="this.style.color='#6b7280'"
        onmouseout="this.style.color='#9ca3af'"
      >
        ×
      </button>

      <div style="margin-bottom: 24px;">
        <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 700; color: #374151;">目撃情報</h3>
        
        <div style="display: flex; margin-bottom: 8px; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">目撃日:</span>
          <span id="d_date" style="color: #111827; font-size: 14px; font-weight: 500;"></span>
        </div>
        <div style="display: flex; margin-bottom: 8px; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">時間:</span>
          <span id="d_time" style="color: #111827; font-size: 14px;"></span>
        </div>
        <div style="display: flex; margin-bottom: 8px; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">場所:</span>
          <span id="d_place" style="color: #111827; font-size: 14px; line-height: 1.5;"></span>
        </div>
      </div>

      <div style="margin-bottom: 24px;">
        <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 700; color: #374151;">詳細</h3>
        
        <div style="display: flex; margin-bottom: 8px; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">状況:</span>
          <span id="d_status" style="color: #111827; font-size: 14px; line-height: 1.5;"></span>
        </div>
        <div style="display: flex; margin-bottom: 8px; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">頭数:</span>
          <span id="d_heads" style="color: #111827; font-size: 14px;"></span>
        </div>
        <div style="display: flex; margin-bottom: 8px; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">体長:</span>
          <span id="d_length" style="color: #111827; font-size: 14px;"></span>
        </div>
      </div>

      <div>
        <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 700; color: #374151;">報告元</h3>
        
        <div style="display: flex; align-items: baseline;">
          <span style="width: 60px; color: #6b7280; font-size: 14px; flex-shrink: 0;">警察署:</span>
          <span id="d_police" style="color: #111827; font-size: 14px;"></span>
        </div>
      </div>

    </div>

    <script>
      (function () {
        const root   = document.getElementById("kuma-detail-root");
        const close  = document.getElementById("detail-close");

        const elPolice = document.getElementById("d_police");
        const elDate   = document.getElementById("d_date");
        const elTime   = document.getElementById("d_time");
        const elPlace  = document.getElementById("d_place");
        const elStatus = document.getElementById("d_status");
        const elHeads  = document.getElementById("d_heads");
        const elLength = document.getElementById("d_length");

        if (!root) return;

        function updateDetail(data) {
          if (elPolice) elPolice.textContent = data.police || "";
          if (elDate)   elDate.textContent   = data.date   || "";
          if (elTime)   elTime.textContent   = data.time   || "";
          if (elPlace)  elPlace.textContent  = data.place  || "";
          if (elStatus) elStatus.textContent = data.status || "";
          if (elHeads)  elHeads.textContent  = data.heads  || "";
          if (elLength) elLength.textContent = data.length || "";

          root.style.display = "block";
        }

        window.addEventListener("message", e => {
          if (e.data && e.data.type === "kumaSelected") {
            updateDetail(e.data.feature || {});
          }
        });

        if (close) {
          close.addEventListener("click", () => {
            root.style.display = "none";
          });
        }
      })();
    </script>
  </div>
  `,
  { width: 320, height: 420 }
);

reearth.extension.on("extensionMessage", msg => {
  reearth.ui.postMessage({
    type: "kumaSelected",
    feature: msg.data || {},
  });
});