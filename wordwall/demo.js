// SVG centerlines from Wordwall Studio.
const glyphs = {
  A: [.73, "M0 1 L.35 0 L.72 1 M.14 .65 L.58 .65"],
  B: [.66, "M0 1 L0 0 Q.66 -.04 .55 .25 Q.51 .47 0 .48 Q.72 .41 .65 .76 Q.6 1 0 1"],
  C: [.72, "M.69 .13 C.11 -.3 -.21 .63 .16 .9 Q.39 1.12 .7 .87"],
  D: [.7, "M0 1 L0 0 Q.85 -.04 .7 .57 Q.65 1 0 1"],
  E: [.59, "M.57 0 L0 .02 L0 .98 L.58 1 M0 .48 L.48 .46"],
  F: [.59, "M0 1 L0 .02 L.58 0 M0 .49 L.49 .47"],
  G: [.72, "M.69 .15 C.1 -.27 -.2 .75 .28 .98 Q.7 1.1 .72 .66 L.72 .51 L.39 .51"],
  H: [.69, "M0 0 L0 1 M.69 0 L.69 1 M0 .48 L.69 .48"],
  I: [.27, "M.13 0 L.13 1"],
  J: [.56, "M.55 0 L.55 .72 Q.49 1.18 .03 .91 L0 .75"],
  K: [.67, "M0 0 L0 1 M.65 0 L0 .53 L.66 1"],
  L: [.59, "M0 0 L0 1 L.58 .98"],
  M: [.89, "M0 1 L0 0 L.44 .63 L.88 0 L.88 1"],
  N: [.73, "M0 1 L0 0 L.72 1 L.72 0"],
  O: [.72, "M.36 0 C-.12 -.03 -.12 .99 .36 1 C.84 1.01 .85 -.02 .36 0Z"],
  P: [.63, "M0 1 L0 0 Q.78 -.07 .62 .35 Q.5 .55 0 .51"],
  Q: [.72, "M.36 0 C-.12 -.03 -.12 .99 .36 1 C.84 1.01 .85 -.02 .36 0Z M.44 .76 L.78 1.06"],
  R: [.66, "M0 1 L0 0 Q.78 -.07 .62 .35 Q.5 .55 0 .51 L.66 1"],
  S: [.65, "M.62 .13 Q.17 -.19 .03 .22 Q-.04 .42 .33 .5 Q.78 .61 .59 .88 Q.37 1.12 0 .9"],
  T: [.73, "M0 0 L.72 0 M.36 0 L.36 1"],
  U: [.7, "M0 0 L0 .66 Q.04 1 .35 1 Q.68 1 .7 .66 L.7 0"],
  V: [.72, "M0 0 L.36 1 L.72 0"],
  W: [.92, "M0 0 L.18 1 L.46 .41 L.72 1 L.92 0"],
  X: [.66, "M0 0 L.66 1 M.66 0 L0 1"],
  Y: [.72, "M0 0 L.36 .5 L.72 0 M.36 .5 L.36 1"],
  Z: [.65, "M0 0 L.65 0 L0 1 L.65 1"],
};

const inkColors = ['#282439', '#8c302d', '#3f326c', '#17564e'];
const markerColors = ['#a03523', '#437042', '#7747a6', '#2a6991', '#a34172'];
const courses = {
  BUILD: {
    code: 'N54', title: 'Diploma in Information Technology',
    description: 'Develop digital products and explore areas such as software engineering, immersive media and AI solutioning.',
    example: 'Design an app that helps students find quiet places to study on campus.',
  },
  MODEL: {
    code: 'N81', title: 'Diploma in Applied AI & Analytics',
    description: 'Use data analytics and machine learning to answer questions and build AI solutions.',
    example: 'Use past cafeteria sales to estimate how much food to prepare tomorrow.',
  },
  DEFEND: {
    code: 'N94', title: 'Diploma in Cybersecurity & Digital Forensics',
    description: 'Learn to protect digital systems and examine evidence when a security incident occurs.',
    example: 'Work through a fictional incident timeline and decide what evidence to save.',
  },
  CHECK: {
    code: 'N16', title: 'Diploma in Computing with Law',
    description: 'Combine computing with legal and compliance concepts to build tools for people working with rules and documents.',
    example: 'Sketch a tool that helps a club check whether its event forms are complete.',
  },
  EXPLORE: {
    code: 'N98', title: 'Common ICT Programme',
    description: 'Try ICT foundations in your first semester before choosing one of the four ICT diplomas.',
    example: 'Which would you try first: building an app, exploring data, investigating an incident, or designing a LegalTech tool?',
  },
};

const edition = new URLSearchParams(location.search).get('edition') === 'np-ict';
const targets = edition ? Object.keys(courses) : ['WONDER', 'MAKE', 'GLOW', 'PLAY'];
const openingWords = edition
  ? ['BUILD','LOGIC','MODEL','CODE','DEFEND','CLOUD','TRACE','CHECK','IDEA','DATA','EXPLORE','PIXEL']
  : ['WONDER','INK','MAKE','DREAM','GLOW','DOT','WISH','PLAY','BRAVE','BLOOM','KIND','JOY'];
