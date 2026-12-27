// ELDÁRIA · moradores · SEQUELA: quem perde braço, mão, pé ou perna e sobrevive continua assim: faixa no toco, perna de pau, passo manco
(function () {
  const X = window.NPC_SEQUELA = {}; let V, J, T, mF, mP, gF, gP, gC; const Z = 1e-4;
  const OSSO = { maoE: 'hand_l', maoD: 'hand_r', bracoE: 'lowerarm_l', bracoD: 'lowerarm_r', peE: 'foot_l', peD: 'foot_r', pernaE: 'calf_l', pernaD: 'calf_r' }, PAI = { hand: 'lowerarm', lowerarm: 'upperarm', foot: 'calf', calf: 'thigh' };
  const ini = () => { T = MOTOR.THREE; const lamb = (cor, k) => J.X.patch(new T.MeshLambertMaterial({ color: cor }), k); mF = lamb(0xb9ab8f, 'faixa'); mP = lamb(0x4d331d, 'paupe'); gF = new T.SphereGeometry(.052, 9, 7); gF.scale(1, 1.25, 1); gC = new T.CylinderGeometry(.075, .05, .1, 9); gP = new T.CylinderGeometry(.03, .022, 1, 8); };
  X.lista = (a) => Object.keys(a.falta || {}); X.perna = (a) => a.falta && (a.falta.pernaE || a.falta.pernaD || a.falta.peE || a.falta.peD);
  // do corpo de combate para a pessoa: só o que já não existe mais
  X.anota = (a, q) => { for (const k in OSSO) if (q.regioes[k]?.perdido) (a.falta ||= {})[k] = 1; const f = a.falta; if (!f) return; if (f.bracoE) delete f.maoE; if (f.bracoD) delete f.maoD; if (f.pernaE) delete f.peE; if (f.pernaD) delete f.peD; };
  // prende faixa e perna de pau aos ossos; o osso perdido encolhe e fecha a malha no toco
  X.poe = (c, a) => {
    if (c._seq) { for (const m of c._seq.m) m.parent?.remove(m); for (const b of c._seq.b) b.scale.setScalar(1); c._seq = null; } if (!a?.falta) return; if (!mF) ini(); const s = c._seq = { m: [], b: [] };
    for (const k in a.falta) { const n = OSSO[k], b = c.bones[n]; if (!b) continue; const [t, l] = n.split('_'), pai = c.bones[PAI[t] + '_' + l]; b.scale.setScalar(Z); s.b.push(b); const d = b.position.clone(), L = d.length() || .1, liga = (g, m, em, sy = 1) => { const x = new T.Mesh(g, m); x.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), d.clone().normalize()); x.position.copy(d).multiplyScalar(em); x.scale.set(1, sy, 1); x.castShadow = true; pai.add(x); s.m.push(x); return x; };
      if (/hand|lower/.test(t)) { liga(gF, mF, t === 'hand' ? .97 : .98); } else { const alt = t === 'calf' ? .47 : .1; liga(gC, mP, 1); liga(gP, mP, 1 + alt / 2 / L, alt); } }
  };
  // entra na arena sem o que já tinha perdido (a perna de pau sustenta, então conta como perna fraca)
  X.combate = (a, q, AR) => { if (!a.falta) return; for (const k in a.falta) { const r = q.regioes[k]; if (/braco|mao/.test(k)) { r.perdido = true; r.integ = 0; r.corte = { seg: 0, u: .5 }; for (const c of MARCIAL_DADOS.FILHOS[k] || []) { q.regioes[c].perdido = true; q.regioes[c].integ = 0; } } else r.integ = Math.min(r.integ, r.max * .55); } q.estorvo = 1; AR.testaMaos(q); };
  X.novo = (a, q) => { for (const k in OSSO) if (q.regioes[k]?.perdido) { const f = a.falta || {}; if (f[k] || k === 'maoE' && f.bracoE || k === 'maoD' && f.bracoD) continue; return true; } return false; };
  X.liga = (v, j) => { V = v; J = j; V.sequela = X; };
})();
