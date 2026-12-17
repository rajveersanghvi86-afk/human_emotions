/* ===========================================================
   moodmap.js: the "mood map" (psychologists call it the
   circumplex model of affect, from James Russell, 1980).

   x = valence: -1 unpleasant … +1 pleasant
   y = arousal: -1 calm/tired … +1 energized

   This file makes a reusable drawing function (MoodMap.draw)
   that Chapter 2 also uses, and runs the big map at the top.
   =========================================================== */
const MoodMap = (function () {
  // Emotion words and where they sit on the map [valence, arousal]
  const WORDS = [
    ["alert", 0.15, 0.92], ["excited", 0.62, 0.78], ["happy", 0.9, 0.35],
    ["pleased", 0.95, 0.0], ["content", 0.82, -0.38], ["relaxed", 0.62, -0.68],
    ["calm", 0.32, -0.88], ["tired", -0.12, -0.95], ["bored", -0.5, -0.78],
    ["sad", -0.85, -0.38], ["upset", -0.95, 0.05], ["angry", -0.86, 0.48],
    ["afraid", -0.58, 0.76], ["tense", -0.22, 0.92]
  ];

  // Convert map coordinates (-1..1) to canvas pixels and back.
  const toPx = (v, a, W, H, pad) => [pad + (v + 1) / 2 * (W - 2 * pad), pad + (1 - (a + 1) / 2) * (H - 2 * pad)];
  const fromPx = (x, y, W, H, pad) => [((x - pad) / (W - 2 * pad)) * 2 - 1, 1 - ((y - pad) / (H - 2 * pad)) * 2];

  // Find the closest emotion words to a point
  function nearest(v, a, n = 2) {
    return WORDS
      .map(([w, wv, wa]) => ({ w, d: Math.hypot(wv - v, wa - a) }))
      .sort((p, q) => p.d - q.d)
      .slice(0, n);
  }

  // Colour of a point: warm for energized, cool for calm; pale near the middle.
  function colourOf(v, a) {
    const hue = a > 0 ? (v > 0 ? 40 : 8) : (v > 0 ? 165 : 250);
    const strength = Math.min(1, Math.hypot(v, a));
    return `hsl(${hue}, ${40 + strength * 45}%, ${60 - strength * 10}%)`;
  }

  /* Draw the whole map onto a canvas.
     dot = {v, a} or null. opts.fontSize lets small maps use small text. */
  function draw(canvas, dot, opts = {}) {
    const g = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const pad = opts.pad || 34;
    const fs = opts.fontSize || 16;
    g.clearRect(0, 0, W, H);

    // soft coloured quadrants
    const q = [[1, 1, "rgba(242,181,68,0.18)"], [-1, 1, "rgba(239,111,94,0.15)"],
               [1, -1, "rgba(42,157,143,0.15)"], [-1, -1, "rgba(91,75,214,0.13)"]];
    q.forEach(([sv, sa, col]) => {
      const [x0, y0] = toPx(0, 0, W, H, pad);
      const [x1, y1] = toPx(sv, sa, W, H, pad);
      g.fillStyle = col;
      g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
    });

    // axes
    const [cx, cy] = toPx(0, 0, W, H, pad);
    g.strokeStyle = "rgba(34,29,58,0.35)";
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(pad, cy); g.lineTo(W - pad, cy); g.moveTo(cx, pad); g.lineTo(cx, H - pad); g.stroke();

    g.fillStyle = "#5e577a";
    g.font = `${Math.round(fs * 0.75)}px 'IBM Plex Mono', monospace`;
    g.textAlign = "center";
    g.fillText("ENERGIZED", cx, pad - 12);
    g.fillText("CALM", cx, H - pad + 22);
    g.save(); g.translate(pad - 14, cy); g.rotate(-Math.PI / 2); g.fillText("UNPLEASANT", 0, 0); g.restore();
    g.save(); g.translate(W - pad + 14, cy); g.rotate(Math.PI / 2); g.fillText("PLEASANT", 0, 0); g.restore();

    // the words; the nearest ones are highlighted when there's a dot
    const close = dot ? nearest(dot.v, dot.a).map(n => n.w) : [];
    WORDS.forEach(([w, v, a]) => {
      const [x, y] = toPx(v * 0.86, a * 0.86, W, H, pad);
      const hot = close.includes(w);
      g.font = `${hot ? "bold " : ""}${hot ? fs + 3 : fs}px 'Atkinson Hyperlegible', sans-serif`;
      g.fillStyle = hot ? "#221d3a" : "rgba(34,29,58,0.45)";
      g.fillText(w, x, y + 5);
    });

    // the dot
    if (dot) {
      const [x, y] = toPx(dot.v, dot.a, W, H, pad);
      g.fillStyle = colourOf(dot.v, dot.a);
      g.strokeStyle = "#221d3a";
      g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, opts.dotSize || 16, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  }

  // ---------- The interactive map at the top of the page ----------
  const canvas = document.getElementById("heroMap");
  const readout = document.getElementById("heroReadout");
  let dot = { v: 0, a: 0 };
  let dragging = false;

  function describe(v, a) {
    const pleasant = v > 0.25 ? "pleasant" : v < -0.25 ? "unpleasant" : "neither pleasant nor unpleasant";
    const energy = a > 0.25 ? "energized" : a < -0.25 ? "calm / low-energy" : "medium energy";
    const words = nearest(v, a).map(n => n.w);
    return `<b>${pleasant}</b> + <b>${energy}</b><br>Closest words: <b>${words[0]}</b>, ${words[1]}`;
  }

  // Update the cartoon face: mouth curves with valence, eyes open with arousal.
  function updateFace(v, a) {
    const curve = 80 + v * 16;               // control point of the mouth curve
    document.getElementById("hfMouth").setAttribute("d", `M38 ${80 - v * 4} Q60 ${curve} 82 ${80 - v * 4}`);
    const eye = 4 + (a + 1) * 4;             // eye height
    ["hfEyeL", "hfEyeR"].forEach(id => document.getElementById(id).setAttribute("ry", eye));
    document.querySelector("#heroFace .face-skin").style.fill = colourOf(v, a);
  }

  function setFromEvent(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    let [v, a] = fromPx(x, y, canvas.width, canvas.height, 34);
    dot = { v: Math.max(-1, Math.min(1, v)), a: Math.max(-1, Math.min(1, a)) };
    draw(canvas, dot);
    updateFace(dot.v, dot.a);
    readout.innerHTML = describe(dot.v, dot.a);
  }

  canvas.addEventListener("pointerdown", e => { dragging = true; canvas.setPointerCapture(e.pointerId); setFromEvent(e); });
  canvas.addEventListener("pointermove", e => { if (dragging) setFromEvent(e); });
  canvas.addEventListener("pointerup", () => { dragging = false; });

  draw(canvas, dot);
  updateFace(0, 0);
  if (document.fonts) document.fonts.ready.then(() => draw(canvas, dot));

  return { draw, nearest, colourOf, WORDS };
})();
