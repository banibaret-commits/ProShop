const fs = require('fs');
const path = require('path');

fs.mkdirSync('docs', { recursive: true });

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const backendRoutes = fs.existsSync('backend/routes')
  ? fs.readdirSync('backend/routes').map((f) => `- \`backend/routes/${f}\``).join('\n')
  : '- No routes found';
const frontendScreens = fs.existsSync('frontend/src/screens')
  ? fs.readdirSync('frontend/src/screens').map((f) => `- \`frontend/src/screens/${f}\``).join('\n')
  : '- No screens found';

const docContent = `# ${pkg.name} - Automated Project Documentation
Generated at: ${new Date().toISOString()}

## Project Overview
- **Version:** ${pkg.version}
- **Description:** ${pkg.description || 'MERN eCommerce Platform'}

## Backend API Routes
${backendRoutes}

## Frontend Screens
${frontendScreens}
`;

fs.writeFileSync(path.join('docs', 'ARCHITECTURE.md'), docContent);
console.log('Documentation generated at docs/ARCHITECTURE.md');
