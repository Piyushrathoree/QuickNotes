type Selection = { start: number; end: number };

export const inlineFormats = [
  { format: 'bold', label: 'Bold' },
  { format: 'italic', label: 'Italic' },
  { format: 'strike', label: 'Strikethrough' },
  { format: 'code', label: 'Code' },
  { format: 'link', label: 'Insert link' },
] as const;

export const blockFormats = [
  { format: 'heading', label: 'Heading' },
  { format: 'subheading', label: 'Subheading' },
  { format: 'smallHeading', label: 'Small heading' },
  { format: 'paragraph', label: 'Body' },
  { format: 'bullet', label: 'Bulleted list' },
  { format: 'ordered', label: 'Numbered list' },
  { format: 'task', label: 'Checklist' },
  { format: 'quote', label: 'Block quote' },
  { format: 'table', label: 'Insert table' },
] as const;

type InlineFormat = (typeof inlineFormats)[number]['format'];
type BlockFormat = (typeof blockFormats)[number]['format'];
export type MarkdownFormat = InlineFormat | BlockFormat | 'indent' | 'outdent';

const blockMarker = /^([ \t]*)(#{1,6}[ \t]+|[-*+][ \t]+\[[ xX]\][ \t]+|(?:[-*+]|\d{1,9}[.)])[ \t]+|>[ \t]?)/;

function lineFormat(line: string): BlockFormat | 'other' {
  const marker = blockMarker.exec(line)?.[2].trim();
  if (!marker) return 'paragraph';
  if (marker === '#') return 'heading';
  if (marker === '##') return 'subheading';
  if (marker === '###') return 'smallHeading';
  if (marker.startsWith('#')) return 'other';
  if (marker === '>') return 'quote';
  if (marker.endsWith(']')) return 'task';
  return /^\d/.test(marker) ? 'ordered' : 'bullet';
}

function selectedBlock(body: string, { start, end }: Selection) {
  const first = lineStart(body, start);
  const last = lineEnd(body, end > start && body[end - 1] === '\n' ? end - 1 : end);
  return { first, last, lines: body.slice(first, last).split('\n') };
}

export function activeBlockFormat(body: string, selection: Selection): BlockFormat | null {
  const { lines } = selectedBlock(body, selection);
  const relevant = lines.filter((line) => line.trim());
  const format = lineFormat(relevant[0] ?? '');
  return format !== 'other' && relevant.every((line) => lineFormat(line) === format) ? format : null;
}

function lineStart(body: string, position: number) {
  return position === 0 ? 0 : body.lastIndexOf('\n', position - 1) + 1;
}

function lineEnd(body: string, position: number) {
  const end = body.indexOf('\n', position);
  return end === -1 ? body.length : end;
}

export function editMarkdown(
  body: string,
  selection: Selection,
  format: MarkdownFormat,
) {
  const start = Math.max(0, Math.min(selection.start, body.length));
  const end = Math.max(start, Math.min(selection.end, body.length));
  const { first, last, lines } = selectedBlock(body, { start, end });

  if (format === 'indent' || format === 'outdent') {
    const listLine = /^([ \t]*)([-*+]|\d{1,9}[.)]) /;
    const stepFor = (line: string) => (/^[ \t]*\d/.test(line) ? 3 : 2);
    // A list item can only sit one level under the item above it, or Markdown reads it as a code block.
    let previousIndent = -1;
    if (first > 0) {
      const above = body.slice(0, first - 1).split('\n').at(-1) ?? '';
      const match = listLine.exec(above);
      if (match) previousIndent = match[1].length;
    }
    let total = 0;
    let firstDelta = 0;
    const changed = lines.map((line, index) => {
      const match = listLine.exec(line);
      if (!match) { previousIndent = -1; return line; }
      const indent = match[1].length;
      const step = stepFor(line);
      let delta = 0;
      if (format === 'indent') {
        if (previousIndent >= 0 && indent + step <= previousIndent + step && indent + step <= 8) delta = step;
      } else delta = -Math.min(step, indent);
      previousIndent = indent + delta;
      if (index === 0) firstDelta = delta;
      total += delta;
      return delta > 0 ? ' '.repeat(delta) + line : line.slice(-delta);
    });
    if (!total && !firstDelta) return { body, selection: { start, end } };
    const nextStart = Math.max(first, start + firstDelta);
    return {
      body: body.slice(0, first) + changed.join('\n') + body.slice(last),
      selection: { start: nextStart, end: Math.max(nextStart, end + total) },
    };
  }

  if (format === 'table') {
    // Insert after the current block, including when the cursor is inside an existing table.
    let position = last;
    while (position < body.length && body[position + 1] !== '\n') {
      position = lineEnd(body, position + 1);
    }
    const before = body.slice(0, position);
    const after = body.slice(position);
    const prefix = before ? '\n\n' : '';
    const template = '| Column 1 | Column 2 |\n| --- | --- |\n|  |  |';
    const suffix = after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '';
    const cell = before.length + prefix.length + 2;
    return { body: before + prefix + template + suffix + after, selection: { start: cell, end: cell + 8 } };
  }

  const prefixes = { heading: '# ', subheading: '## ', smallHeading: '### ', paragraph: '', bullet: '- ', ordered: '1. ', task: '- [ ] ', quote: '> ' };

  if (format in prefixes) {
    const blockFormat = format as keyof typeof prefixes;
    const remove = blockFormat === 'paragraph' || activeBlockFormat(body, { start, end }) === blockFormat;
    let number = 0;
    const changed = lines.map((line) => {
      if (!line.trim() && lines.length > 1) {
        number = 0;
        return line;
      }
      const marker = blockMarker.exec(line);
      const indent = marker?.[1] ?? /^[ \t]*/.exec(line)?.[0] ?? '';
      const prefix = marker?.[0] ?? indent;
      if (remove) return indent + line.slice(prefix.length);
      const nextPrefix = blockFormat === 'ordered' ? `${++number}. ` : prefixes[blockFormat];
      if (lineFormat(line) === blockFormat && blockFormat !== 'ordered') return line;
      return indent + nextPrefix + line.slice(prefix.length);
    }).join('\n');
    const nextStart = end === start
      ? first + Math.min(changed.length, Math.max(0, start - first + changed.length - (last - first)))
      : first;
    return {
      body: body.slice(0, first) + changed + body.slice(last),
      selection: { start: nextStart, end: end === start ? nextStart : first + changed.length },
    };
  }

  const selected = body.slice(start, end);
  if (format === 'bold' || format === 'italic' || format === 'strike') {
    const marker = format === 'strike' ? '~~' : format === 'bold' ? '**' : '*';
    const leftRun = body.slice(0, start).match(format === 'strike' ? /~+$/ : /\*+$/)?.[0].length ?? 0;
    const rightRun = body.slice(end).match(format === 'strike' ? /^~+/ : /^\*+/)?.[0].length ?? 0;
    const hasMarker = (length: number) => format === 'italic' ? length % 2 === 1 : length >= 2;
    if (selected && hasMarker(leftRun) && hasMarker(rightRun)) {
      const nextStart = start - marker.length;
      return {
        body: body.slice(0, nextStart) + selected + body.slice(end + marker.length),
        selection: { start: nextStart, end: nextStart + selected.length },
      };
    }
    const wrapsSelection = selected.length > marker.length * 2 && selected.startsWith(marker) && selected.endsWith(marker);
    if (wrapsSelection && (format !== 'italic' || (selected[1] !== '*' && selected.at(-2) !== '*'))) {
      const text = selected.slice(marker.length, -marker.length);
      return {
        body: body.slice(0, start) + text + body.slice(end),
        selection: { start, end: start + text.length },
      };
    }
    // Markdown emphasis cannot open or close against whitespace.
    const text = selected.trim() || 'text';
    const before = selected.match(/^\s*/)?.[0] ?? '';
    const after = selected.trim() ? selected.match(/\s*$/)?.[0] ?? '' : '';
    const nextStart = start + before.length + marker.length;
    return {
      body: body.slice(0, start) + before + marker + text + marker + after + body.slice(end),
      selection: { start: nextStart, end: nextStart + text.length },
    };
  }

  if (format === 'code') {
    const text = selected || 'code';
    const backtick = "`";
    let longestRun = 0;
    for (const match of text.matchAll(/`+/g)) longestRun = Math.max(longestRun, match[0].length);
    const block = text.includes('\n');
    const marker = backtick.repeat(Math.max(block ? 3 : 1, longestRun + 1));
    const before = body.slice(0, start);
    const after = body.slice(end);
    const padding = !block && (text.startsWith(backtick) || text.endsWith(backtick) || (/^ +[^\n]* +$/.test(text) && !!text.trim())) ? ' ' : '';
    const prefix = block ? (before && !before.endsWith('\n') ? '\n' : '') + marker + '\n' : marker + padding;
    const suffix = block ? '\n' + marker + (after && !after.startsWith('\n') ? '\n' : '') : padding + marker;
    const nextStart = start + prefix.length;
    return {
      body: before + prefix + text + suffix + after,
      selection: { start: nextStart, end: nextStart + text.length },
    };
  }

  const text = selected || 'link text';
  const address = 'https://';
  const label = text.replace(/[\\[\]]/g, '\\$&').replace(/\r?\n/g, ' ');
  const editStart = selected ? start + label.length + 3 : start + 1;
  return {
    body: body.slice(0, start) + '[' + label + '](' + address + ')' + body.slice(end),
    selection: { start: editStart, end: editStart + (selected ? address.length : label.length) },
  };
}
