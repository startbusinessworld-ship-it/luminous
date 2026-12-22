const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const dir='/home/user/luminous/highlights2';
(async()=>{
const names = JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const only = process.argv.slice(2);
fs.mkdirSync(path.join(dir,'png'),{recursive:true});
const b = await chromium.launch();
const p = await b.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
for (const n of names) {
  if (only.length && !only.some(o=>n.startsWith(o))) continue;
  await p.goto('file://'+path.join(dir,'html',n+'.html'));
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({path:path.join(dir,'png',n+'.png')});
}
await b.close(); console.log('ok');})();
