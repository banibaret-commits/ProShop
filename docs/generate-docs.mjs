import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const sourcePath = new URL('./favorites.md', import.meta.url);
const outputPath = process.argv[2] || 'docs-output/index.html';
const markdown = await readFile(sourcePath, 'utf8');
const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const renderInline = (value) =>
  escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const lines = markdown.split(/\r?\n/);
const blocks = [];

for (let index = 0; index < lines.length; ) {
  const line = lines[index].trim();

  if (!line) {
    index += 1;
  } else if (line.startsWith('#')) {
    const level = line.match(/^#+/)[0].length;
    blocks.push(`<h${level}>${renderInline(line.slice(level).trim())}</h${level}>`);
    index += 1;
  } else if (line.startsWith('|')) {
    const rows = [];
    while (index < lines.length && lines[index].trim().startsWith('|')) {
      const cells = lines[index]
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim());
      if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) {
        rows.push(cells);
      }
      index += 1;
    }
    const [header, ...bodyRows] = rows;
    blocks.push(
      `<table><thead><tr>${header.map((cell) => `<th>${renderInline(cell)}</th>`).join('')}</tr></thead><tbody>${bodyRows
        .map(
          (row) =>
            `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`
        )
        .join('')}</tbody></table>`
    );
  } else if (line.startsWith('- ')) {
    const items = [];
    while (index < lines.length && lines[index].trim().startsWith('- ')) {
      let item = lines[index].trim().slice(2);
      index += 1;
      while (
        index < lines.length &&
        lines[index].trim() &&
        !lines[index].trim().startsWith('- ') &&
        !lines[index].trim().startsWith('#') &&
        !lines[index].trim().startsWith('|')
      ) {
        item += ` ${lines[index].trim()}`;
        index += 1;
      }
      items.push(`<li>${renderInline(item)}</li>`);
    }
    blocks.push(`<ul>${items.join('')}</ul>`);
  } else {
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim()) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
  }
}

const body = blocks.join('\n');
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Favorites feature documentation</title>
    <style>
      body { color: #24292f; font: 16px/1.6 system-ui, sans-serif; margin: 0 auto; max-width: 900px; padding: 2rem; }
      table { border-collapse: collapse; width: 100%; }
      th, td { border: 1px solid #d0d7de; padding: .5rem; text-align: left; }
      code { background: #f6f8fa; padding: .15rem .3rem; }
    </style>
  </head>
  <body>
    <main>${body}</main>
  </body>
</html>
`;

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, html);