const placements = [
  [19,15,26,-6], [53,14,19,5], [82,16,24,-4],
  [17,37,22,3], [51,36,31,-4], [82,37,23,5],
  [18,60,25,-3], [51,61,26,5], [83,60,22,-5],
  [18,83,19,5], [51,83,31,-4], [80,83,21,4],
];

const $ = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
const wall = $('wall');
const ink = $('ink');
const words = $('words');
const card = $('reveal');
const found = new Set();
const wordButtons = new Map();
let stroke = null;
let hintWord = null;
let idleTimer;
let exhibit = false;

function svgElement(tag, attributes) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function lettering(word, variant) {
  let x = .12;
  const paths = Array.from(word, (letter, index) => {
    const [width, path] = glyphs[letter];
    const angle = [-6, 3, -2, 5, -4, 2, 0][(index + variant) % 7];
    const lift = (index % 3 - 1) * .045;
    const node = svgElement('path', {
      d: path, transform: `translate(${x} ${.14 + lift}) rotate(${angle} .3 .5)`,
      'stroke-width': (variant % 4 === 1 ? .096 : .128) + lift * .32,
    });
    x += width + .14;
    return node;
  });
  const svg = svgElement('svg', {
    viewBox: `0 0 ${x} 1.31`, 'aria-hidden': 'true',
    fill: 'none', stroke: 'currentColor',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  });
  svg.append(...paths);
  return svg;
}

function render(nextWords) {
  words.replaceChildren();
  wordButtons.clear();
  nextWords.forEach((word, index) => {
    const [x, y, width, tilt] = placements[index];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word';
    button.dataset.word = word;
    button.setAttribute('aria-label', word.toLowerCase());
    button.style.setProperty('--x', x + '%');
    button.style.setProperty('--y', y + '%');
    button.style.setProperty('--width', width + '%');
    button.style.setProperty('--tilt', tilt + 'deg');
    button.style.setProperty('--word-ink', inkColors[index % inkColors.length]);
    button.append(lettering(word, index));
    button.addEventListener('click', () => select(word));
    wordButtons.set(word, button);
    words.append(button);
  });
}

function updateProgress() {
  $('progress').textContent = `${found.size} of ${targets.length}`;
  $('targets').replaceChildren(...targets.map(word => {
    const item = document.createElement('li');
    item.classList.toggle('found', found.has(word));
    item.textContent = found.has(word) ? word.toLowerCase() + ' ✓' : word.toLowerCase();
    return item;
  }));
  const complete = found.size === targets.length;
  $('hint').disabled = complete;
  $('reset').textContent = complete ? 'Play again' : 'Start over';
}

function clearHint() {
  if (hintWord) wordButtons.get(hintWord).classList.remove('is-hinted');
  hintWord = null;
}

function revealCourse(word) {
  const { code, title, description, example } = courses[word];
  $('reveal-meta').textContent = `${word.toLowerCase()} · ${code}`;
  $('reveal-title').textContent = title;
  $('reveal-description').textContent = description;
  $('reveal-example').textContent = example;
  $('course-link').href = 'https://www.np.edu.sg/docs/default-source/schools-courses2/ict.pdf';
  wordButtons.get(word).focus({ preventScroll: true });
  card.showModal();
}

function select(word, trace) {
  if (!targets.includes(word)) {
    $('feedback').textContent = `Try one of the words on your list.`;
    return;
  }

  if (!found.has(word)) {
    const marker = markerColors[found.size];
    found.add(word);
    const button = wordButtons.get(word);
    button.style.setProperty('--swipe', marker);
    button.classList.add('is-found');
    button.setAttribute('aria-label', `${word.toLowerCase()}, found`);
    clearHint();
    if (trace) {
      trace.classList.add('player-loop');
      // The original loop stays on the wall with the same colour used while drawing.
      ink.append(trace);
    }
    updateProgress();
    $('feedback').textContent = found.size === targets.length
      ? edition ? 'You unlocked every course card. Tap a marked word to revisit it.' : 'You inked every word. Play again for a new mural.'
      : `${word.toLowerCase()} found!`;
  }

  if (edition) revealCourse(word);
}

function resetRound(remix) {
  if (card.open) card.close();
  clearHint();
  cancelStroke();
  ink.replaceChildren();
  found.clear();
  const nextWords = [...openingWords];
  if (remix) {
    for (let i = nextWords.length - 1; i > 0; i--) {
      const index = Math.floor(Math.random() * (i + 1));
      [nextWords[i], nextWords[index]] = [nextWords[index], nextWords[i]];
    }
  }
  render(nextWords);
  updateProgress();
  $('feedback').textContent = 'Pick any word from the list to start.';
}

function inside(point, polygon) {
  let within = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [x, y] = polygon[i];
    const [prevX, prevY] = polygon[j];
    if ((y > point[1]) !== (prevY > point[1])
      && point[0] < (prevX - x) * (point[1] - y) / (prevY - y) + x) within = !within;
  }
  return within;
}

