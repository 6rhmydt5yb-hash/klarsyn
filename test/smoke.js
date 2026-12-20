// Røyktest for Klarsyn: åpner appen i en emulert iPhone, later som Gemini svarer,
// og sjekker at kort, spørsmål, vending, dobbelttrykk og henting av nye kort virker.
// Kjør: node test/smoke.js   (krever Playwright med Chromium)
// Skjermbilder lagres i test/out/ (ignoreres av git).
const path = require('path');
const fs = require('fs');
const { chromium, devices } = require('playwright');

const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const shot = name => path.join(OUT, name);

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errs.push('CONSOLE ' + m.text()); }); // 404 = artikkel uten bilde, forventet

  // Falsk Wikipedia: alle artikler har et bilde, unntatt «Ship of Theseus» og «Ingen bilde» (skal gi stort tall)
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  let wikiCalls = 0;
  await p.route('**/en.wikipedia.org/**', r => {
    wikiCalls++;
    const title = decodeURIComponent(r.request().url().split('/page/summary/')[1].split('?')[0]);
    if (/Ship_of_Theseus|Ingen_bilde/.test(title)) return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({
      type: 'standard', originalimage: { source: 'https://upload.wikimedia.org/test/' + title + '.jpg', width: 800, height: 600 },
      thumbnail: { source: 'https://upload.wikimedia.org/test/320px-' + title + '.jpg', width: 320, height: 240 },
      content_urls: { mobile: { page: 'https://en.m.wikipedia.org/wiki/' + title } } }) });
  });
  await p.route('**/upload.wikimedia.org/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: PNG }));

  // Falsk Gemini-svar: 5 kort med alle fire spørsmålstyper
  await p.route('**/generativelanguage.googleapis.com/**', r => {
    const types = ['tf', 'number', 'which', 'poll', 'tf'];
    const cats = ['Psykologi', 'Historie', 'Teknologi', 'Filosofi', 'Økonomi'];
    const cards = types.map((t, i) => ({
      category: cats[i], topic: 'Testemne ' + i, title: 'Testoverskrift nummer ' + i,
      answer: 'Kort og slående svar nummer ' + i + '.',
      body: 'Dette er en testforklaring. Den har to setninger.',
      image: i === 2 ? 'Ingen bilde' : 'Testbilde ' + i, big: i === 2 ? '42' : '',
      fact: 'Et testfaktum.',
      hook: { type: t, prompt: 'Krokspørsmål nummer ' + i + '?', options: t === 'tf' ? ['Sant', 'Usant'] : ['Alt 1', 'Alt 2', 'Alt 3'], answerIndex: t === 'poll' ? -1 : 1 },
      quiz: { question: 'Spørsmål ' + i + '?', options: ['A', 'B', 'C'], answerIndex: i % 3 }
    }));
    r.fulfill({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(cards) }] } }] }) });
  });

  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: shot('1-start.png') });
  console.log('startkort med bilde (forventet 5):', await p.$$eval('#feedList .front.has-img .photo img.ok', e => e.length));
  console.log('startkort med stort tall (forventet 0):', await p.$$eval('#feedList .front.has-big', e => e.length));
  console.log('streak-rad vises:', await p.$$eval('#streakRow .dd', e => e.length === 7));

  const overflow = await p.$$eval('.fit', els => els.filter(e => e.scrollHeight > e.clientHeight + 1).length);
  console.log('kort med tekst som ikke får plass:', overflow);

  // Svar på første spørsmål, vent på vendingen
  await p.click('.post >> nth=0 >> .hopt >> nth=0');
  await p.waitForTimeout(2200);
  await p.screenshot({ path: shot('2-snudd.png') });

  // Dobbelttrykk på baksiden skal telle som lært
  const bb = await (await p.$('.post .back')).boundingBox();
  await p.touchscreen.tap(bb.x + 150, bb.y + 250); await p.waitForTimeout(100);
  await p.touchscreen.tap(bb.x + 150, bb.y + 250); await p.waitForTimeout(300);
  console.log('lært i dag (forventet 1):', await p.textContent('#todayCount'));

  // Hent nye kort med en (falsk) nøkkel
  await p.evaluate(() => localStorage.setItem('klarsyn.key', JSON.stringify('test')));
  await p.reload(); await p.waitForTimeout(800);
  await p.click('#feedFoot [data-act="load"]'); await p.waitForTimeout(1500);
  console.log('kort i feeden (forventet 11):', await p.$$eval('#feedList .post', e => e.length));
  console.log('nye kort med bilde (forventet 4):', await p.$$eval('#feedList .post:nth-child(n+7) .front.has-img', e => e.length));
  console.log('nye kort med stort tall (forventet 1):', await p.$$eval('#feedList .post:nth-child(n+7) .front.has-big', e => e.length));
  console.log('streak etter ett lært kort (forventet 1):', await p.textContent('#streakRow b'));
  await p.$eval('#feedList .post:nth-child(7)', el => el.scrollIntoView());
  await p.waitForTimeout(900);
  await p.screenshot({ path: shot('4-nytt-kort-forside.png') });
  await p.click('#feedList .post:nth-child(7) .hopt >> nth=0'); await p.waitForTimeout(2200);
  await p.click('#feedList .post:nth-child(7) [data-act="fact"]'); await p.waitForTimeout(500);
  await p.screenshot({ path: shot('5-nytt-kort-bakside.png') });
  const overflow2 = await p.$$eval('.fit', els => els.filter(e => e.scrollHeight > e.clientHeight + 1).length);
  console.log('kort med tekst som ikke får plass etter henting:', overflow2);

  await p.click('.tab[data-tab="progress"]'); await p.waitForTimeout(1200);
  await p.screenshot({ path: shot('3-fremgang.png') });

  console.log(errs.length ? errs.join('\n') : 'ingen JavaScript-feil');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
