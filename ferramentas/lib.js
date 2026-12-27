// abre o jogo num Chromium sem janela (precisa do pacote playwright)
const path = require('path'), { chromium } = require('playwright');
exports.abre = async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: +(process.env.LARG || 320), height: Math.round((process.env.LARG || 320) * 9 / 16) } });
  p.on('pageerror', e => console.log('ERRO', e.message.slice(0, 300))); p.on('console', m => (m.type() === 'error' || /sem pesos/.test(m.text())) && console.log('CONSOLE', m.text().slice(0, 500)));
  await p.goto('file://' + path.resolve(__dirname, '../Eldaria/index.html')); await p.waitForFunction(() => document.getElementById('load')?.classList.contains('ok'), null, { timeout: 200000 });
  await p.evaluate((reino) => { const j = jogo; j.G.teste = true; j.Q.auto = false; j.setQ(0); j.ir(); j.G.travar = () => {}; document.getElementById('load')?.remove(); if (!reino) j.AR.entra(); if (typeof MONSTROS !== "undefined") MONSTROS.cfg.max = 0; for (let i = 0; i < 5; i++) j.passo(1 / 60); j.G.hour = 11; }, !!process.env.REINO);
  return { b, p, erros: [], fim: async () => { await b.close(); process.exit(0); } };
};
