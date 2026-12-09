// Builds the site: copies src/ to dist/ and replaces each
//   <!-- @include sections/xxx.html -->
// with the contents of that file. Run with: npm run build
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'dist'));
const SKIP = new Set(['sections', 'style.css', '.DS_Store']); // not published
const INCLUDE = /^([ \t]*)<!--\s*@include\s+(\S+)\s*-->[ \t]*$/gm;

function render(file, stack = []) {
  if (stack.includes(file)) throw new Error('Include loop: ' + [...stack, file].join(' -> '));
  const html = fs.readFileSync(file, 'utf8');
  return html.replace(INCLUDE, (_, indent, rel) => {
    const target = path.join(SRC, rel);
    if (!fs.existsSync(target)) {
      throw new Error(`Missing file "${rel}" (included from ${path.relative(SRC, file)})`);
    }
    return render(target, [...stack, file]).replace(/\s+$/, '');
  });
}

function copy(dir, out) {
  fs.mkdirSync(out, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    if (dir === SRC && SKIP.has(name)) continue;
    if (name === '.DS_Store') continue;
    const from = path.join(dir, name), to = path.join(out, name);
    if (fs.statSync(from).isDirectory()) copy(from, to);
    else if (name.endsWith('.html')) fs.writeFileSync(to, render(from));
    else fs.copyFileSync(from, to);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
copy(SRC, OUT);
fs.copyFileSync(path.join(__dirname, 'CNAME'), path.join(OUT, 'CNAME')); // keeps hypercubedlabs.com
console.log('Built ->', path.relative(process.cwd(), OUT) || OUT);
