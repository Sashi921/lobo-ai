const fs = require('fs');
const path = require('path');

const cssPath = path.join('d:\\', 'apoiment', 'frontend', 'vite-project', 'src', 'index.css');
let css = fs.readFileSync(cssPath, 'utf8');

// Replace background #ffffff
css = css.replace(/background:\s*#ffffff;/g, 'background: var(--surface);');

// Replace background rgba(255,255,255, X)
css = css.replace(/background:\s*rgba\(255,\s*255,\s*255,\s*0\.[0-9]+\);/g, 'background: var(--surface);');

// Replace hardcoded dark text colors in cards with --charcoal
// E.g., color: rgba(43, 43, 43, 0.74);
css = css.replace(/color:\s*rgba\(43,\s*43,\s*43,\s*[0-9.]+\);/g, 'color: var(--charcoal-soft);');

// Replace specific hardcoded colors that break in dark mode
css = css.replace(/color:\s*#385140;/g, 'color: var(--charcoal);');
css = css.replace(/color:\s*#1f2937;/g, 'color: var(--charcoal);');
css = css.replace(/color:\s*#101412;/g, 'color: var(--charcoal);');
css = css.replace(/color:\s*#36503c;/g, 'color: var(--charcoal);');

fs.writeFileSync(cssPath, css);
console.log('Fixed hardcoded colors in index.css');
