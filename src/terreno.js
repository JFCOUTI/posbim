// ================= TERRENO: SITUAÇÃO E LOCAÇÃO =================
// O terreno usa os mesmos eixos da casa: frente à direita da folha, lado da sala em cima. Medida vazia só dá forma ao esquema e sai como ____.
const VAZIO='____',ESC_L=[100,200,250,500,1000],ESC_S=[200,250,500,1000,2000,5000];
const numero=s=>{s=String(s??'').trim().replace(/\s*(m²|m2|m|%)$/i,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return /^-?\d+(\.\d+)?$/.test(s)?+s:NaN};
function terreno(m,D){const av=[],W=m.W,VF=m.mep.R.VF,N=(k,z)=>{const v=numero(D[k]);if(v===null)return null;if(!(z?v>=0:v>0)){av.push(`${DKEYS.find(q=>q[0]==k)[1]}: "${D[k]}" não é uma medida válida.`);return null}return v};
 const v={};for(const k of['lfr','lsa','lqu','lfu','pista','toM','caM','tpM'])v[k]=N(k);for(const k of['rfr','rsa','pass','esq','perm','rfM','rlM','rnM'])v[k]=N(k,1);
 const x1=Math.max(W.P6.x1,m.rec.x1),x0=Math.min(W.P8.x0,VF.x0),y1=Math.max(W.P1.y1,W.P17.y1),y0=Math.min(W.P2.y0,VF.y0);
 const fr=v.lfr??Math.max(y1-y0+5,(v.rsa||0)+y1-y0+2.5),a=v.lsa??x1-x0+(v.rfr??4)+6,rf=v.rfr??4,rs=v.rsa??Math.max(0,(fr-(y1-y0))/2),xF=x1+rf,yT=y1+rs,A=[xF,yT],B=[xF,yT-fr],R=[xF-a,yT];
 let C=[xF-a,yT-fr],ret_=true;const base=v.lfr!=null&&v.lsa!=null,b=v.lqu??a,g=v.lfu??fr;
 // canto dos fundos do lado dos quartos: encontro da lateral com os fundos, com ângulo reto no canto da frente, lado da sala
 if(base&&(Math.abs(b-a)>.004||Math.abs(g-fr)>.004)){const dx=R[0]-B[0],dy=R[1]-B[1],L=Math.hypot(dx,dy),t=(b*b-g*g+L*L)/(2*L),h2=b*b-t*t;if(h2<=1e-6)av.push('As quatro medidas do terreno não fecham um desenho com canto reto na frente, do lado da sala. Confere na matrícula.');else{const h=Math.sqrt(h2);C=[B[0]+t*dx/L-h*dy/L,B[1]+t*dy/L+h*dx/L];const lado=p=>dx*(p[1]-B[1])-dy*(p[0]-B[0]);if(lado(C)*lado(A)>0)C=[B[0]+t*dx/L+h*dy/L,B[1]+t*dy/L-h*dx/L];ret_=false}}
 const fecha=!av.some(s=>s.startsWith('As quatro')),P=[A,R,C,B],area=Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%4];return s+p[0]*q[1]-q[0]*p[1]},0))/2,dist=(p,i)=>{const s=P[i],e=P[(i+1)%4],dx=e[0]-s[0],dy=e[1]-s[1];return(dx*(p[1]-s[1])-dy*(p[0]-s[0]))/Math.hypot(dx,dy)};
 const cant=[...m.walls.map(w=>[w.x0,w.y0,w.x1,w.y1]),[VF.x0,VF.y0,VF.x1,VF.y1],[m.rec.x0,m.rec.y0,m.rec.x1,m.rec.y1]].flatMap(r=>ret(...r)),men=i=>Math.min(...cant.map(p=>dist(p,i)));
 const ar=base&&fecha,pos=v.rfr!=null&&v.rsa!=null,comp=ar&&pos,rec={fr:[men(3),v.rfr!=null],sa:[men(0),v.rsa!=null],fu:[men(1),ar&&v.rfr!=null&&(ret_||pos)],qu:[men(2),ar&&v.rsa!=null&&(ret_||pos)]};
 const nmL={fu:'dos fundos',qu:'do lado dos quartos'};for(const k in nmL)if(rec[k][1]&&rec[k][0]<-.004)av.push(`A casa passa ${f2(-rec[k][0])} m da divisa ${nmL[k]}.`);
 if(comp){const [xb,ys,xf,yn]=m.ext,be=ret(xb,ys,xf,yn),q=[0,1,2,3].filter(i=>Math.min(...be.map(p=>dist(p,i)))<-.004).map(i=>['do lado da sala','dos fundos','do lado dos quartos','da frente'][i]);if(q.length)av.push('O beiral passa da divisa '+q.join(' e ')+'.');
  const fora=m.mep.items.filter(i=>(['res','cxe','glp','ate'].includes(i.cat)||i.k=='chg')&&[0,1,2,3].some(e=>dist([i.cx,i.cy],e)<0)).map(i=>i.id);if(fora.length)av.push('Fora do terreno: '+fora.join(', ')+'.');}
 const fac={P1:0,P17:0,P8:1,P9:1,P2:2,P3:2},jp=[];m.ops.filter(o=>o.k!='p'&&o.w.n in fac).forEach(o=>{const i=fac[o.w.n];if(!rec[['sa','fu','qu'][i]][1])return;const w=o.w,X=w.ax=='x',c=(i==0?w.y1:i==2?w.y0:w.x0),d=Math.min(dist(X?[o.a0,c]:[c,o.a0],i),dist(X?[o.a1,c]:[c,o.a1],i));if(d<1.496)jp.push(o.id)});if(jp.length)av.push(`A menos de 1,50 m da divisa: ${jp.join(', ')}. O art. 1.301 do Código Civil não permite abrir janela nessa distância.`);
 const Ao=m.Q.fechada+m.Q.varanda+m.Q.recuo,to=ar?Ao/area*100:null,ca=ar?Ao/area:null,tp=ar&&v.perm!=null?v.perm/area*100:null;if(ar&&v.perm!=null&&v.perm>area-Ao+.005)av.push('A área permeável não cabe no que sobra do terreno.');
 const mat=numero(D.terr);if(ar&&mat>0&&Math.abs(mat-area)>area*.01)av.push(`A área informada, ${f2(mat)} m², não bate com as medidas, que dão ${f2(area)} m².`);
 const cmp=(p,l,mx)=>l==null?'Não informado':p==null?'A preencher':(mx?p<=l+.005:p>=l-.005)?'Atende':'Não atende',s=(p,u='')=>p==null?VAZIO:f2(p)+u,r=k=>rec[k][1]?rec[k][0]:null;
 const rl=[['Taxa de ocupação',s(to,' %'),v.toM==null?VAZIO:'máx. '+f2(v.toM)+' %',cmp(to,v.toM,1)],['Coeficiente de aproveitamento',s(ca),v.caM==null?VAZIO:'máx. '+f2(v.caM),cmp(ca,v.caM,1)],['Taxa de permeabilidade',s(tp,' %'),v.tpM==null?VAZIO:'mín. '+f2(v.tpM)+' %',cmp(tp,v.tpM)],...[['fr','Recuo da frente','rfM'],['fu','Recuo dos fundos','rnM'],['sa','Recuo do lado da sala','rlM'],['qu','Recuo do lado dos quartos','rlM']].map(([k,t,l])=>[t,s(r(k),' m'),v[l]==null?VAZIO:'mín. '+f2(v[l])+' m',cmp(r(k),v[l])])];
 return{v,av,P,A,B,C,R,fr,a,x0,x1,y0,y1,xF,yT,ret:ret_,area,ar,comp,pos,rec,Ao,to,rl,dist}}
