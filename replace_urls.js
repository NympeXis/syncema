const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'client/src/pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace backtick URLs first
  content = content.replace(/`http:\/\/localhost:5000([^`]+)`/g, "`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}$1`");

  // Replace single quote URLs
  content = content.replace(/'http:\/\/localhost:5000([^']+)'/g, "`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}$1`");

  fs.writeFileSync(filePath, content);
});

console.log("Replaced URLs in pages!");
