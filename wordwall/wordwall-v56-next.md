# Wordwall notes

## Play

- [Touch demo](demo.html) for a short round with tap, circle, or keyboard controls.
- [NP ICT Open House](demo.html?edition=np-ict) for five course cards. Each card gives the course code, what students study, and a project idea.
- [Wordwall Studio V7](wordwall-studio-v7.html) for Word Hunt, Just Draw, Symbol Safari, My Words, and the artwork editor.

For a booth, turn on **Exhibit mode** in either demo. The browser enters fullscreen where supported. After 90 seconds without input, the mural returns to its opening layout. **Exit exhibit** stops the timer. Use the [booth checklist](TODO.md) before the event.

The NP course names and codes come from the [AY2027 Joint Polytechnic EAE list](https://eae.polytechnic.edu.sg/eaeStudIns/courses.jsp?poly=NP&wild=). The [NP ICT course guide](https://www.np.edu.sg/docs/default-source/schools-courses2/ict.pdf) covers the courses in more detail. The project ideas are examples for the demo.

## Edit and export

In Studio V7, open **Studio → Art director** to move, resize, rotate, and edit letters. **Remix unlocked** keeps locked elements in place. **Remix artwork** in the Studio menu regenerates the whole layout. Export the project before changing the word bank or composition seed. V7 can reopen V6 project JSON and keep its lettering and placements.

Save an SVG from Just Draw or after finishing a round. The My Words poster includes the three chosen words and the player's marks.

## Verify

Run these commands from the repository root with Chrome or Chromium installed.

```sh
node wordwall/test-demo.cjs
node wordwall/test-wordwall.cjs
```

The demo checks cover the homepage links, tap and circle gestures, keyboard play, the course cards, and the exhibit reset. The Studio checks cover all four modes, six layouts, reduced motion, locks, project files, and SVG downloads. Set `CHROME_BIN` to use a different Chrome executable. Headless testing is complete. The booth touchscreen and physical phone checks are tracked in [TODO.md](TODO.md).

## V5+6 baseline

The [V5+6 HTML](wordwall-studio-v56.html) and its screenshots record the earlier Studio version. It introduced seed-based layout, sampled ink hit-testing, and editing by element. Its overlap warning uses approximate bounds, and the layout can fall back to rows when the packing pass runs out of space. V7 retains those limits, so use the phone checks to decide where tighter spacing or better overlap handling would help.
