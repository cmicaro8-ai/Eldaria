// Converte clipes da Universal Animation Library 1 e 2 (Quaternius, CC0, edição Standard gratuita) para dados/animacoes.js
// uso: node converte_animacoes.js UAL1_Standard.glb UAL2_Standard.glb saida.js
const fs = require('fs');
const [f1, f2, sai] = process.argv.slice(2);
const QUER = { 1: ['Crouch_Idle_Loop', 'Crouch_Fwd_Loop', 'Death01', 'Hit_Chest', 'Hit_Head', 'Punch_Cross', 'Punch_Jab', 'Spell_Simple_Enter', 'Spell_Simple_Shoot', 'Spell_Simple_Exit', 'Sword_Attack', 'Sword_Idle'],
  2: ['Hit_Knockback', 'Idle_Shield_Break', 'Idle_Shield_Loop', 'LayToIdle', 'Melee_Hook', 'Melee_Hook_Rec', 'NinjaJump_Start', 'NinjaJump_Land', 'Shield_OneShot', 'Shield_Dash', 'Slide_Start', 'Slide_Loop', 'Slide_Exit', 'Sword_Block', 'Sword_Dash', 'Sword_Heavy_Combo', 'Sword_Regular_A', 'Sword_Regular_A_Rec', 'Sword_Regular_B', 'Sword_Regular_B_Rec', 'Sword_Regular_C'] };
const FPS = 30, C = {};
const nlerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, r = a.map((v, i) => v + (b[i] * s - v) * t), l = Math.hypot(...r); return r.map(v => v / l); };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
[f1, f2].forEach((f, k) => {
  const b = fs.readFileSync(f), n = b.readUInt32LE(12), j = JSON.parse(b.slice(20, 20 + n)), bin = b.slice(28 + n);
  const le = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], q = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type], o = (v.byteOffset || 0) + (a.byteOffset || 0); if (a.componentType !== 5126) throw Error('tipo'); const r = []; for (let x = 0; x < a.count; x++) { const l = []; for (let y = 0; y < q; y++) l.push(bin.readFloatLE(o + (x * q + y) * 4)); r.push(q === 1 ? l[0] : l); } return r; };
  for (const nome of QUER[k + 1]) {
    const a = j.animations.find(q => q.name === nome); if (!a) throw Error(nome);
    let dur = 0; const T = {};
    for (const c of a.channels) { const s = a.samplers[c.sampler], osso = j.nodes[c.target.node].name; dur = Math.max(dur, j.accessors[s.input].max[0]); if (c.target.path === 'scale' || /leaf/.test(osso)) continue; if (c.target.path === 'translation' && !/^(root|pelvis)$/.test(osso)) continue; T[osso + (c.target.path === 'rotation' ? '.q' : '.p')] = [le(s.input), le(s.output), s.interpolation]; }
    const N = Math.round(dur * FPS) + 1, tr = {};
    for (const nm in T) {
      const [t, v] = T[nm], q = nm.endsWith('.q'), L = [];
      for (let i = 0; i < N; i++) { const x = Math.min(dur, i / FPS); let h = 0; while (h < t.length - 2 && t[h + 1] < x) h++; const u = t.length < 2 ? 0 : Math.min(1, Math.max(0, (x - t[h]) / (t[h + 1] - t[h]))); L.push(t.length < 2 ? v[0] : (q ? nlerp : lerp)(v[h], v[h + 1], u)); }
      const cte = L.every(p => p.every((w, i) => Math.abs(w - L[0][i]) < 2e-4)), M = cte ? [L[0]] : L, esc = q ? 32767 : 8000;
      const I = new Int16Array(M.length * (q ? 4 : 3)); M.forEach((p, i) => p.forEach((w, y) => { I[i * p.length + y] = Math.round(Math.max(-1 * 32767, Math.min(32767, w * esc))); }));
      tr[nm] = Buffer.from(I.buffer).toString('base64');
    }
    C[nome] = { d: +dur.toFixed(4), n: N, t: tr };
  }
});
fs.writeFileSync(sai, '// Clipes de combate: Universal Animation Library 1 e 2, edição Standard, de Quaternius (CC0). Reamostrados a 30 q/s.\nwindow.DADOS=window.DADOS||{};DADOS.animacoes=' + JSON.stringify(C) + ';\n');
console.log(Object.keys(C).length, 'clipes', (fs.statSync(sai).size / 1024 | 0) + 'KB');
