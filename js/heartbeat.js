/* ===========================================================
   heartbeat.js: Chapter 2.
   1. Same heartbeat in different situations → different emotion.
   2. The shaky bridge prediction.
   3. The heartbeat counting test (interoception).
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);

  // ---------- 1. Context simulator ----------
  // valence: how good/bad the situation is (-1..1).
  // labels: what the brain calls the feeling at [low, medium, high] arousal.
  const CONTEXTS = [
    { name: "🎢 On a roller coaster with friends", valence: 0.65,
      labels: ["bored (slow ride?)", "having fun", "THRILLED"],
      why: "Same pounding heart, but the situation is safe and fun, so your brain reads it as thrill." },
    { name: "🌑 Dark alley, footsteps behind you", valence: -0.7,
      labels: ["a bit wary", "uneasy", "TERRIFIED"],
      why: "Possible danger + racing heart = fear. Your brain treats the arousal as a warning." },
    { name: "📝 Waiting outside the exam hall", valence: -0.35,
      labels: ["calm and ready", "nervous", "ANXIOUS"],
      why: "Something important and uncertain is coming. The arousal gets labelled as worry." },
    { name: "🏆 Walking up to receive a prize", valence: 0.8,
      labels: ["content", "happy", "OVERJOYED"],
      why: "A great moment + high arousal = excitement and pride." },
    { name: "😤 Someone pushes in front of you in a queue", valence: -0.75,
      labels: ["slightly irritated", "annoyed", "FURIOUS"],
      why: "Unfair treatment + racing heart = anger." },
    { name: "🏃 You just finished a sprint", valence: 0,
      labels: ["just your body", "just your body", "just your body"],
      why: "No emotion here! Your brain knows exactly why your heart is pounding (you ran), so it doesn't need to explain it as a feeling." }
  ];
  let chosen = null;
  const bpmInput = $("bpm");

  // Turn beats per minute into arousal from -1 (calm) to +1 (very energized)
  const arousalOf = bpm => Math.max(-0.9, Math.min(0.9, (bpm - 95) / 55));

  function update() {
    const bpm = Number(bpmInput.value);
    $("bpmValue").textContent = bpm;
    const map = $("ctxMap");
    if (!chosen) { MoodMap.draw(map, null, { fontSize: 11, pad: 26 }); return; }
    const a = arousalOf(bpm);
    const level = a < -0.2 ? 0 : a < 0.45 ? 1 : 2;
    $("ctxLabel").textContent = chosen.labels[level];
    $("ctxWhy").textContent = chosen.why;
    const sprint = chosen.valence === 0;
    MoodMap.draw(map, sprint ? null : { v: chosen.valence, a }, { fontSize: 11, pad: 26, dotSize: 10 });
  }

  CONTEXTS.forEach(c => {
    const b = document.createElement("button");
    b.className = "btn ghost";
    b.textContent = c.name;
    b.addEventListener("click", () => {
      document.querySelectorAll("#contexts .btn").forEach(x => x.classList.remove("selected"));
      b.classList.add("selected");
      chosen = c;
      update();
    });
    $("contexts").appendChild(b);
  });
  bpmInput.addEventListener("input", update);

  // Make the heart beat at the chosen speed
  const heart = $("heart");
  let lastBeat = 0;
  function beatLoop(now) {
    const interval = 60000 / Number(bpmInput.value);
    if (now - lastBeat > interval) {
      heart.classList.remove("beat");
      void heart.getBoundingClientRect(); // restart the CSS animation
      heart.classList.add("beat");
      lastBeat = now;
    }
    requestAnimationFrame(beatLoop);
  }
  requestAnimationFrame(beatLoop);
  if (document.fonts) document.fonts.ready.then(update);
  update();

  // ---------- 2. The shaky bridge ----------
  document.querySelectorAll("#bridgeBox [data-b]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#bridgeBox [data-b]").forEach(b => {
        b.classList.remove("right", "wrong");
        if (b.dataset.b === "shaky") b.classList.add("right");
      });
      if (btn.dataset.b !== "shaky") btn.classList.add("wrong");
      $("bridgeResult").innerHTML =
        (btn.dataset.b === "shaky" ? "<b>Yes!</b> " : "<b>Surprise!</b> ") +
        "About half of the men from the wobbly bridge called her, but only one or two from the solid bridge did. " +
        "The researchers' explanation: the men's hearts were still pounding from the scary bridge, and their brains " +
        "<em>misread</em> that arousal as attraction to the woman. <br><br>" +
        "<b>Be a good scientist, though:</b> the researchers never actually measured the men's heart rates, and later " +
        "scientists who re-analysed the study found weaknesses in it. It's a famous, fun result, not a final answer.";
    });
  });

  // ---------- 3. Heartbeat counting test ----------
  const timerEl = $("hbTimer");
  let ticking = null;

  // Count down from 30, then call done()
  function countdown(done) {
    let left = 30;
    timerEl.textContent = left;
    timerEl.classList.add("running");
    clearInterval(ticking);
    ticking = setInterval(() => {
      left--;
      timerEl.textContent = left;
      if (left <= 0) {
        clearInterval(ticking);
        timerEl.classList.remove("running");
        timerEl.textContent = "Stop!";
        done();
      }
    }, 1000);
  }

  $("hbStart1").addEventListener("click", () => {
    $("hbStart1").disabled = true;
    $("hbResult").textContent = "Count the beats you feel… stay still.";
    countdown(() => {
      $("hbResult").textContent = "Type how many beats you felt, then measure your real pulse.";
      $("hbStart2").disabled = false;
    });
  });

  $("hbStart2").addEventListener("click", () => {
    $("hbStart2").disabled = true;
    $("hbResult").textContent = "Fingers on your wrist or neck. Count every beat!";
    countdown(() => {
      $("hbReal").disabled = false;
      $("hbScore").disabled = false;
      $("hbResult").textContent = "Type your real pulse count and press 'Show my score'.";
    });
  });

  $("hbScore").addEventListener("click", () => {
    const felt = Number($("hbFelt").value), real = Number($("hbReal").value);
    if (!real) { $("hbResult").textContent = "Type your real pulse count first."; return; }
    // Schandry-style score: 1 − |real − felt| / real (1.0 = perfect)
    const score = Math.max(0, 1 - Math.abs(real - felt) / real);
    const pct = Math.round(score * 100);
    let msg = `Your heartbeat-sensing score: ${pct}%. `;
    if (pct >= 85) msg += "Impressive! You're tuned in to your body's signals.";
    else if (pct >= 60) msg += "Pretty normal. Most people miss quite a few beats.";
    else msg += "That's common! Lots of people only feel some of their heartbeats while sitting still.";
    msg += " (Your heart rate was about " + real * 2 + " beats per minute.)";
    $("hbResult").textContent = msg;
  });
})();
