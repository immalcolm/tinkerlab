const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');

const chrome = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(existsSync);
const file = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'wordwall-studio-v7.html';
const screenshots = process.argv.includes('--screenshots');

async function circle(page, word, touch = false) {
  const points = await page.evaluate(word => {
    const item = items.find(item => item.word === word || item.symbol === word);
    const matrix = document.getElementById('wall').getScreenCTM();
    const angle = item.angle * Math.PI / 180;
    return Array.from({ length: 49 }, (_, i) => {
      const t = i * Math.PI / 24;
      const x = (item.w / 2 + 3) * Math.cos(t);
      const y = (item.h / 2 + 3) * Math.sin(t);
      const p = new DOMPoint(item.cx + x * Math.cos(angle) - y * Math.sin(angle),
        item.cy + x * Math.sin(angle) + y * Math.cos(angle)).matrixTransform(matrix);
      return [p.x, p.y];
    });
  }, word);
  if (touch) {
    const finger = await page.touchscreen.touchStart(...points[0]);
    for (const point of points.slice(1)) await finger.move(...point);
    await finger.end();
    return;
  }
  await page.mouse.move(...points[0]);
  await page.mouse.down();
  for (const point of points.slice(1)) await page.mouse.move(...point);
  await page.mouse.up();
}

async function waitForDownload(file) {
  for (let i = 0; i < 100; i++) {
    if (existsSync(file)) return readFile(file, 'utf8');
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error(`Missing download: ${file}`);
}

(async () => {
  assert.ok(chrome, 'Set CHROME_BIN to a Chrome or Chromium executable');
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] });
  const downloads = await mkdtemp(join(tmpdir(), 'wordwall-'));
  try {
    const page = await browser.newPage();
    const exceptions = [];
    page.on('pageerror', error => exceptions.push(error.message));
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(pathToFileURL(join(__dirname, file)).href);
    const session = await page.createCDPSession();
    await session.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
    assert.match(await page.$eval('#instruction', node => node.textContent), /circle/i);
    assert.equal(await page.$eval('#demo path', node => !!node.getAttribute('d')), true);
    assert.ok(await page.$eval('header', node => node.offsetHeight) < 185);
    assert.deepEqual(await page.evaluate(() => targets.slice(0, 3)), ['Shine', 'Love', 'Together']);
    if (screenshots) {
      await page.evaluate(async () => {
        await Promise.all(document.getAnimations().map(animation => animation.finished));
      });
      await page.screenshot({ path: join(tmpdir(), 'wordwall-v7-mobile.png') });
    }
    await circle(page, 'Shine', true);
    assert.equal(await page.evaluate(() => found.has('Shine')), true);
    assert.equal(await page.$eval('#marks .trace', node => node.getAttribute('stroke')), '#51bba8');
    assert.equal(await page.$eval('#demo', node => node.childElementCount), 0);
    await page.reload();
    assert.equal(await page.$eval('#demo', node => node.childElementCount), 0);
    assert.equal(await page.$eval('#inkMenu', menu => menu.open), false);
    await page.click('#inkMenu summary');
    await page.click('[aria-label="Select pink ink"]');
    assert.equal(await page.$eval('#inkMenu', menu => menu.open), false);
    await circle(page, 'Love');
    assert.equal(await page.$eval('#marks .trace', mark => mark.getAttribute('stroke')), '#df85ad');

    await page.click('#safari');
    for (const symbol of ['Smile', 'Heart', 'Star']) {
      await circle(page, symbol);
      assert.equal(await page.evaluate(word => found.has(word), symbol), true, `Safari should find ${symbol}`);
    }
    assert.equal(await page.evaluate(() => document.body.classList.contains('show-poster')), true);
    await page.click('#keepArt');
    assert.equal(await page.evaluate(() => document.body.classList.contains('show-poster')), false);

    await page.click('#self');
    for (const word of ['Shine', 'Love', 'Together']) {
      await circle(page, word);
      assert.equal(await page.evaluate(word => found.has(word), word), true, `My Words should find ${word}`);
    }
    await page.click('#saveWin');
    const keepsakeFile = join(downloads, 'my-wordwall-poster.svg');
    await page.waitForFunction(() => document.body.classList.contains('show-poster'));
    if (screenshots) await page.screenshot({ path: join(tmpdir(), 'wordwall-v7-poster.png') });
    const keepsake = await waitForDownload(keepsakeFile);
    assert.match(keepsake, /My words/);
    assert.match(keepsake, />Together</);
    assert.equal((keepsake.match(/class="trace"/g) || []).length, 3);
    assert.doesNotMatch(keepsake, /id="demo"|var\(--/);
    await page.click('#again');
    assert.equal(await page.$eval('#marks', marks => marks.childElementCount), 0);
    assert.equal(await page.evaluate(() => document.body.classList.contains('show-poster')), false);

    await page.click('#draw');
    const point = await page.$eval('#wall', svg => {
      const point = new DOMPoint(360, 480).matrixTransform(svg.getScreenCTM());
      return [point.x, point.y];
    });
    await page.mouse.move(...point);
    await page.mouse.down();
    await page.mouse.move(point[0] + 25, point[1] + 10, { steps: 4 });
    await page.mouse.up();
    assert.equal(await page.$eval('#ink', layer => layer.childElementCount), 1);
    await page.click('#saveArt');
    const drawing = await waitForDownload(join(downloads, 'wordwall-art.svg'));
    const strokes = await page.evaluate(svg => new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('#ink path').length, drawing);
    assert.equal(strokes, 1);
    await page.click('#undo');
    assert.equal(await page.$eval('#ink', layer => layer.childElementCount), 0);

    await page.setViewport({ width: 1000, height: 1200 });
    await page.click('#studioMenu summary');
    await page.click('#editToggle');
    await page.click('#editLock');
    const locked = await page.evaluate(() => [selected.id, JSON.stringify(selected.p)]);
    await page.click('#editRemix');
    assert.equal(await page.evaluate(id => JSON.stringify(items.find(item => item.id === id).p), locked[0]), locked[1]);
    await page.click('#editExport');
    const project = join(downloads, 'wordwall-project-v7.json');
    const exported = JSON.parse(await waitForDownload(project));
    assert.equal(exported.placements[locked[0]].locked, true);
    await page.click('#editLock');
    assert.equal(await page.evaluate(() => selected.p.locked), false);
    await (await page.$('#editFile')).uploadFile(project);
    await page.waitForFunction(id => items.find(item => item.id === id).p.locked, {}, locked[0]);
    await page.click('#doneEdit');
    await page.reload();
    assert.equal(await page.evaluate(id => items.find(item => item.id === id).p.locked, locked[0]), true);

    const legacyProject = join(downloads, 'wordwall-project-v6.json');
    const { letteringRevision, ...legacy } = exported;
    await writeFile(legacyProject, JSON.stringify({ ...legacy, version: 6 }));
    await page.click('#studioMenu summary');
    await page.click('#editToggle');
    await (await page.$('#editFile')).uploadFile(legacyProject);
    await page.waitForFunction(() => cfg.letteringRevision === 6);
    assert.equal(await page.evaluate(id => JSON.stringify(items.find(item => item.id === id).p), locked[0]), locked[1]);
    await page.click('#doneEdit');

    const seeds = [183, 184, 185, 498, 8421, 90122];
    const layouts = await page.evaluate(seeds => seeds.map(value => {
      cfg = { ...defaults, seed: value };
      setMode('hunt');
      newRound(true);
      return {
        words: items.filter(item => item.word).length,
        targets: targets.every(word => items.some(item => item.word === word)),
        anchors: ['Shine', 'Love', 'Together'].map(name => {
          const item = items.find(item => item.word === name);
          return Math.round(item.cy);
        }),
      };
    }), seeds);
    for (const layout of layouts) {
      assert.equal(layout.words, 36);
      assert.equal(layout.targets, true);
      assert.ok(layout.anchors[0] < layout.anchors[1] && layout.anchors[1] < layout.anchors[2]);
    }
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.click('#hunt');
    await circle(page, await page.evaluate(() => targets[0]));
    assert.equal(await page.$eval('#fx', fx => fx.childElementCount), 0);
    assert.deepEqual(exceptions, []);
    if (screenshots) console.log('Screenshots saved in', tmpdir());
    console.log('Wordwall passed mobile first find, four modes, SVG and project round trips, editor locks, reduced motion, and six generated layouts');
  } finally {
    await browser.close();
    await rm(downloads, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
