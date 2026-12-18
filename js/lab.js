// Laboratorio: cuatro modelos para tocar y el glosario.
// Ideas tomadas de las "explicaciones explorables" (aprender moviendo un modelo, con un desafío),
// de las figuras paso a paso y las preguntas con devolución del libro CORE, de los isotipos de
// Otto Neurath (una figura repetida por cada unidad) y de los gráficos de diario (un titular que
// dice la conclusión y la fuente abajo).
(() => {
const {LINES,byId,GLOSS}=window.ROADMAP;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>Number(x).toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=x=>nf(x*100,x*100%1?1:0)+'%';
const box=$('labs');if(!box)return;

// ---------- piezas comunes ----------
const range=(lab,k,label,min,max,step,val,fmt)=>`<label class="rg"><span>${esc(label)} <output id="${lab}-${k}-o">${fmt(val)}</output></span><input type="range" id="${lab}-${k}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const stepBtns=(lab,steps)=>`<div class="steps" role="group" aria-label="Paso a paso">${steps.map((s,i)=>`<button type="button" class="stp" data-lab="${lab}" data-step="${i}" aria-pressed="false"><b>${String.fromCharCode(97+i)}</b>${esc(s.b)}</button>`).join('')}</div><p class="stepcap" id="${lab}-cap" aria-live="polite">Tocá un paso para ver la idea de a una, o mové los controles a tu gusto.</p>`;
const quiz=(lab,q)=>`<details class="quiz"><summary>Ponete a prueba</summary><p>${esc(q.q)}</p><div class="qopts">${q.o.map((o,i)=>`<button type="button" data-quiz="${lab}" data-i="${i}">${esc(o[0])}</button>`).join('')}</div><p class="qfb" id="${lab}-fb" aria-live="polite"></p></details>`;
const stationBtns=ids=>ids.map(id=>`<button type="button" class="linkbtn" data-open="${id}">${esc(byId[id].t)}</button>`).join(' · ');
const shell=(L,o)=>`<article class="lab" id="lab-${o.id}" role="tabpanel" aria-labelledby="tab-${o.id}" hidden>
<header class="lhead"><span class="kick" style="--c:${LINES[L].c}">${esc(LINES[L].n)} · ${esc(o.kick)}</span><h3 class="lh" id="${o.id}-h"></h3><p class="ld" id="${o.id}-d"></p></header>
<div class="lgrid"><figure class="lfig" id="${o.id}-fig"></figure><div class="lside">${o.ctl}${stepBtns(o.id,o.steps)}
<div class="chal" id="${o.id}-chal"><b>Desafío</b><span>${esc(o.chal)}</span><em class="okmark" hidden>✓ Lo lograste</em></div>
${quiz(o.id,o.quiz)}${o.debate?`<div class="debate"><b>Cuando las escuelas no coinciden</b><p>${esc(o.debate)}</p>${o.debSt?`<p class="small">${stationBtns(o.debSt)}</p>`:''}</div>`:''}</div></div>
<p class="src"><span>${esc(o.src)}</span><span>Estudialo en ${stationBtns(o.st)}</span></p></article>`;

// ---------- 1. oferta y demanda ----------
const OYD={id:'oyd',st:['e2','e3'],kick:'Oferta y demanda',
 ctl:range('oyd','d','Demanda',-30,30,5,0,v=>(v>0?'+':'')+v)+range('oyd','s','Oferta',-30,30,5,0,v=>(v>0?'+':'')+v)+
  `<label class="chk"><input type="checkbox" id="oyd-c"> Poner un precio máximo</label>`+range('oyd','p','Tope',10,90,5,50,v=>'$'+v),
 steps:[{b:'El cruce',set:{d:0,s:0,c:0},t:'a. La demanda baja: a mayor precio se compra menos. La oferta sube: a mayor precio conviene vender más. Donde se cruzan está el equilibrio.'},
  {b:'Más demanda',set:{d:20,s:0,c:0},t:'b. Si la gente quiere más del bien a cada precio, por ejemplo porque subieron sus ingresos, la demanda se corre a la derecha: sube el precio y se vende más.'},
  {b:'Precio máximo',set:{d:20,s:0,c:1,p:50},t:'c. Con un tope por debajo del equilibrio se quiere comprar más de lo que se ofrece. Aparece un faltante, y con él suelen aparecer colas o un mercado paralelo.'}],
 chal:'Llevá el precio de equilibrio por encima de $70 sin tocar la demanda.',
 quiz:{q:'Si una sequía baja la oferta de trigo y la demanda no cambia, ¿qué pasa?',o:[['Sube el precio y se vende menos',1,'Bien: la oferta se corre a la izquierda y se cruza con la demanda más arriba.'],['Baja el precio y se vende más',0,'Eso pasa cuando la oferta aumenta.'],['Sube el precio y se vende más',0,'Para que suban las dos cosas tiene que aumentar la demanda.']]},
 src:'Modelo lineal de enseñanza, con números inventados.'};
function drawOyd(v){
 const W=520,H=340,L=48,R=14,T=26,B=40,pw=W-L-R,ph=H-T-B,QM=140,PM=100;
 const X=q=>L+q/QM*pw,Y=p=>T+ph-p/PM*ph;
 const P=(120+v.d-v.s)/2,Q=100+v.d-P;
 const seg=(f)=>{const pts=[];for(let p=0;p<=PM;p+=1){const q=f(p);if(q>=0&&q<=QM)pts.push([X(q),Y(p)])}return pts.length?'M'+pts.map(a=>a.map(n=>n.toFixed(1)).join(',')).join('L'):''};
 let g='';
 for(let p=0;p<=PM;p+=20)g+=`<line class="grid" x1="${L}" x2="${W-R}" y1="${Y(p)}" y2="${Y(p)}"/><text class="ax" x="${L-6}" y="${Y(p)+4}" text-anchor="end">$${p}</text>`;
 for(let q=0;q<=QM;q+=20)g+=`<text class="ax" x="${X(q)}" y="${H-B+16}" text-anchor="middle">${q}</text>`;
 g+=`<line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${T+ph}"/><line class="axis" x1="${L}" x2="${W-R}" y1="${T+ph}" y2="${T+ph}"/>`;
 g+=`<text class="ax" x="${L}" y="${H-4}">Cantidad</text><text class="ax" x="${L-6}" y="12" text-anchor="end">Precio</text>`;
 g+=`<path class="crv" style="--c:var(--eco)" d="${seg(p=>100+v.d-p)}"/><path class="crv" style="--c:var(--pol)" d="${seg(p=>-20+v.s+p)}"/>`;
 const dl=Math.max(2,100+v.d-92),sl=Math.min(QM-4,-20+v.s+92);
 g+=`<text class="cl" style="--c:var(--eco)" x="${X(dl)+6}" y="${Y(92)}">Demanda</text><text class="cl" style="--c:var(--pol)" x="${X(sl)-6}" y="${Y(92)}" text-anchor="end">Oferta</text>`;
 let short=null;
 if(v.c&&v.p<P){const qd=100+v.d-v.p,qs=Math.max(0,-20+v.s+v.p);short={qd,qs,n:qd-qs};
  g+=`<line class="cap" x1="${L}" x2="${W-R}" y1="${Y(v.p)}" y2="${Y(v.p)}"/><text class="ax capl" x="${W-R}" y="${Y(v.p)-6}" text-anchor="end">Tope $${v.p}</text>`;
  g+=`<line class="gap" x1="${X(qs)}" x2="${X(qd)}" y1="${Y(v.p)+12}" y2="${Y(v.p)+12}"/><text class="ann" x="${(X(qs)+X(qd))/2}" y="${Y(v.p)+28}" text-anchor="middle">Faltan ${nf(qd-qs)}</text>`;
 }else if(v.c){g+=`<line class="cap off" x1="${L}" x2="${W-R}" y1="${Y(v.p)}" y2="${Y(v.p)}"/><text class="ax capl" x="${W-R}" y="${Y(v.p)-6}" text-anchor="end">Tope $${v.p}, sin efecto</text>`}
 g+=`<line class="drop" x1="${L}" x2="${X(Q)}" y1="${Y(P)}" y2="${Y(P)}"/><line class="drop" x1="${X(Q)}" x2="${X(Q)}" y1="${Y(P)}" y2="${T+ph}"/><circle class="eq" cx="${X(Q)}" cy="${Y(P)}" r="6"/>`;
 g+=`<text class="ann" x="${X(Q)+10}" y="${Y(P)+4}">Equilibrio: $${nf(P)}, ${nf(Q)} unidades</text>`;
 $('oyd-fig').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curvas de oferta y demanda. Equilibrio en $${nf(P)} y ${nf(Q)} unidades${short?`. Con el tope de $${v.p} faltan ${nf(short.n)} unidades`:''}.">${g}</svg>`;
 $('oyd-h').textContent=short?`Con un tope de $${v.p}, faltan ${nf(short.n)} unidades`:v.c?`Un tope de $${v.p} queda por encima del precio y no cambia nada`:`El precio se acomoda en $${nf(P)}: ahí se venden ${nf(Q)} unidades`;
 $('oyd-d').textContent=short?`Al tope se quieren comprar ${nf(short.qd)} y se ofrecen ${nf(short.qs)}. Sin tope, el precio sería $${nf(P)}.`:'Corré las curvas y mirá cómo se mueven el precio y la cantidad.';
 return P>70&&v.d===0&&!v.c;
}

// ---------- 2. el multiplicador ----------
const MUL={id:'mul',st:['e9'],kick:'El multiplicador',
 ctl:range('mul','c','De cada peso que reciben, gastan',.1,.9,.05,.6,v=>Math.round(v*100)+' centavos')+range('mul','g','Gasto inicial del Estado',10,100,10,100,v=>'$'+v),
 steps:[{b:'Primera ronda',set:{r:1,c:.6,g:100},t:'a. El Estado gasta $100 en una obra. Eso es ingreso para quienes la hacen.'},
  {b:'Tres rondas',set:{r:3,c:.6,g:100},t:'b. Quienes cobraron gastan una parte, acá 60 centavos de cada peso. Eso es ingreso de otros, que también gastan una parte.'},
  {b:'Todas',set:{r:10,c:.6,g:100},t:'c. Cada ronda es más chica. Sumadas dan el multiplicador: 1 ÷ (1 − 0,6) = 2,5 veces el gasto inicial.'}],
 chal:'Conseguí que el gasto inicial se multiplique al menos por 4.',
 quiz:{q:'Si la gente ahorra una parte más grande de cada peso que recibe, el multiplicador…',o:[['Se achica',1,'Bien: con más ahorro, cada ronda le pasa menos gasto a la siguiente.'],['Se agranda',0,'Al revés: lo que se ahorra no se vuelve ingreso de nadie en la ronda siguiente.'],['No cambia',0,'Sí cambia: depende justamente de qué parte se gasta.']]},
 debate:'Los keynesianos usan esta idea para defender más gasto público en una recesión. Otras escuelas responden que ese gasto puede desplazar inversión privada, o que la gente ahorra porque espera impuestos más altos, y que el efecto real es chico.',debSt:['s2','s1'],
 src:'Modelo simple: sin impuestos, sin importaciones y sin que suban los precios.'};
function drawMul(v){
 const W=520,H=330,L=48,R=14,T=24,B=40,pw=W-L-R,ph=H-T-B,n=10,total=v.g/(1-v.c);
 const top=Math.ceil(Math.max(total,v.g)/50)*50,Y=x=>T+ph-x/top*ph,band=pw/(n+1.4),bw=band*.62;
 let g='',acc=0,path='';
 for(let x=0;x<=top;x+=top>200?100:50)g+=`<line class="grid" x1="${L}" x2="${W-R}" y1="${Y(x)}" y2="${Y(x)}"/><text class="ax" x="${L-6}" y="${Y(x)+4}" text-anchor="end">$${x}</text>`;
 for(let k=0;k<n;k++){const a=v.g*Math.pow(v.c,k),on=k<v.r,x0=L+band*k+(band-bw)/2;acc+=on?a:0;
  g+=`<rect class="mbar${on?'':' off'}" x="${x0.toFixed(1)}" y="${Y(a).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0)-Y(a)).toFixed(1)}" rx="2"><title>Ronda ${k+1}: $${nf(a,1)}</title></rect>`;
  if(on)path+=(path?'L':'M')+(x0+bw/2).toFixed(1)+','+Y(acc).toFixed(1);
  if(k<3||k===n-1)g+=`<text class="ax" x="${x0+bw/2}" y="${H-B+16}" text-anchor="middle">${k+1}</text>`;}
 g+=`<path class="acc" d="${path}"/>`;if(v.r>1){const ex=L+band*(v.r-1)+band/2;g+=`<text class="ax" x="${ex}" y="${Y(acc)-8}" text-anchor="${v.r>=n?'end':'start'}">Acumulado: $${nf(acc)}</text>`}
 if(v.r>=n){const xt=L+band*n+band*.2;g+=`<rect class="mtot" x="${xt}" y="${Y(total)}" width="${band*1.1}" height="${Y(0)-Y(total)}" rx="2"/><text class="ann" x="${xt+band*.55}" y="${Y(total)-8}" text-anchor="middle">$${nf(total)}</text><text class="ax" x="${xt+band*.55}" y="${H-B+16}" text-anchor="middle">Total</text>`}
 g+=`<line class="axis" x1="${L}" x2="${W-R}" y1="${Y(0)}" y2="${Y(0)}"/><text class="ax" x="${L}" y="${H-4}">Ronda de gasto</text><text class="ax" x="${L+4}" y="${T-8}">Ingreso que genera cada ronda</text>`;
 $('mul-fig').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Barras de cada ronda de gasto, cada una más chica que la anterior. El total es $${nf(total)} por $${v.g} de gasto inicial.">${g}</svg>`;
 const m=1/(1-v.c);
 $('mul-h').textContent=v.r>=n?`Un gasto de $${v.g} termina sumando $${nf(total)} al ingreso: cada peso rinde ${nf(m,1)}`:`Ronda ${v.r}: el ingreso ya creció $${nf(acc)}`;
 $('mul-d').textContent=`Si de cada peso se gastan ${Math.round(v.c*100)} centavos, el multiplicador es 1 ÷ (1 − ${nf(v.c,2)}) = ${nf(m,2)}.`;
 return m>=4-1e-9;
}

// ---------- 3. inflación y poder de compra (isotipo) ----------
const INF={id:'inf',st:['a0','e8'],kick:'Inflación',
 ctl:range('inf','i','Inflación por mes',0,30,.5,4,v=>nf(v,v%1?1:0)+'%')+range('inf','m','Meses',1,24,1,12,v=>v===1?'1 mes':v+' meses'),
 steps:[{b:'2% por mes',set:{i:2,m:12},t:'a. Un 2% por mes parece poco, pero en un año suma casi 27%: cada mes se calcula sobre el precio que ya aumentó.'},
  {b:'6% por mes',set:{i:6,m:12},t:'b. Con 6% por mes, los precios se duplican en un año y tu plata compra la mitad.'},
  {b:'25% por mes',set:{i:25,m:6},t:'c. Con 25% por mes, en seis meses los precios se multiplican por 3,8. El economista Phillip Cagan llamó hiperinflación a más de 50% por mes.'}],
 chal:'Encontrá la inflación mensual que duplica los precios en un año (12 meses).',
 quiz:{q:'Un mes la inflación es 10% y el siguiente también. ¿Cuánto subieron los precios en los dos meses?',o:[['21%',1,'Bien: 1,10 × 1,10 = 1,21. El segundo aumento se aplica sobre el precio ya aumentado.'],['20%',0,'Sumar los porcentajes deja afuera el aumento sobre el aumento.'],['10%',0,'Eso sería si los precios hubieran subido un solo mes.']]},
 src:'Cálculo: precio final = precio inicial × (1 + inflación mensual), elevado a la cantidad de meses. Los datos reales están en el INDEC.'};
const loaf=(x,y,frac,cls)=>{const w=26;return `<g transform="translate(${x},${y})">${frac<1?`<clipPath id="lc${x}${y}"><rect x="0" y="0" width="${(w*frac).toFixed(1)}" height="30"/></clipPath>`:''}<path class="loaf ghost" d="M1 22Q1 6 13 6Q25 6 25 22V27H1Z"/>${frac>0?`<path class="loaf ${cls}" d="M1 22Q1 6 13 6Q25 6 25 22V27H1Z"${frac<1?` clip-path="url(#lc${x}${y})"`:''}/>`:''}<path class="slit" d="M8 12L11 16M13 11L16 15M18 12L21 16"/></g>`};
function drawInf(v){
 const i=v.i/100,f=Math.pow(1+i,v.m),n=10/f,annual=Math.pow(1+i,12)-1,dbl=i>0?Math.log(2)/Math.log(1+i):Infinity;
 const W=520,H=230;let g='';
 g+=`<text class="ax" x="0" y="18">Al empezar: con $10.000 comprás 10 panes de $1.000</text>`;
 for(let k=0;k<10;k++)g+=loaf(k*34,28,1,'a');
 g+=`<text class="ax" x="0" y="100">Después de ${v.m===1?'1 mes':v.m+' meses'}: el pan cuesta $${nf(1000*f)}</text>`;
 for(let k=0;k<10;k++)g+=loaf(k*34,110,Math.max(0,Math.min(1,n-k)),'b');
 g+=`<text class="ann" x="346" y="136">${nf(n,1)} panes</text>`;
 g+=`<text class="ax" x="0" y="${H-40}">Los panes punteados son los que tu plata ya no alcanza a comprar.</text>`;
 $('inf-fig').innerHTML=`<svg viewBox="0 0 ${W} ${H-24}" role="img" aria-label="Con $10.000 comprabas 10 panes; después de ${v.m} meses con ${nf(v.i,1)}% de inflación mensual comprás ${nf(n,1)}.">${g}</svg>`;
 $('inf-h').textContent=i===0?'Sin inflación, tus $10.000 siguen comprando 10 panes':`Con ${nf(v.i,v.i%1?1:0)}% por mes, en ${v.m===1?'un mes':v.m+' meses'} tus $10.000 compran ${nf(n,1)} panes en vez de 10`;
 $('inf-d').textContent=i===0?'Mové la inflación para ver cómo se achica lo que compra tu plata.':`Equivale a ${pct(annual)} por año. A este ritmo, los precios se duplican cada ${dbl<1.5?'mes y medio o menos':nf(dbl,dbl<10?1:0)+' meses'}.`;
 return v.m===12&&annual>=.95&&annual<=1.05;
}

// ---------- 4. mapa político de dos ejes ----------
const POL={id:'pol',st:['p3','i1'],kick:'Derecha e izquierda',
 ctl:range('pol','x','Libertad económica (menos Estado en la economía)',0,100,5,70,v=>v+'%')+range('pol','y','Libertad personal (menos Estado en la vida privada)',0,100,5,30,v=>v+'%')+
  `<label class="chk"><input type="checkbox" id="pol-b"> Ver los ejes de Bobbio</label><p class="small mute">También podés tocar el gráfico para mover el punto.</p>`,
 steps:[{b:'Dos preguntas',set:{x:50,y:50,b:0},t:'a. David Nolan propuso en 1969 separar dos preguntas: cuánto Estado querés en la economía y cuánto en la vida personal.'},
  {b:'Izquierda',set:{x:20,y:80,b:0},t:'b. Mucha libertad personal y poca libertad económica: el esquema lo llama izquierda.'},
  {b:'Derecha',set:{x:80,y:20,b:0},t:'c. Lo contrario lo llama derecha. Arriba a la derecha queda el libertarismo, y abajo a la izquierda, el estatismo.'},
  {b:'Bobbio',set:{x:50,y:50,b:1},t:'d. Norberto Bobbio usa otros ejes: la igualdad separa izquierda de derecha, y la libertad separa a moderados de extremistas.'}],
 chal:'Ubicá a alguien que quiere poco Estado en la economía y también poco Estado en su vida privada. ¿Cómo lo llama Nolan?',
 quiz:{q:'¿Qué le critican al gráfico de Nolan?',o:[['Que lo creó un fundador del Partido Libertario de EE. UU. y deja al libertarismo como la opción de más libertad',1,'Bien: por eso conviene compararlo con otros esquemas, como el de Bobbio.'],['Que tiene un solo eje',0,'Tiene dos. El de un solo eje es el clásico, de izquierda a derecha.'],['Que no deja ubicar a nadie en el centro',0,'Sí tiene centro: es la zona del medio.']]},
 debate:'Ningún esquema es neutral: cada uno elige qué preguntas importan. Leé a Bobbio y a sus críticos en la estación Derecha e izquierda antes de quedarte con uno.',
 src:'Esquemas de David Nolan (1969) y de Norberto Bobbio, Derecha e izquierda (1994). No ubica partidos ni personas: es para pensar.'};
const zone=(x,y)=>x>=35&&x<=65&&y>=35&&y<=65?'centro':x<50&&y>=50?'izquierda':x>=50&&y<50?'derecha':x>=50?'libertarismo':'estatismo';
function drawPol(v){
 const S=300,P=34,W=S+P*2,X=x=>P+x/100*S,Y=y=>P+S-y/100*S;let g='';
 const q=(x,y,w,h,cls,t,tx,ty)=>`<rect class="pz ${cls}" x="${X(x)}" y="${Y(y+h)}" width="${w/100*S}" height="${h/100*S}"/><text class="pzl" x="${X(tx)}" y="${Y(ty)}" text-anchor="middle">${t}</text>`;
 if(!v.b){
  g+=q(0,50,50,50,'zl','Izquierda',22,88)+q(50,50,50,50,'zt','Libertarismo',78,88)+q(0,0,50,50,'zs','Estatismo',22,8)+q(50,0,50,50,'zr','Derecha',78,8);
  g+=`<rect class="pz zc" x="${X(35)}" y="${Y(65)}" width="${.3*S}" height="${.3*S}"/><text class="pzl" x="${X(50)}" y="${Y(48)}" text-anchor="middle">Centro</text>`;
  g+=`<text class="ax" x="${P+S/2}" y="${W-6}" text-anchor="middle">Libertad económica →</text><text class="ax" transform="translate(12 ${P+S/2}) rotate(-90)" text-anchor="middle">Libertad personal →</text>`;
 }else{
  g+=q(0,50,50,50,'zl','Centroizquierda',25,88)+q(50,50,50,50,'zt','Centroderecha',75,88)+q(0,0,50,50,'zs','Extrema izquierda',25,8)+q(50,0,50,50,'zr','Extrema derecha',75,8);
  g+=`<text class="ax" x="${P+S/2}" y="${W-6}" text-anchor="middle">← Más peso a la igualdad · menos peso a la igualdad →</text><text class="ax" transform="translate(12 ${P+S/2}) rotate(-90)" text-anchor="middle">Autoritarismo ↔ libertad</text>`;
 }
 g+=`<rect class="frame" x="${P}" y="${P}" width="${S}" height="${S}"/>`;
 if(!v.b)g+=`<line class="drop" x1="${X(v.x)}" x2="${X(v.x)}" y1="${Y(v.y)}" y2="${P+S}"/><line class="drop" x1="${P}" x2="${X(v.x)}" y1="${Y(v.y)}" y2="${Y(v.y)}"/><circle class="eq" cx="${X(v.x)}" cy="${Y(v.y)}" r="8"/>`;
 $('pol-fig').innerHTML=`<svg viewBox="0 0 ${W} ${W}" id="pol-svg" role="img" aria-label="${v.b?'Los cuatro cuadrantes de Bobbio':`Gráfico de Nolan con el punto en ${v.x}% de libertad económica y ${v.y}% de libertad personal, zona ${zone(v.x,v.y)}`}.">${g}</svg>`;
 const z=zone(v.x,v.y);
 $('pol-h').textContent=v.b?'Para Bobbio, la igualdad separa a la izquierda de la derecha':`Con ${v.x}% de libertad económica y ${v.y}% de libertad personal, el esquema de Nolan dice «${z}»`;
 $('pol-d').textContent=v.b?'La libertad, en cambio, separa a quienes aceptan la democracia de quienes no. Es otra forma de ordenar el mismo mapa.':'Es un esquema, no una verdad: muestra que «derecha» e «izquierda» mezclan dos preguntas distintas.';
 return !v.b&&z==='libertarismo';
}

// ---------- armado ----------
const LABS=[[OYD,'eco',drawOyd,'Oferta y demanda'],[MUL,'eco',drawMul,'El multiplicador'],[INF,'arg',drawInf,'Inflación y tu plata'],[POL,'ide',drawPol,'Derecha e izquierda']];
const ST={oyd:{d:0,s:0,c:0,p:50},mul:{c:.6,g:100,r:10},inf:{i:4,m:12},pol:{x:70,y:30,b:0}};
box.innerHTML=`<div class="labtabs" role="tablist" aria-label="Modelos">${LABS.map(([o,L,,t],i)=>`<button type="button" role="tab" id="tab-${o.id}" aria-controls="lab-${o.id}" aria-selected="${i?'false':'true'}" tabindex="${i?-1:0}" style="--c:${LINES[L].c}">${esc(t)}</button>`).join('')}</div>`+LABS.map(([o,L])=>shell(L,o)).join('');
const draw=id=>{const it=LABS.find(x=>x[0].id===id);const ok=it[2](ST[id]);const m=$(id+'-chal').querySelector('.okmark');if(ok){m.hidden=false;$(id+'-chal').classList.add('won')}};
const sync=id=>{const s=ST[id];for(const k in s){const el=$(`${id}-${k}`);if(!el)continue;if(el.type==='checkbox')el.checked=!!s[k];else{el.value=s[k];const o=$(`${id}-${k}-o`);if(o)o.textContent=fmtOf(id,k)(s[k])}}
 if(id==='oyd')$('oyd-p').disabled=!s.c};
const FMT={oyd:{d:v=>(v>0?'+':'')+v,s:v=>(v>0?'+':'')+v,p:v=>'$'+v},mul:{c:v=>Math.round(v*100)+' centavos',g:v=>'$'+v},inf:{i:v=>nf(v,v%1?1:0)+'%',m:v=>v===1?'1 mes':v+' meses'},pol:{x:v=>v+'%',y:v=>v+'%'}};
const fmtOf=(id,k)=>FMT[id][k]||String;
function select(id,focus){
 for(const [o] of LABS){const on=o.id===id,t=$('tab-'+o.id);t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;$('lab-'+o.id).hidden=!on;if(on&&focus)t.focus()}
}
LABS.forEach(([o])=>{sync(o.id);draw(o.id)});select('oyd');

box.addEventListener('input',e=>{const m=e.target.id.match(/^(oyd|mul|inf|pol)-(\w)$/);if(!m)return;const [,id,k]=m;
 ST[id][k]=e.target.type==='checkbox'?(e.target.checked?1:0):+e.target.value;if(id==='mul')ST.mul.r=10;
 box.querySelectorAll(`.stp[data-lab="${id}"]`).forEach(b=>b.setAttribute('aria-pressed','false'));
 sync(id);draw(id)});
box.addEventListener('click',e=>{
 const t=e.target.closest('[role=tab]');if(t)return select(t.id.slice(4));
 const s=e.target.closest('.stp');if(s){const id=s.dataset.lab,o=LABS.find(x=>x[0].id===id)[0],st=o.steps[+s.dataset.step];
  Object.assign(ST[id],st.set);if(id==='mul'&&st.set.r==null)ST.mul.r=10;sync(id);draw(id);$(id+'-cap').textContent=st.t;
  box.querySelectorAll(`.stp[data-lab="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',b===s?'true':'false'));return}
 const q=e.target.closest('[data-quiz]');if(q){const id=q.dataset.quiz,o=LABS.find(x=>x[0].id===id)[0].quiz.o[+q.dataset.i];
  q.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('right','wrong'));q.classList.add(o[1]?'right':'wrong');
  $(id+'-fb').textContent=(o[1]?'Correcto. ':'No. ')+o[2];return}
 const svg=e.target.closest('#pol-svg');if(svg&&!ST.pol.b){const r=svg.getBoundingClientRect(),k=368/r.width;
  const x=((e.clientX-r.left)*k-34)/300*100,y=100-((e.clientY-r.top)*k-34)/300*100;
  if(x<0||x>100||y<0||y>100)return;ST.pol.x=Math.round(x/5)*5;ST.pol.y=Math.round(y/5)*5;sync('pol');draw('pol')}
});
box.addEventListener('keydown',e=>{const t=e.target.closest('[role=tab]');if(!t||!/^Arrow(Left|Right)$|^Home$|^End$/.test(e.key))return;e.preventDefault();
 const ids=LABS.map(x=>x[0].id),i=ids.indexOf(t.id.slice(4));
 const j=e.key==='Home'?0:e.key==='End'?ids.length-1:(i+(e.key==='ArrowRight'?1:-1)+ids.length)%ids.length;select(ids[j],true)});
// el panel de una estación puede pedir abrir un modelo
document.addEventListener('lab:open',e=>{select(e.detail);$('lab').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});

// ---------- glosario ----------
const gl=$('gloss');
if(gl){
 const sorted=[...GLOSS].sort((a,b)=>a.t.localeCompare(b.t,'es'));
 const paint=q=>{const n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const w=n(q.trim());
  const list=sorted.filter(g=>!w||n(g.t+' '+g.d).includes(w));
  $('glossList').innerHTML=list.length?list.map(g=>`<div class="gi"><dt>${esc(g.t)}</dt><dd>${esc(g.d)} <span class="gst">${g.s.map(id=>`<button type="button" class="linkbtn" data-open="${id}">${esc(byId[id].sh)}</button>`).join(' · ')}</span></dd></div>`).join(''):`<p class="small">No hay términos con “${esc(q.trim())}”.</p>`;
  $('glossN').textContent=list.length===sorted.length?`${sorted.length} términos`:`${list.length} de ${sorted.length}`};
 paint('');$('glossQ').addEventListener('input',e=>paint(e.target.value));
}
})();
