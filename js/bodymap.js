/* ===========================================================
   bodymap.js: Chapter 4, "Where do you feel it?"
   You paint on a body outline. Then you compare with a simplified
   sketch of what Nummenmaa et al. (2014) found. The sketch is drawn
   by hand from the paper's description; it is NOT their exact data.
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const W = 260, H = 480;

  // ---------- the body shape (built from simple shapes) ----------
  function bodyPath() {
    const p = new Path2D();
    p.arc(130, 55, 38, 0, Math.PI * 2);                 // head
    p.rect(116, 88, 28, 22);                            // neck
    p.roundRect(82, 105, 96, 180, 26);                  // torso
    // arms: four-cornered shapes slanting outwards
    p.moveTo(84, 112); p.lineTo(58, 118); p.lineTo(28, 300); p.lineTo(52, 304); p.lineTo(86, 170); p.closePath();
    p.moveTo(176, 112); p.lineTo(202, 118); p.lineTo(232, 300); p.lineTo(208, 304); p.lineTo(174, 170); p.closePath();
    p.roundRect(92, 270, 36, 200, 14);                  // left leg
    p.roundRect(132, 270, 36, 200, 14);                 // right leg
    return p;
  }
  const BODY = bodyPath();

  // Places on the body, used for the study sketch
  const SPOT = {
    head: [130, 55], chest: [130, 150], belly: [130, 228],
    armL: [62, 200], armR: [198, 200], handL: [42, 290], handR: [218, 290],
    legL: [110, 360], legR: [150, 360], footL: [110, 450], footR: [150, 450]
  };

  // Each emotion: which spots get stronger (+) or weaker (−) feelings
  const EMOTIONS = {
    happiness: {
      spots: { head: 1, chest: 1, belly: 0.8, armL: 0.8, armR: 0.8, handL: 0.7, handR: 0.7, legL: 0.7, legR: 0.7, footL: 0.5, footR: 0.5 },
      note: "Happiness lit up almost the whole body. People felt it everywhere."
    },
    love: {
      spots: { head: 1, chest: 1, belly: 0.9, armL: 0.7, armR: 0.7, handL: 0.6, handR: 0.6, legL: 0.5, legR: 0.5 },
      note: "Love was like happiness: warm sensations spread across nearly the entire body."
    },
    anger: {
      spots: { head: 1, chest: 1, armL: 1, armR: 1, handL: 1, handR: 1, belly: 0.4 },
      note: "Anger was one of the few emotions that lit up the arms and hands. Maybe the body is getting ready to act!"
    },
    fear: {
      spots: { chest: 1, head: 0.7, belly: 0.6, armL: 0.3, armR: 0.3 },
      note: "Fear was felt most strongly in the chest: the pounding heart and fast breathing."
    },
    sadness: {
      spots: { chest: 0.6, head: 0.5, armL: -0.8, armR: -0.8, handL: -0.8, handR: -0.8, legL: -0.8, legR: -0.8, footL: -0.6, footR: -0.6 },
      note: "Sadness was different: the arms and legs felt weaker than normal (blue), with some feeling left in the chest and head."
    }
  };

  const mine = $("myBody"), study = $("studyBody");
  const paintLayers = {};  // a separate hidden canvas of paint for each emotion
  let current = "happiness", brush = 1, painting = false;

  function layerFor(name) {
    if (!paintLayers[name]) {
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      paintLayers[name] = c;
    }
    return paintLayers[name];
  }

  // A soft round blob: red for "stronger", blue for "weaker"
  function blob(g, x, y, r, strength) {
    const col = strength > 0 ? "239,90,70" : "70,110,230";
    const a = Math.min(1, Math.abs(strength));
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${col},${0.85 * a})`);
    grad.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  // Draw: grey body, then the paint (only inside the body), then the outline
  function drawBody(canvas, paintCanvas) {
    const g = canvas.getContext("2d");
    g.clearRect(0, 0, W, H);
    // Trick: draw a thick outline FIRST, then fill on top of it.
    // The fill hides the inner lines where shapes overlap, so only the outer edge shows.
    g.strokeStyle = "rgba(34,29,58,0.55)";
    g.lineWidth = 5;
    g.stroke(BODY);
    g.fillStyle = "#ece8f2";
    g.fill(BODY);
    g.save();
    g.clip(BODY);
    if (paintCanvas) g.drawImage(paintCanvas, 0, 0);
    g.restore();
  }

  function drawStudy() {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    Object.entries(EMOTIONS[current].spots).forEach(([spot, s]) => {
      const [x, y] = SPOT[spot];
      blob(g, x, y, spot === "chest" || spot === "belly" ? 75 : 55, s);
    });
    drawBody(study, c);
  }

  function redraw() {
    drawBody(mine, layerFor(current));
    drawStudy();
  }

  // ---------- painting with mouse / finger ----------
  function paintAt(e) {
    const r = mine.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    blob(layerFor(current).getContext("2d"), x, y, 26, brush * 0.35);
    drawBody(mine, layerFor(current));
  }
  mine.addEventListener("pointerdown", e => { painting = true; mine.setPointerCapture(e.pointerId); paintAt(e); });
  mine.addEventListener("pointermove", e => { if (painting) paintAt(e); });
  mine.addEventListener("pointerup", () => { painting = false; });

  function setBrush(b) {
    brush = b;
    $("brushHot").className = b > 0 ? "btn selected" : "btn ghost";
    $("brushCold").className = b < 0 ? "btn selected" : "btn ghost";
  }
  $("brushHot").addEventListener("click", () => setBrush(1));
  $("brushCold").addEventListener("click", () => setBrush(-1));
  $("brushClear").addEventListener("click", () => {
    layerFor(current).getContext("2d").clearRect(0, 0, W, H);
    redraw();
  });
  $("compareBtn").addEventListener("click", () => {
    $("studyFig").classList.remove("dim");
    $("bodyComment").textContent = EMOTIONS[current].note;
  });

  // ---------- emotion tabs ----------
  Object.keys(EMOTIONS).forEach((name, i) => {
    const t = document.createElement("button");
    t.className = "tab" + (i === 0 ? " selected" : "");
    t.textContent = name;
    t.addEventListener("click", () => {
      document.querySelectorAll("#emoTabs .tab").forEach(x => x.classList.remove("selected"));
      t.classList.add("selected");
      current = name;
      $("studyFig").classList.add("dim");   // hide the answer until you've painted
      $("bodyComment").textContent = "";
      redraw();
    });
    $("emoTabs").appendChild(t);
  });

  redraw();
})();
