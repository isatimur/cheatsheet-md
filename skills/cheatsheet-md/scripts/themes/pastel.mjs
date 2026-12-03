// Pastel: study notes. Dotted paper, one pastel colour per section, a
// hand-lettered title with a highlighter stroke, rounded cards.

const HAND = '"Caveat","Segoe Script","Bradley Hand",cursive';
const BODY = '"Nunito","Nunito Sans","Avenir Next","Segoe UI","Noto Sans Arabic","Noto Sans JP",sans-serif';
const MONO = '"DM Mono","SF Mono",Menlo,Consolas,monospace';

const TONES = [
  ['#d3f3e3', '#1b7a52'],
  ['#e5dbfb', '#6544bd'],
  ['#d2e8fc', '#1f64a3'],
  ['#fcd9e6', '#b8336a'],
  ['#fff0ae', '#876800'],
  ['#e3f3b5', '#527408'],
];

export default {
  id: 'pastel',
  label: 'Pastel study notes',
  tf: 1,
  mood: 'Study notes on dotted paper. A pastel card for each section, a hand-lettered title, highlighter tips.',
  fonts: ['Caveat:wght@600;700', 'Nunito:wght@500;600;700;800', 'DM+Mono:wght@400;500', 'Noto+Sans+Symbols+2'],
  css: `
.theme-pastel{--paper:#fbfaff;--ink:#2a2740;--muted:#6b6785;--accent:#6544bd;--fg:#6544bd;--bg:#e5dbfb;--rule:#ddd7f2;--key-bg:#ffffff;--key-ink:#2a2740;--key-bd:#6544bd;
  --font-body:${BODY};--font-head:${HAND};--font-mono:${MONO};--font-key:${BODY},"Noto Sans Symbols 2","Apple Symbols","Segoe UI Symbol";line-height:1.38;
  background-image:radial-gradient(circle,rgba(101,68,189,.2) .28mm,transparent .34mm);background-size:4.2mm 4.2mm}
${TONES.map(([bg, fg], i) => `.theme-pastel .sec[data-c="${i}"]{--bg:${bg};--fg:${fg}}`).join('\n')}
.theme-pastel .sh-head{margin-bottom:1.2em}
.theme-pastel .sh-kicker{font-weight:800;color:var(--fg);letter-spacing:.16em}
.theme-pastel .sh-title{display:inline-block;font-family:${HAND};font-weight:700;font-size:3.4em;line-height:1;letter-spacing:0;color:#3b2a86;padding:0 .12em;background:linear-gradient(transparent 58%,#ffe36e 58%,#ffe36e 90%,transparent 90%)}
.theme-pastel .sh-sub{font-weight:600}
.theme-pastel .sec{background:#ffffff;border:.2em solid var(--bg);border-radius:.95em;padding:.55em .75em .8em;box-shadow:.22em .22em 0 var(--bg)}
.theme-pastel .sec-title{font-weight:700;font-size:1.75em;line-height:1;color:var(--fg);align-items:center;gap:.4em}
.theme-pastel .sec-no{font-family:${BODY};font-weight:800;font-size:.42em;background:var(--fg);color:#fff;border-radius:50%;min-width:2.1em;height:2.1em;display:inline-flex;align-items:center;justify-content:center}
.theme-pastel .sec-intro{font-weight:600}
.theme-pastel .sec-body{margin-top:.5em;row-gap:.38em}
.theme-pastel code.term{background:var(--bg);color:var(--fg);padding:.08em .5em;border-radius:.5em;font-weight:500}
.theme-pastel .t{font-weight:600}
.theme-pastel .t code,.theme-pastel .para code,.theme-pastel .note code{background:var(--bg);color:var(--fg);padding:0 .3em;border-radius:.3em}
.theme-pastel kbd.k{border-radius:.45em;color:var(--fg);box-shadow:0 .08em 0 var(--bg);font-weight:800}
.theme-pastel .kg.win kbd.k{background:var(--bg)}
.theme-pastel .codeblk .code{background:#f6f3ff;border:.1em dashed var(--fg);border-radius:.6em;color:#2a2740}
.theme-pastel .codeblk .cap{font-weight:600}
.theme-pastel .tbl table{border-radius:.5em;overflow:hidden}
.theme-pastel .tbl th{background:var(--bg);color:var(--fg);font-weight:800}
.theme-pastel .tbl td{border-bottom:.06em solid var(--bg);font-weight:600}
.theme-pastel .tbl td:first-child{color:var(--fg);font-weight:800}
.theme-pastel .note{border-radius:.6em;margin-top:.1em}
.theme-pastel .note.tip{background:#fff3b8;color:#4a3d00;transform:rotate(-.5deg)}
.theme-pastel .note.tip .lbl{color:#876800}
.theme-pastel .note.warn{background:#ffd7e4;color:#6d1235;transform:rotate(.4deg)}
.theme-pastel .note.warn .lbl{color:#b8336a}
.theme-pastel .sh-foot{font-family:${HAND};font-size:1.25em;color:var(--fg)}
`,
};
