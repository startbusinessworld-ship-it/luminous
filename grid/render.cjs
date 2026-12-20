const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const dir='/home/user/luminous/grid'; const out='/home/user/luminous/media/covers';
(async()=>{
const items = JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
fs.mkdirSync(out,{recursive:true});
const b = await chromium.launch();
for (const [n,h] of items) {
  const p = await b.newPage({viewport:{width:1080,height:h}, deviceScaleFactor:1});
  await p.goto('file://'+path.join(dir,'html',n+'.html'));
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({path:path.join(out,n+'.jpg'), type:'jpeg', quality:90});
  await p.close();
}
await b.close(); console.log('ok');})();
