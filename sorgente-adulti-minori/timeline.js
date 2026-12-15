const SCN=[13.48, 7.32, 11.03, 10.05, 12.15, 16.86, 5.08, 8.07, 8.89, 7.0, 11.94, 10.58, 18.53, 7.62, 13.81];
// scene starts
const ST=[0]; for(const d of SCN) ST.push(ST[ST.length-1]+d);
// durate effettive delle scene: con la voce registrata (window.SCN2) le scene si allungano
// e il tempo dentro ogni scena viene scalato, così le animazioni restano a tempo con la voce
const SCN2=(window.SCN2&&window.SCN2.length===SCN.length)?window.SCN2:SCN;
const ST2=[0]; for(const d of SCN2) ST2.push(ST2[ST2.length-1]+d);
const DUR=ST2[ST2.length-1];
function toBase(t){ let i=ST2.findIndex((x,k)=>t>=x&&t<ST2[k+1]); if(i<0) return t>=DUR?ST[ST.length-1]-0.001:0; return ST[i]+(t-ST2[i])*SCN[i]/SCN2[i]; }
const $ = id => document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
function win(t,a,b,f=0.5){ return Math.min(seg(t,a,a+f),1-seg(t,b-f,b)); }
function set(el,o,dy=0,sc=1){ if(typeof el==='string') el=$(el); el.style.opacity=o; el.style.transform=`translateY(${dy}px) scale(${sc})`; }
function rise(el,u,a,d=0.6,dist=24){ const k=seg(u,a,a+d); set(el,k,dist*(1-ease(k))); }
function typ(id,txt,u,a,cps){ const n=Math.floor(clamp((u-a)*cps,0,txt.length)); $(id).textContent=txt.slice(0,n); }
function mkWave(id,n){ const w=$(id); for(let i=0;i<n;i++) w.appendChild(document.createElement('i')); }
mkWave('wave1',28); mkWave('wave2',22);
function wave(id,t,on){ [...$(id).children].forEach((b,i)=>{ b.style.height=(on?10+Math.abs(Math.sin(t*7+i*.9)*Math.cos(t*3.1+i*.37))*46:6)+'px'; b.style.opacity=on?1:.35; }); }
const press=(el,u,c)=>{ $(el).style.transform=(u>c&&u<c+0.25)?'scale(.95)':'scale(1)'; };

// groups: element, first scene, last scene
const G=[['s1',0,0],['cA',1,1],['qs',2,2],['s4',3,4],['s5',5,5],['cB',6,6],['shell',7,8],['s6',9,10],['shell',11,11],['gar',12,12],['ado',13,13],['s8',14,14]];
// cursor tracks: group-local [u,x,y,click]
const TR={
 'qs@2':[[0.3,1500,900],[8.6,480,560],[9.4,480,560,1],[10.6,480,560]],
 's4@3':[[0.4,700,600],[1.4,180,762,1],[9,180,762],[11,1300,420],[15.2,1612,203],[16,1612,203,1],[17.2,1240,780],[18,1240,780,1],[19.6,1330,780],[20.5,1340,780,1],[21.5,1340,780]],
 'shell@7':[[0.3,1600,880],[3.2,700,500],[4.6,450,236],[5,450,236,1],[7.5,900,560],[12.4,1560,215],[13.5,1560,215,1],[15,1560,215]],
 's6@9':[[0.2,1000,900],[0.6,432,902],[0.8,432,902,1],[6.6,432,902],[8.2,520,760],[9.2,276,694,1],[10.4,435,916],[11,435,916,1],[12.2,1200,620],[18,1250,640]],
 'shell@11':[[0.3,1300,900],[8.6,1370,708],[9.4,1370,708,1],[10.3,1370,708]],
};
const A1="Marco prende l'autobus della linea 12 per venire al centro, ma solo se un educatore lo accompagna. Il percorso lo conosce bene; si agita quando l'autobus è affollato o cambia l'orario. Gli orari li guarda sull'app del telefono: gliel'ha insegnata la sorella.";
const D1="Oggi Marco ha preso il 12 con me seduta due file dietro. Ha convalidato il biglietto da solo e ha controllato l'orario sull'app. Al cambio di Porta Nuova si è agitato per la folla: ci siamo fermati un minuto, poi ha ripreso da solo.";
const MONTHS=[["set",1],["ott",3],["nov",5],["dic",8]];
function chart(u){ const k=seg(u,1,4.5),H=300,pad=50,bw=90,max=10; let s=`<line x1="${pad}" y1="${H-40}" x2="690" y2="${H-40}" stroke="#cbd5e1" stroke-width="2"/>`;
  MONTHS.forEach(([m,v],i)=>{ const kk=clamp(k*4-i),h=(v/max)*(H-80)*ease(kk),x=pad+40+i*150;
   s+=`<rect x="${x}" y="${H-40-h}" width="${bw}" height="${h}" rx="8" fill="${i==3?'#0f766e':'#5eead4'}"/><text x="${x+bw/2}" y="${H-12}" font-size="22" text-anchor="middle" fill="#64748b" font-family="Inter">${m}</text>`;
   if(kk>0.9) s+=`<text x="${x+bw/2}" y="${H-50-h}" font-size="24" font-weight="700" text-anchor="middle" fill="#0f172a" font-family="Inter">${v}</text>`; });
  $('chart').innerHTML=s; $('nnote').textContent=Math.round(23*ease(k)); }

