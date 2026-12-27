const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('color: "#b91c1c"')) {
        content = content.replace(/color:\s*"#b91c1c"/g, 'color: "var(--deep-red)"');
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

replaceInDir(path.join('d:\\', 'apoiment', 'frontend', 'vite-project', 'src'));
console.log('Fixed inline #b91c1c colors in JSX');
