// Render a cheat sheet document to one self-contained HTML file.
// The page is print-ready: @page matches the paper, and a small inline script
// lays the sections out in balanced columns and shrinks or grows the text until
// everything fits exactly one page per side. It sets data-fit="ok" on <html>,
// or data-fit="overflow" when the text cannot fit at the smallest readable size.

import { esc, inline, langDir } from './text.mjs';
import { keysHtml, keysDiffer } from './keys.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, DEFAULT_ORIENTATION, ORIENTATIONS, pageSize, defaultColumns } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME, PREVIEW_THEMES } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d9d6;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px 64px}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;padding:var(--pad);
  font-size:calc(var(--pt) * 1pt * var(--scale, 1) * var(--tf, 1));line-height:1.36;color:var(--ink);background:var(--paper);font-family:var(--font-body);
  overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18);--sgap:.85em;--cgap:1em}
.sh-head{flex:none;display:flex;align-items:flex-end;justify-content:space-between;gap:1.2em;margin-bottom:1em}
.sh-id{min-width:0}
.sh-kicker{font-size:.8em;letter-spacing:.14em;text-transform:uppercase;margin-bottom:.35em}
.sh-title{font-family:var(--font-head);font-size:2.3em;line-height:1.02}
.sh-sub{font-size:1em;margin-top:.4em;color:var(--muted);max-width:46em}
.sh-legend{flex:none;display:flex;flex-direction:column;gap:.3em;align-items:flex-start;font-size:.8em;color:var(--muted)}
.sh-legend .lg{display:flex;gap:.4em;align-items:center;white-space:nowrap}
.sh-head.compact{align-items:baseline}
.sh-head.compact .sh-title{font-size:1.35em}
.sh-grid{flex:1 1 auto;min-height:0;column-count:var(--cols);column-gap:var(--cgap)}
.sh-grid.laid{display:flex;column-count:auto;gap:var(--cgap)}
.sh-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:var(--sgap)}
.sec{flex:none;break-inside:avoid;margin-bottom:var(--sgap);min-width:0}
.laid .sec{margin-bottom:0}
.sec-title{font-family:var(--font-head);font-size:1.12em;line-height:1.15;display:flex;gap:.5em;align-items:baseline}
.sec-intro{font-size:.9em;color:var(--muted);margin-top:.25em}
.sec-body{display:grid;grid-template-columns:fit-content(50%) minmax(0,1fr);column-gap:.75em;row-gap:.34em;align-items:baseline;margin-top:.55em}
.row{display:contents}
.row.stack,.row.para,.row.codeblk,.row.tbl{display:block;grid-column:1/-1}
.row.note{display:flex;grid-column:1/-1}
.row.kr .cell{align-self:center}
.cell.k{justify-self:start;min-width:0}
.cell.t{min-width:0}
.row.stack .t{margin-top:.1em;padding-inline-start:.9em}
code.term{font-family:var(--font-mono);font-size:.94em;font-weight:500;overflow-wrap:anywhere}
.t code,.para code,.note code,.tbl code{font-family:var(--font-mono);font-size:.92em}
.ks{display:inline-flex;flex-direction:column;align-items:flex-start;gap:.22em}
.kg{display:inline-flex;flex-wrap:wrap;align-items:center;gap:.16em .5em;direction:ltr}
.step{display:inline-flex;gap:.17em;align-items:center}
kbd.k{display:inline-block;min-width:1.5em;padding:.06em .36em .1em;text-align:center;line-height:1.22;font-family:var(--font-key);font-size:.9em;font-weight:600;
  border-radius:.3em;border:.07em solid var(--key-bd);border-bottom-width:.17em;background:var(--key-bg);color:var(--key-ink);white-space:nowrap}