const reduz=(d,k)=>{d.e.forEach(e=>{e.p=e.p.map(q=>[q[0]/k,q[1]/k]);if(e.r)e.r/=k});return d};
const medida=v=>v==null?VAZIO:f2(v);
// cota no papel com o texto da medida real
const cotaT=(d,p,q,pos,v,tx)=>{const l=Math.abs(v?q[1]-p[1]:q[0]-p[0]);if(l<.01)return;d.D(p,q,pos,v,larg(tx,2.5*MM)>l-.02&&tx!=VAZIO?1:2,tx)};
const textoRua=(D,k)=>(D[k]||'').trim()||'Rua '+VAZIO;
function plantaLocacao(m,D,T,esc){const k=esc/ESCALA,d=Des(),rt=Rot(),W=m.W,q=p=>[p[0]/k,p[1]/k],[A,B,C,R]=[T.A,T.B,T.C,T.R].map(q);
 contorno(d,'ARQ-PAREDE-FINA',m.walls.flatMap(w=>pedacos(w,1)).map(r=>Object.assign(r,{m:1})));m.walls.forEach(w=>d.H('SIT-CASA',ret(w.x0,w.y0,w.x1,w.y1)));m.floors[2].poly.forEach((a,i,v)=>{const b=v[(i+1)%v.length];d.L('ARQ-VISTA',...a,...b)});if(m.recuo>.05){d.L('ARQ-VISTA',m.rec.x1,m.rec.y0,m.rec.x1,m.rec.y1);d.L('ARQ-VISTA',m.rec.x0,m.rec.y1,m.rec.x1,m.rec.y1)}
 d.R('ARQ-PROJECAO',...m.ext);const it=m.mep.items.filter(i=>['res','glp'].includes(i.cat)||i.cat=='cxe'&&i.k!='cs'||i.k=='chg');it.forEach(i=>i.cat=='cxe'||i.k=='chg'?d.R('SIT-ITEM',i.b[0],i.b[1],i.b[3],i.b[4]):d.C('SIT-ITEM',i.cx,i.cy,(i.b[3]-i.b[0])/2));reduz(d,k);
 d.P('SIT-DIVISA',[A,R,C,B]);rt.oc(...q([T.x0,T.y0]),...q([T.x1,T.y1]));it.forEach(i=>rt.oc(i.b[0]/k,i.b[1]/k,i.b[3]/k,i.b[4]/k));
 const s1=m.rooms[0],cx=(s1.x0+s1.x1)/2/k,cy=(s1.y0+s1.y1)/2/k;d.T('ARQ-TEXTO',cx,cy+.03,3.5,'Casa térrea','c');d.T('ARQ-TEXTO',cx,cy-.18,2.5,`A = ${f2(m.Q.fechada)} m²`,'c');const vf=m.mep.R.VF;d.T('ARQ-TEXTO',(vf.x0+vf.x1)/2/k,(vf.y0+vf.y1)/2/k-.06,2.5,'Varanda','c');
 for(const[a,b]of[[A,R],[R,C],[C,B],[B,A]])for(let i=0;i<=40;i++){const x=a[0]+(b[0]-a[0])*i/40,y=a[1]+(b[1]-a[1])*i/40;rt.oc(x-.03,y-.03,x+.03,y+.03)}
 it.forEach(i=>rt.por(d,'ARQ-TEXTO',i.cx/k,i.cy/k,({res:'Caixa d’água',glp:'Gás',cxe:i.k=='cg'?'Caixa de gordura':'Caixa de inspeção'}[i.cat]||'Chave geral')+(i.ad?' (a definir)':''),2.5,i.cat=='res'?[-1,0]:[0,1]));
 // passeio e rua
 const pw=(T.v.pass??2)/k,y0=Math.min(B[1],C[1])-.35,y1=A[1]+.35,xm=A[0]+Math.max(pw,.9),off=T.ret?0:.4;const xs=T.v.pass!=null?A[0]+pw:xm;const lx=Math.max(A[0]+1.05+off,xs+.2);d.L('SIT-RUA',xs,y0,xs,y1);d.T('ARQ-TEXTO',lx,(y0+y1)/2,2.5,T.v.pass==null?`Passeio: ${VAZIO} m`:`Passeio: ${f2(T.v.pass)} m`,'c',90);d.T('ARQ-TEXTO',lx+.35,(y0+y1)/2,3.5,textoRua(D,'rua'),'c',90);
 // cadeias: recuo, casa, recuo
 const t=(z)=>z[1]?f2(z[0]):VAZIO,X=[T.R[0],T.x0,T.x1,T.xF].map(x=>x/k),yt=A[1]+.35,H=[[T.x0-T.R[0],T.ar&&T.v.rfr!=null],[T.x1-T.x0,1],[T.xF-T.x1,T.v.rfr!=null]];
 H.forEach((z,i)=>cotaT(d,[X[i],A[1]],[X[i+1],A[1]],yt,0,t(z)));cotaT(d,R,A,yt+.4,0,medida(T.v.lsa));
 const by=T.B[1],Y=[by,T.y0,T.y1,T.yT].map(y=>y/k),V=[[T.y0-by,T.v.lfr!=null&&T.v.rsa!=null],[T.y1-T.y0,1],[T.yT-T.y1,T.v.rsa!=null]],xv=T.ret?R[0]:A[0],pv=T.ret?R[0]-.35:A[0]+.45;V.forEach((z,i)=>cotaT(d,[xv,Y[i]],[xv,Y[i+1]],pv,1,t(z)));
 cotaT(d,B,A,A[0]+.45+off,1,medida(T.v.lfr));
 if(T.ret){cotaT(d,C,R,R[0]-.75,1,T.v.lfu!=null?f2(T.v.lfu):medida(T.v.lfr));cotaT(d,C,B,C[1]-.35,0,T.v.lqu!=null?f2(T.v.lqu):medida(T.v.lsa))}
 else for(const[p,g,v]of[[R,C,T.v.lfu??T.fr],[C,B,T.v.lqu??T.a]]){let an=Math.atan2(g[1]-p[1],g[0]-p[0]),L=Math.hypot(g[0]-p[0],g[1]-p[1]),nx=(g[1]-p[1])/L,ny=-(g[0]-p[0])/L,gr=an*180/Math.PI;if(gr<-91)gr+=180;if(gr>89)gr-=180;const hh=gr<-45?.12:.22;if(gr<-45)gr+=180;d.T('ARQ-COTA',(p[0]+g[0])/2+nx*hh,(p[1]+g[1])/2+ny*hh,2.5,f2(v),'c',gr)}
 return d}
