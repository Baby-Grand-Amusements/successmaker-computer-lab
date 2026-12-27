const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(root, file), encoding);
const insert = (source, token, body) => {
  if (source.split(token).length !== 2) throw Error('Expected one ' + token);
  return source.replace(token, () => body);
};

let code = insert(read('src/lab.js'), '// SHARED', read('src/desktop.js'));
code = insert(code, '// FINDER', read('src/finder.js'));
code = insert(code, '// GAMES', read('src/games.js'));
code = insert(code, '// READER', read('src/shelf.js') + '\n' + read('src/reader.js'));
code = insert(code, '// CLASSIC', read('src/classic.js'));
const arcadeFiles = ['lemon','arcade','stand','moon','puzzles'];
code = insert(code, '// ARCADE', arcadeFiles.map(s => read('src/' + s + '.js')).join('\n'));
const schoolFiles = ['progress','results','practice','orbit','station','tank','day','paint','writer'];
code = insert(code, '// SCHOOL APPS', schoolFiles.map(s => read('src/' + s + '.js')).join('\n'));
let css = ['desktop', 'edition', 'games', 'classic', 'reader', ...arcadeFiles, 'finder', 'station', 'day', 'paint', 'writer', 'results', 'orbit'].map(s => read('src/' + s + '.css')).join('\n');
let html = insert(read('src/index.html'), '<!--PICTURES-->', read('assets/icons.svg'));
code = insert(code, 'ROOM_ASSET', read('assets/room.webp', 'base64'));
for (const [token,name] of Object.entries({PORTRAIT_ASSET:'portrait',SCENE_SHEET:'locations',STICKER_SHEET:'sprites'})) {
  css = insert(css, token, read('assets/' + name + '.webp', 'base64'));
}
new Script(code, {filename:'computer-lab.js'});
html = insert(insert(html, '/*STYLE*/', css), '/*SCRIPT*/', code);
// Only the progress module may use browser storage. Login screens stay inert.
if (/<(form|input|textarea)\b|(?:src|href)="(?:file:|\/Users\/)|\b(localStorage|sessionStorage)\b/.test(html.replace(read('src/progress.js'), ''))) {
  throw Error('Unexpected data entry, local path or storage in the demo');
}
const dest = path.join(root, 'dist');
fs.mkdirSync(dest, { recursive: true });
fs.writeFileSync(path.join(dest, 'index.html'), html);
console.log('Wrote dist/index.html (' + Buffer.byteLength(html) + ' bytes)');
