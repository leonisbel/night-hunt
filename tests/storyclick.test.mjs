import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome-stable',
  headless: 'new',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox'],
});

async function clickStory(touch) {
  const page = await browser.newPage();
  if (touch) await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  else await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://127.0.0.1:8765/index.html?gfx=low', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => localStorage.removeItem('nhStory'));
  if (touch) await page.tap('#bwarn'); else await page.click('#bwarn');
  await page.waitForSelector('#bplay', { visible: true, timeout: 15000 });
  if (touch) await page.tap('#bplay'); else await page.click('#bplay');
  await page.waitForSelector('#menu:not(.hide)', { timeout: 20000 });
  await page.evaluate(() => document.getElementById('bstory').scrollIntoView({ block: 'center' }));
  if (touch) await page.tap('#bstory'); else await page.click('#bstory');
  await page.waitForFunction(() => {
    const room = [...(window.NightHuntCore?.rooms?.values?.() || [])][0];
    return room && room.diff === 'story' && room.map && room.map.theme === 'Vice Harbor';
  }, { timeout: 20000 });
  await page.evaluate(() => {
    const room = [...window.NightHuntCore.rooms.values()][0];
    room.revealEnd = 0; room.flightEnd = 0; room.voteEnd = 0;
    window.NightHuntCore.step(); window.NightHuntCore.step(); window.NightHuntCore.step();
  });
  await page.evaluate(() => {
    const card = document.getElementById('flightcard');
    if (card) card.classList.add('hide');
  });
  await page.waitForFunction(() => {
    const room = [...window.NightHuntCore.rooms.values()][0];
    return room && room.state === 'playing' && room.map && room.map.story;
  }, { timeout: 20000 });
  const info = await page.evaluate(() => {
    const room = [...window.NightHuntCore.rooms.values()][0];
    return { theme: room.map.theme, story: room.map.story, mission: room.map.mission && room.map.mission.title, state: room.state, vote: !!document.getElementById('votecard') && !document.getElementById('votecard').classList.contains('hide'), cut: !document.getElementById('storycut').classList.contains('hide') };
  });
  assert.equal(info.theme, 'Vice Harbor');
  assert.equal(info.story, 1);
  assert.equal(info.state, 'playing');
  assert.equal(info.vote, false);
  assert.ok(info.mission);
  await page.screenshot({ path: touch ? '/tmp/story-phone.png' : '/opt/cursor/artifacts/v21-story-play.png' });
  if (!touch) {
    await page.waitForFunction(() => !document.getElementById('storycut').classList.contains('hide'), { timeout: 12000 });
    await page.waitForFunction(() => window.NH.world && window.NH.world.camera && window.NH.world.camera.position.y > 4, { timeout: 8000 });
    await page.screenshot({ path: '/opt/cursor/artifacts/v21-story-cutscene.png' });
    await page.click('#storycutskip').catch(() => {});
    await page.waitForFunction(() => !document.getElementById('storyleave').classList.contains('hide'), { timeout: 8000 });
    await page.screenshot({ path: '/opt/cursor/artifacts/v21-story-cutscene-title.png' });
  }
  await page.close();
  console.log('ok', touch ? 'phone' : 'desktop', 'Play Story click starts Vice Harbor');
}

await clickStory(false);
await clickStory(true);
await browser.close();