function plantaSituacao(m,D,T,esc){const k=esc/ESCALA,d=Des(),q=(x,y)=>[x/k,y/k],{xF,yT,fr,a}=T,yB=T.B[1],pa=T.v.pass??2,pi=T.v.pista??8,xR=Math.min(T.R[0],T.C[0]),fun=Math.min(a,30),xQ=xR-fun,qu=D.lesq!='Lado da sala',e=T.v.esq??fr*1.6,viz=fr,yE=qu?yB-e:yT+e,yO=qu?yT+viz:yB-viz,s=qu?-1:1,L=(c,x,y,u,v)=>d.L(c,...q(x,y),...q(u,v)),nm=(x,y,h,t,rot=0,c='ARQ-TEXTO')=>d.T(c,...q(x,y),h,t,'c',rot);
 d.H('SIT-LOTE',T.P.map(p=>q(...p)));
 // quadra, divisas e ruas
 L('SIT-QUADRA',xF,yE,xF,yO);L('SIT-QUADRA',xF,yE,xQ,yE);L('SIT-RUA',xF+pa,yE+s*pa,xF+pa,yO);L('SIT-RUA',xF+pa,yE+s*pa,xQ,yE+s*pa);const yF=yE+s*(pa+pi);L('SIT-RUA',xF+pa+pi,yF,xF+pa+pi,yO);L('SIT-RUA',xQ,yF,xF+pa,yF);
 L('SIT-VIZINHO',xR,yE,xR,yO);if(e>1.3*fr){const y=qu?yB-viz:yT+viz;L('SIT-VIZINHO',xR,y,xF,y)}L('SIT-VIZINHO',xR,yT,xQ,yT);L('SIT-VIZINHO',T.C[0],yB,xQ,yB);d.P('SIT-DIVISA',T.P.map(p=>q(...p)));
 const xm=(xF+xR)/2,ym=yT-fr/2,lt=(D.lote||'').trim(),z=.05*k,viN=(c,t)=>{const n=(D[c]||'').trim();return n||t+' '+VAZIO};nm(xm,ym+z*.8,3.5,'Lote '+(lt||VAZIO));nm(xm,ym-z*3.4,2.5,'Quadra '+((D.qd||'').trim()||VAZIO));
 const yS=qu?yT+viz/2:yT+Math.min(e,viz)/2,yQ=qu?yB-Math.min(e,viz)/2:yB-viz/2;if(qu||e>.15*k)nm(xm,yS,2.5,viN('vsa','Lote'));if(!qu||e>.15*k)nm(xm,yQ,2.5,viN('vqu','Lote'));nm((xR+xQ)/2,ym,2.5,viN('vfu','Lote'));
 nm(xF+pa+pi/2+z,(yE+yO)/2,3.5,textoRua(D,'rua'),90);nm((xQ+xF)/2,yE+s*(pa+pi/2)-z*1.4,3.5,textoRua(D,'resq'));
 const px=(xF+pa+pi)/k+.45,D1=(p,g,pos,v,t)=>cotaT(d,q(...p),q(...g),pos,v,t);D1([xF,yB],[xF,yT],px,1,medida(T.v.lfr));if(e>.01)D1([xF,qu?yE:yT],[xF,qu?yB:yE],px,1,medida(T.v.esq));
 const yo=yO/k-s*.3;D1([xF+pa,yO],[xF+pa+pi,yO],yo,0,medida(T.v.pista));D1([xF,yO],[xF+pa,yO],yo-s*.38,0,medida(T.v.pass));return d}
