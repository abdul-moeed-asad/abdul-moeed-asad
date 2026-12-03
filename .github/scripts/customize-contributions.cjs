'use strict';
// Restyle generator output only: contribution geometry, counts and animation stay intact.
const fs = require('node:fs');
const path = require('node:path');
const [source, destination] = process.argv.slice(2);
if (!source || !destination) {
  throw new Error('Usage: node customize-contributions.cjs <source.svg> <output-directory>');
}
const input = fs.readFileSync(source, 'utf8');
if (!input.trimStart().startsWith('<svg')) throw new Error('Expected SVG input');
fs.mkdirSync(destination, { recursive: true });
function replaceOnce(text, pattern, replacement, label) {
  let count = 0;
  const result = text.replace(pattern, (...args) => { count++; return typeof replacement === 'function' ? replacement(...args) : replacement; });
  if (count !== 1) throw new Error(`Expected one ${label}, found ${count}; generator format may have changed`);
  return result;
}
function calendar(theme) {
  const light = theme === 'light';
  const colors = light
    ? {fg:'#28151b',weak:'#62545a',strong:'#9e1835',bg:'#ffffff',radar:'#b21d3c',top:['#d4cbd0','#d69aa8','#c56376','#ad3450','#8a102e'],left:['#b8acb2','#b27886','#a74a60','#90243f','#6b0b22'],right:['#9e9197','#955d6b','#88394d','#75192f','#56091c']}
    : {fg:'#f4e8eb',weak:'#c7b7be',strong:'#ff7890',bg:'#0d1117',radar:'#e64160',top:['#51484e','#77364a','#a13750','#ce3d59','#fa7087'],left:['#3e363b','#5d2639','#802a40','#a62c48','#d94e69'],right:['#302a2e','#491d2e','#682037','#862039','#b53752']};
  let out = input;
  const cssValue = (selector, property, value) => {
    const re = new RegExp(`(\\.${selector}\\s*\\{[^}]*?\\b${property}\\s*:\\s*)[^;]+`, 'g');
    out = replaceOnce(out, re, (_, prefix) => prefix + value, `${selector} ${property}`);
  };
  for (const [selector, prop, value] of [['fill-fg','fill',colors.fg],['stroke-fg','stroke',colors.fg],['fill-bg','fill',colors.bg],['stroke-bg','stroke',colors.bg],['fill-strong','fill',colors.strong],['fill-weak','fill',colors.weak],['stroke-weak','stroke',colors.weak],['radar','stroke',colors.radar],['radar','fill',colors.radar]]) cssValue(selector,prop,value);
  for (const face of ['top','left','right']) for (let n=0;n<5;n++) cssValue(`cont-${face}-${n}`,'fill',colors[face][n]);
  out = replaceOnce(out, /<rect\s+x="0"\s+y="0"\s+width="1280"\s+height="850"\s+class="fill-bg"><\/rect>/g, '', 'calendar background');
  return out;
}
for (const theme of ['light','dark']) {
  fs.writeFileSync(path.join(destination, `profile-crimson-${theme}.svg`), calendar(theme));
}
