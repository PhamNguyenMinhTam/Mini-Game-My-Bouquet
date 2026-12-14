import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {careActivities} from '../src/features/daily-care/dailyCareModel.js';
import {customizationSizes} from '../src/config/customization.js';
import {vaseGeometry} from '../src/graphics/bouquet/arrangementEngine.js';
import {windowLightAnchor} from '../src/graphics/scene/sceneGeometry.js';

const {chromium} = await import(process.env.PLAYWRIGHT_CORE_PATH
  ? pathToFileURL(process.env.PLAYWRIGHT_CORE_PATH).href
  : 'playwright-core');
const baseURL = process.env.BOUQUET_URL ?? 'http://127.0.0.1:5175/';
const screenshotDirectory = process.env.BOUQUET_SCREENSHOTS;
if (screenshotDirectory) await mkdir(screenshotDirectory, {recursive: true});

async function capture(page, name) {
  if (screenshotDirectory) await page.screenshot({path: join(screenshotDirectory, `${name}.png`), fullPage: true});
}
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH, headless: true});
try {
  const page = await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
  page.setDefaultTimeout(7000);
  const errors=[]; const responses=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.url().includes('/compose')) responses.push(response.status());});
  await page.goto(baseURL);
  assert.equal(await page.locator('.title-controls button').count(),3);
  await page.locator('.title-start').click();
  await page.locator('.reflection-question').waitFor();
  assert.equal(await page.locator('.tray-cell').count(),10);
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(await page.locator('.title-controls button').evaluateAll(bs=>bs.map(b=>b.className.split(' ').at(-1))), ['palette-journal','palette-bell','palette-sound','palette-settings','palette-mode']);
  const logo=page.locator('.title-logo');
  assert.equal(await logo.evaluate(e=>e.matches('a,button') || !!e.querySelector('a,button')),false);
  await logo.click();
  assert.ok(await page.locator('.reflection-question').isVisible());
  const sound=page.locator('.palette-sound');
  assert.equal(await sound.getAttribute('aria-pressed'),'true');
  const speaker=await sound.locator('svg').innerHTML();
  await sound.click();
  assert.equal(await sound.getAttribute('aria-pressed'),'false');
  assert.notEqual(await sound.locator('svg').innerHTML(),speaker);
  const font=el=>el.evaluate(e=>[getComputedStyle(e).fontFamily, parseFloat(getComputedStyle(e).fontSize)]);
  const [q,a]=await Promise.all([font(page.locator('.reflection-question')),font(page.locator('.answer-option').first())]);
  assert.match(q[0],/Handjet/); assert.equal(q[0],a[0]); assert.ok(q[1]>a[1]);
  await page.route('**/api/v2/bouquets/compose', route=>route.abort('failed'), {times:1});
  for(let i=0;i<10;i++){
    assert.equal(await page.locator('.answer-option input').count(),5);
    await page.locator('.answer-option input').first().check();
    if(i) await page.waitForTimeout(230);
    await page.locator('.question-navigation button').last().click();
  }
  await page.getByText(/Chưa kết nối được với máy chủ/).waitFor();
  assert.equal(await page.locator('.answer-option input:checked').count(),1);
  await page.getByRole('button',{name:'Thử gửi lại câu trả lời'}).click();
  await page.locator('.screen-arrange').waitFor();
  assert.equal(await page.locator('.flower-tray').count(),0);
  assert.deepEqual(responses,[200]);
  await page.getByRole('button',{name:'Cài đặt',exact:true}).click();
  const setupSettings=page.getByRole('dialog',{name:'Cài đặt'});
  assert.equal(await setupSettings.getByRole('button',{name:'Về góc hoa'}).count(),0);
  await setupSettings.getByRole('button',{name:'Đóng cài đặt'}).click();
  await page.getByRole('button',{name:'Chọn một chiếc bình'}).click();
  assert.equal(await page.locator('.flower-tray').count(),0);
  await page.getByRole('button',{name:/Tiếp theo/}).click();
  await page.getByRole('button',{name:/Góc nhỏ xong rồi/}).click();
  await page.getByRole('button',{name:'Mở lá thư'}).click();
  const greeting=page.getByRole('heading',{name:'Gửi bạn,'});
  await greeting.waitFor();
  assert.equal(await page.locator('.flower-tray').count(),0);
  assert.match((await font(greeting))[0],/Handjet/);
  assert.ok(await greeting.evaluate(e=>getComputedStyle(e).color===getComputedStyle(e,'::first-letter').color && getComputedStyle(e).fontFamily===getComputedStyle(e,'::first-letter').fontFamily));
  assert.ok(await page.getByText('Gửi đến bạn một cái ôm nhé, vì mình yêu bạn rất nhiều.',{exact:true}).isVisible());
  await capture(page, 'bouquet-letter');
  await page.getByRole('button',{name:'Cất thư & về góc hoa'}).click();
  await page.locator('.screen-home').waitFor();
  await page.waitForFunction(() => !document.querySelector('.room-active'));
  const navColors=()=>page.locator('.game-nav-button').evaluateAll(bs=>bs.map(b=>getComputedStyle(b).backgroundColor));
  const room=()=>page.locator('.room').evaluate(e=>Array.from(e.querySelectorAll('*')).filter(n=>!n.closest('.window-outdoors')).map(n=>[n.getAttribute('transform'),getComputedStyle(n).fill,getComputedStyle(n).stroke,getComputedStyle(n).opacity]));
  const sky=()=>page.locator('.window-outdoors > path').first().evaluate(e=>getComputedStyle(e).fill);
  const modes=page.locator('.palette-mode');
  const customized = {
    shape: 14, color: 6, decor: 7, wall: 11, pattern: 9, window: 9, frameColor: 3,
    curtainStyle: 4, curtainColor: 8, curtainPattern: 6, tableStyle: 7, tableColor: 9,
    clothStyle: 5, clothColor: 2, clothPattern: 8, item: 7,
  };
  const categories = [
    ['Bình hoa', ['shape','color','decor']], ['Tường', ['wall','pattern']],
    ['Cửa sổ', ['window','frameColor']], ['Rèm cửa', ['curtainStyle','curtainColor','curtainPattern']],
    ['Bàn', ['tableStyle','tableColor']], ['Khăn trải bàn', ['clothStyle','clothColor','clothPattern']],
    ['Đồ trang trí', ['item']],
  ];
  const getSave = () => page.evaluate(() => JSON.parse(localStorage.getItem('my-bouquet-excel-v2')));
  async function openDecoration() {
    await page.getByRole('button',{name:'Sắp xếp và trang trí',exact:true}).click();
    await page.getByRole('button',{name:'Trang trí góc hoa',exact:true}).click();
  }
  async function dressRoom() {
    const before = await getSave();
    const apiRequests = [];
    const record = request => { if (request.url().includes('/api/')) apiRequests.push(request.url()); };
    page.on('request', record);
    await openDecoration();
    assert.equal(await page.locator('.flower-tray').count(),0);
    for (const [category, fields] of categories) {
      await page.getByRole('button',{name:category,exact:true}).click();
      assert.deepEqual(await page.locator('.decoration-options fieldset').evaluateAll(
        groups => groups.map(group => group.dataset.choiceField)), fields);
      for (const field of fields) {
        const options = page.locator(`[data-choice-field="${field}"] button`);
        assert.equal(await options.count(), customizationSizes[field]);
        for (const index of new Set([0, customizationSizes[field]-1, customized[field]])) {
          await options.nth(index).click();
          assert.equal(await options.nth(index).getAttribute('aria-pressed'),'true');
        }
      }
    }
    await page.getByRole('button',{name:'Lưu góc hoa',exact:true}).click();
    page.off('request', record);
    assert.deepEqual(apiRequests, []);
    const after = await getSave();
    assert.deepEqual(after.custom, customized);
    assert.deepEqual(after.positions, before.positions);
    assert.deepEqual(after.activeBouquet, before.activeBouquet);
    assert.deepEqual(after.dailyCare, before.dailyCare);
    assert.deepEqual(after.flowerCare, before.flowerCare);
    assert.deepEqual(after.notifications, before.notifications);
    assert.equal(await page.locator('.room-window').getAttribute('data-window-style'),'9');
    assert.equal(await page.locator('.room-table').getAttribute('data-table-style'),'7');
    assert.equal(await page.locator('.room-tablecloth').getAttribute('data-cloth-style'),'5');
    const lamp = page.getByRole('button',{name:'Đèn bàn',exact:true});
    await lamp.click();
    assert.equal(await lamp.getAttribute('aria-pressed'),'true');
    await lamp.click();
    assert.equal(await lamp.getAttribute('aria-pressed'),'false');
    await page.reload();
    assert.deepEqual((await getSave()).custom, customized);
    await page.emulateMedia({reducedMotion:'reduce'});
    await capture(page, 'decorated-room-day');
    const interior = await room();
    await modes.click();
    await page.waitForTimeout(550);
    assert.deepEqual(await room(), interior);
    await capture(page, 'decorated-room-night');
    await modes.click();
    await page.setViewportSize({width:390,height:840});
    await openDecoration();
    await page.getByRole('button',{name:'Khăn trải bàn',exact:true}).click();
    assert.ok(await page.locator('[data-choice-field="clothPattern"]').isVisible());
    assert.ok((await page.locator('[data-choice-field="clothColor"] .swatch').first().boundingBox()).width > 35);
    assert.ok((await page.locator('[data-choice-field="clothStyle"] button svg').first().boundingBox()).width > 55);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    await page.evaluate(() => window.scrollTo(0, 0));
    await capture(page, 'decoration-mobile');
    await page.getByRole('button',{name:'Lưu góc hoa',exact:true}).click();
    await page.setViewportSize({width:1440,height:960});
    await page.emulateMedia({reducedMotion:'no-preference'});
  }
  const dayColors=await navColors(), dayRoom=await room(), daySky=await sky(), dayIcon=await modes.locator('svg').innerHTML();
  assert.equal(dayColors[0], 'rgb(242, 181, 208)');
  assert.equal(await page.locator('#nav-collection-count').innerText(), '10/50');
  await capture(page, 'bouquet-day');
  await page.getByRole('button',{name:'Sổ hoa',exact:true}).click();
  await capture(page, 'bouquet-journal-day');
  await page.keyboard.press('Escape');
  await modes.click();
  await page.waitForTimeout(550);
  assert.equal(await modes.getAttribute('aria-pressed'),'true');
  const nightColors=await navColors();
  assert.deepEqual(dayColors.slice(0,4),nightColors.slice(0,4));
  assert.notEqual(dayColors[4],nightColors[4]); assert.notEqual(await modes.locator('svg').innerHTML(),dayIcon);
  assert.deepEqual(await room(),dayRoom); assert.notEqual(await sky(),daySky);
  await capture(page, 'bouquet-night');
  await page.emulateMedia({reducedMotion:'no-preference'});
  const pet = page.getByRole('button',{name:'Chào mèo nhỏ'});
  await pet.focus();
  await page.keyboard.press('Enter');
  assert.equal(await pet.getAttribute('data-reacting'), 'true');
  await page.waitForFunction(() => document.querySelector('.room-decoration').dataset.reacting === 'false');
  await page.emulateMedia({reducedMotion:'reduce'});
  const sizes=await page.locator('.game-nav-button').evaluateAll(bs=>bs.slice(1).map(b=>[b.offsetWidth,b.offsetHeight]));
  assert.ok(sizes.every(([w,h])=>w===48&&h===48));
  const actions = page.locator('.bouquet-actions button');
  assert.deepEqual(await actions.allTextContents(), [' Sắp xếp và trang trí', ' Đọc lại lá thư', ' Chăm hoa', ' Tạo bó hoa mới']);
  const [arrange, letter, care, create] = await actions.evaluateAll(buttons => buttons.map(button => ({
    width: button.offsetWidth, height: button.offsetHeight, top: button.offsetTop,
  })));
  assert.equal(arrange.width, letter.width);
  assert.equal(arrange.top, letter.top);
  assert.equal(care.width, create.width);
  assert.ok(care.width > arrange.width && care.top > letter.top && create.top > care.top);
  assert.ok([letter, care, create].every(button => button.height === arrange.height));
  const roomBox=await page.locator('.room').boundingBox(), panelBox=await page.locator('.interaction-panel').boundingBox();
  assert.ok(Math.abs(roomBox.height-panelBox.height)<1 && Math.abs(roomBox.y-panelBox.y)<1,JSON.stringify({roomBox,panelBox}));
  assert.equal(await page.locator('.flower-tray').count(),0);
  await page.getByRole('button',{name:'Sổ hoa',exact:true}).click();
  const journal=page.getByRole('dialog',{name:'SỔ HOA'});
  await journal.waitFor();
  await capture(page, 'bouquet-journal-night');
  assert.equal(await journal.locator('progress').getAttribute('value'),'10');
  assert.equal(await journal.locator('.flower-journal-card').count(),50);
  const search=journal.getByRole('searchbox');
  await search.fill('cuc bellis'); assert.equal(await journal.locator('.flower-journal-card').count(),1);
  await journal.locator('.flower-journal-card').click();
  assert.ok(await journal.getByText('English Daisy',{exact:false}).isVisible());
  assert.equal(await journal.locator('.journal-detail details, .journal-detail a, .journal-detail i').count(), 0);
  await page.keyboard.press('Escape');
  assert.ok(await search.isVisible());
  await journal.getByRole('button',{name:'Xóa tìm kiếm',exact:true}).click();
  assert.equal(await search.inputValue(), '');
  assert.equal(await journal.getByRole('status').innerText(), '50 mẫu hoa phù hợp');
  assert.equal(await journal.locator('.journal-filter-row button').count(), 3);
  assert.equal(await journal.getByRole('combobox').count(), 0);
  await journal.getByRole('button',{name:'Chưa khám phá',exact:true}).click();
  assert.equal(await journal.locator('.flower-journal-card').count(),40);
  await search.fill('lavender');
  assert.equal(await journal.locator('.flower-journal-card').count(),0);
  await journal.getByRole('button',{name:'Xóa tìm kiếm',exact:true}).click();
  await journal.getByRole('button',{name:'Đã khám phá',exact:true}).click();
  assert.equal(await journal.locator('.flower-journal-card').count(),10);
  await capture(page, 'bouquet-journal');
  await journal.getByRole('button',{name:'Đóng sổ hoa'}).click();
  assert.ok(await page.locator('.screen-home').isVisible());
  await page.getByRole('button',{name:'Cài đặt',exact:true}).click();
  const settings = page.getByRole('dialog',{name:'Cài đặt'});
  assert.equal(await settings.getByRole('button',{name:'Chăm hoa hôm nay'}).count(), 0);
  assert.equal(await settings.getByRole('button',{name:'Về màn hình mở đầu'}).count(), 0);
  const disclaimer = settings.getByText('Trò chơi không dùng để đánh giá sức khỏe tâm lý.',{exact:false});
  assert.equal(await disclaimer.isVisible(), false);
  await settings.locator('summary').click();
  assert.ok(await disclaimer.isVisible());
  const deletion = settings.getByRole('button',{name:'Xóa dữ liệu',exact:true});
  assert.equal(await deletion.evaluate(button => button.offsetWidth), await settings.locator('.title-settings-row').first().evaluate(row => row.offsetWidth));
  page.once('dialog', confirmation => confirmation.dismiss());
  await deletion.click();
  assert.ok(await settings.isVisible());
  await capture(page, 'bouquet-settings');
  await settings.getByRole('button',{name:'Đóng cài đặt'}).click();
  const bell = page.locator('.palette-bell');
  await bell.click();
  assert.equal(await page.locator('.notification-item').count(), 8);
  const notificationPanel=page.locator('.game-notification-panel');
  const closeNotifications=page.getByRole('button',{name:'Đóng thông báo'});
  await notificationPanel.evaluate(panel=>{panel.scrollTop=panel.scrollHeight;});
  assert.ok(await notificationPanel.evaluate(panel=>panel.scrollTop>0));
  const notificationBox=await notificationPanel.boundingBox(), closeBox=await closeNotifications.boundingBox();
  assert.ok(closeBox.y>=notificationBox.y && closeBox.y+closeBox.height<=notificationBox.y+notificationBox.height);
  await closeNotifications.click();
  assert.equal(await page.locator('.notification-count').count(), 0);

  const openCare = () => page.getByRole('button',{name:'Chăm hoa',exact:true}).click();
  const careRoom = page.locator('.screen-care .room');
  const thought = page.locator('.care-thought');
  const progress = page.locator('.care-progress');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await sound.click();
  const clockStart = Date.now();
  await openCare();
  assert.equal(await page.locator('.flower-tray').count(), 0);

  async function runCare(activity, index, gentle, mode) {
    assert.equal(await page.getByRole('heading',{name:activity.question,exact:true}).count(), 1);
    assert.deepEqual(await page.locator('.care-answers button').allTextContents(), ['Có', 'Không']);
    assert.equal(await progress.innerText(), 'Chăm hoa hôm nay: '+index+'/4');

    const answer = page.getByRole('button',{name:gentle ? 'Không' : 'Có',exact:true});
    await answer.evaluate(button => {button.click(); button.click();});
    assert.equal(await careRoom.getAttribute('data-care'), activity.id);
    assert.equal(await careRoom.getAttribute('data-gentle'), String(gentle));
    const suffix = gentle ? '-gentle' : '-full';

    if (gentle) {
      await thought.waitFor();
      assert.equal(await thought.locator('i').count(),3);
      assert.equal(await thought.getAttribute('data-complete'),'false');
      if (index === 0) {
        await page.waitForFunction(() => document.querySelector('.care-thought-text').textContent.length > 3);
        assert.ok((await thought.locator('.care-thought-text').innerText()).length < activity.thought.length);
      }
      await thought.click();
      assert.equal(await thought.locator('.care-thought-text').innerText(), activity.thought);
    } else {
      assert.equal(await thought.count(),0);
    }

    if (activity.id === 'watering') {
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.care-water-stream')).opacity) > .75);
      assert.equal(await careRoom.locator('.care-water-drop').count(),gentle ? 2 : 5);
      const vase = vaseGeometry(gentle ? customized.shape : 0);
      assert.equal(await careRoom.locator('.care-water-stream').locator('..').getAttribute('transform'),
        `translate(${vase.x} ${vase.y + vase.lipOffset * vase.scaleY})`);
      await capture(page, 'watering'+suffix);
    }
    if (activity.id === 'light') {
      assert.equal(await careRoom.getAttribute('data-light'), mode);
      if (mode === 'day') {
        assert.equal(await careRoom.locator('.care-window-dust rect').count(),gentle ? 3 : 8);
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.window-curtain')).translate === '-9px');
        const origin = windowLightAnchor(customized.window);
        assert.equal(await careRoom.locator('.care-window-rays').getAttribute('data-light-origin'), `${origin.x},${origin.y}`);
      } else {
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.care-lamp-glow')).opacity) > .8);
      }
      await capture(page, 'light'+suffix);
    }
    if (activity.id === 'pruning') {
      assert.equal(await careRoom.locator('.care-scissors .care-blade').count(),2);
      await capture(page, 'scissors'+suffix);
      await page.waitForFunction(() => {
        const leaf = document.querySelector('.care-falling-leaf');
        if (!leaf) return false;
        const style = getComputedStyle(leaf);
        return Number(style.opacity) > .8 && Number.parseFloat(style.translate.split(' ')[1]) > 12;
      });
      assert.equal(await careRoom.locator('.care-attached-leaf').evaluate(leaf => getComputedStyle(leaf).visibility), 'hidden');
      await capture(page, 'falling-leaf'+suffix);
    }
    if (activity.id === 'replace-water') {
      const initial = await careRoom.locator('.canonical-head').evaluateAll(heads => heads.map(head => head.getAttribute('transform')));
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.care-waste-water')).opacity) > .8);
      assert.notEqual(await careRoom.locator('.care-bouquet').evaluate(bouquet => getComputedStyle(bouquet).translate),'none');
      await capture(page, 'old-water'+suffix);
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.care-fresh-pour')).opacity) > .8);
      await capture(page, 'fresh-water'+suffix);
      await page.getByRole('button',{name:'Về góc nhỏ',exact:true}).waitFor();
      assert.deepEqual(await careRoom.locator('.canonical-head').evaluateAll(heads => heads.map(head => head.getAttribute('transform'))),initial);
    }

    await page.getByRole('button',{name:index === 3 ? 'Về góc nhỏ' : 'Câu tiếp theo',exact:true}).waitFor();
    assert.equal(await progress.innerText(), 'Chăm hoa hôm nay: '+(index+1)+'/4');
    if (gentle) assert.equal(await thought.locator('.care-thought-text').innerText(),activity.thought);
  }

  for (const [index, activity] of careActivities.entries()) {
    await runCare(activity,index,false,'night');
    if (index === 0) {
      await page.getByRole('button',{name:'Để mình quay lại sau',exact:true}).click();
      await page.reload();
      await openCare();
    } else {
      await page.getByRole('button',{name:index === 3 ? 'Về góc nhỏ' : 'Câu tiếp theo',exact:true}).click();
    }
  }
  await page.reload();
  assert.ok(await page.getByText('Chăm hoa hôm nay: 4/4',{exact:true}).isVisible());
  assert.equal(await page.locator('.care-attached-leaf').count(),0);
  assert.equal(await page.locator('.care-cut-leaf-on-table').count(),1);
  await bell.click();
  assert.equal(await page.getByText('Đã chăm hoa hôm nay',{exact:true}).count(),1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.notification-count').count(),0);

  await modes.click();
  assert.equal(await page.locator('.room').getAttribute('data-light'),'night');
  await dressRoom();
  await page.clock.setFixedTime(new Date(clockStart + 86400000));
  await page.reload();
  await openCare();
  assert.equal(await careRoom.getAttribute('data-needs-water'),'true');
  for (const [index, activity] of careActivities.entries()) {
    if (index === 1) await page.setViewportSize({width:390,height:840});
    if (index === 2) await page.setViewportSize({width:1440,height:960});
    await runCare(activity,index,true,'day');
    assert.equal(await careRoom.getAttribute('data-needs-water'),'false');
    await page.getByRole('button',{name:index === 3 ? 'Về góc nhỏ' : 'Câu tiếp theo',exact:true}).click();
  }
  assert.ok(await page.getByText('Chăm hoa hôm nay: 4/4',{exact:true}).isVisible());
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('my-bouquet-excel-v2')));
  assert.deepEqual(saved.reflections, {});
  assert.deepEqual(Object.keys(saved.dailyCare).sort(), ['completed','day']);
  assert.deepEqual(saved.dailyCare.completed, careActivities.map(({id}) => id));

  await page.clock.setFixedTime(new Date(clockStart + 172800000));
  await page.reload();
  await page.emulateMedia({reducedMotion:'reduce'});
  await openCare();
  await page.getByRole('button',{name:'Không',exact:true}).click();
  assert.equal(await thought.getAttribute('data-complete'),'true');
  assert.equal(await thought.locator('.care-thought-text').innerText(),careActivities[0].thought);
  await page.getByRole('button',{name:'Câu tiếp theo',exact:true}).waitFor();
  await page.getByRole('button',{name:'Để mình quay lại sau',exact:true}).click();
  for(const width of [900,768,600,390,320]){
    await page.setViewportSize({width,height:840});
    const [viewport,body]=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
    assert.equal(body,viewport);
    await bell.click();
    const panel=await page.locator('.game-notification-panel').boundingBox();
    assert.ok(panel.x>=0&&panel.x+panel.width<=width);
    await page.keyboard.press('Escape');
    if(width===390) await capture(page, 'bouquet-mobile-room');
    await page.getByRole('button',{name:'Sổ hoa',exact:true}).click();
    const columns = await journal.locator('.flower-journal-grid').evaluate(grid =>
      getComputedStyle(grid).gridTemplateColumns.split(' ').length);
    assert.equal(columns, width > 880 ? 5 : width > 660 ? 4 : width > 580 ? 3 : 2);
    if(width===390) await capture(page, 'bouquet-mobile');
    await page.keyboard.press('Escape');
    if(width===900) {
      const room=await page.locator('.room').boundingBox(), welcome=await page.locator('.interaction-panel').boundingBox();
      assert.ok(Math.abs(room.height-welcome.height)<1,JSON.stringify({room,welcome}));
    }
  }
  await page.setViewportSize({width:390,height:840});
  await capture(page, 'bouquet-mobile-room-day');
  await page.getByRole('button',{name:'Sổ hoa',exact:true}).click();
  await capture(page, 'bouquet-mobile-journal-day');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{
    localStorage.setItem('release-test-unrelated','keep');
    localStorage.setItem('my-bouquet-excel-v2-before-reset','old');
  });
  await page.getByRole('button',{name:'Cài đặt',exact:true}).click();
  page.once('dialog', confirmation => confirmation.accept());
  await deletion.click();
  await page.locator('.title-start').waitFor();
  await page.reload();
  await page.locator('.title-start').waitFor();
  assert.deepEqual(await page.evaluate(()=>[
    localStorage.getItem('my-bouquet-excel-v2'),
    localStorage.getItem('my-bouquet-excel-v2-before-reset'),
    localStorage.getItem('release-test-unrelated'),
  ]),[null,null,'keep']);
  assert.deepEqual(errors,[]);
  console.log('Chrome passed: network retry, first-vase gate, eight care paths, Vietnamese thought bubbles, reload and local-day rollover, deletion, notifications and journal, 320–1440px.');
} finally {await browser.close();}
