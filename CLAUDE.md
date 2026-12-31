`index.html` is the single original of the Cath Guide app (it began as the right heart cath calculator). The repository was renamed from `rhc-calculator` to `cath-guide` on 2026-12-30, so the site is now https://camel4792.github.io/cath-guide/. Don't rename it again: each rename breaks the address and any home screen app added from it. Its Claude artifact copy is https://claude.ai/artifact/LStmSR1uSFGm1BrUEXuYmF. Andrew wants the two to always match.

For any change:
1. Pull `main` first, so edits made on GitHub are kept.
2. Edit `index.html`, test it, commit and push to `main`. GitHub Pages publishes from there.
3. Run `python3 build_artifact.py OUTPUT.html` and publish the output to the artifact URL above.

Never edit the artifact copy directly. If the artifact was changed elsewhere, bring that change into `index.html` first.

Andrew uses this as a home screen app on an iPhone with a Dynamic Island. iOS blurs a strip that reaches about 25px below `safe-area-inset-top`, unless a solid, full-width, fixed element of at least 11px sits at the very top (it checks the top centre, 4px down, and a pseudo-element was not enough). `#topbar` is that element; keep it on top and opaque, and put nothing narrower over it. In `display-mode:standalone` the title and tabs are fixed and only the tab panels scroll. Keep it that way.

Structure: a main screen (`#home`) links to sections. `SEC` lists each section and its pages; pages are `#p-<id>` addresses. Page ids must not clash with calculator input ids (`rvs`, `pas`, `sao`...). Data lives in arrays: `WR` wires, `CT` catheters (`CK` marks diagnostic or guide), `MD` doses, `SC` drug scenarios, `VW` waveforms, `ST` stent limits.

Andrew wants: calculator and reference together under RHC calculator; wires with catheters; medications with the contrast limit; mechanical support as its own section; angiographic views as a simple reference, not interactive.

Every dose, size and cutoff needs a source, linked at the bottom of its page. Recheck the dose math against the drug labels after any change to `MD`.

`sw.js` (site only) keeps a copy for use without a signal; it always tries the network first. The main screen search builds its index from the headings and item names on the pages, so new content is found without extra work; `ALSO` adds nicknames. The view drawings come from a small 3D model in the script.

Step-by-step animations share `player`. Bifurcation techniques are in `BF` (parts in `P`, drawn about 10 units to a mm). Closure device animations are in `closure.js`, drawn on a canvas (Andrew asked for realistic and refined): `DV` holds each device's start values, drawing and steps, and a step moves values over time. Check a change to a step against the device's instructions for use. Outside plugs, the lock and the knot must finish centred right over the hole (Andrew asked): `seat` places them, and `bn` bends the end of the tract upright so the tamper, suture and wire follow. Complication animations are in `trouble.js` (`T`, keyed by the names in the complications list), built with the tools `closure.js` shares as `CGA`: the problem first, then the fix. Their captions must say the same as the written steps, which stay above the animation because this page may be opened in an emergency. The artifact holds `closure.js` and `trouble.js` too; publish them after a change.

Every weight box has a kg/lb switch, shared across the app and back to kg on each opening. Add a new weight box to `WB`, build it with `WUB` and read it with `kgv`, which always gives kg. Saved studies hold kg. Height boxes (`HTB`, built with `HUB`, read with `cmv`) have a cm/in switch that works the same way; in the main calculator, read inputs with `base` and set them with `put`, so saved studies always hold cm and kg.

Structural (`tavr`, `tsp`, `teer`, `laao`, `pfo`): valve tables are `S3`, `EV`, `NV` and Watchman sizes are `WM`; check them against the current instructions before changing them. The drawing at the top of the main screen is the coronary model turning through named views; it stops when hidden and with reduced motion.

Pages with tabs change by a left or right swipe. In the home screen app (`app`), page changes are not added to the browser history, on purpose: iOS holds a frozen snapshot over the page after its own back swipe, which felt like a one second freeze. The app does its own left edge swipe (first 32px) with `trail` and `back()`. In a browser, normal history is used; don't set `history.scrollRestoration` to manual, which can make iOS hold the snapshot longer. Going back must land the menu where it was.

Quiz (`quiz`; it must not be called pimp mode): written questions are in `QA` as topic, question, answer, page id, and the question’s first wording (its progress key, so never change that part). Write a question as `the setup || what is being asked`. Andrew found short stems unclear: set the scene, spell out abbreviations, and ask for everything the answer gives. Picture and angle questions are read off the pages, so they follow changes there; `TRC` and `ANG` hold their setups by page heading. When a fact changes on a page, change its `QA` answer too. Progress is in `localStorage['cath-quiz']`, keyed by the question text.

Glossary terms are in `GL`: term, other names, meaning, kind (`GK`), page id or blank. They show up last in the main search. The letter bar (`ga`) sits outside the page panel so it stays fixed. Update the count on the menu tile when adding terms. Write definitions in formal clinical language, as in a cardiology text; Andrew asked for this. Keep them short.

The name on the main screen is Cath Guide, drawn as outlines (`#wm`, the Outfit typeface, light and bold) above a guidewire with a J-tip. The `h1` still holds the name for screen readers.

Menu cards all look the same. The calculator is called RHC calculator and comes first, but in the same style as the rest; the quiz goes last.

