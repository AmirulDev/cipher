import { webkit, chromium } from "playwright";
import fs from "node:fs";
const which = process.argv[2] === "chromium" ? chromium : webkit;
const BASE = process.env.BASE || "http://127.0.0.1:4180";
const OUT = process.env.OUT || "probe-out";
fs.mkdirSync(OUT, { recursive: true });
const b = await which.launch();
const log = (...a) => console.log(which.name(), ...a);
let totalBad = 0;
const SEL = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [cmdk-item], [data-sidebar-target], [data-list-item]';
async function open(pg, theme="dark") {
  const p = await b.newPage({ viewport:{width:1280,height:900} });
  await p.goto(`${BASE}/visual.html?page=${pg}&theme=${theme}`); await p.waitForTimeout(2500); return p;
}
async function tableProbe(pg) {
  const p = await open(pg);
  const n = await p.evaluate(()=>{const r=[...document.querySelectorAll("tbody > tr")];r.forEach((e,i)=>e.dataset.probe=i);return r.length;});
  let bad=0, tested=0;
  for (let i=0;i<n;i++){
    const r=p.locator(`tr[data-probe="${i}"]`); if(!(await r.isVisible())) continue;
    if (await r.evaluate(e=>e.closest("tbody").parentElement.closest("tbody, td")!==null)) continue;
    await r.scrollIntoViewIfNeeded(); const bb=await r.boundingBox(); if(!bb||bb.height<4) continue;
    for (const fx of [0.2,0.6]) {
      const x=bb.x+bb.width*fx, y=bb.y+bb.height/2; if (y<0||y>900||x>1280) continue;
      await p.mouse.move(x,y,{steps:2}); await p.waitForTimeout(60);
      const res = await p.evaluate(([x,y])=>{const hit=document.elementFromPoint(x,y)?.closest("tbody > tr")?.dataset.probe;const hov=[...document.querySelectorAll("tbody > tr")].filter(r=>{const v=getComputedStyle(r).getPropertyValue("--cipher-table-row-hover").trim();return v&&v!=="transparent";}).map(r=>r.dataset.probe);return {hit,hov};},[x,y]);
      tested++;
      const kinds = await r.evaluate(e=>e.hasAttribute("data-row-kind")||e.hasAttribute("data-loading")||e.hasAttribute("data-spacer")||e.hasAttribute("data-full-width")||e.hasAttribute("data-restricted")||!!e.closest("thead,tfoot"));
      const expect = kinds ? [] : [String(i)];
      const extra = res.hov.filter(h=>!expect.includes(h));
      if (res.hit!==String(i) || extra.length) { bad++; if (bad<=10) { log(pg,"row",i,fx,JSON.stringify(res)); await p.screenshot({path:`${OUT}/${which.name()}-${pg}-row${i}.png`}); } }
    }
  }
  log("TABLE",pg,"tested",tested,"bad",bad); totalBad+=bad; await p.close();
}
async function listProbe(pg) {
  const p = await open(pg);
  const lists = await p.evaluate(()=>{const L=[...document.querySelectorAll("[data-list-highlight]")];L.forEach((l,i)=>l.dataset.probeList=i);return L.length;});
  let bad=0, tested=0;
  for (let li=0; li<lists; li++){
    const items = await p.evaluate(([li,SEL])=>{const l=document.querySelector(`[data-probe-list="${li}"]`);if(!l)return 0;l.scrollIntoView({block:"center"});const it=[...l.querySelectorAll(SEL)].filter(e=>e.closest("[data-list-highlight]")===l && e.offsetParent && !e.matches('[data-disabled]:not([data-disabled="false"]),[aria-disabled="true"],[disabled]'));it.forEach((e,i)=>e.dataset.probeItem=li+"-"+i);return it.length;},[li,SEL]);
    if (items<2) continue;
    for (const order of [[items-1,0],[0],[1,0],[items-1,Math.floor(items/2),0]]) {
      await p.mouse.move(2,2,{steps:3}); await p.waitForTimeout(200);
      for (const ii of order){ const bb=await p.locator(`[data-probe-item="${li}-${ii}"]`).boundingBox(); if(!bb) continue; await p.mouse.move(bb.x+bb.width/2, bb.y+bb.height/2, {steps:5}); }
      const want=order.at(-1); const seq=[];
      for (const t of [30,150,500]) { await p.waitForTimeout(t);
        seq.push(await p.evaluate(([li,want])=>{const l=document.querySelector(`[data-probe-list="${li}"]`);if(!l)return {gone:1};const th=[...l.querySelectorAll('[data-thumb]')].filter(t=>t.closest("[data-list-highlight]")===l);const it=[...l.querySelectorAll('[data-probe-item]')];const rows=it.map(e=>e.getBoundingClientRect());const shown=th.filter(t=>+getComputedStyle(t).opacity>0.5).map(t=>{const r=t.getBoundingClientRect();return t.dataset.thumb+"@"+rows.findIndex(q=>Math.abs(q.top-r.top)<3&&Math.abs(q.height-r.height)<3);});return {shown, want}},[li,want])); }
      tested++;
      const fin=seq.at(-1);
      if (fin.gone) continue;
      if (fin.shown.includes("selection@"+want) && !fin.shown.some(x=>x.startsWith("hover@"))) continue;
      if (!fin.shown.includes("hover@"+want) || fin.shown.some(s=>s.startsWith("hover@")&&s!=="hover@"+want)) { bad++; if(bad<=10){ log(pg,"list",li,"order",order.join(">"),JSON.stringify(seq)); await p.screenshot({path:`${OUT}/${which.name()}-${pg}-list${li}-${order.join("_")}.png`}); } }
    }
  }
  log("LIST",pg,"lists",lists,"tested",tested,"bad",bad); totalBad+=bad; await p.close();
}
async function rowMenuProbe(pg) {
  const p = await open(pg);
  const trig = await p.evaluate(()=>{const t=[...document.querySelectorAll('tbody [aria-haspopup="menu"]')].filter(e=>e.offsetParent);t.forEach((e,i)=>e.dataset.probeTrig=i);return t.length;});
  let bad=0, tested=0;
  for (let i=0;i<Math.min(trig,12);i++) for (const delay of [0,80,300]) {
    const t=p.locator('tbody [aria-haspopup="menu"]:visible').nth(i); if(!(await t.count())) continue; await t.scrollIntoViewIfNeeded().catch(()=>{}); const tb=await t.boundingBox(); if(!tb) continue;
    await p.mouse.move(tb.x+tb.width/2,tb.y+tb.height/2,{steps:3}); await p.mouse.down(); await p.mouse.up();
    const ok = await p.waitForSelector('[role="menu"][data-state="open"]',{timeout:2000}).catch(()=>null); if(!ok){continue;}
    await p.waitForTimeout(delay);
    const n = await p.evaluate((SEL)=>{const m=document.querySelector('[role="menu"][data-state="open"]');const it=[...m.querySelectorAll(SEL)].filter(e=>!e.matches('[aria-disabled="true"],[data-disabled]:not([data-disabled="false"])'));it.forEach((e,i)=>e.dataset.probeMi=i);return it.length;},SEL);
    if (n<1) { await p.keyboard.press("Escape"); continue; }
    const fb=await p.locator('[data-probe-mi="0"]').boundingBox();
    await p.mouse.move(fb.x+fb.width/2,fb.y+fb.height/2,{steps:6}); await p.waitForTimeout(500);
    const res = await p.evaluate(()=>{const m=document.querySelector('[role="menu"][data-state="open"]');const it=[...m.querySelectorAll('[data-probe-mi]')];const rows=it.map(e=>e.getBoundingClientRect());return [...m.querySelectorAll('[data-thumb]')].filter(t=>+getComputedStyle(t).opacity>0.5).map(t=>{const r=t.getBoundingClientRect();return t.dataset.thumb+"@"+rows.findIndex(q=>Math.abs(q.top-r.top)<3);});});
    tested++;
    if (!res.includes("hover@0") || res.some(s=>s.startsWith("hover@")&&s!=="hover@0")) { bad++; if(bad<=10){log(pg,"trigger",i,"delay",delay,JSON.stringify(res)); await p.screenshot({path:`${OUT}/${which.name()}-${pg}-trig${i}-${delay}.png`});} }
    await p.keyboard.press("Escape"); await p.waitForTimeout(250);
    await p.mouse.move(tb.x-200>0?tb.x-200:5, tb.y, {steps:3}); await p.waitForTimeout(100);
    const stale = await p.evaluate(()=>[...document.querySelectorAll("tbody > tr")].filter(r=>{const v=getComputedStyle(r).getPropertyValue("--cipher-table-row-hover").trim();return v&&v!=="transparent"&&!r.matches(":hover");}).length);
    if (stale) { bad++; log(pg,"stale row hover after menu close, trigger",i); }
  }
  log("ROWMENU",pg,"tested",tested,"bad",bad); totalBad+=bad; await p.close();
}
for (const pg of ["table","access-list"]) await tableProbe(pg);
for (const pg of ["dropdown-menu","context-menu","select","combobox","sidebar","command-menu"]) await listProbe(pg);
for (const pg of ["table","access-list"]) await rowMenuProbe(pg);
log("TOTAL BAD", totalBad);
await b.close();