function hitWord(points, bounds) {
  const first = points[0];
  const end = points.at(-1);
  const xs = points.map(point => point[0]);
  const ys = points.map(point => point[1]);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  if (Math.min(width, height) < 12 || Math.hypot(end[0] - first[0], end[1] - first[1]) > Math.max(18, Math.hypot(width, height) * .44)) return null;

  const matches = [];
  for (const [word, button] of wordButtons) {
    const { left, top, width, height } = button.firstElementChild.getBoundingClientRect();
    const fractions = [.22, .5, .78];
    const coverage = fractions.reduce((sum, u) => sum + fractions.filter(v => (
      inside([left - bounds.left + u * width, top - bounds.top + v * height], points)
    )).length, 0);
    if (coverage >= 5) matches.push(word);
  }
  return matches.length === 1 ? matches[0] : null;
}

function point(event) {
  return [event.clientX - stroke.bounds.left, event.clientY - stroke.bounds.top];
}
function cancelStroke() {
  if (!stroke) return;
  const { id, path } = stroke;
  stroke = null;
  path.remove();
  if (wall.hasPointerCapture(id)) wall.releasePointerCapture(id);
}

wall.addEventListener('pointerdown', event => {
  if (stroke || !event.isPrimary || event.button !== 0) return;
  const bounds = wall.getBoundingClientRect();
  const path = svgElement('path', {
    class: 'ink-path', stroke: markerColors[found.size % markerColors.length],
  });
  stroke = { id: event.pointerId, bounds, points: [], path };
  stroke.points.push(point(event));
});
wall.addEventListener('pointermove', event => {
  if (event.pointerId !== stroke?.id) return;
  const next = point(event);
  const start = stroke.points[0];
  if (stroke.points.length === 1 && Math.hypot(next[0] - start[0], next[1] - start[1]) < 8) return;
  if (!stroke.path.isConnected) {
    wall.setPointerCapture(event.pointerId);
    ink.append(stroke.path);
  }
  if (stroke.points.length < 900) stroke.points.push(next);
  const { width, height } = stroke.bounds;
  const coords = stroke.points.map(([x, y]) => `${(1000 * x / width).toFixed(1)} ${(1000 * y / height).toFixed(1)}`);
  stroke.path.setAttribute('d', 'M' + coords.join('L'));
});
wall.addEventListener('pointerup', event => {
  if (event.pointerId !== stroke?.id) return;
  const { points, path, bounds } = stroke;
  const dragged = path.isConnected;
  if (dragged) points.push(point(event));
  cancelStroke();
  if (!dragged) return;
  const word = points.length > 4 && hitWord(points, bounds);
  if (word) select(word, path);
  else $('feedback').textContent = 'Try a loop around one word, or tap it.';
});
wall.addEventListener('pointercancel', event => {
  if (event.pointerId === stroke?.id) cancelStroke();
});
wall.addEventListener('lostpointercapture', event => {
  // A touch starts with implicit capture on the word. Moving capture to the
  // mural releases the word first and bubbles a separate loss event.
  if (event.target === wall && event.pointerId === stroke?.id) cancelStroke();
});
window.addEventListener('pointerup', event => {
  if (event.pointerId === stroke?.id) cancelStroke();
});
window.addEventListener('blur', cancelStroke);

new ResizeObserver(() => {
  if (stroke) cancelStroke();
}).observe(wall);

$('hint').addEventListener('click', () => {
  const pending = targets.filter(word => !found.has(word));
  const next = pending[(pending.indexOf(hintWord) + 1) % pending.length];
  clearHint();
  hintWord = next;
  wordButtons.get(next).classList.add('is-hinted');
  $('feedback').textContent = `Look for ${next.toLowerCase()} inside the dashed ring.`;
});
$('reset').addEventListener('click', () => resetRound(true));
$('close-card').addEventListener('click', () => card.close());

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (exhibit) idleTimer = setTimeout(() => resetRound(false), 90000);
}
$('exhibit').addEventListener('click', async () => {
  exhibit = !exhibit;
  $('exhibit').setAttribute('aria-pressed', exhibit);
  $('exhibit').textContent = exhibit ? 'Exit exhibit' : 'Exhibit mode';
  resetIdleTimer();
  $('feedback').textContent = exhibit ? 'The mural resets after 90 seconds without input.' : 'Exhibit mode is off.';
  try {
    if (exhibit && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else if (!exhibit && document.fullscreenElement) await document.exitFullscreen();
  } catch {
    // Idle reset remains available on browsers without fullscreen support.
  }
});
for (const event of ['pointerdown', 'pointerup', 'keydown']) {
  document.addEventListener(event, resetIdleTimer);
}

if (edition) {
  document.title = 'NP ICT Open House Wordwall | TinkerLab';
  $('edition-name').textContent = 'Ngee Ann Polytechnic · ICT Open House';
  document.querySelector('h1').textContent = 'ICT Wordwall';
  $('intro').textContent = 'Tap or circle a word to unlock an ICT course card.';
  $('task').textContent = 'Unlock five cards';
  $('edition-link').textContent = 'General demo';
  $('edition-link').href = 'demo.html';
  $('studio-link').hidden = true;
}
resetRound(false);
