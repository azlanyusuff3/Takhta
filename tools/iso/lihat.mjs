// Pictures of the isometric trial: node tools/iso/lihat.mjs → /tmp/iso-*.png
import { chromium, devices } from '../pw.mjs'; import { serve } from '../serve.mjs';
const s=await serve(0),b=await chromium.launch(),c=await b.newContext({...devices['Galaxy S9+'],serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text()));
await p.goto(s.url);await p.getByRole('button',{name:'Mula main'}).waitFor();
const go=async(n,map,x,y,d,min=600,f={bell:1,job:1,teo:1})=>{await p.evaluate(([map,x,y,d,m,f])=>{const s=nds.START();s.flags=f;s.minute=m;s.steps=9;nds.begin(s);nds.enter(map,x,y,d)},[map,x,y,d,min,f]);await p.waitForTimeout(3200);await p.screenshot({path:`/tmp/iso-${n}.png`});};
await go('desa','seri',14,15,'down');await go('inn-luar','seri',8,10,'up');await go('malam','seri',17,17,'right',1290);await go('padang','padang',13,16,'right');await go('jambatan','jambatan',12,12,'right');await go('guild','guild',4,4,'up');await go('inn','inn',4,4,'left');await go('kedai','kedai',3,4,'up');
await b.close();s.close();
