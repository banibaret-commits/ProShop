import fs from 'node:fs';
import path from 'node:path';

// Ensure docs directory exists
fs.mkdirSync('docs', { recursive: true });

// Read tracked sources (README.md and package.json)
const readme = fs.existsSync('README.md')
  ? fs.readFileSync('README.md', 'utf8')
  : 'ProShop Open-Source Web Application';
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${pkg.name || 'ProShop'} - Project & Feature Documentation</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; line-height: 1.6; color: #222; }
    h1, h2 { color: #1a56db; }
    pre { background: #f4f4f4; padding: 12px; border-radius: 6px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>${pkg.name || 'ProShop'} Application Documentation</h1>
  <p><strong>Version:</strong> ${pkg.version || '1.0.0'}</p>
  <h2>Part 2 New Feature Overview</h2>
  <p>This release adds a new full-stack feature integrating frontend React components with backend Express API endpoints, including input validation and authentication checks.</p>
  <h2>Tracked Source Summary (README.md)</h2>
  <pre>${readme.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
</body>
</html>`;

fs.writeFileSync(path.join('docs', 'index.html'), htmlContent, 'utf8');
console.log('Documentation generated successfully at docs/index.html');
