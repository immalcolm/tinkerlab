const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');

const chrome = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(existsSync);
const home = pathToFileURL(join(__dirname, '../index.html'));
const demo = new URL('./wordwall/demo.html', home);

async function circle(page, word) {
  const [cx, cy, rx, ry] = await page.$eval(`[data-word="${word}"] svg`, svg => {
    const paths = [...svg.children].map(path => path.getBoundingClientRect());
    const left = Math.min(...paths.map(rect => rect.left));
    const right = Math.max(...paths.map(rect => rect.right));
    const top = Math.min(...paths.map(rect => rect.top));
    const bottom = Math.max(...paths.map(rect => rect.bottom));
    return [(left + right) / 2, (top + bottom) / 2, (right - left) / 2 + 5, (bottom - top) / 2 + 5];
  });
  const finger = await page.touchscreen.touchStart(cx + rx, cy);
  for (let i = 1; i <= 20; i++) {
    const angle = i * Math.PI / 10;
    await finger.move(cx + rx * Math.cos(angle), cy + ry * Math.sin(angle));
  }
  await finger.end();
}

async function run() {
  assert.ok(chrome, 'Set CHROME_BIN to a Chrome or Chromium executable');
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(home.href);
    assert.equal(await page.$$eval('a[href="./wordwall/demo.html"]', nodes => nodes.length), 1);
    assert.equal(await page.$$eval('a[href="./wordwall/demo.html?edition=np-ict"]', nodes => nodes.length), 1);
    await page.click('[data-category="Creative Coding"]');
    assert.equal(await page.$$eval('a[href="./wordwall/demo.html"]', nodes => nodes.length), 1);

    if (process.argv.includes('--screenshots')) {
      await page.setViewport({ width: 1280, height: 820 });
      await page.goto(demo.href);
      await page.click('[data-word="WONDER"]');
      await page.click('#hint');
      await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
      await (await page.$('.paper')).screenshot({ path: join(tmpdir(), 'general-wordwall-thumb.png') });
    }
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.goto(demo.href);
    assert.match(await page.$eval('h1', node => node.textContent), /Wordwall/);
    await page.tap('#hint');
    assert.equal(await page.$$eval('.word.is-hinted', nodes => nodes.length), 1);
    await page.tap('[data-word="WONDER"]');
    await page.tap('[data-word="MAKE"]');
    await circle(page, 'GLOW');
    assert.equal(await page.$$eval('.word.is-found', nodes => nodes.length), 3);
    assert.equal(await page.$$eval('#ink .player-loop', nodes => nodes.length), 1);
    const strokeColor = await page.$eval('#ink .player-loop', path => path.getAttribute('stroke'));
    assert.equal(await page.$eval('[data-word="GLOW"]', button => button.style.getPropertyValue('--swipe')), strokeColor);
    await page.focus('[data-word="PLAY"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.$eval('#reset', button => button.textContent), 'Play again');
    await page.tap('#reset');
    assert.equal(await page.$$eval('.word.is-found', nodes => nodes.length), 0);

    demo.searchParams.set('edition', 'np-ict');
    await page.goto(demo.href);
    if (process.argv.includes('--screenshots')) {
      await page.screenshot({ path: join(tmpdir(), 'ict-wordwall-mobile.png'), fullPage: true });
    }
    const courses = [
      ['BUILD', 'N54', 'Information Technology'],
      ['MODEL', 'N81', 'Applied AI & Analytics'],
      ['DEFEND', 'N94', 'Cybersecurity & Digital Forensics'],
      ['CHECK', 'N16', 'Computing with Law'],
      ['EXPLORE', 'N98', 'Common ICT Programme'],
    ];
    for (const [word, code, title] of courses) {
      if (word === 'BUILD') await circle(page, word);
      else await page.tap(`[data-word="${word}"]`);
      assert.equal(await page.$eval('#reveal', dialog => dialog.open), true);
      assert.match(await page.$eval('#reveal-meta', node => node.textContent), new RegExp(code));
      assert.ok((await page.$eval('#reveal-title', node => node.textContent)).includes(title));
      assert.match(await page.$eval('#course-link', link => link.href), /^https:\/\/www\.np\.edu\.sg\//);
      await page.tap('#close-card');
    }
    assert.match(await page.$eval('#progress', node => node.textContent), /5 of 5/);
    await page.tap('[data-word="BUILD"]');
    await page.tap('#close-card');
    assert.match(await page.$eval('#progress', node => node.textContent), /5 of 5/);
    await page.evaluate(() => {
      const schedule = window.setTimeout;
      // Exercise the idle callback without waiting 90 seconds in the test.
      window.setTimeout = (callback, delay, ...args) => schedule(callback, delay === 90000 ? 500 : delay, ...args);
    });
    await page.tap('#exhibit');
    assert.equal(await page.$eval('#exhibit', button => button.getAttribute('aria-pressed')), 'true');
    await page.waitForFunction(() => document.getElementById('progress').textContent === '0 of 5');
    await page.tap('#exhibit');
    assert.equal(await page.$eval('#exhibit', button => button.getAttribute('aria-pressed')), 'false');

    await page.setViewport({ width: 320, height: 568, isMobile: true, hasTouch: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await page.$$eval('.word', buttons => buttons.every(button => button.offsetHeight >= 44)));
    await page.setViewport({ width: 1440, height: 900 });
    if (process.argv.includes('--screenshots')) {
      await page.screenshot({ path: join(tmpdir(), 'ict-wordwall-desktop.png') });
    }
    await page.setViewport({ width: 1920, height: 1080, hasTouch: true });
    await page.goto(new URL('./wordwall/demo.html', home).href);
    await circle(page, 'GLOW');
    assert.match(await page.$eval('#progress', node => node.textContent), /1 of 4/, 'A tight loop around the visible lettering works on a large display');
    assert.deepEqual(errors, []);
    console.log('Passed homepage links, touch tap and circle, same-colour ink, keyboard, replay, exhibit idle reset, small-phone layout, and all five NP ICT course cards');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
