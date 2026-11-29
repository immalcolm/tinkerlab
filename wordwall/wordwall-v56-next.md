# Wordwall Studio continuation brief

## Touch demos

Play the [general touch demo](demo.html) or the [NP ICT Open House edition](demo.html?edition=np-ict) from the TinkerLab homepage. The demo board uses spaced-out lettering, large tap targets, a circle gesture, keyboard controls, a rotating hint, and a reshuffled round on replay. Choose **Open Wordwall Studio** in the general demo for the full authoring tools.

For a walk-up display, select **Exhibit mode**. It requests fullscreen where supported and restores the opening mural after 90 seconds without input. Select **Exit exhibit** to stop the timer. Use the touch demo without setup on the local site. The course cards work offline, and the linked NP course guide needs a connection.

The NP edition uses five action words to introduce four diplomas and the Common ICT Programme. Course names and codes match the [AY2027 Joint Polytechnic EAE list](https://eae.polytechnic.edu.sg/eaeStudIns/courses.jsp?poly=NP&wild=). Descriptions draw on the [NP ICT course guide](https://www.np.edu.sg/docs/default-source/schools-courses2/ict.pdf). The project ideas on the cards are prompts for visitors to discuss.

Run `node wordwall/test-demo.cjs` for automated headless checks. Before using the demo at an event, try loose loops and the idle handover on the actual touchscreen.

## V7 mobile prototype

Open [Wordwall Studio V7](wordwall-studio-v7.html) directly in a browser. It runs offline in a single file. The V5+6 HTML and screenshots are available for comparison.

The opening Word Hunt leads with an instruction next to its targets and an example loop that disappears when the player starts drawing. Studio contains the artwork controls, and the ink button opens the palette. The default mural gives Shine, Love, and Together individually drawn letterforms and places them at three heights. Each discovery leaves the original loop and a highlight in the same ink. Safari doodles react individually. A completed round opens the poster view, and the My Words download includes the three choices and their original marks.

Use **Studio → Art director → Remix unlocked** to keep locked placements. **Studio → Remix artwork** generates a new composition. V7 imports V6 projects and preserves their lettering and authored placements. Save SVG works in Just Draw and from the finished poster.

### First milestone

Make one Word Hunt round feel great on a phone. Ask a few first-time players to try it without coaching and observe whether they can begin, circle one word successfully, distinguish the playable doodles, and want to find another word. Try a loose loop near a closely spaced neighbour, then try a stylus. Compare the default mural and five remixes at phone size, checking that every target is present, readable, and has room for a finger-drawn loop.

Run `node wordwall/test-wordwall.cjs` from the repository root for the Chromium checks. The script exercises all four modes, same-colour ink, the first-visit loop, reduced motion, six seeds, SVG downloads, V6/V7 project import, and editor locks. Set `CHROME_BIN` to use a custom browser executable. Real-phone, stylus, and first-time-player observations are still pending.

## V5+6 baseline
Open `wordwall-studio-v56.html` in a desktop browser or serve this folder with `python -m http.server 8080` and visit the app at localhost. No backend or network assets are required. Use Art director to select elements, drag, resize, rotate, edit a letter's variant/lift/tilt, lock, remix unlocked, and export/import the project. Click Done to return to gameplay (starts a fresh round). Save SVG in Just Draw or on completion. Export project before changing the word bank or global seed. The main Remix art button intentionally regenerates all positions; use Remix unlocked in the editor to preserve locks.

## Implementation notes
- V3.4 preserved in baseline. V5+6 adds seeded coarse ink-mask packing, decorative punctuation, sampled ink hit testing and an ink echo animation that shares the gesture colour.
- Non-destructive element transforms are stored by semantic ID, including letter overrides and layer order. Locks are respected by the editor's unlocked remix. Overlap warning is approximate. The initial mask layout can fall back to bands if no layout fits.
- The original glyph library and font build script are from V3.4. Letter-level art direction is not a full font editor. Do not treat this as a finished professional typeface or an exact reproduction of the reference art.
- Desktop Chromium smoke tests using injected HTML: initial render, mouse lasso, selection colour, editor rotation, lock/undo/redo, letter variant, drag, locked remix, simulated storage restoration, drawing/undo, configuration preview. Symbol and self modes tested with synthetic geometry. Mobile viewport captured, not physical touchscreen validated. Browser navigation was restricted in this test environment; native file opening/localStorage and import/export downloads need manual verification. The original smoke-test scripts are unavailable in this folder.

## Later milestones
Use the phone observations to choose the next changes. Preserve all four experiences, the same-colour gesture invariant, editor locks, project JSON, and SVG exports. Capture visual and behavioural regression tests before restructuring the application.

1. Elevate the artwork: independently design more original letter alternatives, improve optical kerning, uneven baselines and marker weight, use larger hero words and naturally embedded doodles. Avoid tracing the signed reference artwork. Improve coarse mask packing into a stroke-aware multi-pass optimiser with spatial indexing, measured collision clearance, adaptive whitespace filling, and accurate lasso targets. Compare seed layouts against the original artwork reference when that asset is available. Do not silently omit target words.
2. Complete Art Director: true ink overlap warnings, direct transform handles, snapping, keyboard editing, zoom/pan, letter width and position controls, add/delete/replace elements, doodle editor, project schema validation, robust locks and editor history. Keep authoring geometry aligned with artwork and gesture coordinates. Add deterministic project serialization and import/export tests. Verify edit/reset behavior and persistence in normal browsers.
3. Refine ink feedback and symbol reactions based on playtesting. Keep optional sound, reduced-motion support, and the gesture’s original colour.
4. Incrementally extract modules into React/TypeScript/Vite only after regression coverage, add an offline PWA and kiosk mode. Test mouse, actual touch, stylus, orientation changes, 4K and long-running sessions. Keep the public experience artwork-first. No authentication, subscriptions or backend required for this milestone.
5. Expand experiences only once the art and touch experience meet the agreed benchmark. Report implemented versus proposed features, test evidence, and remaining limitations. Do not claim production readiness without hardware tests.
