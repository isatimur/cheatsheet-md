// Blueprint: a drafting sheet. White line work on blueprint blue, a 4 mm
// grid, boxed sections with corner ticks, and a title block at the foot.

const HEAD = '"Barlow Condensed","Arial Narrow","Roboto Condensed","Noto Sans Arabic","Noto Sans JP",sans-serif';
const BODY = '"Barlow Semi Condensed","Barlow","Arial Narrow","Noto Sans Arabic","Noto Sans JP",sans-serif';
const MONO = '"Share Tech Mono","SF Mono",Menlo,Consolas,monospace';

export default {
  id: 'blueprint',
  label: 'Blueprint',
  tf: 1.09, // condensed type sets larger to read like the others
  mood: 'A drafting sheet. White lines on blueprint blue, a fine grid, boxed sections and a title block.',
  fonts: ['Barlow+Condensed:wght@500;600;700', 'Barlow+Semi+Condensed:wght@400;500;600', 'Share+Tech+Mono', 'Noto+Sans+Symbols+2'],
  css: `
.theme-blueprint{--paper:#0d3b86;--ink:#ecf4ff;--muted:#a9c8f5;--accent:#82e9ff;--yellow:#ffd966;--rule:rgba(236,244,255,.55);--key-bg:rgba(255,255,255,.1);--key-ink:#ffffff;--key-bd:rgba(236,244,255,.85);
  --font-body:${BODY};--font-head:${HEAD};--font-mono:${MONO};--font-key:${MONO},"Noto Sans Symbols 2","Apple Symbols","Segoe UI Symbol";line-height:1.32;
  background-image:radial-gradient(120% 80% at 50% 0%,rgba(80,150,255,.28),transparent 70%),linear-gradient(rgba(255,255,255,.06) .1mm,transparent .1mm),linear-gradient(90deg,rgba(255,255,255,.06) .1mm,transparent .1mm),linear-gradient(rgba(255,255,255,.11) .15mm,transparent .15mm),linear-gradient(90deg,rgba(255,255,255,.11) .15mm,transparent .15mm);
  background-size:100% 100%,4mm 4mm,4mm 4mm,20mm 20mm,20mm 20mm}
.theme-blueprint::before{content:"";position:absolute;inset:calc(var(--pad) * .36);border:.3mm solid rgba(236,244,255,.8);pointer-events:none}
.theme-blueprint .sh-head{border-bottom:.08em solid var(--rule);padding-bottom:.55em;margin-bottom:1.1em}
.theme-blueprint .sh-kicker{font-family:${MONO};color:var(--accent);letter-spacing:.2em}
.theme-blueprint .sh-title{font-weight:700;text-transform:uppercase;letter-spacing:.035em;font-size:2.7em;line-height:.98}
.theme-blueprint .sh-sub{color:var(--muted)}
.theme-blueprint .sec{position:relative;border:.07em solid var(--rule);padding:.5em .7em .7em;background:rgba(7,40,102,.35)}
.theme-blueprint .sec::before{content:"";position:absolute;left:-.22em;top:-.22em;width:.55em;height:.55em;border-left:.14em solid var(--accent);border-top:.14em solid var(--accent)}
.theme-blueprint .sec::after{content:"";position:absolute;right:-.22em;bottom:-.22em;width:.55em;height:.55em;border-right:.14em solid var(--accent);border-bottom:.14em solid var(--accent)}
.theme-blueprint .sec-title{font-weight:700;font-size:1.28em;text-transform:uppercase;letter-spacing:.07em;color:var(--accent);align-items:center}
.theme-blueprint .sec-no{font-family:${MONO};font-size:.58em;font-weight:400;letter-spacing:.04em;border:.08em solid var(--accent);padding:.05em .4em;color:var(--accent)}
.theme-blueprint .sec-no::before{content:"A-"}
.theme-blueprint .sec-intro{color:var(--muted)}
.theme-blueprint .sec-body{margin-top:.4em;row-gap:0;column-gap:.8em}
.theme-blueprint .cell{padding:.2em 0;border-bottom:.06em dashed rgba(236,244,255,.3)}
.theme-blueprint .row.stack,.theme-blueprint .row.para{padding:.2em 0;border-bottom:.06em dashed rgba(236,244,255,.3)}
.theme-blueprint .row.stack .cell{padding:0;border-bottom:0}
.theme-blueprint code.term{color:var(--accent);font-size:1.02em}
.theme-blueprint .t code,.theme-blueprint .para code,.theme-blueprint .note code{color:var(--yellow);font-size:1em}
.theme-blueprint kbd.k{border-radius:.12em;font-weight:400;box-shadow:.06em .06em 0 rgba(0,20,60,.5);font-size:.95em}
.theme-blueprint kbd.k.w{font-size:.9em}
.theme-blueprint .kg.win kbd.k{background:transparent}
.theme-blueprint .codeblk{margin:.3em 0}
.theme-blueprint .codeblk .code{background:rgba(2,24,68,.6);border:.06em dashed var(--rule);color:#f4fbff;font-size:.96em}
.theme-blueprint .codeblk .cap{color:var(--muted)}
.theme-blueprint .tbl{margin:.3em 0}
.theme-blueprint .tbl th{font-family:${HEAD};text-transform:uppercase;letter-spacing:.06em;color:var(--accent);border-bottom:.08em solid var(--rule);font-weight:600}
.theme-blueprint .tbl td{border-bottom:.05em dashed rgba(236,244,255,.3)}
.theme-blueprint .tbl td:first-child{font-family:${MONO};color:var(--accent)}
.theme-blueprint .tbl caption{color:var(--muted)}
.theme-blueprint .note{margin:.3em 0}
.theme-blueprint .note.tip{border:.07em dashed var(--accent)}
.theme-blueprint .note.tip .lbl{color:var(--accent);font-family:${MONO};font-weight:400}
.theme-blueprint .note.warn{border:.1em solid var(--yellow);background:rgba(255,217,102,.1)}
.theme-blueprint .note.warn .lbl{color:var(--yellow);font-family:${MONO};font-weight:400}
.theme-blueprint .sh-foot{border:.07em solid var(--rule);padding:.4em .7em;margin-top:1em;font-family:${MONO};color:var(--ink);background:rgba(7,40,102,.35)}
.theme-blueprint .sh-legend{color:var(--muted)}
`,
};