function render(t2){ const t=toBase(t2);
  // group opacity
  const op={}; let active=null;
  for(const [el,a,b] of G){ const ta=ST[a],tb=ST[b+1]; const o=win(t,ta,tb,0.45); op[el]=Math.max(op[el]||0,o); if(t>=ta&&t<tb) active={el,a,u:t-ta}; }
  for(const el in op) $(el).style.opacity=op[el];
  const sc=ST.findIndex((x,i)=>t>=x&&t<ST[i+1]);
  // badge
  const bd=$('badge'); let bt='',bc='';
  if(sc>=2&&sc<=5){bt='Già disponibile · si prova oggi';bc='pill p-ok';} else if(sc>=7&&sc<=11){bt='In costruzione · con gli enti pilota';bc='pill p-wip';}
  if(bt){ bd.textContent=bt; bd.className=bc; const a=(sc<=5?ST[2]:ST[7]), b=(sc<=5?ST[6]:ST[12]); bd.style.opacity=win(t,a+0.3,b,0.5);} else bd.style.opacity=0;

  let u;
  // S1
  u=t-ST[0]; rise('s1a',u,0.3); rise('s1b',u,0.8,0.9,30); rise('s1c',u,2.4);
  // Card A/B
  u=t-ST[1]; rise('cA1',u,0.2); rise('cA2',u,0.5,0.8,30); rise('cA3',u,1.5);
  u=t-ST[6]; rise('cB1',u,0.2); rise('cB2',u,0.5,0.8,30); rise('cB3',u,1.3);
  // scelta del questionario
  u=t-ST[2]; rise('qsT',u,0.2,0.6,16); [2.4,4.4,7.0].forEach((a,i)=>{ rise('qc'+(i+1),u,a,0.6,30); $('qc'+(i+1)).style.borderColor=((u>a&&u<a+2.0)||(i===0&&u>9.4))?'#14b8a6':'#e2e8f0'; }); rise('qsPdv',u,8.4,0.6,12);
  // S4
  u=t-ST[3]; $('s4').style.transform=`scale(${lerp(0.97,1,ease(seg(u,0,0.8)))})`;
  rise('q1',u,0.6,0.5,10);
  const dict=u>1.6&&u<8.9; wave('wave1',t,dict);
  $('micbtn').style.background=dict?'#be123c':'#0f766e';
  $('micl').textContent=dict?'Sto ascoltando… (audio non conservato)':'Detta o scrivi la risposta';
  set('a1',u>1.8?1:0); typ('a1t',A1,u,1.9,36);
  for(let i=1;i<=6;i++){ const a=ST[4]-ST[3]+0.1+i*0.45; rise('r'+i,u,a,0.4,12); }
  set('editnote',seg(u,13.2,13.8));
  const r1c=$('r1').querySelectorAll('.qv')[0]; r1c.textContent=u>16.1?'P 2':'P 3'; $('r1ia').textContent=u>16.1?'corretto':'IA';
  r1c.style.outline=(u>16&&u<17.2)?'3px solid #7c3aed':'none';
  const conv=u>18.1; $('btnConv').style.opacity=conv?0:1; set('btnGen',conv?1:0);
  $('domn').textContent=conv?'9 di 9 domini convalidati':'Dominio 4 di 9 · Mobilità'; $('prog').style.width=(conv?100:33)+'%';
  press('btnGen',u,20.5);
  // S5
  u=t-ST[5]; const dk=ease(seg(u,0.2,2.2)); $('docp').style.opacity=dk;
  $('docp').style.transform=`translateY(${lerp(400,0,dk)}px)`; $('docp').style.top=lerp(60,-180,ease(seg(u,4,8.5)))+'px';
  set('dl0',seg(u,2.4,3)); const dls=[...document.querySelectorAll('.dl')]; [2.8,3.5,4.2,9.2].forEach((a,i)=>rise(dls[i],u,a,0.6,16));
  rise('toast5',u,12.2,0.5,14);
  // shell (6,7) and (10)
  const inS7=t>=ST[11]-0.5&&t<ST[12]+0.5;
  const inS3 = !inS7 && t>=ST[8]-0.2;
  set('s2list',inS3||inS7?0:1); set('s2side',inS3||inS7?0:1);
  u=t-ST[7]; $('rowMarco').classList.toggle('hl',u>4.4);
  set('s3',inS3?seg(t,ST[8]-0.2,ST[8]+0.6):0, inS3?20*(1-ease(seg(t,ST[8]-0.2,ST[8]+0.6))):0);
  set('s3send',inS3?seg(u,ST[8]-ST[7]+3.2,ST[8]-ST[7]+3.9):0);
  press('btnICF',u,13.5);
  set('s7',inS7?seg(t,ST[11],ST[11]+0.6):0);
  $('toptitle').textContent=inS7?'Verifiche':(inS3?'Persone › Marco Tessari':'Persone');
  $('nav-p').className=inS7?'':'on'; $('nav-v').className=inS7?'on':'';
  if(inS7){ u=t-ST[11]; chart(u); [...document.querySelectorAll('.rv')].forEach((r,i)=>r.style.opacity=seg(u,5.4+i*0.5,5.9+i*0.5)); press('btnVer',u,9.4); }
  // S6
  u=t-ST[9]; const rec=u>0.8&&u<6.6; wave('wave2',t,rec);
  $('pmic').style.background=rec?'#be123c':'#0f766e'; $('pmic').style.boxShadow=rec?`0 0 0 ${10+8*Math.abs(Math.sin(t*4))}px rgba(190,18,60,.18)`:'none';
  typ('dtext',D1,u,1.0,44);
  const v=ST[10]-ST[9]; set('draftlbl',seg(u,v+0.3,v+0.8)); set('link',seg(u,v+1.2,v+1.8));
  $('lchk').style.background=u>9.2?'var(--teal2)':'#cbd5e1';
  set('pmic',u>9.8?0:1); set('wave2',u>9.8?0:1); set('pconf',seg(u,9.8,10.2)); press('pconf',u,11);
  const nn=seg(u,11.3,12); $('newnote').style.display=u>11.2?'block':'none'; set('newnote',nn,-20*(1-ease(nn)));
  // garanzie
  u=t-ST[12]; [1.6,4.6,9.0,13.6].forEach((a,i)=>rise('g'+(i+1),u,a,0.6,30));
  // adozione
  u=t-ST[13]; [0.3,1.9,3.6].forEach((a,i)=>rise('ad'+(i+1),u,a,0.6,30));
  // closing
  u=t-ST[14]; rise('s8chips',u,1.6,0.7,14);
  $('s8').style.opacity=Math.min(op['s8'], 1-seg(t,ST[ST.length-1]-1.2,ST[ST.length-1]));
  cursor(t);
}
function cursor(t){
  const el=$('cursor'),rp=$('ripple'); let vis=false,x=0,y=0,r=0,rx=0,ry=0;
  for(const k in TR){ const sc=+k.split('@')[1]; const base=ST[sc]; const tr=TR[k]; const u=t-base;
    if(u<tr[0][0]||u>tr[tr.length-1][0]) continue; vis=true;
    for(let i=0;i<tr.length-1;i++){ const [a,x1,y1]=tr[i],[b,x2,y2]=tr[i+1]; if(u>=a&&u<=b){const q=ease(seg(u,a,b)); x=lerp(x1,x2,q); y=lerp(y1,y2,q); break;} }
    for(const c of tr) if(c[3]&&u>=c[0]&&u<c[0]+0.6){ r=seg(u,c[0],c[0]+0.6); rx=c[1]; ry=c[2]; } }
  el.style.left=x+'px'; el.style.top=y+'px'; el.style.opacity=vis?1:0;
  rp.style.left=(rx-31)+'px'; rp.style.top=(ry-33)+'px'; rp.style.opacity=r>0?1-r:0; rp.style.transform=`scale(${0.4+r*0.9})`;
}
function fit(){ const s=Math.min(innerWidth/1920,innerHeight/1080),st=$('stage'); st.style.transform=`scale(${s})`; st.style.left=((innerWidth-1920*s)/2)+'px'; st.style.top=((innerHeight-1080*s)/2)+'px'; }
addEventListener('resize',fit); fit();
window.renderAt=t=>render(t); window.TOTAL=DUR; window.STARTS=ST;
if(location.hash==='#capture'){ document.body.classList.add('capture'); render(0); }
else{
  const au=new Audio(window.AUDIO_SRC||'audio/narrazione.mp3'); au.preload='auto';
  let t0=performance.now(),paused=true,pt=0,ended=false,useAudio=true,started=false;
  const clock=()=> (useAudio&&!au.paused&&au.currentTime>0) ? au.currentTime : (performance.now()-t0)/1000;
  const play=()=>{ started=true; paused=false; ended=false; t0=performance.now()-pt*1000; $('pp').textContent='⏸ Pausa'; $('start').style.display='none';
    if(useAudio){ try{ au.currentTime=pt; }catch(e){} au.play().catch(()=>{}); } };
  const pause=()=>{ paused=true; au.pause(); $('pp').textContent='▶ Riprendi'; };
  $('go').onclick=()=>{ if(ended) pt=0; play(); };
  $('pp').onclick=()=>{ paused?play():pause(); };
  $('rs').onclick=()=>{ pt=0; play(); };
  $('mu').onclick=()=>{ useAudio=!useAudio; $('mu').textContent=useAudio?'🔊 Audio':'🔇 Muto'; if(useAudio&&!paused){ au.currentTime=pt; au.play().catch(()=>{}); } else au.pause(); };
  (function loop(){
    if(!paused){ pt=clock(); if(pt>=DUR){ pt=DUR-0.01; pause(); ended=true; $('go').textContent='↺ Rivedi il video'; $('start').style.display='flex'; } }
    render(started?pt:3.5); $('tm').textContent=Math.floor(pt/60)+':'+String(Math.floor(pt%60)).padStart(2,'0')+' / '+Math.floor(DUR/60)+':'+String(Math.floor(DUR%60)).padStart(2,'0');
    requestAnimationFrame(loop); })();
  $('pp').textContent='▶ Riproduci';
}
