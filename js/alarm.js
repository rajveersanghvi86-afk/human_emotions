/* ===========================================================
   alarm.js: Chapter 3, "Snake or stick?" + the two roads diagram.
   A shape flashes on a path. The body-alarm bar jumps straight away
   (like the fast "low road"), and only calms down once YOU decide it
   was a stick (like the slower "high road" through the cortex).
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const canvas = $("pathCanvas"), g = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const bar = $("alarmBar"), comment = $("alarmComment");
  const btnSnake = $("ansSnake"), btnStick = $("ansStick");

  let alarm = 0;            // 0..1, how loud the body alarm is
  let calmDown = 0.004;     // how fast the alarm fades each frame
  let rounds = [], round = -1, shownAt = 0, waiting = false, results = [];

  // ---------- drawing ----------
  function drawScene() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#cfe3b6"; g.fillRect(0, 0, W, H);            // grass
    g.fillStyle = "#e6d3ad";                                       // path
    g.beginPath(); g.moveTo(330, 0); g.lineTo(470, 0); g.lineTo(700, H); g.lineTo(100, H); g.fill();
    g.fillStyle = "#9bbf7a";                                       // little grass tufts
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % W, y = (i * 53) % H;
      if (x > 120 && x < 680) continue;
      g.fillRect(x, y, 3, 10);
    }
  }

  // A snake: smooth S-shaped body, getting thinner, with a head and pattern.
  function drawSnake(x0, y0) {
    g.lineCap = "round";
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      pts.push([x0 + t * 240, y0 + Math.sin(t * Math.PI * 2.4) * 22]);
    }
    for (let i = 1; i < pts.length; i++) {
      g.strokeStyle = i % 6 < 3 ? "#6b5a2e" : "#8a7840";
      g.lineWidth = 6 + 10 * (1 - Math.abs(i / 60 - 0.6));
      g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke();
    }
    const [hx, hy] = pts[pts.length - 1];
    g.fillStyle = "#6b5a2e";
    g.beginPath(); g.ellipse(hx + 8, hy, 14, 9, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#111"; g.beginPath(); g.arc(hx + 13, hy - 3, 2, 0, Math.PI * 2); g.fill();
  }

  // A stick: gently bent, with knots and little broken twigs.
  function drawStick(x0, y0) {
    g.lineCap = "round";
    g.strokeStyle = "#7a5f33";
    g.lineWidth = 12;
    g.beginPath(); g.moveTo(x0, y0 + 10);
    g.quadraticCurveTo(x0 + 120, y0 - 25, x0 + 250, y0 + 5);
    g.stroke();
    g.lineWidth = 5;
    [[0.3, -1], [0.55, 1], [0.8, -1]].forEach(([t, s]) => {
      const x = x0 + t * 250, y = y0 + 10 - Math.sin(t * Math.PI) * 18;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y + s * 20); g.stroke();
    });
    g.fillStyle = "#5c4523";
    [0.2, 0.65].forEach(t => { g.beginPath(); g.arc(x0 + t * 250, y0 + 10 - Math.sin(t * Math.PI) * 18, 5, 0, Math.PI * 2); g.fill(); });
  }

  function drawMessage(text) {
    g.fillStyle = "rgba(34,29,58,0.75)";
    g.font = "bold 22px 'Atkinson Hyperlegible', sans-serif";
    g.textAlign = "center";
    g.fillText(text, W / 2, 40);
  }

  // ---------- the game ----------
  function nextRound() {
    round++;
    drawScene();
    if (round >= rounds.length) return finish();
    drawMessage("Round " + (round + 1) + " of " + rounds.length + ": watch the path…");
    btnSnake.disabled = btnStick.disabled = true;
    // wait a random time so you can't predict it
    setTimeout(() => {
      drawScene();
      const x = 260 + Math.random() * 60, y = 140 + Math.random() * 40;
      rounds[round] === "snake" ? drawSnake(x, y) : drawStick(x, y);
      shownAt = performance.now();
      waiting = true;
      btnSnake.disabled = btnStick.disabled = false;
      alarm = 0.92;       // the FAST alarm: jumps for any long curvy thing
      calmDown = 0;       // and stays up until you decide
      setTimeout(() => { if (waiting) drawScene(); }, 350); // the flash is only 0.35 s long
    }, 900 + Math.random() * 1400);
  }

  function answer(guess) {
    if (!waiting) return;
    waiting = false;
    const rt = Math.round(performance.now() - shownAt);
    const truth = rounds[round];
    results.push({ rt, correct: guess === truth });
    btnSnake.disabled = btnStick.disabled = true;
    // the SLOW, careful system now gets to update the alarm
    calmDown = truth === "stick" ? 0.03 : 0.006;
    comment.textContent = (guess === truth ? "✓ " : "✗ ") +
      "It was a " + truth + ". You took " + rt + " ms to decide. " +
      (truth === "stick" ? "Watch the alarm drop once the stick is recognised." : "Good thing the alarm went off!");
    setTimeout(nextRound, 1500);
  }

  function finish() {
    const avg = Math.round(results.reduce((s, r) => s + r.rt, 0) / results.length);
    const right = results.filter(r => r.correct).length;
    drawMessage("Done! " + right + "/" + results.length + " correct");
    comment.textContent = "Average decision time: " + avg + " ms. But notice: the alarm bar jumped the instant anything appeared, before you'd decided anything, even for the sticks.";
    $("startAlarm").disabled = false;
  }

  $("startAlarm").addEventListener("click", () => {
    // 3 snakes + 3 sticks in a random order
    rounds = ["snake", "snake", "snake", "stick", "stick", "stick"].sort(() => Math.random() - 0.5);
    round = -1; results = [];
    $("startAlarm").disabled = true;
    comment.textContent = "";
    nextRound();
  });
  btnSnake.addEventListener("click", () => answer("snake"));
  btnStick.addEventListener("click", () => answer("stick"));
  document.addEventListener("keydown", e => {
    if (e.key === "s" || e.key === "S") answer("snake");
    if (e.key === "t" || e.key === "T") answer("stick");
  });

  // alarm bar animation
  function loop() {
    alarm = Math.max(0, alarm - calmDown);
    if (calmDown === 0 && !waiting) calmDown = 0.004;
    bar.style.width = (alarm * 100).toFixed(1) + "%";
    requestAnimationFrame(loop);
  }
  loop();
  drawScene();
  drawMessage("Press Start when you're ready");

  // ---------- the two roads diagram ----------
  // Move a dot along one or more SVG paths, one after another.
  function travel(dot, paths, msPerPath, pauses, done) {
    let i = 0;
    function leg() {
      if (i >= paths.length) return done && done();
      const p = document.getElementById(paths[i]);
      const len = p.getTotalLength();
      const start = performance.now();
      const dur = msPerPath[i];
      (function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const pt = p.getPointAtLength(t * len);
        dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y);
        if (t < 1) requestAnimationFrame(step);
        else { i++; setTimeout(leg, pauses[i - 1] || 0); }
      })(start);
    }
    leg();
  }

  $("playRoads").addEventListener("click", () => {
    const rc = $("roadsComment");
    rc.textContent = "Signal leaves the eyes…";
    const low = $("pulseLow"), high = $("pulseHigh");
    travel(low, ["roadIn", "roadLow"], [400, 500], [0], () => {
      rc.textContent = "Low road arrives first: ALARM! Heart speeds up, you jump.";
    });
    // the high road takes a detour through the cortex and "thinks" there for a moment
    travel(high, ["roadIn", "roadHigh1", "roadHigh2"], [400, 600, 900], [0, 900], () => {
      rc.textContent = "High road arrives later with the details: \"It's just a stick.\" The alarm is called off.";
    });
  });
})();
