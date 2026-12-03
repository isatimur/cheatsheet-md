// Textbook: a clean study reference. White page, navy ink, Source Serif for
// reading and Source Sans for labels. Numbered sections, hairline rules.

const SERIF = '"Source Serif 4","Source Serif Pro",Georgia,"Times New Roman","Noto Naskh Arabic","Noto Serif JP",serif';
const SANS = '"Source Sans 3","Source Sans Pro","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif';
const MONO = '"Source Code Pro","SF Mono",Menlo,Consolas,monospace';

export default {
  id: 'textbook',
  label: 'Textbook clean',
  tf: 1.02,
  mood: 'A clean study reference. White page, navy ink, serif text, numbered sections and hairline rules.',
  fonts: ['Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400', 'Source+Sans+3:wght@400;600;700', 'Source+Code+Pro:wght@400;600', 'Noto+Sans+Symbols+2'],
  css: `
.theme-textbook{--paper:#ffffff;--ink:#1b2333;--muted:#586377;--accent:#17376a;--red:#a3262a;--rule:#ccd3df;--key-bg:#f3f5f9;--key-ink:#1b2333;--key-bd:#a9b3c6;
  --font-body:${SERIF};--font-head:${SANS};--font-mono:${MONO};--font-key:${SANS},"Noto Sans Symbols 2","Apple Symbols","Segoe UI Symbol";line-height:1.38}
.theme-textbook .sh-head{border-bottom:.2em double var(--accent);padding-bottom:.6em;margin-bottom:1.1em}
.theme-textbook .sh-kicker{font-family:${SANS};font-weight:700;color:var(--accent);letter-spacing:.2em}
.theme-textbook .sh-title{font-family:${SERIF};font-weight:700;font-size:2.55em;letter-spacing:-.015em;color:var(--accent)}
.theme-textbook .sh-sub{font-style:italic;color:var(--muted)}
.theme-textbook .sh-legend{font-family:${SANS}}
.theme-textbook .sec-title{font-family:${SANS};font-weight:700;font-size:.92em;text-transform:uppercase;letter-spacing:.11em;color:var(--accent);border-bottom:.09em solid var(--accent);padding-bottom:.3em;align-items:center}
.theme-textbook .sec-no{display:inline-flex;align-items:center;justify-content:center;min-width:1.7em;height:1.7em;border-radius:50%;background:var(--accent);color:#fff;font-size:.78em;letter-spacing:0}
.theme-textbook .sec-intro{font-style:italic}
.theme-textbook .sec-body{column-gap:0;row-gap:0;margin-top:.3em}
.theme-textbook .cell{padding:.24em 0;border-bottom:.05em solid var(--rule)}
.theme-textbook .cell.k{padding-inline-end:.85em}
.theme-textbook .row.stack,.theme-textbook .row.para{padding:.24em 0;border-bottom:.05em solid var(--rule)}
.theme-textbook .row.stack .cell{padding:0;border-bottom:0}
.theme-textbook code.term{color:var(--accent);font-weight:600}
.theme-textbook .t code,.theme-textbook .para code,.theme-textbook .note code{color:#0b4f6c;background:#eaf1f8;padding:0 .25em;border-radius:.2em}
.theme-textbook kbd.k{box-shadow:0 .06em 0 #cfd6e3}
.theme-textbook .kg.win kbd.k{background:#fff}
.theme-textbook .codeblk{margin:.3em 0}
.theme-textbook .codeblk .code{background:#f2f5fa;border:.06em solid #d3dae6;border-radius:.25em;color:#14213a}
.theme-textbook .tbl{margin:.35em 0}
.theme-textbook .tbl th{font-family:${SANS};font-weight:700;color:var(--accent);border-bottom:.1em solid var(--accent)}
.theme-textbook .tbl td{border-bottom:.05em solid var(--rule)}
.theme-textbook .tbl tbody tr:nth-child(even) td{background:#f7f9fc}
.theme-textbook .tbl td:first-child{font-weight:600}
.theme-textbook .note{margin:.35em 0;font-size:.97em;border-radius:0 .3em .3em 0}
.theme-textbook .note .lbl{font-family:${SANS}}
.theme-textbook .note.tip{background:#edf3fb;border-inline-start:.24em solid var(--accent)}
.theme-textbook .note.tip .lbl{color:var(--accent)}
.theme-textbook .note.warn{background:#fceeee;border-inline-start:.24em solid var(--red)}
.theme-textbook .note.warn .lbl{color:var(--red)}
.theme-textbook .sh-foot{font-family:${SANS};border-top:.06em solid var(--rule)}
`,
};
