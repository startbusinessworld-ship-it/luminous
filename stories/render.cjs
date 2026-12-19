// node render.cjs  (run from a directory outside the repo; uses the preinstalled Playwright)
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const dir=path.resolve(process.argv[2]||'/home/user/luminous/stories');
(async()=>{
const m = JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const only = process.argv.slice(3);
fs.mkdirSync(path.join(dir,'png'),{recursive:true});
const b = await chromium.launch();
const p = await b.newPage({viewport:{width:1080,height:1920}, deviceScaleFactor:1});
for (const n of m.pages) {
  if (only.length && !only.some(o=>n.startsWith(o))) continue;
  await p.goto('file://'+path.join(dir,'html',n+'.html'));
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({path:path.join(dir,'png',n+'.png'), omitBackground: !!m.videos[n]});
}
await b.close(); console.log('ok');})();
