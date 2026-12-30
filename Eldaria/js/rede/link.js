// ELDÁRIA · CONVITE POR LINK: quem abre a sala manda um endereço; quem clica nele entra direto no mundo.
// Um serviço público de encontro (PeerServer, 0.peerjs.com) só entrega os códigos de js/rede/amigos.js de um lado ao outro.
// Depois de ligados, os jogos conversam direto e o serviço sai de cena. Quem não abre sala nem usa link não fala com ninguém.
(function () {
  const VER = 34, SITE = 'https://cmicaro8-ai.github.io/Eldaria/', CASA = 'wss://0.peerjs.com/peerjs', PRE = 'eldaria-', X = window.AMIGOS; if (!X) return;
  const L = window.LINK = { sala: '', ver: VER }, E = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  const sorte = (n) => { const A = 'abcdefghjkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => A[x % A.length]).join(''); };

  // ---------- carteiro: recebe e entrega bilhetes. Caiu, volta com o mesmo nome
  class Carteiro {
    constructor(id, ao) { this.id = id; this.ao = ao; this.tk = sorte(10); this.n = 0; }
    abre() { return new Promise((ok, no) => { let w; try { w = this.w = new WebSocket(`${CASA}?key=peerjs&id=${this.id}&token=${this.tk}&version=1.5.4`); } catch (e) { return no(e); }
      const t = setTimeout(() => { w.close(); no(new Error('O serviço de encontro não respondeu. Veja se há internet e tente de novo')); }, 12000);
      w.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (z) { return; } if (m.type === 'OPEN') { clearTimeout(t); this.n = 0; clearInterval(this.bat); this.bat = setInterval(() => w.readyState === 1 && w.send('{"type":"HEARTBEAT"}'), 5000); ok(); } else if (m.type === 'EXPIRE') this.ao({ k: 'ninguem' }, m.src); else if (m.type === 'ID-TAKEN') { clearTimeout(t); no(new Error('Esta sala já está aberta em outra janela')); } else if ((m.type === 'OFFER' || m.type === 'ANSWER') && typeof m.payload?.sdp?.sdp === 'string') this.ao({ k: m.type, sdp: m.payload.sdp.sdp, v: m.payload.metadata?.v, cid: String(m.payload.connectionId || '') }, String(m.src)); };
      w.onclose = () => { clearInterval(this.bat); clearTimeout(t); no(new Error('Sem ligação com o serviço de encontro')); if (!this.fim && this.w === w) setTimeout(() => !this.fim && this.abre().catch(() => 0), Math.min(20000, 1500 * 2 ** this.n++)); }; w.onerror = () => 0; }); }
    manda(dst, tipo, sdp, cid) { const o = { sdp: { type: tipo.toLowerCase(), sdp }, type: 'data', connectionId: cid, browser: 'chrome' }; if (tipo === 'OFFER') Object.assign(o, { label: cid, reliable: true, serialization: 'raw', metadata: { v: VER } }); if (this.w?.readyState === 1) this.w.send(JSON.stringify({ type: tipo, payload: o, dst })); }
    fecha() { this.fim = 1; clearInterval(this.bat); this.w?.close(); }
  }

  // ---------- quem recebe
  let C = null;
  L.cria = async () => {
    if (X.papel === 'convidado') throw new Error('Você está no mundo de um amigo'); if (C) return L.url; const s = L.sala || sorte(12); const c = new Carteiro(PRE + s, chega); await c.abre().catch((e) => { c.fecha(); throw e; });
    C = c; L.sala = s; L.url = (/^https?:/.test(location.protocol) ? location.origin + location.pathname : SITE) + '?sala=' + s; X.internet = 1; return L.url; };
  L.fecha = () => { C?.fecha(); C = null; L.sala = L.url = ''; };
  const chega = async (m, de) => { if (m.k !== 'OFFER' || !de) return; try { const r = await X.atende(m.sdp, m.v !== VER ? 'As versões do jogo são diferentes. Os dois precisam da mesma' : ''); C?.manda(de, 'ANSWER', r, m.cid); } catch (e) { console.warn('sala: ' + e.message); } };

  // ---------- quem chega pelo link
  L.entra = async (sala, diz) => {
    let ok, no, B = null, t = 0; const fim = new Promise((a, b) => { ok = a; no = b; }), lim = (s, m) => { clearTimeout(t); t = setTimeout(() => no(new Error(m)), s * 1000); }; fim.catch(() => 0); X.internet = 1; X.negado = (m) => no(new Error(m));
    const c = new Carteiro(PRE + 'v' + sorte(14), (m, de) => { if (m.k === 'ninguem') return void (B?.foi || no(new Error('Seu amigo não está com a sala aberta. Peça para ele abrir o jogo e criar o link de novo'))); if (m.k !== 'ANSWER' || de !== PRE + sala || !B || B.foi) return; B.foi = 1; diz('Seu amigo atendeu. Ligando os dois jogos…'); lim(25, 'A internet de um de vocês não deixou ligar direto. Troque de rede (por exemplo, Wi-Fi no lugar do 4G) e tente de novo'); B.resposta(m.sdp).catch(no); });
    const olho = setInterval(() => X.on && ok(), 200); try { diz('Procurando o seu amigo…'); await c.abre(); B = await X.bate(); c.manda(PRE + sala, 'OFFER', B.sdp, 'dc_' + sorte(10)); lim(25, 'Seu amigo não respondeu. Veja se o jogo dele está aberto, com a sala criada, e tente de novo'); await fim; } finally { clearTimeout(t); clearInterval(olho); X.negado = null; c.fecha(); if (!X.on) for (const p of [...X.PG.values()]) X.larga(p); }
  };

  // ---------- telas
  const st = E('style'); st.textContent = '#lkv{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:60;max-width:min(440px,88vw);padding:16px 22px;background:#101216e8;color:#efe6d2;border:1px solid #b9995a88;border-radius:6px;font:16px/1.45 system-ui,sans-serif;text-align:center}#lkv[hidden]{display:none}#lkv button{margin:12px 5px 0;padding:10px 18px;border-radius:4px;border:1px solid #b9995a;background:#2a2015;color:inherit;font:inherit;cursor:pointer}.amg .lk{display:flex;gap:8px;margin:8px 0}.amg .lk[hidden]{display:none}.amg .lk input[type=text]{flex:1;min-width:0;width:auto}'; document.head.append(st);
  const sala = (new URLSearchParams(location.search).get('sala') || '').toLowerCase(), veio = /^[a-z0-9]{8,24}$/.test(sala);
  const cx = E('div'); cx.id = 'lkv'; cx.hidden = true; const mostra = (t, bt) => { cx.hidden = !t; cx.textContent = t || ''; for (const [n, f] of bt || []) { const b = E('button'); b.textContent = n; b.onclick = f; cx.append(b); } };
  const visita = async () => { try { await L.entra(sala, mostra); mostra(''); } catch (e) { document.exitPointerLock?.(); mostra(e.message + '.', [['Tentar de novo', visita], ['Jogar sozinho', () => mostra('')]]); } };
  document.body.append(cx);
  if (veio) { const pl = document.getElementById('play'), b = E('button', 'mbo p', '<b>Entrar no mundo do seu amigo</b>'); b.id = 'mamigo'; const no = E('label', 'lkn', 'Seu nome<input type="text" maxlength="20" autocomplete="off">'), ni = no.lastChild; const s0 = E('style'); s0.textContent = '.lkn{display:flex;align-items:center;gap:12px;font-size:16px}.lkn input{width:180px;padding:9px 12px;background:#0009;color:inherit;border:1px solid #fff4;border-radius:4px;font:inherit}'; document.head.append(s0);
    for (const k of ['keydown', 'keyup']) ni.addEventListener(k, (e) => { e.stopPropagation(); if (k === 'keydown' && e.key === 'Enter') b.click(); });
    b.onclick = () => { X.batiza(ni.value); pl.click(); visita(); }; new MutationObserver(() => { if (!ni.value && X.cfg.nome !== 'Viajante') ni.value = X.cfg.nome; }).observe(document.getElementById('load'), { attributes: true, attributeFilter: ['class'] }); const m = document.getElementById('mini'); if (m) { m.prepend(no, b); const s = E('style'); s.textContent = '#mini #mnovo,#mini #mcont{background:#14161a8c;color:var(--osso)}'; document.head.append(s); } else { pl.before(b); } }
  const monta = () => { const a = document.querySelector('.amg'); if (!a) return setTimeout(monta, 500); const d = E('div', '', '<button class="bt cr">Criar link para amigos</button><div class="lk" hidden><input type="text" readonly aria-label="Link da sala"><button class="bt cp">Copiar link</button></div><p class="tx" hidden></p><p class="er" hidden></p>'), q = (s) => d.querySelector(s); a.querySelector('.co').before(d); a.querySelector('.co').textContent = 'Convidar com código';
    const est = () => { const on = !!C; q('.lk').hidden = q('.tx').hidden = !on; q('.cr').textContent = on ? 'Fechar a sala' : 'Criar link para amigos'; q('.lk input').value = L.url || ''; q('.tx').textContent = 'Mande este link. Quem abrir entra no seu mundo, até 4 amigos. Deixe o jogo aberto. Quem usa o link pode ver o seu endereço de internet (IP): mande só para quem você conhece.'; }, falha = (e) => { q('.er').hidden = !e; q('.er').textContent = e ? e.message + '.' : ''; };
    q('.cr').onclick = async () => { falha(); if (C) { L.fecha(); return est(); } q('.cr').disabled = true; q('.cr').textContent = 'Criando…'; try { await L.cria(); } catch (e) { falha(e); } q('.cr').disabled = false; est(); };
    q('.cp').onclick = async () => { const i = q('.lk input'); i.select(); try { await navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } q('.cp').textContent = 'Copiado'; setTimeout(() => { q('.cp').textContent = 'Copiar link'; }, 1500); }; q('.lk input').addEventListener('keydown', (e) => e.stopPropagation()); est(); }; monta();
})();
