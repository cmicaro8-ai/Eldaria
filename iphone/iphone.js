// Só entra na edição de iPhone: som pela saída principal, gestos do Safari, instalação na Tela de Início e jogo guardado para usar sem internet.
(() => {
  window.SOM_TIPO = 'audio/mp4';
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', e => e.preventDefault());
  const est = document.createElement('style'); est.textContent = 'body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}textarea,input{-webkit-user-select:text;user-select:text}#inst{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;width:min(92vw,560px);box-sizing:border-box;padding:10px 14px;border-radius:12px;background:#14100ce8;color:#efe6d2;font:500 15px/1.35 system-ui;text-align:center}#inst b{color:#ffc070}#inst button{margin:8px 0 0;padding:6px 16px;border:0;border-radius:8px;background:#d6ab5c;color:#14100c;font:600 15px system-ui}';
  document.head.appendChild(est);
  const app = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || location.protocol === 'eldaria:';
  if (!/^https?:$/.test(location.protocol)) return;
  let cx, tx; const diz = (t, some) => { if (document.body.classList.contains('on')) return; if (!cx) { cx = document.createElement('div'); cx.id = 'inst'; tx = document.createElement('div'); const b = document.createElement('button'); b.textContent = 'Entendi'; b.onclick = () => cx.remove(); cx.append(tx, b); document.body.appendChild(cx); } tx.innerHTML = t; if (some) setTimeout(() => cx.remove(), some); };
  document.getElementById('play')?.addEventListener('click', () => cx?.remove());
  const dica = 'Para instalar: toque em <b>Compartilhar</b> (quadrado com a seta) e em <b>Adicionar à Tela de Início</b>.';
  if (!app) diz(dica);
  if (!('serviceWorker' in navigator)) return;
  navigator.storage?.persist?.().catch(() => { });
  navigator.serviceWorker.addEventListener('message', ({ data: d }) => { if (!d || d.eld !== 1) return; if (d.erro) diz('Não deu para guardar o jogo no aparelho. Confira o espaço livre e a internet e abra de novo.'); else if (d.feito < d.total) diz(`Guardando o jogo no aparelho: <b>${Math.round(d.feito / d.total * 100)}%</b>${app ? '' : '<br>' + dica}`); else diz('<b>Pronto.</b> O jogo já abre sem internet.' + (app ? '' : '<br>' + dica), app ? 5000 : 0); });
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage('guarda')).catch(() => { });
})();
