// Print-saver: high contrast, no fills. Pure black on white, IBM Plex
// Condensed, ruled columns. It prints sharp on any printer and uses little ink.

const SANS = '"IBM Plex Sans Condensed","IBM Plex Sans","Arial Narrow",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif';
const MONO = '"IBM Plex Mono","SF Mono",Menlo,Consolas,monospace';

export default {
  id: 'printsaver',
  label: 'High-contrast print-saver',
  tf: 1.07,
  mood: 'Black on white, no fills, ruled columns. Sharp on any printer and light on ink.',
  fonts: ['IBM+Plex+Sans+Condensed:wght@400;500;600;700', 'IBM+Plex+Mono:wght@400;500;600', 'Noto+Sans+Symbols+2'],
  css: `
.theme-printsaver{--paper:#ffffff;--ink:#000000;--muted:#2b2b2b;--accent:#000000;--rule:#000000;--key-bg:#ffffff;--key-ink:#000000;--key-bd:#000000;
  --font-body:${SANS};--font-head:${SANS};--font-mono:${MONO};--font-key:${SANS},"Noto Sans Symbols 2","Apple Symbols","Segoe UI Symbol";line-height:1.28}
.theme-printsaver .sh-head{border-top:.2em solid #000;border-bottom:.06em solid #000;padding:.5em 0 .55em;margin-bottom:1em}
.theme-printsaver .sh-kicker{font-weight:700;letter-spacing:.2em}
.theme-printsaver .sh-title{font-weight:700;text-transform:uppercase;letter-spacing:.02em;font-size:2.3em}
.theme-printsaver .sh-sub{color:#000;font-weight:500}
.theme-printsaver .sh-col+.sh-col{border-inline-start:.06em solid #000;padding-inline-start:1em}
.theme-printsaver .sec-title{font-weight:700;font-size:.98em;text-transform:uppercase;letter-spacing:.09em;border-top:.14em solid #000;padding-top:.3em;align-items:baseline}
.theme-printsaver .sec-no{font-family:${MONO};font-weight:600;font-size:.82em;letter-spacing:0}
.theme-printsaver .sec-no::after{content:"."}
.theme-printsaver .sec-intro{color:#000}
.theme-printsaver .sec-body{column-gap:.7em;row-gap:0;margin-top:.35em}
.theme-printsaver .cell{padding:.2em 0;border-bottom:.04em solid #000}
.theme-printsaver .row.stack,.theme-printsaver .row.para{padding:.2em 0;border-bottom:.04em solid #000}
.theme-printsaver .row.stack .cell{padding:0;border-bottom:0}
.theme-printsaver code.term{font-weight:600}
.theme-printsaver .t code,.theme-printsaver .para code,.theme-printsaver .note code{font-weight:600;border:.05em solid #000;padding:0 .22em;border-radius:.15em}
.theme-printsaver kbd.k{border-width:.1em;border-bottom-width:.22em;border-radius:.22em;font-weight:600;background:#fff}
.theme-printsaver .kg.win kbd.k{border-width:.07em;border-bottom-width:.14em;font-weight:500}
.theme-printsaver .codeblk{margin:.3em 0}
.theme-printsaver .codeblk .code{border:.07em solid #000;border-inline-start-width:.3em;font-weight:500}
.theme-printsaver .codeblk .cap{color:#000}
.theme-printsaver .tbl{margin:.3em 0}
.theme-printsaver .tbl th{font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:.9em;border-bottom:.12em solid #000}
.theme-printsaver .tbl td{border-bottom:.04em solid #000}
.theme-printsaver .tbl td:first-child{font-weight:700}
.theme-printsaver .tbl caption{color:#000}
.theme-printsaver .note{margin:.3em 0}
.theme-printsaver .note.tip{border-inline-start:.3em solid #000;border-top:.04em solid #000;border-bottom:.04em solid #000}
.theme-printsaver .note.warn{border:.14em double #000}
.theme-printsaver .note.warn .lbl{border:.08em solid #000;padding:0 .35em}
.theme-printsaver .note .lbl{letter-spacing:.12em}
.theme-printsaver .sh-foot{border-top:.06em solid #000;color:#000;font-weight:500}
.theme-printsaver .sh-legend{color:#000}
`,
};
