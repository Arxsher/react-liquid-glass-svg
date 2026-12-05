import { useState } from 'react';
import { copyText } from './copyText.js';
import { Icon } from './icons.jsx';

// A small JSX highlighter, enough for the snippets on this page: keywords,
// strings, numbers, component names and their props.
const RULES = [
  ['com', /\/\/[^\n]*/y],
  ['str', /'[^'\n]*'|"[^"\n]*"/y],
  ['key', /\b(?:import|from|export|default|function|return|const)\b/y],
  ['open', /<\/?(?=[A-Za-z])/y],
  ['num', /\d+(?:\.\d+)?/y],
  ['word', /[A-Za-z_$][\w$.]*/y],
  ['close', /\/?>/y],
  ['pun', /[{}()[\];,=]/y],
  ['etc', /\s+|./y],
];

function highlight(code) {
  const out = [];
  let i = 0;
  let tag = 0; // 0 outside a tag, 1 just after '<', 2 among its props
  while (i < code.length) {
    for (const [kind, re] of RULES) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (!m) continue;
      const text = m[0];
      let cls = kind === 'etc' ? '' : kind;
      if (kind === 'open') {
        cls = 'pun';
        tag = 1;
      } else if (kind === 'close') {
        cls = 'pun';
        tag = 0;
      } else if (kind === 'word') {
        cls = tag === 1 ? 'tag' : tag === 2 ? 'attr' : code[i + text.length] === '(' ? 'tag' : '';
        if (tag === 1) tag = 2;
      }
      const last = out[out.length - 1];
      if (last && last[0] === cls) last[1] += text;
      else out.push([cls, text]);
      i += text.length;
      break;
    }
  }
  return out.map(([cls, text], k) =>
    cls ? (
      <span key={k} className={`tk-${cls}`}>
        {text}
      </span>
    ) : (
      text
    ),
  );
}

export default function CodeBlock({ code, file }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!(await copyText(code))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="code">
      <div className="code__head">
        <span className="code__file">{file}</span>
        <button type="button" className="code__copy" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="code__body">
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}
