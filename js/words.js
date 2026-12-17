/* ===========================================================
   words.js: Chapter 6, zooming in on "bad".
   A small tree of emotion words. Each click goes one level deeper,
   from vague ("bad") to specific ("frustrated").
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);

  // Each word has either children (more specific words) or a meaning.
  const TREE = {
    bad: { children: ["worked up", "low"], meaning: "\"Bad\" is just the left side of the mood map: unpleasant. It doesn't say much more. Zoom in!" },
    "worked up": { children: ["angry", "afraid", "anxious", "frustrated", "embarrassed"], meaning: "Unpleasant + energized: the top-left of the mood map. Which one is it, exactly?" },
    low: { children: ["sad", "lonely", "disappointed", "guilty", "just tired or hungry?"], meaning: "Unpleasant + low energy: the bottom-left of the mood map. Which one is it, exactly?" },
    angry: { meaning: "Something feels unfair, or someone crossed a line. It points you towards standing up for yourself, calmly if you can." },
    afraid: { meaning: "Something seems dangerous right now. It points you towards getting safe." },
    anxious: { meaning: "You're worried about something that <em>might</em> happen. It points you towards planning or preparing." },
    frustrated: { meaning: "Something is blocking a goal. It points you towards trying a different way, or taking a break." },
    embarrassed: { meaning: "You feel others saw you mess up. It points you towards remembering that people forget faster than you think." },
    sad: { meaning: "You lost something or someone that mattered. It points you towards comfort, time and people you trust." },
    lonely: { meaning: "You're missing connection. It points you towards reaching out to someone." },
    disappointed: { meaning: "Something didn't turn out how you hoped. It points you towards adjusting your plan and trying again." },
    guilty: { meaning: "You think you did something wrong. It points you towards apologising or making it right." },
    "just tired or hungry?": { meaning: "Sometimes \"bad\" isn't an emotion at all! Lisa Feldman Barrett warns that not every body feeling is an emotion. Tiredness can come from being dehydrated, for example. Maybe you need a snack, water or sleep." }
  };

  let trail = [];

  function show(word) {
    trail.push(word);
    $("wordTrail").textContent = trail.join("  →  ");
    $("wordMeaning").innerHTML = TREE[word].meaning;
    const box = $("wordChoices");
    box.innerHTML = "";
    if (TREE[word].children) {
      TREE[word].children.forEach(child => {
        const b = document.createElement("button");
        b.className = "word";
        b.textContent = child;
        b.addEventListener("click", () => show(child));
        box.appendChild(b);
      });
    } else {
      const b = document.createElement("span");
      b.className = "word final";
      b.textContent = word;
      box.appendChild(b);
    }
  }

  $("wordReset").addEventListener("click", () => { trail = []; show("bad"); });
  show("bad");
})();
