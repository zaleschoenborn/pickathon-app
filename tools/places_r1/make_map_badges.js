/* The map's neighborhood badges as small pictures for the resting map (i/y27sv/s/<key>.webp, 96 px). They are drawn at 17 to 25 px there;
   the full drawings (i/y27sv/<key>.svg, 60 KB each) come in when the map is zoomed. Run again when a badge drawing changes:
   node tools/places_r1/make_map_badges.js   (needs playwright and Chrome) */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), D = path.join(R, 'i/y27sv'), O = path.join(D, 's');
let pw; for (const q of ['playwright', '/opt/npm-tools/node_modules/playwright']) { try { pw = require(q); break; } catch (e) {} }
(async () => { fs.mkdirSync(O, { recursive: true }); const b = await pw.chromium.launch({ executablePath: fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined }), p = await b.newPage(); let n = 0, kb = 0;
  for (const f of fs.readdirSync(D).filter(f => /\.svg$/.test(f))) {
    const u = await p.evaluate(async s => { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 96, 96); return c.toDataURL('image/webp', 0.9); }, fs.readFileSync(path.join(D, f)).toString('base64'));
    const buf = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(O, f.replace('.svg', '.webp')), buf); n++; kb += buf.length; }
  console.log(n + ' badges, ' + Math.round(kb / 1024) + ' KB'); await b.close(); })();
