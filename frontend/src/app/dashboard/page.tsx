// Run from the subtracker folder:  node fix-dashboard.js
const fs = require('fs');
const file = 'frontend/src/app/dashboard/page.tsx';
const raw = fs.readFileSync(file, 'utf8');
const crlf = raw.includes('\r\n');
let code = raw.replace(/\r\n/g, '\n');

if (code.includes('function ServiceLogo')) {
  console.log('Already updated. Nothing to do.');
  process.exit(0);
}

function swap(find, replacement, label) {
  const found = typeof find === 'string' ? code.includes(find) : find.test(code);
  if (!found) {
    console.error('Could not find: ' + label + '. No changes were made.');
    process.exit(1);
  }
  code = code.replace(find, () => replacement);
}

const logo = `const logoDomains: Record<string, string> = {
  'netflix': 'netflix.com',
  'spotify': 'spotify.com',
  'disney+': 'disneyplus.com',
  'amazon prime': 'primevideo.com',
  'youtube premium': 'youtube.com',
  'dropbox': 'dropbox.com',
  'notion': 'notion.so',
  'github': 'github.com',
  'adobe cc': 'adobe.com',
  'chatgpt plus': 'chatgpt.com',
  'figma': 'figma.com',
  'canva': 'canva.com',
};

// Shows the site's own icon; uses the fallback for unknown names
function ServiceLogo({ name, size, fallback }: { name: string; size: number; fallback: React.ReactNode }) {
  const domain = logoDomains[name.trim().toLowerCase()];
  if (!domain) return <>{fallback}</>;
  return (
    <img
      src={\`https://www.google.com/s2/favicons?domain=\${domain}&sz=128\`}
      alt={name}
      width={size}
      height={size}
      style={{ borderRadius: 8, background: '#fff', padding: 3, objectFit: 'contain', flexShrink: 0 }}
    />
  );
}

function SubAvatar({ name, category }: { name: string; category: string }) {
  const color = catColors[category] || '#6366f1';
  const letter = (
    <div style={{
      width: 38, height: 38, borderRadius: 10, flexShrink: 0,
      background: color + '20',
      border: \`1px solid \${color}40\`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 800, fontSize: 15, color,
    }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
  return <ServiceLogo name={name} size={38} fallback={letter} />;
}
`;

const chart = `  // Estimate for the last 6 months, based on when each subscription was added
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    const amount = activeSubs
      .filter(x => !x.createdAt || new Date(x.createdAt) < end)
      .reduce((sum, x) => sum + (x.billingCycle === 'yearly' ? x.amount / 12 : x.amount), 0);
    return { month: start.toLocaleString('en-IN', { month: 'short' }), amount: Math.round(amount) };
  });

  const s = {`;

swap(/const monthlyData = \[[\s\S]*?\n\];\n\n?/, '', 'sample chart data');
swap(/function SubAvatar[\s\S]*?\n\}\n(?=\nexport default)/, logo, 'SubAvatar');
swap('  const s = {', chart, 'style object');
swap("<span style={{ fontSize: 22, lineHeight: 1 }}>{sv.emoji}</span>",
  '<ServiceLogo name={sv.name} size={32} fallback={sv.emoji} />', 'quick add icon');

fs.writeFileSync(file, crlf ? code.replace(/\n/g, '\r\n') : code);
console.log('Done: logos and chart updated.');