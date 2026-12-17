# How Do Humans Feel? 💓🧠

An interactive explorable explanation for the [Hack Club Explorables Challenge](https://explorables.hackclub.com/), answering the question **"How do humans experience emotion?"**

**Play it:** https://rajveersanghvi86-afk.github.io/human_emotions/

You take a feeling apart by playing with it:

- **Mood map:** place yourself on the map psychologists use (pleasant ↔ unpleasant, calm ↔ energized).
- **Chapter 1:** you meet a bear. What happens first, the pounding heart or the fear? Watch three classic theories play out.
- **Chapter 2:** put the same racing heart into six situations and see the emotion change. Predict the shaky bridge experiment, and test whether you can feel your own heartbeat.
- **Chapter 3:** snake or stick? A reaction game about the brain's fast "low road" alarm.
- **Chapter 4:** paint where you feel an emotion on a body, then compare with a study of 701 people.
- **Chapter 5:** build a face, then see how the same face changes meaning on a different body.
- **Chapter 6:** zoom in from "bad" to a precise emotion word, and learn why naming feelings helps.

## How it's built

Plain HTML, CSS and JavaScript. No frameworks, no images and no build step. Every drawing is SVG or `<canvas>`, made by code.

| File | What it does |
|---|---|
| `index.html` | All the text and the layout of every chapter |
| `style.css` | Colours, fonts, layout |
| `js/moodmap.js` | The mood map (circumplex) drawing and the draggable map at the top |
| `js/theories.js` | Chapter 1: card ordering and theory animations |
| `js/heartbeat.js` | Chapter 2: situation simulator, bridge prediction, heartbeat test |
| `js/alarm.js` | Chapter 3: snake-or-stick game and the two-roads diagram |
| `js/bodymap.js` | Chapter 4: body painting and the study sketch |
| `js/faces.js` | Chapter 5: face builder and the face-in-context test |
| `js/words.js` | Chapter 6: the emotion word zoom |

Run locally: open `index.html`, or run `python3 -m http.server` in this folder.

## Sources

- Russell (1980), circumplex model of affect; Barrett & Bliss-Moreau, *Affect as a psychological primitive*
- James (1884), Lange (1885), Cannon–Bard, Schachter & Singer (1962): classic theories of emotion
- Dutton & Aron (1974), the suspension bridge study
- Schandry (1981), the heartbeat counting task; Brener & Ring (2016) on its limits
- LeDoux, low road / high road to the amygdala
- Nummenmaa et al. (2014), *Bodily maps of emotions*, PNAS
- Aviezer et al. (2008), *Angry, disgusted, or afraid?*, Psychological Science
- Lieberman et al. (2007), *Putting feelings into words*, Psychological Science
- Barrett: emotional granularity and the theory of constructed emotion