kbd.k.w{min-width:0;font-size:.84em;padding:.1em .38em .12em}
kbd.k.g{font-size:1.08em;line-height:1.1}
.codeblk .code{white-space:pre-wrap;font-family:var(--font-mono);font-size:.92em;line-height:1.42;padding:.5em .65em;overflow-wrap:anywhere}
.codeblk .cap{font-size:.88em;color:var(--muted);margin-top:.25em}
.tbl table{width:100%;border-collapse:collapse;font-size:.94em}
.tbl th,.tbl td{padding:.22em .4em;text-align:start;vertical-align:baseline;overflow-wrap:break-word}
.nw{white-space:nowrap}
.tbl caption{caption-side:bottom;text-align:start;font-size:.88em;color:var(--muted);padding-top:.3em}
.note{display:flex;gap:.55em;align-items:baseline;padding:.45em .65em}
.note .lbl{flex:none;font-size:.78em;font-weight:700;letter-spacing:.09em;text-transform:uppercase}
.note .msg{min-width:0}
.para{color:var(--ink)}
.sh-foot{flex:none;display:flex;justify-content:space-between;gap:1em;margin-top:.9em;padding-top:.5em;font-size:.8em;color:var(--muted)}
.sh-foot .pg{flex:none;font-variant-numeric:tabular-nums}
.pv{display:flex;flex-direction:column;align-items:center;gap:14px}
.pv-sheets{display:flex;gap:18px;align-items:flex-start}
.pv figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#25282c}
.pv figcaption span{color:#5d6168;font-weight:400}
.fit-report{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9;max-width:min(560px,92vw);background:#7a1111;color:#fff;font:600 13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;padding:10px 14px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.3)}
.fit-report[hidden]{display:none}
@media print{
  html,body{width:var(--page-w);margin:0}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;break-after:page;page-break-after:always}
  .sheet:last-of-type{break-after:auto;page-break-after:auto}
  .fit-report{display:none}
}`;

// Lay the sections out in balanced columns, then find the largest text size
// that fits the page, between the paper's floor and 1.3 times its body size.
// Runs again after web fonts load and before printing.
const FIT_SCRIPT = `(function(){
var MAX=1.3;
function q(s,r){return [].slice.call((r||document).querySelectorAll(s));}
function sum(a){return a.reduce(function(x,y){return x+y;},0);}
function size(g,h,gap){return sum(g.map(function(i){return h[i];}))+gap*Math.max(0,g.length-1);}
function packed(h,n,gap,H){
  var m=h.length;
  function pack(cap){var g=[[]],cur=0;
    for(var i=0;i<m;i++){var last=g[g.length-1];var add=(last.length?gap:0)+h[i];
      if(last.length&&g.length<n&&(cur+add>cap||m-i<=n-g.length)){g.push([]);cur=0;add=h[i];last=g[g.length-1];}
      last.push(i);cur+=add;}
    return g;}
  var lo=Math.max.apply(null,h),hi=sum(h)+gap*m;
  for(var t=0;t<30;t++){var mid=(lo+hi)/2;var g=pack(mid);var over=false;
    for(var k=0;k<g.length;k++){if(size(g[k],h,gap)>mid+0.01)over=true;}
    if(over)lo=mid;else hi=mid;}
  var a=pack(hi);
  var ch=[],b=[];for(var c=0;c<n;c++){ch.push(0);b.push([]);}
  for(var j=0;j<m;j++){var s=0;for(var c2=1;c2<n;c2++){if(ch[c2]<ch[s])s=c2;}ch[s]+=(b[s].length?gap:0)+h[j];b[s].push(j);}
  var d=balanced(h,n,gap,Math.max(hi+0.5,Math.min(hi*1.04,H)));
  if(d)a=d;
  var order=h.map(function(_,i){return i;}).sort(function(x,y){return h[y]-h[x]||x-y;});
  var lh=[],c3=[];for(var c3i=0;c3i<n;c3i++){lh.push(0);c3.push([]);}
  order.forEach(function(j3){var s3=0;for(var q3=1;q3<n;q3++){if(lh[q3]<lh[s3])s3=q3;}lh[s3]+=(c3[s3].length?gap:0)+h[j3];c3[s3].push(j3);});
  c3.forEach(function(g){g.sort(function(x,y){return x-y;});});
  function worst(g){return Math.max.apply(null,g.map(function(x){return size(x,h,gap);}));}
  var cands=[a,b,c3],mx=cands.map(worst),best=Math.min.apply(null,mx),pick=a,low=1e30;
  if(mx[0]<=best*1.08)return a;
  cands.forEach(function(g,i){
    if(mx[i]>best*1.03)return;
    var rag=sum(g.map(function(x){var d=mx[i]-size(x,h,gap);return d*d;}));
    if(rag<low){low=rag;pick=g;}
  });
  return pick;
}
function balanced(h,n,gap,cap){
  var m=h.length,k=Math.min(n,m),INF=1e18,pre=[0],i,j,s;
  for(i=0;i<m;i++)pre.push(pre[i]+h[i]);
  function sz(a,b){return pre[b]-pre[a]+gap*(b-a-1);}
  var dp=[],from=[];
  for(j=0;j<=k;j++){dp.push([]);from.push([]);for(i=0;i<=m;i++){dp[j].push(INF);from[j].push(-1);}}
  dp[0][0]=0;
  for(j=1;j<=k;j++)for(i=j;i<=m;i++)for(s=j-1;s<i;s++){
    if(dp[j-1][s]>=INF)continue;
    var w=sz(s,i);if(w>cap)continue;
    var v=dp[j-1][s]+w*w;if(v<dp[j][i]){dp[j][i]=v;from[j][i]=s;}
  }
  if(dp[k][m]>=INF)return null;
  var g=[],e=m;
  for(j=k;j>=1;j--){var st=from[j][e],grp=[];for(var x=st;x<e;x++)grp.push(x);g.unshift(grp);e=st;}
  return g;
}
function place(sh,scale){
  sh.style.setProperty('--scale',String(scale));
  var grid=sh.querySelector('.sh-grid');
  if(!sh._s)sh._s=q('.sec',sh);
  var all=sh._s;
  var n=Math.max(1,Math.min(+sh.getAttribute('data-cols')||1,all.length));
  grid.classList.add('laid');
  while(grid.firstChild)grid.removeChild(grid.firstChild);
  var cols=[];for(var i=0;i<n;i++){var c=document.createElement('div');c.className='sh-col';grid.appendChild(c);cols.push(c);}
  all.forEach(function(s){cols[0].appendChild(s);});
  var gap=parseFloat(getComputedStyle(cols[0]).rowGap)||0;
  var h=all.map(function(s){return s.getBoundingClientRect().height;});
  var H=grid.clientHeight,ok=true;
  var groups=packed(h,n,gap,H);
  groups.forEach(function(g,gi){g.forEach(function(k){cols[gi].appendChild(all[k]);});});
  cols.forEach(function(c){if(c.scrollHeight>H+1)ok=false;});
  sh._cols=cols;
  return ok;
}
function solve(sh){
  var f=+sh.getAttribute('data-floor');
  if(place(sh,MAX))return {s:MAX,ok:true};
  if(!place(sh,f))return {s:f,ok:false};
  var lo=f,hi=MAX;
  for(var i=0;i<10;i++){var m=(lo+hi)/2;if(place(sh,m))lo=m;else hi=m;}
  return {s:lo,ok:true};
}
function relax(sh){
  var H=sh.querySelector('.sh-grid').clientHeight;
  sh._cols.forEach(function(c){
    var a=c.firstElementChild,z=c.lastElementChild;
    if(!a){return;}
    var used=z.getBoundingClientRect().bottom-a.getBoundingClientRect().top;
    var gaps=Math.max(1,c.children.length-1),em=parseFloat(getComputedStyle(c).fontSize);
    c.style.justifyContent=((H-used)/gaps<=em*1.6)?'space-between':'flex-start';
  });
}
function fit(){
  var sheets=q('.sheet');
  var res=sheets.map(solve);
  var f=+sheets[0].getAttribute('data-floor');
  var s=Math.max(f,Math.floor(Math.min.apply(null,res.map(function(r){return r.s;}))*1000)/1000);
  function settle(){return sheets.map(function(sh){return place(sh,s);}).every(Boolean);}
  var ok=settle();
  while(!ok&&s>f){s=Math.max(f,Math.floor((s-0.012)*1000)/1000);ok=settle();}
  sheets.forEach(relax);
  var pt=0;
  sheets.forEach(function(sh){pt=+sh.getAttribute('data-pt')*s;sh.setAttribute('data-scale',String(s));sh.setAttribute('data-size',pt.toFixed(2));});
  document.documentElement.setAttribute('data-fit',ok?'ok':'overflow');
  var rep=document.querySelector('.fit-report');
  if(rep){if(ok){rep.hidden=true;}else{rep.textContent='This sheet does not fit at its smallest readable size ('+pt.toFixed(1)+' pt). Cut some rows, add a column, add a side ("sides": 2 to 4) or pick a larger paper.';rep.hidden=false;}}
}
fit();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
addEventListener('load',fit);addEventListener('beforeprint',fit);
})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pick(value, list, name) {
  if (!list.includes(value)) throw new Error(`unknown ${name} "${value}"; use one of: ${list.join(', ')}`);
  return value;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const len = (s) => [...String(s ?? '')].length;

/** A rough height for one item, in text lines. Used to split a two-sided sheet. */
function itemWeight(item, wrap = 1) {
  if (item.table) return 1.4 + (item.table.rows?.length || 0) + (item.table.head ? 1 : 0);
  if (item.code !== undefined) return 1 + String(item.code).split('\n').length + (len(item.text) * wrap) / 50;
  const body = item.tip ?? item.warning ?? item.text ?? '';
  return 1 + (len(body) * wrap) / 40;
}

// wrap > 1 for themes whose type runs wide (monospace), so their text wraps onto more lines.
const sectionWeight = (sec, wrap = 1) => 2.2 + (sec.intro ? 1 : 0) + sec.items.reduce((a, it) => a + itemWeight(it, wrap), 0);

/** Split the sections into runs, one per side, so the heaviest side is as light as it can be. */
function splitSides(sections, sides = 2, wrap = 1) {
  const w = sections.map((s) => sectionWeight(s, wrap));
  const m = w.length;
  const n = Math.max(1, Math.min(sides, m));
  const pre = [0];
  w.forEach((x) => pre.push(pre[pre.length - 1] + x));
  // best[k][i]: the smallest possible weight of the heaviest side when the first i sections go on k sides.
  const best = Array.from({ length: n + 1 }, () => Array(m + 1).fill(Infinity));
  const cut = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  best[0][0] = 0;
  for (let k = 1; k <= n; k++) {
    for (let i = k; i <= m; i++) {
      for (let j = k - 1; j < i; j++) {
        const v = Math.max(best[k - 1][j], pre[i] - pre[j]);
        if (v < best[k][i]) {
          best[k][i] = v;
          cut[k][i] = j;
        }
      }
    }
  }
  const groups = [];
  for (let k = n, i = m; k > 0; k--) {
    groups.unshift(sections.slice(cut[k][i], i));
    i = cut[k][i];
  }
  return groups;
}

function rowHtml(item, platform) {
  const text = item.text === undefined ? '' : inline(item.text);
  if (item.keys !== undefined) {
    return `<div class="row kr"><div class="cell k">${keysHtml(item.keys, platform)}</div><div class="cell t" dir="auto">${text}</div></div>`;
  }
  if (item.term !== undefined) {
    const term = `<code class="term${len(item.term) <= 12 ? ' nw' : ''}" dir="auto">${esc(item.term)}</code>`;
    if (len(item.term) > 12) return `<div class="row stack"><div class="cell k">${term}</div><div class="cell t" dir="auto">${text}</div></div>`;
    return `<div class="row"><div class="cell k">${term}</div><div class="cell t" dir="auto">${text}</div></div>`;
  }
  if (item.code !== undefined) {
    const cap = item.text === undefined ? '' : `<p class="cap" dir="auto">${text}</p>`;
    return `<div class="row codeblk"><pre class="code" dir="ltr"><code>${esc(item.code)}</code></pre>${cap}</div>`;
  }
  if (item.table) {
    const { head, rows, } = item.table;
    const cells = (tag, row) => row.map((c) => `<${tag} dir="auto"${len(c) <= 9 ? ' class="nw"' : ''}>${inline(c)}</${tag}>`).join('');
    const thead = head ? `<thead><tr>${cells('th', head)}</tr></thead>` : '';
    const cap = item.caption === undefined ? '' : `<caption dir="auto">${inline(item.caption)}</caption>`;
    return `<div class="row tbl"><table>${cap}${thead}<tbody>${rows.map((r) => `<tr>${cells('td', r)}</tr>`).join('')}</tbody></table></div>`;
  }
  if (item.tip !== undefined) {
    return `<div class="row note tip"><span class="lbl" dir="auto">${esc(item.label ?? 'Tip')}</span><span class="msg" dir="auto">${inline(item.tip)}</span></div>`;
  }
  if (item.warning !== undefined) {
    return `<div class="row note warn"><span class="lbl" dir="auto">${esc(item.label ?? 'Warning')}</span><span class="msg" dir="auto">${inline(item.warning)}</span></div>`;
  }
  return `<p class="row para" dir="auto">${text}</p>`;
}

function sectionHtml(sec, index, platform) {
  const no = String(index + 1).padStart(2, '0');
  return `<section class="sec" data-c="${index % 6}">
<h2 class="sec-title"><span class="sec-no">${no}</span><span class="sec-name" dir="auto">${esc(sec.title)}</span></h2>${sec.intro ? `<p class="sec-intro" dir="auto">${esc(sec.intro)}</p>` : ''}
<div class="sec-body">${sec.items.map((it) => rowHtml(it, platform)).join('\n')}</div>
</section>`;
}

function legendHtml(doc, platform) {
  if (platform !== 'both') return '';
  const any = doc.sections.some((s) => s.items.some((it) => it.keys !== undefined && keysDiffer(it.keys)));
  if (!any) return '';
  return `<div class="sh-legend" aria-hidden="true"><span class="lg"><kbd class="k">⌘</kbd> Mac</span><span class="lg"><kbd class="k w">Ctrl</kbd> Windows and Linux</span></div>`;
}

/** The sheets of one document in one theme: one sheet per side. */
function sheets(doc, theme, o) {
  const paper = PAPERS[o.paper];
  const { w, h } = pageSize(o.paper, o.orientation);
  const cols = o.columns || defaultColumns(o.paper, o.orientation);
  const groups = o.sides > 1 && doc.sections.length > 1 ? splitSides(doc.sections, o.sides, theme.wrap) : [doc.sections];
  let offset = 0;
  return groups
    .map((group, side) => {
      const body = group.map((s, i) => sectionHtml(s, offset + i, o.platform)).join('\n');
      offset += group.length;
      const first = side === 0;
      const head = first
        ? `<header class="sh-head"><div class="sh-id">${doc.kicker ? `<p class="sh-kicker" dir="auto">${esc(doc.kicker)}</p>` : ''}<h1 class="sh-title" dir="auto">${esc(doc.title)}</h1>${doc.subtitle ? `<p class="sh-sub" dir="auto">${esc(doc.subtitle)}</p>` : ''}</div>${legendHtml(doc, o.platform)}</header>`
        : `<header class="sh-head compact"><div class="sh-id"><h1 class="sh-title" dir="auto">${esc(doc.title)}</h1></div></header>`;
      const foot = doc.footer || groups.length > 1
        ? `<footer class="sh-foot"><span dir="auto">${doc.footer ? esc(doc.footer) : ''}</span>${groups.length > 1 ? `<span class="pg">${side + 1} / ${groups.length}</span>` : ''}</footer>`
        : '';
      return `<article class="sheet theme-${theme.id}" data-side="${side + 1}" data-cols="${cols}" data-pt="${(paper.pt * theme.tf).toFixed(3)}" data-floor="${(paper.floor / (paper.pt * theme.tf)).toFixed(4)}" style="--w:${w}mm;--h:${h}mm;--pad:${paper.pad}mm;--pt:${paper.pt};--tf:${theme.tf};--cols:${cols}">
${head}
<div class="sh-grid">
${body}
</div>
${foot}
</article>`;
    })
    .join('\n');
}

function resolve(doc, options) {
  const paper = pick(options.paper || doc.paper || DEFAULT_PAPER, PAPER_IDS, 'paper');
  const orientation = pick(options.orientation || doc.orientation || DEFAULT_ORIENTATION, ORIENTATIONS, 'orientation');
  const sides = options.sides || doc.sides || 1;
  const columns = options.columns || doc.columns || 0;
  const platform = pick(options.platform || doc.platform || 'both', ['both', 'mac', 'win'], 'platform');
  return { paper, orientation, sides, columns, platform };
}

function page({ doc, themes, o, body, webfonts }) {
  const lang = doc.lang || 'en';
  const { w, h } = pageSize(o.paper, o.orientation);
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${w}mm ${h}mm;margin:0}
:root{--page-w:${w}mm;--page-h:${h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
<div class="fit-report" role="status" hidden></div>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready sheet. Options override the document's own settings. */
export function renderSheet(doc, options = {}) {
  const t = pickTheme(options.theme || doc.theme || DEFAULT_THEME);
  const o = resolve(doc, options);
  return page({ doc, themes: [t], o, body: sheets(doc, t, o), webfonts: options.webfonts !== false });
}

/** Render the same sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, options = {}) {
  const list = (options.themes || PREVIEW_THEMES).map(pickTheme);
  const o = resolve(doc, options);
  const body = list
    .map((t) => `<figure class="pv"><div class="pv-sheets">${sheets(doc, t, o)}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, o, body, webfonts: options.webfonts !== false });
}