The Fick tab (`fick`, boxes `fk_*`) is only output and index, for quick use on rounds. Keep it that short. It must use the same constants and index cutoffs as the full calculator, and it saves nothing. There and in the full calculator, height and weight are ordinary boxes just above BSA, not behind a button; Andrew asked for this. The jump to the next box skips them, so typing goes from blood pressure to BSA.

Advanced hemodynamics for the entered patient (`adv`) sits at the very bottom of the calculator, collapsed. Andrew rarely needs it but wants it there. The Reference tab keeps the formulas and ranges.

3D heart (`heart/`, page `heart`): the first tab under Angiographic views, with Views and Grading beside it; Andrew wanted them combined. It is its own page in a frame, loaded only when opened so the main app stays quick. The Claude artifact holds the same three files under `heart/` (`index.html`, `heart.js`, `three.module.min.js`); after a change, publish those too. `heart.js` is made by `heart/source/build_model.py` from BodyParts3D (CC BY-SA 2.1 Japan; the credit in the page's info button must stay). Angles: LAO and cranial are positive. Vessels are in `V`, views in `W`, left dominant text in `LD` and `LW`. Andrew wants one heart that fades from solid to fluoro, buttons for Both, Left, LAD, Circ and RCA, and room at the bottom for more buttons. On his phone `#topbar` did not stop the iOS blur on this page, so the title sits 20px lower, below the blurred strip, across that whole section (`.h3d`); that way it doesn't jump between tabs.

Root view in the 3D heart (`root`): the model's real aortic root cut open, with catheters engaged. Catheter text is in `CA`; paths come from `heart/source/cath.py` (run after `build_model.py`; it adds `c`, `o` and the arch to `heart.js`). It sets each shape by hand in mm and checks it against the wall; keep every path inside the wall. Green marks where the tube lies on the wall. Keep the text in step with the `CT` notes in Cath Guide. The model has no valve leaflets, and the sinuses aren't distinct enough to label one by one. `heart/source/landmarks.py` (run last) adds the diaphragm; in fluoro the spine and diaphragm show as landmarks for reading the angle, which Andrew asked for.

`more.js` (loaded before the main script, on both copies) holds the pages added on 2026-12-30: `pe`, `dvt`, `leg`, `lpad` (not `pad`, which is the PA diastolic box), `ali`, `anom`, `ano`, `pace`, with their drawings, quiz questions (`CGM.qa`) and glossary terms (`CGM.gl`), which `index.html` adds to `QA` and `GL`. Publish it to the artifact after a change. In `PG` each page is its tab name, the tab it follows and its content; the tab order must match `SEC`, or swiping goes the wrong way. Leg vessels are in `LEG`, anomaly courses in `AN` (axial slice seen from the feet). Andrew chose these topics. He put off radiation safety and CTO strategy, so don't add them until he asks. Contrast premedication belongs under Medications. The two acetylcholine protocols (60 seconds up to 200 mcg, 20 seconds up to 100 mcg) must not be mixed.

3D heart views (`W` in `heart/index.html`): Andrew wants the complete set, always all shown and always in the same order: AP, RAO and LAO, each straight, cranial and caudal, plus left lateral. Name views by angle everywhere; "spider" only in parentheses after LAO caudal. Each view has text for the left (`L`) and right (`R`) system. Patient initials are always capitals, forced as they're typed.

Bifurcation animations are in `bifur.js` (`BF`, about 14 units to a mm; the old `P` parts and `player` are gone). Stents are real strut rings wrapped on a tube (`struts`), silver for the main vessel and gold for the branch, so they open, crush and part around a balloon. Steps use `run` from `closure.js`. Check a changed step against the sources on that page.

IVUS and OCT pictures are in `scans.js` (`OCT`, `IV`). They're drawn, never real scans; Andrew asked for close to real but still a drawing, with one OCT picture per type. Each is made the way the real one forms: brightness `b` and weakening `u` per tissue, so shadows come out by themselves. The words under a picture must match what it shows. Tapping one enlarges it and shows its labels.

The leg anatomy picture is in `leg.js`, drawn like an angiogram (Andrew asked for this): `LEGF.M` holds the named vessels, which `more.js` also uses for tapping, with labels in `LB`. It has bones or subtracted, and an inject button.

All of these files are on both copies; publish the changed ones to the artifact.

Saved copies can be out of step: after an update a device may run a new file beside an older saved one (this broke the stent animations on 2026-12-30: blank red box). So a script must not need something newly added to another existing script. Keep it self-contained, or give the changed file a new name. Test by serving the previous version of each other file.

Picture quizzes are in `quizpix.js` (`CGQ`): reading OCT and IVUS, sizing, which view, which vessel, which view next, and leg vessels. Andrew wants as many realistic pictures as possible. Sizing answers must follow the rules on the IVUS and OCT pages, and each frame is drawn to the size written on it. Angiogram stills are in `quiz/` (L or R, then the view), made from the 3D heart in fluoro; arrow places are in % of the picture, so remake both together. A question's progress key is its last part in `add`; never change it.

`physio.js` adds the index comparison to the top of the Physiology page (`phys`): a running pressure monitor where each index (`IX`) shades the part of the beat it uses. Every number is worked out from the drawn curves by that index's own definition, so change `CASE` settings, never the displayed number. It also adds its own quiz questions and four glossary terms, so count them in the menu tile.
