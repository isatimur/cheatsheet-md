// Terminal: a dark shell window. JetBrains Mono throughout, phosphor green
// and amber, sections drawn as panes with a "## title" bar.

const MONO = '"JetBrains Mono","SF Mono",Menlo,Consolas,"Noto Sans Arabic","Noto Sans JP","Noto Sans SC",monospace';

export default {
  id: 'terminal',
  label: 'Terminal dark',
  tf: 0.93, // text size factor: monospace type runs wide, so it sets a little smaller
  wrap: 1.5, // monospace text wraps onto more lines; the side splitter weighs it that way
  mood: 'A dark shell window. Monospace type, green prompt, amber commands, one pane per section.',
  fonts: ['JetBrains+Mono:wght@400;500;700;800', 'Noto+Sans+Symbols+2'],
  css: `
.theme-terminal{--paper:#091110;--ink:#cfe3da;--muted:#7a978c;--accent:#5af2a2;--amber:#ffc857;--cyan:#62d0ff;--red:#ff7070;--rule:#1f332e;--key-bg:#1a2a27;--key-ink:#eafff4;--key-bd:#46665b;
  --font-body:${MONO};--font-head:${MONO};--font-mono:${MONO};--font-key:"JetBrains Mono","Noto Sans Symbols 2","Apple Symbols","Segoe UI Symbol",monospace;line-height:1.45;
  background-image:radial-gradient(90% 45% at 0% 0%,rgba(90,242,162,.12),transparent 65%),repeating-linear-gradient(0deg,rgba(255,255,255,.02) 0,rgba(255,255,255,.02) .2mm,transparent .2mm,transparent .75mm)}
.theme-terminal .sh-head{position:relative;border:.08em solid var(--rule);border-radius:.55em;background:#0e1b19;padding:2.1em 1.1em .9em}
.theme-terminal .sh-head::before{content:"";position:absolute;left:1em;top:.75em;width:.6em;height:.6em;border-radius:50%;background:#ff5f56;box-shadow:1em 0 0 #ffbd2e,2em 0 0 #27c93f}
.theme-terminal .sh-head::after{content:"~/cheatsheet  zsh";position:absolute;right:1em;top:.55em;font-size:.8em;color:var(--muted);direction:ltr}
.theme-terminal .sh-head.compact{padding-top:1.9em}
.theme-terminal .sh-kicker{color:var(--amber);letter-spacing:.06em;text-transform:none;font-size:.85em}
.theme-terminal .sh-kicker::before{content:"// ";color:var(--muted)}
.theme-terminal .sh-title{font-weight:800;font-size:2em;letter-spacing:-.03em;color:#f2fff8}
.theme-terminal .sh-title::before{content:"$ ";color:var(--accent)}
.theme-terminal .sh-title::after{content:"\\2588";color:var(--accent);margin-inline-start:.2em;font-size:.72em}
.theme-terminal .sh-sub{color:var(--muted)}
.theme-terminal .sec{border:.08em solid var(--rule);border-radius:.45em;background:#0d1816;overflow:hidden}
.theme-terminal .sec-title{padding:.3em .75em;background:#13221f;border-bottom:.08em solid var(--rule);color:var(--accent);font-weight:700;font-size:1em}
.theme-terminal .sec-no{color:var(--muted);font-weight:400;font-size:.85em}
.theme-terminal .sec-name::before{content:"## ";color:var(--muted);font-weight:400}
.theme-terminal .sec-intro{padding:.5em .75em 0;margin-top:0}
.theme-terminal .sec-body{margin-top:0;padding:.6em .75em .75em;column-gap:.9em}
.theme-terminal code.term{color:var(--amber)}
.theme-terminal .t{color:var(--ink)}
.theme-terminal .t code,.theme-terminal .para code,.theme-terminal .note code{color:var(--amber);background:rgba(255,200,87,.1);padding:0 .25em;border-radius:.2em}
.theme-terminal kbd.k{border-radius:.28em;box-shadow:0 .1em 0 #04090a;font-weight:700}
.theme-terminal .kg.win kbd.k{color:#b9d8cb;border-color:#35514a}
.theme-terminal .codeblk .code{background:#050a09;border-inline-start:.2em solid var(--accent);color:#c4f6dc;border-radius:.2em}
.theme-terminal .codeblk .cap{color:var(--muted)}
.theme-terminal .tbl th{color:var(--accent);text-align:start;border-bottom:.08em dashed var(--muted);font-weight:700}
.theme-terminal .tbl td{border-bottom:.06em solid var(--rule)}
.theme-terminal .tbl td:first-child{color:var(--amber)}
.theme-terminal .tbl caption{color:var(--muted)}
.theme-terminal .note{border-radius:.25em}
.theme-terminal .note.tip{background:rgba(98,208,255,.08);border-inline-start:.22em solid var(--cyan)}
.theme-terminal .note.tip .lbl{color:var(--cyan)}
.theme-terminal .note.warn{background:rgba(255,112,112,.09);border-inline-start:.22em solid var(--red)}
.theme-terminal .note.warn .lbl{color:var(--red)}
.theme-terminal .sh-foot{border-top:.08em dashed var(--rule);color:var(--muted)}
.theme-terminal .sh-legend{color:var(--muted)}
`,
};
