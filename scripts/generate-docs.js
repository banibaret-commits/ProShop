import fs from 'node:fs';
import path from 'node:path';

fs.mkdirSync('docs', { recursive: true });

const routesSource = fs.existsSync('backend/routes/primeMembershipRoutes.js')
  ? fs.readFileSync('backend/routes/primeMembershipRoutes.js', 'utf8')
  : '';
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${pkg.name || 'ProShop'} - Prime Membership Feature Documentation</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 40px auto; line-height: 1.6; color: #222; }
    h1, h2 { color: #1a56db; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    th { background: #f0f4ff; }
    pre { background: #f4f4f4; padding: 14px; border-radius: 6px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>${pkg.name || 'ProShop'} — Prime Membership Feature Documentation</h1>
  <p><strong>Version:</strong> ${pkg.version || '2.0.0'}</p>

  <h2>Feature Overview</h2>
  <p>The <strong>Prime Membership</strong> feature enables customers to request, view, update, and withdraw a Prime membership directly from the application, while allowing administrators to create, approve, reject, suspend, or delete customer memberships.</p>

  <h2>API Endpoints (/api/prime)</h2>
  <table>
    <thead>
      <tr><th>Method</th><th>Endpoint</th><th>Access</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td>POST</td><td>/api/prime</td><td>Private (Customer)</td><td>Submit a new Prime membership request</td></tr>
      <tr><td>GET</td><td>/api/prime/me</td><td>Private (Customer)</td><td>Retrieve the logged-in customer's Prime membership</td></tr>
      <tr><td>PUT</td><td>/api/prime/me</td><td>Private (Customer)</td><td>Update request message while status is pending</td></tr>
      <tr><td>DELETE</td><td>/api/prime/me</td><td>Private (Customer)</td><td>Withdraw a pending Prime membership request</td></tr>
      <tr><td>GET</td><td>/api/prime</td><td>Private / Admin</td><td>List all customer Prime memberships</td></tr>
      <tr><td>POST</td><td>/api/prime/admin</td><td>Private / Admin</td><td>Create a Prime membership directly for a customer</td></tr>
      <tr><td>PUT</td><td>/api/prime/:id</td><td>Private / Admin</td><td>Update membership status (pending, active, rejected, suspended)</td></tr>
      <tr><td>DELETE</td><td>/api/prime/:id</td><td>Private / Admin</td><td>Delete a customer's Prime membership record</td></tr>
    </tbody>
  </table>

  <h2>Tracked Route Source (backend/routes/primeMembershipRoutes.js)</h2>
  <pre>${routesSource.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
</body>
</html>`;

fs.writeFileSync(path.join('docs', 'index.html'), htmlContent, 'utf8');
console.log('Prime Membership documentation generated at docs/index.html');
