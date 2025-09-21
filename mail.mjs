import puppeteer from 'puppeteer';

const Gamerun = async () => {
  console.log('Launching browser and opening Shell Shockers...');
  const browser = await puppeteer.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox'
    ]
  });

  const page = await browser.newPage();
  await page.goto('https://shellshock.io', { waitUntil: 'networkidle2' });

  const frame = page.frames().find(f => f.url().includes('shellshock'));
  if (!frame) {
    console.log('Game frame not found.');
    await browser.close();
    return;
  }

  // Force display of join popup
  await frame.waitForSelector('#joinPrivateGamePopup');
  console.log('Priv Game popup detected!')
  await frame.evaluate(() => {
    const popup = document.querySelector('#joinPrivateGamePopup');
    if (popup) popup.style.display = 'block';
  });
  await new Promise(res => setTimeout(res, 3000));
  await frame.evaluate(() => {
    const btn = document.querySelector('#joinPrivateGamePopup button[name="play"]');
    if (btn) btn.click();
  });
  await new Promise(res => setTimeout(res, 3000));
  await frame.evaluate(() => {
    const tutorialPopup = document.getElementById('tutorialPopup button');
    if (tutorialPopup && getComputedStyle(tutorialPopup).display !== 'none') {
      tutorialPopup.click() 
      return; 
    } 
  }); 
  await frame.waitForSelector('#gameOptionsPopup', { visible: true }); 
  console.log('Detected options menu')
  const gameCode = async ()=>{
    return await frame.evaluate(() => {
      const codeElement = document.querySelector('#gameOptionsPopup div.nowrap h1');
      codeElement.style.display = 'block'
      return codeElement ? codeElement.textContent : null;
    });
  }
  const code = await gameCode();
  return code;
};

console.log(await Gamerun())
