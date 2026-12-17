/* ===========================================================
   faces.js: Chapter 5.
   Part 1: build a face with sliders and see what it looks like.
   Part 2: the SAME face in three different body contexts
           (based on Aviezer et al., 2008).
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);

  // ---------- Part 1: face builder ----------
  const sliders = ["fBrow", "fEyes", "fMouth", "fOpen"].map($);

  function guess(b, e, m, o) {
    if (b > 0.35 && e > 0.35 && o > 0.35) return m < -0.1 ? "afraid" : m > 0.3 ? "amazed & happy" : "surprised";
    if (m > 0.35) return o > 0.4 ? "laughing" : "happy";
    if (b < -0.35 && m < 0.15) return o > 0.4 ? "furious" : "angry";
    if (m < -0.35) return b > 0.2 ? "worried / sad" : "sad";
    if (e < -0.5 && b < -0.2) return "suspicious";
    if (e < -0.6) return "sleepy";
    return "neutral";
  }

  function drawFace() {
    const [b, e, m, o] = sliders.map(s => Number(s.value));
    // Eyebrows: "b" moves them up/down; when frowning the inner ends drop.
    const base = 64 - b * 10;
    const inner = base + (b < 0 ? -b * 14 : -b * 5);
    $("bfBrowL").setAttribute("d", `M52 ${base} L86 ${inner}`);
    $("bfBrowR").setAttribute("d", `M148 ${base} L114 ${inner}`);
    // Eyes: taller when wide open
    $("bfEyeL").setAttribute("ry", 9 + e * 6);
    $("bfEyeR").setAttribute("ry", 9 + e * 6);
    // Mouth: corners go up/down; "o" opens it into a filled shape
    const cy = 140 - m * 12;
    const top = 140 + m * 8 - o * 6;
    const bottom = 140 + m * 18 + o * 34;
    $("bfMouth").setAttribute("d", o < 0.05
      ? `M62 ${cy} Q100 ${140 + m * 22} 138 ${cy}`
      : `M62 ${cy} Q100 ${top} 138 ${cy} Q100 ${bottom} 62 ${cy} Z`);
    $("bfMouth").style.fill = o < 0.05 ? "none" : "";
    $("faceGuess").textContent = guess(b, e, m, o);
  }
  sliders.forEach(s => s.addEventListener("input", drawFace));
  drawFace();

  // ---------- Part 2: same face, different body ----------
  // The face: lowered brows, narrowed eyes, wrinkled nose, raised upper lip.
  const FACE = `
    <circle cx="150" cy="85" r="52" class="face-skin"/>
    <path d="M112 70 L140 73 M188 70 L160 73" class="face-line thick"/>
    <ellipse cx="128" cy="84" rx="8" ry="4" class="face-ink"/>
    <ellipse cx="172" cy="84" rx="8" ry="4" class="face-ink"/>
    <path d="M142 96 q 8 -5 16 0 M140 102 q 10 -5 20 0" class="face-line" style="stroke-width:3"/>
    <path d="M124 118 Q150 104 176 118 Q150 126 124 118 Z" class="face-ink"/>`;

  const BODY = `<rect x="110" y="140" width="80" height="120" rx="22" class="face-skin" style="fill:#7d8fd6"/>`;

  // Arms and props for each round
  const SCENES = [
    { prompt: "<b>Round 1:</b> just the face. What is this person feeling?",
      svg: FACE,
      feedback: "The wrinkled nose and raised upper lip are classic signs of <b>disgust</b>. But it's a bit unclear on its own, isn't it?" },
    { prompt: "<b>Round 2:</b> same face, but now they're holding this. What are they feeling?",
      svg: BODY + `
        <path d="M118 160 L70 200" class="face-line" style="stroke-width:16;stroke:#7d8fd6"/>
        <circle cx="66" cy="204" r="10" class="face-skin"/>
        <path d="M60 212 q -12 40 10 60 q 24 10 30 -20 q -4 -30 -24 -40 Z" style="fill:#6b6b5a"/>
        <path d="M50 230 q -8 -8 0 -16 M40 248 q -8 -8 0 -16 M92 228 q 8 -8 0 -16" class="face-line" style="stroke:#7a9a3a;stroke-width:3"/>
        <text x="20" y="290" class="svg-label">rotten food</text>
        <path d="M182 160 L210 230" class="face-line" style="stroke-width:16;stroke:#7d8fd6"/>` + FACE,
      feedback: "Holding something rotten at arm's length, it looks clearly <b>disgusted</b>." },
    { prompt: "<b>Round 3:</b> the <em>exact same face</em>, with a different body. What now?",
      svg: BODY + `
        <path d="M184 158 L226 120 L232 60" class="face-line" style="stroke-width:16;stroke:#7d8fd6"/>
        <rect x="218" y="36" width="28" height="30" rx="8" class="face-skin"/>
        <path d="M116 160 L80 210" class="face-line" style="stroke-width:16;stroke:#7d8fd6"/>
        <rect x="66" y="204" width="26" height="24" rx="8" class="face-skin"/>
        <path d="M250 30 l 10 -10 M256 46 l 14 -2 M238 22 l 2 -14" class="face-line" style="stroke:#d6457a;stroke-width:3"/>` + FACE,
      feedback: "Not a single line of the face changed! In the real study, a disgusted face on an angry body like this was often read as <b>anger</b>." }
  ];
  let round = 0;
  const answers = [];

  function showRound() {
    $("ctxScene").innerHTML = SCENES[round].svg;
    $("ctxPrompt").innerHTML = SCENES[round].prompt;
    $("ctxFeedback").innerHTML = "";
    $("ctxNext").hidden = true;
    document.querySelectorAll("#ctxChoices .btn").forEach(b => { b.disabled = false; b.className = "btn ghost"; });
  }

  document.querySelectorAll("#ctxChoices .btn").forEach(btn => {
    btn.addEventListener("click", () => {
      answers[round] = btn.textContent;
      document.querySelectorAll("#ctxChoices .btn").forEach(b => (b.disabled = true));
      btn.className = "btn selected";
      let fb = "You said <b>" + btn.textContent.toLowerCase() + "</b>. " + SCENES[round].feedback;
      if (round === SCENES.length - 1) {
        fb += "<br><br>Your answers: " + answers.map((a, i) => "round " + (i + 1) + " → " + a.toLowerCase()).join(", ") + ".";
        $("ctxNext").textContent = "Try again";
      } else {
        $("ctxNext").textContent = "Next round →";
      }
      $("ctxFeedback").innerHTML = fb;
      $("ctxNext").hidden = false;
    });
  });

  $("ctxNext").addEventListener("click", () => {
    round = (round + 1) % SCENES.length;
    showRound();
  });
  showRound();
})();
