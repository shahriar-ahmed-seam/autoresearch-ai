'use client';
import ReactMarkdown from 'react-markdown';

/**
 * Renders report markdown into styled prose. Inline numeric citations like
 * "[1]" are turned into small superscript pills for a polished, paper-like feel.
 */
export function Markdown({ children }: { children: string }) {
  // Wrap [n] references in a marker that ReactMarkdown will pass through as text;
  // we post-process via a custom text renderer below.
  return (
    <div className="report-prose">
      <ReactMarkdown
        components={{
          p: ({ children }) => <p>{decorateCitations(children)}</p>,
          li: ({ children }) => <li>{decorateCitations(children)}</li>,
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

// Convert "[1]" / "[1, 2]" tokens inside text nodes into styled superscripts.
function decorateCitations(children: React.ReactNode): React.ReactNode {
  if (typeof children === 'string') {
    return splitCitations(children);
  }
  if (Array.isArray(children)) {
    return children.map((child, i) =>
      typeof child === 'string' ? <span key={i}>{splitCitations(child)}</span> : child
    );
  }
  return children;
}

function splitCitations(text: string): React.ReactNode {
  const parts = text.split(/(\[\d+(?:\s*,\s*\d+)*\])/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    /^\[\d+(?:\s*,\s*\d+)*\]$/.test(part) ? (
      <sup key={i} className="citation-ref">
        {part}
      </sup>
    ) : (
      part
    )
  );
}
