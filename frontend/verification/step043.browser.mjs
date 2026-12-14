import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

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
  for(let i=0;i<10;i++){
    await page.locator('.answer-option input').first().check();
    if(i) await page.waitForTimeout(230);
    await page.locator('.question-navigation button').last().click();
  }
  await page.locator('.screen-arrange').waitFor();
  assert.deepEqual(responses,[200]);
  await page.getByRole('button',{name:'Chọn một chiếc bình'}).click();
  await page.getByRole('button',{name:/Tiếp theo/}).click();
  await page.getByRole('button',{name:/Góc nhỏ xong rồi/}).click();
  await page.getByRole('button',{name:'Mở lá thư'}).click();
  const greeting=page.getByRole('heading',{name:'Gửi bạn,'});
  await greeting.waitFor();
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
  await page.locator('.tray-cell').first().click();
  const closeFlower = page.getByRole('button',{name:'Đóng chi tiết hoa'});
  assert.equal(await closeFlower.evaluate(button => getComputedStyle(button).backgroundColor), 'rgb(242, 161, 161)');
  await closeFlower.click();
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
  const bell=page.locator('.palette-bell');
  await bell.click();
  assert.equal(await page.locator('.notification-item').count(),8);
  await page.getByRole('button',{name:'Đóng thông báo'}).click();
  assert.equal(await page.locator('.notification-count').count(),0);

  const openCare = () => page.getByRole('button',{name:'Chăm hoa',exact:true}).click();
  await openCare();
  const reflectionToggle = () => page.getByRole('button',{name:'Tự suy ngẫm hôm nay (tùy chọn)',exact:true}).click();
  await reflectionToggle();
  assert.equal(await page.locator('.daily-reflection h3').count(),4);
  const firstReflection = await page.locator('.daily-reflection h3').first().innerText();
  await page.locator('.daily-reflection .yes-no button').first().click();
  assert.ok(await page.locator('.daily-reflection .care-response').isVisible());
  assert.equal(await page.locator('.care-progress').innerText(),'0/4 hoạt động hôm nay');
  await page.getByRole('button',{name:'Bỏ qua phần tự suy ngẫm'}).click();
  await page.getByRole('button',{name:'Về góc nhỏ',exact:true}).click();
  await page.reload();
  await openCare();
  await reflectionToggle();
  assert.equal(await page.locator('.daily-reflection h3').first().innerText(),firstReflection);
  assert.equal(await page.locator('.daily-reflection .yes-no button').first().getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Bỏ qua phần tự suy ngẫm'}).click();

  await page.emulateMedia({reducedMotion:'no-preference'});
  const careRoom = page.locator('.screen-care .room');
  const activity = id => page.locator('.care-action-'+id);
  await page.evaluate(() => {
    const create = AudioContext.prototype.createBuffer;
    window.careSoundCues = [];
    AudioContext.prototype.createBuffer = function (...args) {
      window.careSoundCues.push(args[1] / args[2]);
      return create.apply(this, args);
    };
  });
  await sound.click();
  async function finishActivity(id, count) {
    await page.waitForFunction(({id,count}) =>
      !document.querySelector('.room').dataset.care &&
      document.querySelector('.care-action-'+id).disabled &&
      document.querySelector('.care-progress').textContent.startsWith(count+'/4'), {id,count});
  }

  await activity('watering').click();
  assert.equal(await careRoom.getAttribute('data-care'),'watering');
  assert.equal(await activity('pruning').isDisabled(),true);
  assert.equal(await page.locator('.care-progress').innerText(),'0/4 hoạt động hôm nay');
  await page.waitForTimeout(710);
  assert.ok(await careRoom.locator('.care-water-stream').evaluate(element => Number(getComputedStyle(element).opacity) > .5));
  await capture(page, 'care-watering');
  await finishActivity('watering',1);
  await bell.click();
  assert.ok(await page.getByText('Bình hoa đã được tưới nước.').isVisible());
  assert.equal(await page.locator('.notification-count').innerText(),'1');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.notification-count').count(),0);

  assert.equal(await careRoom.locator('.care-attached-leaf').count(),1);
  await activity('pruning').click();
  await page.waitForTimeout(650);
  await capture(page, 'care-scissors');
  await page.waitForTimeout(395);
  assert.ok(await careRoom.locator('.care-falling-leaf').evaluate(element => Number(getComputedStyle(element).opacity) > .5));
  assert.equal(await careRoom.locator('.care-attached-leaf').evaluate(element => getComputedStyle(element).visibility), 'hidden');
  await capture(page, 'care-falling-leaf');
  await finishActivity('pruning',2);
  assert.equal(await careRoom.locator('.care-attached-leaf').count(),0);
  assert.equal(await careRoom.locator('.care-cut-leaf-on-table').count(),1);

  await activity('light').click();
  assert.equal(await careRoom.getAttribute('data-light'),'night');
  assert.ok(await careRoom.locator('.care-lamp-glow').isVisible());
  await capture(page, 'care-night-light');
  await finishActivity('light',3);

  const positionsBefore = await careRoom.locator('.canonical-head').evaluateAll(heads => heads.map(head => head.getAttribute('transform')));
  await activity('replace-water').click();
  await page.waitForTimeout(1000);
  assert.equal(await careRoom.locator('.care-bouquet').evaluate(element => getComputedStyle(element).translate), '0px -15px');
  await capture(page, 'care-old-water');
  await page.waitForTimeout(870);
  await capture(page, 'care-fresh-water');
  await finishActivity('replace-water',4);
  assert.deepEqual(await careRoom.locator('.canonical-head').evaluateAll(heads => heads.map(head => head.getAttribute('transform'))), positionsBefore);
  assert.deepEqual(await page.evaluate(() => window.careSoundCues.map(seconds => Math.round(seconds*100))), [55, 9, 55, 55]);

  await page.reload();
  assert.ok(await page.getByText('Chăm hoa hôm nay · 4/4').isVisible());
  assert.equal(await page.locator('.care-attached-leaf').count(),0);
  assert.equal(await page.locator('.care-cut-leaf-on-table').count(),1);
  assert.equal(await page.locator('.notification-count').innerText(),'3');
  await bell.click();
  await page.mouse.click(60,125);
  assert.equal(await bell.getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('.notification-count').count(),0);

  await modes.click();
  assert.equal(await page.locator('.room').getAttribute('data-light'),'night');
  await page.clock.setFixedTime(new Date(Date.now() + 86400000));
  await page.reload();
  assert.equal(await page.locator('.room').getAttribute('data-needs-water'),'true');
  await page.setViewportSize({width:390,height:840});
  await openCare();
  await activity('light').click();
  await page.waitForTimeout(580);
  assert.equal(await careRoom.getAttribute('data-light'),'day');
  assert.equal(await careRoom.locator('.window-curtain').first().evaluate(element => getComputedStyle(element).translate),'-9px');
  await capture(page, 'care-day-light-mobile');
  await finishActivity('light',1);
  await activity('watering').click();
  await finishActivity('watering',2);
  assert.equal(await careRoom.getAttribute('data-needs-water'),'false');
  await page.getByRole('button',{name:'Về góc nhỏ',exact:true}).click();
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [900,768,390,320]){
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
    assert.equal(columns, width > 880 ? 5 : width > 580 ? 4 : 2);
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
  assert.deepEqual(errors,[]);
  console.log('Chrome passed: real API 200; four care actions with visual phases and audio cues, optional reflection, saved condition and daily rollover, notification persistence, journal privacy, one-click letter, 1440/900/768/390/320px.');
} finally {await browser.close();}
