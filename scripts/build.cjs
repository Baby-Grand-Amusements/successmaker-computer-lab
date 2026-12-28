const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(root, file), encoding);
const insert = (source, token, body) => {
  if (source.split(token).length !== 2) throw Error('Expected one ' + token);
  return source.replace(token, () => body);
};

// Store just the samples in the single-page build. The first shot can play
// synchronously, even before a browser has had a chance to decode any media.
const clips = {};
for (const file of fs.readdirSync(path.join(root,'assets/sounds')).filter(f => f.endsWith('.wav'))) {
  const wav = read('assets/sounds/' + file, null);
  if (wav.toString('ascii',8,16) !== 'WAVEfmt ' || wav.readUInt16LE(20) !== 1 ||
      wav.readUInt16LE(22) !== 1 || wav.readUInt32LE(24) !== 22050 || wav.readUInt16LE(34) !== 16 ||
      wav.toString('ascii',36,40) !== 'data' || wav.readUInt32LE(40) !== wav.length - 44) {
    throw Error(file + ' must be a canonical 22.05 kHz mono PCM16 WAV');
  }
  clips[path.basename(file,'.wav')] = wav.toString('base64',44);
}
const audio = insert(read('src/audio.js'), 'SOUND_SAMPLES', JSON.stringify(clips));
let code = insert(read('src/lab.js'), '// SHARED', audio + '\n' + read('src/desktop.js'));
code = insert(code, '// PROGRESS', read('src/progress.js'));
code = insert(code, '// FINDER', read('src/finder.js'));
code = insert(code, '// GAMES', read('src/games.js'));
code = insert(code, '// READER', read('src/shelf.js') + '\n' + read('src/reader.js'));
code = insert(code, '// CLASSIC', read('src/classic.js'));
const arcadeFiles = ['lemon','arcade','stand','moon','puzzles'];
code = insert(code, '// ARCADE', arcadeFiles.map(s => read('src/' + s + '.js')).join('\n'));
const schoolFiles = ['results','practice','orbit','station','tank','day','paint','writer'];
code = insert(code, '// SCHOOL APPS', schoolFiles.map(s => read('src/' + s + '.js')).join('\n'));
let css = ['desktop', 'edition', 'games', 'classic', 'reader', ...arcadeFiles, 'finder', 'station', 'day', 'paint', 'writer', 'results', 'orbit'].map(s => read('src/' + s + '.css')).join('\n');
let html = insert(read('src/index.html'), '<!--PICTURES-->', read('assets/icons.svg'));
html = insert(html, '<!--DESKTOP-PICTURES-->', read('assets/desktop-pictures.svg'));
html = insert(html, '<!--MAC-->', read('assets/lab-mac.svg'));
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
// Scorecade keeps Orbit Pop's high scores, with a box for the player's name.
// It joins after the check above, which still covers everything else.
html = insert(html, '/*SCORECADE*/', read('node_modules/scorecade/dist/scorecade.js'));
const dest = path.join(root, 'dist');
fs.mkdirSync(dest, { recursive: true });
fs.writeFileSync(path.join(dest, 'index.html'), html);
console.log('Wrote dist/index.html (' + Buffer.byteLength(html) + ' bytes)');
