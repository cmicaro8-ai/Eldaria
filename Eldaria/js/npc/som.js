// Enunciados curtos gravados em japonês. A conversa dinâmica conserva o texto original.
(function(){
  const S={st:{passos:0,vozes:0,cortadas:0},ativas:[]}, dic=window.ELD_DIAG;
  let V,J,A,G;
  const frases={fugir:'fugir',ajuda:'ajuda',socorro:'ajuda',proteger:'proteger',ataque:'ataque',admira:'admira',lutar:'lutar',render:'render',alto:'alto',atacado:'atacado',voo:'voo',vence:'vence',esbarra:'esbarra',alivio:'bom',assistir:'estranho',morador_ferido:'curar',paralisar:'reacao',arma:'cuidado',guardaArma:'cuidado',prende:'alto',cerca:'urgente',incendio:'chama',fogo:'fogo',magia:'magia',cansado:'descanso',dormir:'descanso',ferido:'curar',desiste:'desiste',acorda:'acorda'};
  const lookup=Object.fromEntries(Object.keys(dic).map(k=>[dic[k][1],k]));
  // cada morador tem um timbre fixo: dois de homem, dois de mulher e um de idoso, com altura própria
  const timbre=a=>a.fem?(Math.abs(a.sem||0)%2?'f1':'f2'):(a.idade||30)>=58?'v1':(Math.abs(a.sem||0)%2?'m1':'m2');
  const escolher=(a,k,t)=>{
    if(k==='ola') {
      const f=V.M.soc.fama(a);
      return f>28?'olaAmigo':f< -18?'olaRuim':V.M.noite?'olaN':V.M.h>12?'ola':'bomdia';
    }
    if(k==='lutar' && a.sem%3===1)return 'coragem';
    if(k==='lutar' && a.sem%3===2)return 'bravo';
    if(k==='vence' && a.sem%2)return 'fim';
    if(k==='admira' && a.sem%2)return 'poder';
    if(k==='proteger' && a.sem%2)return 'confia';
    if(k==='render' && a.sem%2)return 'perdao';
    if(k==='esbarra'&&NPC_FALAS.jeito(a)==='bruto')return 'esbarraB';
    if(k==='ajuda'&&a.sem%2)return 'reporta';
    if(k==='fugir'&&a.sem%2)return 'cuidado';
    return frases[k]||lookup[t]||null;
  };
  S.texto=(a,k,t)=>{
    const id=escolher(a,k,t);
    return id && dic[id] && V.cfg.vozes ? dic[id][1]:t;
  };
  S.fala=(a,txt,pri=1,id=null)=>{
    if(!V.cfg.vozes||!a||a.le||A.vol.f<=0)return 0;
    const c=J.X.ac(); if(!c || c.state!=='running')return 0;
    id=id||lookup[txt];if(!id||!dic[id])return 0;
    const t=c.currentTime;
    S.ativas=S.ativas.filter(v=>v.ate>t);
    const atual=S.ativas.find(v=>v.a===a);
    if(atual || S.ativas.length>=3)return 0;
    const k=Math.abs(a.sem||0),quem=timbre(a),rate=(quem==='v1'||(a.idade||30)<58?.95:.9)+(k%11)*.01;
    const v=A.falaNPC(id,{x:a.x,z:a.z},pri,rate,quem);
    if(!v)return 0;
    const d=A.duracao('npc_'+quem+'_'+id)/rate;
    S.ativas.push({v,a,pri,ate:t+d}); S.st.vozes++;return d;
  };
  S.encerra=a=>{S.ativas=S.ativas.filter(v=>v.ate>(J.X.ac()?.currentTime||0));};
  S.dialogo=(a,txt,first=false)=>{
    if(!a||a.le||a===window.AKARI||!V.cfg.vozes||typeof txt!=='string')return txt;
    const match=lookup[txt]||Object.keys(dic).find(k=>txt.startsWith(dic[k][1]+' '));
    if(match){S.fala(a,txt,3,match);return txt;}
    if(a._ultimaFalaJP>G.time)return txt;
    let id=null;
    if(first && /foge|congela|ajuda/.test(a.hs))id='fugir';
    else if(first && a.hs==='rende')id='render';
    else if(first && a.lei && V.M.soc.ficha(a)?.grav>=1.6)id='alto';
    else if(/^(muito )?obrigad/i.test(txt))id='obrigado';
    else if(/^desculp/i.test(txt))id='nao';
    else if(/^bom dia/i.test(txt))id='bomdia';
    else if(/^boa noite/i.test(txt))id='olaN';
    else if(/^olá/i.test(txt))id='ola';
    else if(/^(cuidado|tome cuidado)/i.test(txt))id='dica';
    else if(/^até mais/i.test(txt))id='ate';
    else if(/^bem-vindo/i.test(txt))id='mercador';
    else if(/^(sim|claro)[,.!]/i.test(txt))id='sim2';
    else if(/^entendi/i.test(txt))id='sim';
    else if(first){
      const f=V.M.soc.fama(a);
      if(f>28)id='olaAmigo';
      else if(f< -18)id=null;
      else if(a.oficio==='mercador')id='mercador';
      else if(a.oficio==='guarda')id='interesse';
      else id=V.M.noite?'olaN':V.M.h<12?'bomdia':'ola';
    }
    if(!id)return txt;
    const ja=S.ativas.find(q=>q.a===a && q.v.name==='npc_'+timbre(a)+'_'+id && q.ate>J.X.ac()?.currentTime);
    if(!ja && !S.fala(a,txt,3,id))return txt;
    a._ultimaFalaJP=G.time+3.2;
    return txt.toLowerCase().startsWith(dic[id][1].toLowerCase().replace(/[.!?]$/,''))?txt:dic[id][1]+' '+txt;
  };
  S.dupla=(a,b,M,orig)=>{
    if(a.mem.some(m=>m.k!=='conversa') || b.mem.some(m=>m.k!=='conversa'))return orig;
    const dupla=[['conversa','resposta'],['fofoca','continua'],['favor','escuta'],['saudacao','oi'],['conhecido','olaAmigo'],['trabalho','despedida'],['descanso','sim2'],['olaT','oi']];
    const [k,l]=M.chuva>.3?['chuva','chuva2']:a.vila.preco.comida>3?['pao','pao2']:a.acao?.k==='comer'||b.acao?.k==='comer'?['comida','comida2']:dupla[Math.abs((a.sem||0)+(b.sem||0)+M.dia)%dupla.length];
    return [dic[k][1],dic[l][1]];
  };
  S.passo=(dt,P)=>{
    let k=3,trab=3;
    for(const a of V.corpos.L){
      if(!a.c || a.dist>(a.oficio==='ferreiro'?36:19) || a.morto || a.dorme)continue;
      const sp=a.sp||0, pos={x:a.x,y:a.y,z:a.z,R:19};
      if(a.cv||a.carro){
        if(sp>.3 && !(a._carroSom>G.time)){A.play('carro',pos,.37); a._carroSom=G.time+2.6;}
        continue;
      }
      if(sp>.4){
        a.pas=(a.pas||0)+sp*dt;
        if(a.pas<(sp>3?1.44:.75))continue;
        a.pas=0;if(k<=0)continue;k--;S.st.passos++;
        const sup=J.T.wAt(a.x,a.z)>a.y+.05?'agua':a.dentro?'madeira':Math.abs(a.y-J.T.hAt(a.x,a.z))>.25?'pedra':G.piso(a.x,a.z);
        A.play('passo_'+sup,pos,sp>3?.65:.39);
      }else if(trab>0 && (a.dist<15 || a.oficio==='ferreiro') && a.acao && a.hs==='rotina' && !a.mov && !(a._oficioSom>G.time)){
        const trabalho={ferreiro:'bigorna',construtor:'martelada',estudioso:'livro',pescador:'pesca',mercador:'moeda',taverneiro:'garrafa',lavrador:'roupa',mago:'circulo0'};
        const id=trabalho[a.oficio];if(!id || !/trab|forja|pesca|le|mina|corta|constr|estud|banca|mart|venda|plant|magia/i.test([a.acao.pose,a.acao.k,a.acao.tipo,a.acao.id].join(' ')))continue;
        if(a.oficio==='ferreiro'){ // série de marteladas no ferro quente e uma pausa, como quem trabalha
          a._malho=(a._malho||0)+1;a._oficioSom=G.time+(a._malho%7?.62+Math.random()*.16:3+Math.random()*3);pos.R=52;A.play('bigorna',pos,.62);if(a._malho%7===6)A.play('vapor',pos,.3);trab--;continue;
        }
        a._oficioSom=G.time+2.6+Math.random()*4;A.play(id,pos,.39);trab--;
      }
    }
  };
  window.NPC_SOM={liga(v,j){V=v;J=j;A=j.A;G=j.G;V.som=S;V.cfg.sistema=0;}};
})();
