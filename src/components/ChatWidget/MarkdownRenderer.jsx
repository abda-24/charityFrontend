import { Fragment, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * Lightweight, dependency-free markdown renderer scoped to the safe subset we
 * need in chat: headings, bold, italic, inline code, links, code fences, and
 * ordered/unordered lists. Renders to React nodes (no dangerouslySetInnerHTML)
 * so we get XSS safety for free.
 */

/**
 * Inline tokenizer: walks the string and emits an array of React nodes for
 * a single paragraph/list-item. Order matters — code first so we don't parse
 * markdown inside backticks.
 */
const renderInline = (text, keyPrefix = 'i') => {
  if (!text) return null;
  const nodes = [];
  let rest = text;
  let i = 0;

  // Patterns in priority order. Each must capture group 1 = content.
  const patterns = [
    { name: 'code', re: /`([^`\n]+)`/ },
    { name: 'bold', re: /\*\*([^*\n]+)\*\*/ },
    { name: 'boldAlt', re: /__([^_\n]+)__/ },
    { name: 'italic', re: /(?<!\*)\*([^*\n]+)\*(?!\*)/ },
    { name: 'italicAlt', re: /(?<!_)_([^_\n]+)_(?!_)/ },
    { name: 'link', re: /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/ },
    { name: 'autolink', re: /(https?:\/\/[^\s<>"')]+)/ },
  ];

  while (rest.length) {
    let earliest = null;
    for (const p of patterns) {
      const m = p.re.exec(rest);
      if (m && (earliest === null || m.index < earliest.match.index)) {
        earliest = { match: m, pattern: p };
        if (m.index === 0) break;
      }
    }

    if (!earliest) {
      nodes.push(<Fragment key={`${keyPrefix}-${i}`}>{rest}</Fragment>);
      break;
    }

    const { match, pattern } = earliest;
    if (match.index > 0) {
      nodes.push(
        <Fragment key={`${keyPrefix}-${i++}`}>{rest.slice(0, match.index)}</Fragment>,
      );
    }

    const content = match[1];
    const key = `${keyPrefix}-${i++}`;
    switch (pattern.name) {
      case 'code':
        nodes.push(
          <code
            key={key}
            className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary font-mono text-[0.85em] border border-primary/15"
          >
            {content}
          </code>,
        );
        break;
      case 'bold':
      case 'boldAlt':
        nodes.push(
          <strong key={key} className="font-bold text-on-surface">
            {renderInline(content, `${key}-b`)}
          </strong>,
        );
        break;
      case 'italic':
      case 'italicAlt':
        nodes.push(
          <em key={key} className="italic text-on-surface/90">
            {renderInline(content, `${key}-i`)}
          </em>,
        );
        break;
      case 'link':
        nodes.push(
          <a
            key={key}
            href={match[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary transition-colors"
          >
            {content}
          </a>,
        );
        break;
      case 'autolink':
        nodes.push(
          <a
            key={key}
            href={content}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary transition-colors break-all"
          >
            {content}
          </a>,
        );
        break;
      default:
        break;
    }

    rest = rest.slice(match.index + match[0].length);
  }

  return nodes;
};

const CodeBlock = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — silently degrade */
    }
  };

  return (
    <div className="my-2 rounded-xl overflow-hidden border border-outline-variant/50 bg-inverse-surface text-inverse-on-surface shadow-sm">
      <div className="flex items-center justify-between px-3 py-1.5 bg-black/20 border-b border-white/5">
        <span className="text-[10px] font-mono uppercase tracking-wider opacity-70">
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-[11px] opacity-80 hover:opacity-100 transition-opacity"
          aria-label="نسخ الكود"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" />
              <span>تم النسخ</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>نسخ</span>
            </>
          )}
        </button>
      </div>
      <pre
        dir="ltr"
        className="px-3 py-2.5 text-[12.5px] leading-relaxed font-mono overflow-x-auto whitespace-pre"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Block-level parser. Splits source into blocks (paragraphs, headings, lists,
 * code fences) by scanning line-by-line. Keeps state minimal and predictable.
 */
const parseBlocks = (src) => {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    const fence = /^```(\w+)?\s*$/.exec(line);
    if (fence) {
      const lang = fence[1] || '';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push({ type: 'code', lang, content: codeLines.join('\n') });
      continue;
    }

    // Blank line — paragraph separator
    if (line.trim() === '') {
      i += 1;
      continue;
    }

    // Heading (# .. ###)
    const heading = /^(#{1,3})\s+(.+?)\s*$/.exec(line);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, content: heading[2] });
      i += 1;
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph: gather until blank line, fence, heading, or list start
    const paraLines = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^```/.test(lines[i]) &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'p', content: paraLines.join(' ') });
  }

  return blocks;
};

const headingClass = {
  1: 'text-base font-bold text-on-surface mt-1 mb-1.5',
  2: 'text-[15px] font-bold text-on-surface mt-1 mb-1.5',
  3: 'text-sm font-bold text-on-surface mt-1 mb-1',
};

const MarkdownRenderer = ({ source, className = '' }) => {
  const blocks = useMemo(() => parseBlocks(source || ''), [source]);

  return (
    <div className={`space-y-1.5 ${className}`}>
      {blocks.map((b, idx) => {
        const key = `b-${idx}`;
        switch (b.type) {
          case 'heading':
            return (
              <p key={key} className={headingClass[b.level]}>
                {renderInline(b.content, key)}
              </p>
            );
          case 'code':
            return <CodeBlock key={key} lang={b.lang} code={b.content} />;
          case 'ul':
            return (
              <ul key={key} className="list-disc ps-5 space-y-1 marker:text-primary/70">
                {b.items.map((it, j) => (
                  <li key={`${key}-${j}`} className="leading-relaxed">
                    {renderInline(it, `${key}-${j}`)}
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={key} className="list-decimal ps-5 space-y-1 marker:text-primary/70 marker:font-semibold">
                {b.items.map((it, j) => (
                  <li key={`${key}-${j}`} className="leading-relaxed">
                    {renderInline(it, `${key}-${j}`)}
                  </li>
                ))}
              </ol>
            );
          case 'p':
          default:
            return (
              <p key={key} className="leading-relaxed">
                {renderInline(b.content, key)}
              </p>
            );
        }
      })}
    </div>
  );
};

export default MarkdownRenderer;
