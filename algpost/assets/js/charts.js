window.AlgPostCharts = (function ($) {
  function hideTooltip() {
    $("#chartTooltip").hide();
  }

  function showTooltip(x, y, html) {
    $("#chartTooltip")
      .html(html)
      .css({
        left: Math.min(window.innerWidth - 230, x + 14) + "px",
        top: Math.max(10, y - 12) + "px"
      })
      .show();
  }

  function drawLineChart(canvasId, labels, values, maxVal) {
    const max = maxVal || 80;
    const $canvas = $("#" + canvasId);
    if (!$canvas.length) return;
    const canvas = $canvas[0];
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width, h = rect.height;
    const pad = { top: 16, right: 20, bottom: 28, left: 38 };
    const plotW = w - pad.left - pad.right, plotH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.strokeStyle = "#eef2f6";

    for (let i = 0; i <= 4; i++) {
      const yVal = (max / 4) * i;
      const y = pad.top + plotH - (yVal / max) * plotH;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      ctx.fillText(String(Math.round(yVal)), 6, y + 4);
    }

    const pts = values.map((val, idx) => ({
      x: pad.left + (plotW / Math.max(labels.length - 1, 1)) * idx,
      y: pad.top + plotH - (val / max) * plotH,
      label: labels[idx],
      val: val
    }));

    ctx.beginPath(); ctx.strokeStyle = "#0e57d0"; ctx.lineWidth = 2.2;
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2); ctx.fillStyle = "#0e57d0"; ctx.fill();
      ctx.fillStyle = "#64748b"; ctx.textAlign = "center"; ctx.fillText(p.label, p.x, h - 8);
    });

    $canvas.off("mousemove mouseleave").on("mousemove", function (e) {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const nearest = pts.reduce((a, b) => (Math.abs(b.x - mx) < Math.abs(a.x - mx) ? b : a));
      if (Math.abs(nearest.x - mx) < 28) {
        showTooltip(e.clientX, e.clientY, `<strong>${nearest.label}</strong><br/>${nearest.val} k opérations`);
      } else {
        hideTooltip();
      }
    }).on("mouseleave", hideTooltip);
  }

  function drawGroupedBarChart(canvasId, labels, seriesA, seriesB, labelA, labelB, maxVal, unit) {
    const max = maxVal || 30;
    const u = unit || "M";
    const $canvas = $("#" + canvasId);
    if (!$canvas.length) return;
    const canvas = $canvas[0];
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width, h = rect.height;
    const pad = { top: 14, right: 16, bottom: 28, left: 56 };
    const plotW = w - pad.left - pad.right, plotH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.strokeStyle = "#eef2f6";

    for (let i = 0; i <= 4; i++) {
      const yVal = (max / 4) * i;
      const y = pad.top + plotH - (yVal / max) * plotH;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      const txt = yVal === 0 ? "0" : (max < 5 ? yVal.toFixed(2) : yVal.toFixed(1)) + " " + u;
      ctx.textAlign = "left"; ctx.fillText(txt, 4, y + 4);
    }

    const groupW = plotW / labels.length;
    const barW = Math.min(28, groupW * 0.28);
    const hits = [];

    labels.forEach((lbl, i) => {
      const gx = pad.left + i * groupW + groupW / 2;
      const hA = (seriesA[i] / max) * plotH;
      const hB = (seriesB[i] / max) * plotH;
      const xA = gx - barW - 2, yA = pad.top + plotH - hA;
      const xB = gx + 2, yB = pad.top + plotH - hB;

      ctx.fillStyle = "#0e57d0"; ctx.fillRect(xA, yA, barW, hA);
      ctx.fillStyle = "#0d8a5c"; ctx.fillRect(xB, yB, barW, hB);
      ctx.fillStyle = "#64748b"; ctx.textAlign = "center"; ctx.fillText(lbl, gx, h - 8);

      hits.push({ x: xA, y: yA, w: barW, h: hA, text: `<strong>${labelA}</strong> (${lbl}) : ${seriesA[i]} ${u} DA` });
      hits.push({ x: xB, y: yB, w: barW, h: hB, text: `<strong>${labelB}</strong> (${lbl}) : ${seriesB[i]} ${u} DA` });
    });

    $canvas.off("mousemove mouseleave").on("mousemove", function (e) {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      const found = hits.find(hb => mx >= hb.x && mx <= hb.x + hb.w && my >= hb.y && my <= hb.y + hb.h);
      if (found) showTooltip(e.clientX, e.clientY, found.text);
      else hideTooltip();
    }).on("mouseleave", hideTooltip);
  }

  // Barres génériques : une série = une barre par bureau
  function drawBars(canvasId, labels, series) {
    const canvas = document.getElementById(canvasId), ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1, { width: w, height: h } = canvas.getBoundingClientRect();
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.scale(dpr, dpr);
    const max = Math.max(1, ...series.flatMap(s => s.values)), plotH = h - 42, groupW = (w - 66) / Math.max(1, labels.length);
    const barW = Math.min(36, groupW * 0.8 / Math.max(1, series.length)), hits = [];
    ctx.font = "11px Inter, sans-serif";
    for (let i = 0; i <= 4; i++) {
      const y = 14 + plotH - plotH * i / 4;
      ctx.fillStyle = "#eef2f6"; ctx.fillRect(56, y, w - 66, 1);
      ctx.fillStyle = "#64748b"; ctx.fillText((max * i / 4 / 1e6).toFixed(2) + " M", 4, y + 4);
    }
    labels.forEach((label, i) => {
      const center = 56 + groupW * (i + 0.5);
      series.forEach((s, j) => {
        const bh = s.values[i] / max * plotH, x = center - barW * series.length / 2 + barW * j, y = 14 + plotH - bh;
        ctx.fillStyle = s.colors ? s.colors[i % s.colors.length] : s.color; ctx.fillRect(x, y, barW - 2, bh);
        hits.push({ x, y, bh, text: `<strong>${s.name || label}</strong> (${label}) : ${Math.round(s.values[i]).toLocaleString("fr-FR")} DA` });
      });
      ctx.fillStyle = "#64748b"; ctx.textAlign = "center"; ctx.fillText(label, center, h - 8, groupW - 4); ctx.textAlign = "left";
    });
    $(canvas).off("mousemove mouseleave").on("mousemove", e => {
      const x = e.offsetX, y = e.offsetY, hit = hits.find(b => x >= b.x && x <= b.x + barW && y >= b.y && y <= b.y + b.bh);
      if (hit) showTooltip(e.clientX, e.clientY, hit.text); else hideTooltip();
    }).on("mouseleave", hideTooltip);
  }

  return { drawBars, drawLineChart, drawGroupedBarChart };
})(jQuery);
