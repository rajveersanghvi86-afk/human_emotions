/* ===========================================================
   theories.js: Chapter 1, "You meet a bear".
   Part 1: the visitor puts three events in order.
   Part 2: animated diagrams of three classic theories.
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);

  // ---------- Part 1: put the cards in order ----------
  const LABELS = { see: "You see the bear", body: "Your heart pounds", feel: "You feel afraid" };
  let order = [];

  document.querySelectorAll("#orderCards .pick").forEach(card => {
    card.addEventListener("click", () => {
      order.push(card.dataset.step);
      card.disabled = true;
      const li = document.createElement("li");
      li.textContent = LABELS[card.dataset.step];
      $("orderOut").appendChild(li);
      if (order.length === 3) judge();
    });
  });

  function judge() {
    const key = order.join(",");
    let msg;
    if (order[0] !== "see") {
      msg = "Hmm, you'd have to notice the bear before anything else happens! But your brain can react before you're fully aware of it (see Chapter 3).";
    } else if (key === "see,feel,body") {
      msg = "That's what most people pick: fear makes your heart pound. It's common sense… but in 1884 William James argued it's the other way round!";
    } else {
      msg = "Interesting! That's the order the James–Lange theory predicts: the body reacts first, and the feeling comes from noticing your body.";
    }
    $("orderComment").textContent = msg;
  }

  $("orderReset").addEventListener("click", () => {
    order = [];
    $("orderOut").innerHTML = "";
    $("orderComment").textContent = "";
    document.querySelectorAll("#orderCards .pick").forEach(c => (c.disabled = false));
  });

  // ---------- Part 2: theory diagrams ----------
  // Each theory = a list of "steps". Every step is a list of boxes that light
  // up at the same time (Cannon–Bard has two boxes lighting together).
  const THEORIES = {
    jl: {
      steps: [["See the bear"], ["Heart pounds, legs shake"], ["You notice your body → feel fear"]],
      text: "<b>James–Lange:</b> your body reacts first. The feeling of fear <em>is</em> your brain noticing the pounding heart and shaking legs. \"We feel afraid because we tremble.\""
    },
    cb: {
      steps: [["See the bear"], ["Heart pounds", "Feel fear"]],
      text: "<b>Cannon–Bard:</b> Walter Cannon and Philip Bard pointed out that a racing heart happens with many emotions (and with exercise!), so it can't tell you <em>which</em> emotion you feel. They proposed the body reaction and the feeling happen <b>at the same time</b>, separately."
    },
    ss: {
      steps: [["See the bear"], ["Heart pounds"], ["Brain checks the situation: \"there's a bear!\""], ["Label it: fear"]],
      text: "<b>Two-factor (Schachter–Singer):</b> your body produces general arousal, and your brain <b>labels</b> it using the situation. Same arousal + different situation = different emotion. Try it in Chapter 2."
    }
  };
  let current = "jl";
  let timers = [];

  function render() {
    const flow = $("flow");
    flow.innerHTML = "";
    THEORIES[current].steps.forEach((step, i) => {
      if (i > 0) {
        const arrow = document.createElement("div");
        arrow.className = "arrow";
        arrow.textContent = "→";
        flow.appendChild(arrow);
      }
      const group = document.createElement("div");
      group.className = step.length > 1 ? "node-group node stack" : "node-group";
      if (step.length > 1) { group.style.background = "transparent"; group.style.border = "none"; group.style.padding = "0"; }
      step.forEach(label => {
        const n = document.createElement("div");
        n.className = "node";
        n.textContent = label;
        group.appendChild(n);
      });
      flow.appendChild(group);
    });
    $("theoryText").innerHTML = THEORIES[current].text;
  }

  // Light up each step one after the other
  function play() {
    timers.forEach(clearTimeout);
    const groups = [...document.querySelectorAll("#flow .node-group")];
    document.querySelectorAll("#flow .node").forEach(n => n.classList.remove("lit"));
    groups.forEach((grp, i) => {
      timers.push(setTimeout(() => {
        grp.querySelectorAll(".node").forEach(n => n.classList.add("lit"));
        if (!grp.querySelectorAll(".node").length) grp.classList.add("lit");
      }, 300 + i * 900));
    });
  }

  document.querySelectorAll("#theoryTabs .tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#theoryTabs .tab").forEach(t => t.classList.remove("selected"));
      tab.classList.add("selected");
      current = tab.dataset.t;
      render();
      play();
    });
  });
  $("playTheory").addEventListener("click", play);
  render();
})();
