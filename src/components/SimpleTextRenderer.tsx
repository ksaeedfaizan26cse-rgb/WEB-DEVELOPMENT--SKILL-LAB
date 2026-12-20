import React from 'react';

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface SimpleTextRendererProps {
  content: string;
  className?: string;
}

export function SimpleTextRenderer({ content, className = '' }: SimpleTextRendererProps) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: Array<{ ordered: boolean; text: string }> = [];

  const flushList = (keyBase: number) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    if (isOrdered) {
      elements.push(
        <ol key={`ol-${keyBase}`} className="list-decimal pl-6 space-y-2 my-2">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineBold(item.text)}
            </li>
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul key={`ul-${keyBase}`} className="list-disc pl-6 space-y-2 my-2">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineBold(item.text)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)/);
    const orderedMatch = line.match(/^\d+[.)]\s+(.+)/);

    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList(index);
      listItems.push({ ordered: false, text: bulletMatch[1] });
    } else if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList(index);
      listItems.push({ ordered: true, text: orderedMatch[1] });
    } else {
      flushList(index);
      if (line.startsWith('### ')) {
        elements.push(
          <h4 key={index} className="font-display font-bold text-slate-900 text-lg mt-4 mb-1">
            {renderInlineBold(line.slice(4))}
          </h4>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h3 key={index} className="font-display font-bold text-slate-900 text-xl mt-4 mb-1">
            {renderInlineBold(line.slice(3))}
          </h3>
        );
      } else {
        elements.push(
          <p key={index} className="leading-relaxed my-2">
            {renderInlineBold(line)}
          </p>
        );
      }
    }
  });

  flushList(lines.length);

  return <div className={`space-y-1 text-slate-800 ${className}`}>{elements}</div>;
}
