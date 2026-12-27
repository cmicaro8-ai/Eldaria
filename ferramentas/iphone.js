// uso: node ferramentas/iphone.js [pasta de saída] : monta a edição de iPhone a partir de Eldaria/ (sons em AAC, ícones, manifesto e modo sem internet). Precisa do ffmpeg.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), cr = require('crypto');
const R = path.join(__dirname, '..'), E = path.join(R, 'Eldaria'), S = path.resolve(process.argv[2] || path.join(R, 'saida/iphone')), T = fs.mkdtempSync(path.join(os.tmpdir(), 'eld-'));
const ff = (a) => new Promise((ok, no) => cp.execFile('ffmpeg', ['-v', 'error', '-y', ...a], (e, o, x) => e ? no(new Error(x || e)) : ok()));
(async () => {
  if (fs.existsSync(S) && !fs.existsSync(path.join(S, 'sw.js')) && fs.readdirSync(S).length) throw new Error('A pasta de saída tem outras coisas: ' + S);
  fs.rmSync(S, { recursive: true, force: true }); fs.cpSync(E, S, { recursive: true, filter: f => !/\.(pdf|md)$/i.test(f) });
  const tar = []; let n = 0; const arq = fs.readdirSync(path.join(S, 'dados')).filter(f => /^som_/.test(f)).map(f => ({ f: path.join(S, 'dados', f), s: fs.readFileSync(path.join(S, 'dados', f), 'utf8') }));
  for (const a of arq) { a.p = a.s.split(/"(T2dnUw[A-Za-z0-9+/=]+)"/); for (let i = 1; i < a.p.length; i += 2) tar.push([a, i]); }
  const um = async () => { for (let t; (t = tar.shift());) { const [a, i] = t, k = path.join(T, 's' + n++); fs.writeFileSync(k + '.ogg', Buffer.from(a.p[i], 'base64')); await ff(['-i', k + '.ogg', '-vn', '-map_metadata', '-1', '-c:a', 'aac', '-b:a', path.basename(a.f) === 'som_musica.js' ? '112k' : '96k', '-movflags', '+faststart', k + '.m4a']); a.p[i] = fs.readFileSync(k + '.m4a').toString('base64'); fs.rmSync(k + '.ogg'); fs.rmSync(k + '.m4a'); } };
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, um));
  for (const a of arq) fs.writeFileSync(a.f, a.p.map((x, i) => i % 2 ? `"${x}"` : x).join(''));
  for (const q of [180, 192, 512]) await ff(['-f', 'lavfi', '-i', `color=0x14161a:s=${q}x${q}`, '-i', path.join(R, 'android/res/drawable-nodpi/icone_frente.png'), '-filter_complex', `[1]scale=${Math.round(q * 1.3)}:-1,crop=${q}:${q}[i];[0][i]overlay=format=auto`, '-frames:v', '1', '-pix_fmt', 'rgb24', path.join(S, `icone${q}.png`)]);
  fs.writeFileSync(path.join(S, 'app.webmanifest'), JSON.stringify({ name: 'Eldária', short_name: 'Eldária', lang: 'pt-BR', start_url: './index.html', scope: './', display: 'fullscreen', orientation: 'landscape', background_color: '#14161a', theme_color: '#14161a', icons: [192, 512].map(q => ({ src: `icone${q}.png`, sizes: `${q}x${q}`, type: 'image/png' })) }));
  fs.copyFileSync(path.join(R, 'iphone/iphone.js'), path.join(S, 'js/iphone.js'));
  const h = path.join(S, 'index.html'); let t = fs.readFileSync(h, 'utf8'); const antes = t;
  t = t.replace('</title>', '</title><link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icone180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Eldária">').replace('<script src="dados/mundo.js">', '<script src="js/iphone.js"></script><script src="dados/mundo.js">');
  if (t.split('iphone.js').length !== 2 || t === antes) throw new Error('index.html mudou de formato'); fs.writeFileSync(h, t);
  const L = []; const anda = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? anda(p) : L.push(path.relative(S, p).split(path.sep).join('/')); } }; anda(S); L.sort();
  const H = cr.createHash('sha256'); let b = 0; for (const f of L) { const d = fs.readFileSync(path.join(S, f)); b += d.length; H.update(f).update(d); }
  fs.writeFileSync(path.join(S, 'sw.js'), fs.readFileSync(path.join(R, 'iphone/sw.js'), 'utf8').replace('__VERSAO__', H.digest('hex').slice(0, 12)).replace('__LISTA__', JSON.stringify(L)));
  fs.rmSync(T, { recursive: true, force: true }); console.log(`${n} sons convertidos, ${L.length} arquivos, ${(b / 1048576).toFixed(1)} MB em ${S}`);
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