// escala que cabe no espaço, em mm de papel
const escolhe=(L,f,w,h)=>{let r;for(const e of L){const d=f(e),b=d.cx();r=[e,d];if((b[2]-b[0])/MM<=w&&(b[3]-b[1])/MM<=h)break}return r};
function folhaTerreno(m,D){const T=terreno(m,D),[eL,dL]=escolhe(ESC_L,e=>plantaLocacao(m,D,T,e),366,215),[eS,dS]=escolhe(ESC_S,e=>plantaSituacao(m,D,T,e),300,142),n=v=>v==null?VAZIO:f2(v)+' m²',nt=[],k=eL/ESCALA;
 if(!T.comp)nt.push('Esquema: o terreno está desenhado sem medida. As cotas com '+VAZIO+' precisam ser preenchidas.');nt.push(T.ret?(T.v.lfu==null||T.v.lqu==null?'Terreno considerado retangular. Confirmar na matrícula.':'Terreno retangular, conforme as quatro medidas.'):'Terreno com canto reto considerado na frente, do lado da sala. Os recuos do quadro são a menor distância até cada divisa.');
 nt.push('Casa paralela à frente do terreno. Recuos medidos até a face das paredes ou o piso da varanda, sem o beiral.','Ocupação com casa, varanda e recuo coberto. O município pode contar varanda e beiral de outro jeito.',...(numero(D.norte)==null||isNaN(numero(D.norte))?['Norte a definir.']:[]),'Níveis do terreno a levantar. Quadra, vizinhos e ruas são esquemáticos.',`A locação está em medida real e imprime em 1:${eL}, com 1 mm = ${nn(MM*k)} m. A situação está reduzida: valem os textos das cotas.`,...T.av);
 return{nome:'Situação e locação',ds:[[dL,'Planta de locação'+(T.comp?'':' (esquema)'),eL],[dS,'Planta de situação',eS]],ar:T.ar?T.area:0,k,esc:`1:${eL} e 1:${eS}`,norte:1,tb:[tabela('Quadro do terreno',[['Item',130],['Área',50,'r']],[['Terreno',n(T.ar?T.area:null)],['Casa, pelas faces externas',n(m.Q.fechada)],['Varanda dos fundos',n(m.Q.varanda)],['Recuo coberto da frente',n(m.Q.recuo)],['Total ocupado',n(T.Ao)],['Área livre',n(T.ar?T.area-T.Ao:null)],['Área permeável prevista',n(T.v.perm)]]),tabela('Índices e recuos'+((D.zona||'').trim()?': zona '+D.zona.trim().slice(0,40):''),[['Item',72],['Projeto',34,'r'],['Exigido',42,'r'],['Situação',32]],T.rl),notas('Notas',nt)]}}
