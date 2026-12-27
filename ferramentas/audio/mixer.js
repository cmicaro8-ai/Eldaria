// ELDÁRIA 13 • mixer: gravações reais em 48 kHz, sem filtro abafador, com grave próprio e voz em versos. Tudo local, sem rede.
  var A = (()=>{
  const S0 = window.ELD_SOM, fichas = S0.index, buffers = new Map(), pendentes = new Map(), la = new Map(), tocando = new Set(), recentes = new Map(), ultimo = Object.create(null), musicas = new Map(), falasAtores = new WeakMap();
  const VOZ = ['hero','frio','bravo','mage'], TETO = 170e6;
  let ambiente, graveB, ecoVoz, vozMoradorAte=0, vozFinal=0, versoAtual=null, acaoAte=0, ondaAte=0, ondaForca=0, ultOnda=0, vozFundo=false, bytes=0, fundoAte=0, fundoN=1;
  const VERSOS = S0.versos, FRASES = S0.frases;
  const mapaSom = { passo:'passo_pedra', saca:'ksaca', guarda:'kguarda', metal:'kchoq', metalGrave:'kchoq4', carne:'soco2', decepa:'cortaGrave', naco:'queda', dor:'grito', dano:'soco2', corte:'kgume', kvento:'kvento', vento:'kvento', porta_abre:'porta', porta_fecha:'fecha', porta_fecha2:'fecha', porta_bate:'fecha', pulo:'salto', escala:'roupa', esforco:'ofego', voar:'arranque', levitar:'levita', pouso2:'pouso', splash:'agua', quebra_agua:'agua', pedra:'quebra_pedra', gelo:'quebra_gelo', golpe:'soco', explosao:'explode_m', c_fogo:'chama', osso:'impacto', morre:'queda', voz:'ui', grilo:'grilos', passaro:'corvo', passaro2:'coruja', orbe:'orbe_solta' };
  // Famílias de variações: o mesmo golpe nunca soa igual duas vezes seguidas.
  const fam = Object.create(null);
  for (const [k,n,ini] of [['kchoq',10,0],['kgume',8,0],['kvento',8,0]]) fam[k]=Array.from({length:n},(_,i2)=>k+(i2+ini));
  for (const n of Object.keys(fichas)) { const m2=/^(.+?)([2-9])$/.exec(n); if (m2 && fichas[m2[1]] && !/^(kchoq|kgume|kvento|circulo)/.test(n)) (fam[m2[1]] ||= [m2[1]]).push(n); }
  const semRepetir = (id,lista) => {
    let k = Math.floor(Math.random()*lista.length);
    if (lista[k]===ultimo[id]) k=(k+1)%lista.length;
    return ultimo[id]=lista[k];
  };
  const qualSom = id => { const n = mapaSom[id] || id; return fam[n] ? semRepetir(n,fam[n]) : n; };
  // ---- bancos: cada pacote é um script local; cada clipe é decodificado sozinho e fica no cache enquanto couber
  const pedidos = new Map();
  const pacote = p => {
    if (S0.files[p]) return Promise.resolve(true);
    if (!pedidos.has(p)) pedidos.set(p,new Promise(ok=>{
      const s=document.createElement('script');s.src='dados/som_'+p+'.js';s.async=true;
      s.onload=()=>ok(!!S0.files[p]);s.onerror=()=>{console.warn('Banco de áudio indisponível',p);pedidos.delete(p);ok(false)};document.head.appendChild(s);
    }));
    return pedidos.get(p);
  };
  const usoDe = b => b.length*b.numberOfChannels*4;
  const abreEspaco = () => {
    if (bytes<TETO) return;
    const usados=new Set([...tocando].map(v=>v.name).concat([...la.keys()]));
    for (const [n,b] of buffers) { // o Map guarda a ordem de uso: os primeiros são os esquecidos há mais tempo
      if (bytes<TETO*.9) break;
      if (usados.has(n) || fichas[n][0]==='luta') continue;
      buffers.delete(n);bytes-=usoDe(b);
    }
  };
  const getBanco = name => {
    const f=fichas[name];
    if (!f || !ac || buffers.has(name)) return null;
    if (pendentes.has(name)) return pendentes.get(name);
    const p=pacote(f[0]).then(ok=>ok?ac.decodeAudioData(bin(S0.files[f[0]][name])):null).then(s=>{
      pendentes.delete(name);
      if (s) { buffers.set(name,s);bytes+=usoDe(s);abreEspaco(); }
      return s;
    }).catch(e=>{console.warn('Som indisponível',name,e);pendentes.delete(name);return null;});
    pendentes.set(name,p);return p;
  };
  const prepara = L => { if (ac) for (const n of L) for (const q of fam[n]||[n]) if (fichas[q]) getBanco(q); };
  const limpaSom = v => {
    if (!tocando.delete(v)) return;
    v.b.disconnect();v.g.disconnect();v.pan?.disconnect();v.filtro?.disconnect();v.wet?.disconnect();
  };
  const paraSom = (v,tempo=.04) => {
    if (!v || v.parando) return;
    v.parando=true;
    const t=ac.currentTime;
    v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,Math.max(.002,tempo/4));
    try{v.b.stop(t+tempo+.015)}catch(e){limpaSom(v)}
  };
  const tocarSom = (name,opt={}) => {
    if (!ac || !fichas[name] || ac.state==='closed') return null;
    const f=fichas[name], buf=buffers.get(name), t=ac.currentTime;
    if (!buf) {
      const espera=opt.voz || opt.multi || opt.prio>=2 || opt.mag ? .7 : .26, task=getBanco(name);
      let cancel=false, ativo=null;
      task?.then(s=>{const atraso=ac.currentTime-t;if(s && !cancel && (opt.voz || !G.paused) && atraso<espera+(opt.at||0)) ativo=tocarSom(name,{...opt,at:Math.max(0,(opt.at||0)-atraso)})});
      return {name,para(dt){cancel=true;ativo?.para(dt)},baixa(...q){ativo?.baixa?.(...q)}};
    }
    buffers.delete(name);buffers.set(name,buf);
    const pos=opt.pos, a=pos?A.at(pos.x??pos[0],pos.z??pos[2],opt.R || pos.R || 45):{g:1,p:0};
    if(!Number.isFinite(a.g) || a.g<.004) return null;
    const priority=opt.prio || (opt.voz?4:opt.mag?2:1);
    // Só detalhes ficam de fora quando a cena lota; golpes, magias e falas sempre entram, e nada que já toca é interrompido.
    if(tocando.size>=(priority>=4?110:priority>=2?92:46))return null;
    const b=ac.createBufferSource(),g=ac.createGain(),v={b,g,prio:priority,name,para(dt){paraSom(v,dt)},baixa(q=.3,s=.12){v.wet?.gain.setTargetAtTime(.5,ac.currentTime,s);g.gain.setTargetAtTime(g.gain.value*q,ac.currentTime,s)}};
    b.buffer=buf;b.playbackRate.value=clamp(opt.r??1,opt.voz?.88:.55,opt.voz?1.12:1.6);g.gain.value=clamp((opt.v??1)*a.g*f[2],0,1.9);
    let fim=g;b.connect(g);
    if(pos){
      // O ar só tira agudos de longe. De perto a gravação passa inteira.
      if(a.g<.42){v.filtro=ac.createBiquadFilter();v.filtro.type='lowpass';v.filtro.Q.value=-3;v.filtro.frequency.value=Math.min(ac.sampleRate*.48,3200+Math.pow(a.g/.42,.8)*17000);fim.connect(v.filtro);fim=v.filtro;}
      if(Math.abs(a.p)>.02){v.pan=ac.createStereoPanner();v.pan.pan.value=a.p;fim.connect(v.pan);fim=v.pan;}
    }
    fim.connect(opt.bus || (opt.mag?mag:sfx));
    if(opt.eco){v.wet=ac.createGain();v.wet.gain.value=Math.min(.5,opt.eco*1.5);fim.connect(v.wet);v.wet.connect(opt.voz?ecoVoz:rev);}
    b.onended=()=>limpaSom(v);tocando.add(v);b.start(t+(opt.at||0));return v;
  };
  // Trilhas longas tocam em fluxo, sem ocupar memória com o som aberto.
  const musica = n => {
    let c=musicas.get(n);
    if(c)return c;
    c={g:ac.createGain(),alvo:0};c.g.gain.value=0;c.g.connect(mus);musicas.set(n,c);
    pacote(fichas[n][0]).then(ok=>{
      if(!ok)return;
      const el=c.el=new Audio(URL.createObjectURL(new Blob([bin(S0.files[fichas[n][0]][n])],{type:'audio/ogg'})));
      el.loop=true;c.src=ac.createMediaElementSource(el);c.src.connect(c.g);
      if(c.alvo>0)el.play().catch(()=>{});
    });
    return c;
  };
  const sala = (seg,corte) => { // resposta de ambiente aberto para o conjunto dos sons
    const n=Math.floor(seg*ac.sampleRate),ir=ac.createBuffer(2,n,ac.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i2=0;i2<n;i2++){const k=i2/n;y+=((Math.random()*2-1)-y)*(corte*(1-k*.75));d[i2]=y*Math.pow(1-k,2.6)*Math.min(1,i2/(.012*ac.sampleRate));}}
    const v=ac.createConvolver();v.buffer=ir;return v;
  };
  const A = {
    vol, vozJP:VOZ.includes(store.get('invocaJP'))?store.get('invocaJP'):'hero', VOZ,
    ajusta(k,v){
      vol[k]=v;store.set('v'+k,v);
      if(!ac)return;
      const n={g:master,e:mag,d:dub,f:fala,a:ambiente}[k];
      if(n)n.gain.setTargetAtTime(v*(k==='g'?.9:k==='d'?1.12:1),ac.currentTime,.025);
      if(k==='b')graveB.gain.setTargetAtTime(this.db(v),ac.currentTime,.05);
      if(k==='k'){this.dk=null;this.realce(this.destaque||0)}
    },
    db:v=>-4+v*9,
    setVol(k,v){
      vol[k]=v;store.set(k==='m'?'mus':'sfx',v);
      if(ac)(k==='m'?mus:sfx).gain.setTargetAtTime(v*(k==='m'?.5*(this.ab??1):1),ac.currentTime,.03);
    },
    trocaVoz(v){this.vozJP=VOZ.includes(v)?v:'hero';store.set('invocaJP',this.vozJP);return pacote('voz_'+this.vozJP);},
    start(){
      if(ac){ac.resume();return}
      const AC=window.AudioContext || window.webkitAudioContext;
      if(!AC)return;
      try{ac=new AC({latencyHint:'interactive',sampleRate:48000})}catch(e){ac=new AC()}ac.resume();
      // Saída: realce de grave → limitador → curva suave que impede estalo no pico.
      const clip=ac.createWaveShaper(),cv=new Float32Array(2049);for(let i2=0;i2<2049;i2++){const x=(i2/1024-1)*1.0,s=Math.sign(x),m2=Math.abs(x);cv[i2]=m2<.8?x:s*(.8+.19*Math.tanh((m2-.8)/.19));}clip.curve=cv;clip.connect(ac.destination);
      const cp=ac.createDynamicsCompressor();cp.threshold.value=-7;cp.knee.value=6;cp.ratio.value=7;cp.attack.value=.004;cp.release.value=.16;
      const pos=ac.createGain();pos.gain.value=.86;cp.connect(pos);pos.connect(clip);
      const corpo=ac.createBiquadFilter();corpo.type='highpass';corpo.frequency.value=24;corpo.Q.value=.6;corpo.connect(cp);
      const ar=ac.createBiquadFilter();ar.type='highshelf';ar.frequency.value=7000;ar.gain.value=1.5;ar.connect(corpo);
      const bus=(to,v)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
      master=bus(ar,.9*vol.g);duck=bus(master,1);
      graveB=ac.createBiquadFilter();graveB.type='lowshelf';graveB.frequency.value=95;graveB.gain.value=this.db(vol.b);graveB.connect(duck);
      sfx=bus(graveB,vol.s);mag=bus(sfx,vol.e);fala=bus(master,vol.f);dub=bus(master,vol.d*1.12);mus=bus(duck,vol.m*.5);ambiente=bus(duck,vol.a);
      rev=sala(1.7,.42);rev.connect(bus(duck,.55));ecoVoz=sala(1.5,.5);ecoVoz.connect(bus(dub,.6));
      const v=this.vozJP;
      const fila=['ui','passo_pedra','passo_grama','passo_madeira','kchoq0','kchoq1','kgume0','kgume1','kvento0','arranque','soco','orbe_conj','orbe_solta',v+'_pre_orbe',v+'_orbe','explode_p','quadro'].concat(Object.keys(fichas).filter(n=>fichas[n][0]==='luta'),Object.keys(fichas).filter(n=>fichas[n][0]==='voz_'+v && /_act_/.test(n)),Object.keys(fichas).filter(n=>fichas[n][0]==='magia'));
      const vai=async()=>{while(fila.length){const n=fila.shift();if(bytes<TETO*.8)await getBanco(n);}};
      vai();vai();
      document.addEventListener('visibilitychange',()=>{if(document.hidden){ac.suspend();for(const c of musicas.values())c.el?.pause();}else if(!G.paused){ac.resume();for(const c of musicas.values())if(c.alvo>0)c.el?.play().catch(()=>{});}});
    },
    prepara,
    // Ao escolher ou começar uma magia, a voz e os sons dela já ficam prontos.
    preparaMagia(id){const v=this.vozJP;prepara([v+'_'+id,v+'_pre_'+id,v+'_pre2_'+id,v+'_pre3_'+id].concat(S0.magias[id]||[]));},
    at(x,z,R=45){
      const p=G.P,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
      return {d,g:Math.pow(clamp(1-d/R),1.55),p:d<1?0:clamp((-dx*Math.cos(p.cy)+dz*Math.sin(p.cy))/Math.max(d,5),-.85,.85)};
    },
    duracao:n=>fichas[n]?.[1]||0,
    vozInfo(n){const f=fichas[this.vozJP+'_'+(n.startsWith('act_')?n:n.replace(/\d+$/,''))];return {d:f?.[1]||.7,b:f?.[3]||''}},
    nVozes:()=>Object.keys(fichas).filter(n=>/^(hero|mage|bravo|frio)_(?!pre|act_)/.test(n)).length,
    voz(n,q){
      if(q.muda)return this.acao('forca');
      return tocarSom(this.vozJP+'_'+(n.startsWith('act_')?n:n.replace(/\d+$/,'')),{bus:dub,voz:1,v:.95+.03*q.int,prio:5,eco:.05});
    },
    relogio:()=>ac?.currentTime||0,
    calado:(folga=0)=>!!ac && ac.currentTime>vozFinal+folga,
    temVerso:(id,k)=>!!VERSOS[id]?.[k-1],
    // pre: 0 = nome do poder; 1, 2, 3 = versos ditos enquanto a carga cresce
    canto(id,pre=0){
      if(!ac || !vol.d)return null;
      pre=+pre;
      const now=ac.currentTime,q=VOZES[id],k=this.vozJP+(pre?'_pre'+(pre>1?pre:'')+'_':'_')+id,f=fichas[k];
      if(!q || !f || (pre && vozFinal>now+.05))return null;
      let delay=Math.max(0,vozFinal-now),corta=false;
      if(!pre && delay>.4){ // a magia saiu no meio do verso: ele segue ao fundo, com eco, e o nome entra por cima
        versoAtual?.baixa?.(.26,.07);delay=.1;corta=true;
      }
      const som=tocarSom(k,{bus:dub,voz:1,v:pre?1:1.08+.03*q.int,prio:5,at:delay,eco:pre?.09:.07+.035*q.int});
      if(!som)return null;
      versoAtual=som;vozFinal=now+delay+f[1]+.03;
      const line=pre?{pt:VERSOS[id][pre-1][1],jp:VERSOS[id][pre-1][this.vozJP==='mage'&&VERSOS[id][pre-1][2]?2:0],rom:'',int:q.int}:q;
      return {q:line,t:-delay,d:f[1],b:f[3]||'',som,inicio:now+delay,vis:false,pre,corta};
    },
    acao(id){
      if(!ac || !vol.d || G.paused)return null;
      const now=ac.currentTime,urgente=/^(dano|cai|vence|comeca|finaliza|grande)/.test(id);
      if(now<vozFinal || (now<acaoAte && !urgente))return null;
      const base=this.vozJP+'_act_'+id,L=[base];for(let k=2;k<7;k++)if(fichas[base+k])L.push(base+k);
      const key=L.length>1?semRepetir('act'+id,L):base;
      const v=tocarSom(key,{v:.95,bus:dub,voz:1,prio:4,eco:.035});
      if(v){acaoAte=now+(id==='ataque'?1.25:.9);vozFinal=now+fichas[key][1]+.03;const s=FRASES[key.replace(/^.+?_act_/,'')];if(s)V_.legenda?.(leg.on?{pt:s[1],jp:s[this.vozJP==='mage'&&s[2]?2:0],rom:'',int:1}:null,fichas[key][1]+.5);}
      return v;
    },
    // A onda de uma magia grande toma o lugar do ambiente por um instante, na medida do tamanho dela.
    pressao(pos,esc){
      if(!ac || esc<1.28)return;
      const t=ac.currentTime, a=this.at(pos.x,pos.z,145+esc*45);
      if(a.g<.035 || (t<ultOnda && esc<ondaForca+1))return;
      ultOnda=t+.45;ondaAte=t+Math.min(4.5,.47+esc*.42);ondaForca=esc*a.g;
      const v=clamp(.3+esc*.11,0,1), at=Math.min(.5,a.d/340);
      this.toca('airburst',{pos,R:155+esc*42,mag:1,v:v*.6,prio:3,at,eco:.05});
      this.toca('entulho',{pos,R:120+esc*30,mag:1,v:v*.75,prio:3,at:at+.25+esc*.05,eco:.04});
      if(esc>1.8)this.toca('chao_treme',{pos,R:180+esc*40,mag:1,v:v*.65,prio:3,at:.05});
      if(esc>2.6){this.toca('rachadura',{pos,R:200+esc*40,mag:1,v:v*.8,prio:3,at:at+.06});fundoAte=t+Math.min(3.2,esc*.5);fundoN=clamp(1-esc*.11*a.g,.3,1);}
      if(esc>3.8)this.toca('wave',{pos,R:700,mag:1,v:.62,prio:3,at:.11+at});
      if(esc>4.5 && a.g>.55)this.toca('zumbido',{mag:1,v:.16*a.g,prio:3,at:1.1});
    },
    falaNPC(id,pos,pri,rate=1,quem='m1'){
      if(!ac || vol.f<=0)return null;
      const n='npc_'+quem+'_'+id;
      if(!fichas[n])return null;
      const v=tocarSom(n,{bus:fala,voz:1,v:pri>1?1:.82,pos,R:pri>1?36:22,r:rate,prio:pri+1,eco:.03});
      if(v && pri>1)vozMoradorAte=ac.currentTime+fichas[n][1]/rate;
      return v;
    },
    invocaNPC(id,pos,agent){
      const prefix=agent?.fem?'mage':this.vozJP==='bravo'?'hero':'bravo',name=prefix+'_'+id,pre=prefix+'_pre_'+id;
      if(!ac || !vol.d || !fichas[name] || (agent && (falasAtores.get(agent)||0)>ac.currentTime))return null;
      let wait=0;
      if(fichas[pre] && this.at(pos.x,pos.z,40).g>.12 && tocarSom(pre,{bus:dub,pos,R:40,voz:1,v:.85,prio:3,eco:.05}))wait=fichas[pre][1]+.035;
      if(agent && typeof agent==='object')falasAtores.set(agent,ac.currentTime+wait+fichas[name][1]);
      return tocarSom(name,{bus:dub,pos,R:40,voz:1,v:.92,prio:3,at:wait,eco:.07});
    },
    realce(i){
      if(!i && ac && ac.currentTime<vozMoradorAte)i=1;
      const a=i?1-vol.k*[0,.1,.15,.2,.25,.3][i]:1;
      if(this.dk===a || !ac)return;
      this.destaque=i;this.dk=a;duck.gain.setTargetAtTime(a,ac.currentTime,i?.038:.24);
    },
    ducking:()=>duck?duck.gain.value:1,
    prontos:()=>buffers.size,
    toca(id,o={}){
      if(!ac || !id)return null;
      const t=ac.currentTime, v=o.pos, k=id+(v?'@'+Math.round((v.x??v[0])/3)+','+Math.round((v.z??v[2])/3):'');
      if(t-(recentes.get(k)??-9)<(id.startsWith('quebra_')?.09:id.startsWith('explode')?.13:.035))return null;
      let n=qualSom(id);
      if(!fichas[n]){if(!ultimo[id])console.warn('Som sem mapeamento',id);ultimo[id]=1;return null;}
      recentes.set(k,t);
      if(recentes.size>320)for(const [k1,h] of recentes)if(t-h>1)recentes.delete(k1);
      const op={...o,prio:o.prio||(/^(kchoq|soco|kgume|kvento|explode|arranque|impacto|circulo|corta|quadro|perfeita|trava)/.test(n)?2:0),v:(o.v??1)*(.96+Math.random()*.08),r:(o.r??1)*(.97+Math.random()*.06)};
      if(/^explode_/.test(n) && v){ // estrondo distante chega depois da luz e perde o estalo
        const d=this.at(v.x??v[0],v.z??v[2],1e4).d;
        if(d>30)op.at=(o.at||0)+Math.min(.7,(d-30)/340);
        if(d>110 && n!=='explode_p')tocarSom('explode_longe',{...op,v:op.v*.9,prio:2});
      }
      return tocarSom(n,op);
    },
    play(n,pos,k=1){return this.toca(n,{pos,v:k,R:pos?.R||42})},
    camada(n,v,r=1,pos,R=160){
      if(!ac || !fichas[n])return;
      if(fichas[n][0]==='musica'){
        if(v<.005 && !musicas.has(n))return;
        const c=musica(n),nv=v*fichas[n][2];c.last=ac.currentTime;
        if(Math.abs(nv-c.alvo)>.005){if(!c.alvo)c.el?.play().catch(()=>{});c.alvo=nv;c.g.gain.setTargetAtTime(nv,ac.currentTime,.55);}
        return;
      }
      const buf=buffers.get(n);
      if(!buf){if(v>.005)getBanco(n);return;}
      let c=la.get(n);
      const natureza=fichas[n][0]==='natureza';
      if(!c){
        if(v<.005 || la.size>=22)return;
        const b=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();
        b.buffer=buf;b.loop=true;g.gain.value=0;
        b.connect(g);g.connect(p);p.connect(natureza?ambiente:n==='fogo'?sfx:mag);
        b.start(0,Math.random()*buf.duration*.65);
        c={b,g,p,alvo:0,rate:1,pan:0};la.set(n,c);
      }
      const a=pos?this.at(pos.x,pos.z,R):{g:1,p:0},nivel=v*a.g*fichas[n][2];
      c.last=ac.currentTime;
      if(Math.abs(nivel-c.alvo)>.005){c.alvo=nivel;c.g.gain.setTargetAtTime(nivel,ac.currentTime,.12)}
      if(Math.abs(r-c.rate)>.006){c.rate=r;c.b.playbackRate.setTargetAtTime(r,ac.currentTime,.08)}
      if(Math.abs(a.p-c.pan)>.01){c.pan=a.p;c.p.pan.setTargetAtTime(a.p,ac.currentTime,.07)}
    },
    camadas(){
      if(!ac)return;
      for(const [n,c] of la){
        const d=ac.currentTime-c.last;
        if(d>.12&&c.alvo>0){c.alvo=0;c.g.gain.setTargetAtTime(0,ac.currentTime,.2);}
        if(d>2.4){c.b.stop();c.b.disconnect();c.g.disconnect();c.p.disconnect();la.delete(n)}
      }
      for(const c of musicas.values()){
        const d=ac.currentTime-c.last;
        if(d>.12&&c.alvo>0){c.alvo=0;c.g.gain.setTargetAtTime(0,ac.currentTime,.6);}
        if(d>4&&c.el&&!c.el.paused)c.el.pause();
      }
    },
    abafa(v){if(mus)mus.gain.setTargetAtTime(vol.m*.5*v,ac.currentTime,.3);this.ab=v},
    // Silêncio antes do estrondo: o mundo recua e volta com a onda.
    vacuo(seg=1,n=.12){if(!ac)return;fundoAte=ac.currentTime+seg;fundoN=n;},
    nCamadas:()=>la.size+[...musicas.values()].filter(c=>c.alvo>0).length,
    pausa(v){if(!ac)return;if(v){for(const c of la.values()){c.g.gain.setTargetAtTime(0,ac.currentTime,.08);c.alvo=0}for(const c of musicas.values())if(c.alvo>0){c.g.gain.setTargetAtTime(0,ac.currentTime,.08);c.alvo=0;}}else ac.resume()},
    update(dt,P4){
      if(!ac)return;
      this.camadas();
      const now=ac.currentTime,onda=Math.max(0,ondaAte-now), acento=clamp(onda*.9)*clamp(ondaForca/4),vz=now<fundoAte?fundoN:1;
      const sonda=(1-acento*.6)*vz;
