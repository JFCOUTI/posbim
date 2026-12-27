// Medidas em metros. x cresce dos fundos para a frente; y cresce do lado sul para o norte. Origem: canto interno fundos-sul da sala.
// dados da obra, do profissional e das pranchas: chave, rótulo, obrigatório, opções
const DADOS=[['Obra',[['obra','Título da obra',1],['prop','Proprietário ou empresa',1],['doc','CPF ou CNPJ do proprietário'],['end','Endereço da obra',1],['mun','Município e UF',1],['mat','Matrícula ou inscrição do imóvel'],['terr','Área do terreno na matrícula (m²)']]],
['Terreno',[['lfr','Frente do terreno, na rua (m)',1,,1],['lsa','Lateral do lado da sala (m)',1,,1],['lqu','Lateral do lado dos quartos (m), vazio se for igual',0,,1],['lfu','Fundos (m), vazio se for igual à frente',0,,1],['rfr','Recuo da frente até a casa (m)',1,,1],['rsa','Recuo do lado da sala até a casa (m)',1,,1],['perm','Área permeável prevista (m²)',0,,1]]],
['Quadra e ruas',[['lote','Lote'],['qd','Quadra'],['rua','Rua da frente'],['pass','Largura do passeio (m)',0,,1],['pista','Largura da pista da rua (m)',0,,1],['esq','Distância até a esquina (m)',0,,1],['lesq','Lado da esquina',0,['Lado dos quartos','Lado da sala']],['resq','Rua da esquina'],['vsa','Vizinho do lado da sala'],['vqu','Vizinho do lado dos quartos'],['vfu','Vizinho dos fundos']]],
['Exigências do município',[['zona','Zona'],['toM','Taxa de ocupação máxima (%)',0,,1],['caM','Coeficiente de aproveitamento máximo',0,,1],['tpM','Taxa de permeabilidade mínima (%)',0,,1],['rfM','Recuo da frente mínimo (m)',0,,1],['rlM','Recuo lateral mínimo (m)',0,,1],['rnM','Recuo dos fundos mínimo (m)',0,,1]]],
['Profissional responsável',[['rt','Nome completo',1],['tit','Título profissional',1],['cons','Conselho',1,['','CREA','CAU','CFT']],['reg','Número do registro',1],['art','ART, RRT ou TRT nº',1],['emp','Empresa'],['tel','Telefone'],['mail','E-mail']]],
['Desenho',[['num','Número do documento',1],['fase','Fase',0,['Estudo preliminar','Anteprojeto','Projeto legal','Projeto executivo','Levantamento','Como construído']],['cri','Desenhado por'],['ver','Verificado por'],['apr','Aprovado por'],['data','Data de emissão (vazio usa a de hoje)'],['rev','Revisão'],['rdes','Descrição da revisão'],['norte','Norte: graus no sentido horário, a partir do alto da folha'],['folha','Formato da folha',0,['Automático','A2','A1']]]]];
const DKEYS=DADOS.flatMap(g=>g[1]),dadosIni=()=>Object.fromEntries(DKEYS.map(q=>[q[0],{obra:OBRA0,fase:'Estudo preliminar',rev:'00',rdes:'Emissão inicial',folha:'Automático',lesq:'Lado dos quartos'}[q[0]]||'']));
const PARAMS=[
['Ambientes',[
 ['L1','Sala: comprimento',8.61,'des'],['W1','Sala: largura',3.17,'des'],
 ['X2','Quarto 1 (A2): comprimento',3.70,'des'],['X3','Quarto 2 (A3): comprimento',3.11,'des'],['X4','A4 e circulação: comprimento',2.49,'des'],
 ['D','Quartos: largura (A2 e A3)',3.34,'des'],['W5','Circulação (A5): largura',0.99,'des'],
 ['L6','Banheiro e A7: comprimento',2.40,'des'],['W6','Banheiro (A6): largura',1.65,'des'],['H','Pé-direito',2.23,'des']]],
['Telhado',[
 ['zr','Cumeeira: altura desde o piso',3.27,'est'],['inc','Inclinação (%)',26,'est'],['bf','Beiral da frente',0.50,'est'],['bt','Beiral dos fundos',0.60,'est'],['bl','Beirais laterais',0.60,'est']]],
['Varanda e recuo',[
 ['vl','Varanda: comprimento',2.79,'des'],['vw','Varanda: largura',3.66,'des'],['ps','Pilar: lado da seção',0.12,'est'],['pn','Pilar: distância da face norte',0.14,'est'],['vz','Viga do recuo: altura da base',2.18,'est'],['vh','Viga do recuo: altura da peça',0.12,'est']]]
];
// id, parede, peitoril, distancia, referencia, tipo, estimados, ativo, observacao
const OPEN=[
['J1','P1',1.00,6.15,'canto dos fundos da sala','j1',''],['J2','P1',1.00,1.85,'canto dos fundos da sala','j2',''],
['V1','P1',0,3.73,'canto dos fundos da sala','v1',''],['V3','P12',0,0.90,'canto sul da sala','v2',''],['V2','P4',0,4.34,'canto dos fundos da sala','v3',''],['V4','P13',0,0,'canto sul do A7','v4','',true,'Altura informada por ti; largura do desenho.'],
['PT1','P10',0,0.09,'canto da P15','p1',''],['PT2','P11',0,0.10,'canto da P15','p1',''],['PT3','P14',0,0.66,'canto dos fundos do A7','p2','',true,'Largura informada por ti; altura do desenho.'],['PT4','P15',0,1.14,'canto dos fundos do A4','p1','',true,'Largura informada por ti; altura do desenho.'],['PT5','P16',0,1.49,'canto dos fundos do A7','p1',''],
['J3','P2',0.95,1.18,'canto dos fundos do A4','j4',''],['J4','P6',0,0.97,'canto sul do A2','j3',''],['J5','P8',1.00,0.45,'canto sul do A7','j5','d'],['J6','P9',0,0.97,'canto sul do A3','j3','']];
const CATS={par:['Paredes',['t']],jan:['Janelas',['w','h']],por:['Portas',['w','h']],vao:['Vãos livres',['w','h']],pis:['Pisos',['t']],for:['Forros',['t']],tel:['Telhados',['t']]};
const FL={t:'Espessura',w:'Largura',h:'Altura'};
const MATS={madeira:['Madeira','#b08d57',[.78,.66,.46]],alvenaria:['Alvenaria','#5d6470',[.74,.7,.7]],ceramica:['Cerâmica','#9fb0b5',[.72,.74,.75]],pvc:['PVC','#c9d3dc',[.9,.92,.94]],gesso:['Gesso','#d8d4c8',[.9,.89,.85]],telha:['Telha ondulada','#8d9496',[.6,.62,.63]],ceramtelha:['Telha cerâmica','#b0603c',[.7,.4,.27]],metal:['Metal','#7f93a3',[.6,.67,.72]],vidro:['Vidro','#7fb3cf',[.6,.77,.85]],concreto:['Concreto','#90938f',[.62,.63,.61]],outro:['Outro','#a59a8f',[.7,.66,.62]]};
const FAMS=()=>[
 {id:'f1',cat:'par',nm:'Madeira',mat:'madeira',types:[{id:'w1',ds:'Externa',t:.12,est:1},{id:'w2',ds:'Interna',t:.12}]},
 {id:'f2',cat:'par',nm:'Alvenaria',mat:'alvenaria',types:[{id:'w3',ds:'Externa',t:.12,est:1},{id:'w4',ds:'Interna',t:.12}]},
 {id:'f3',cat:'jan',nm:'De correr com veneziana',mat:'madeira',types:[{id:'j1',ds:'',w:1.44,h:1},{id:'j2',ds:'',w:1,h:1},{id:'j4',ds:'',w:.91,h:.96}]},
 {id:'f4',cat:'jan',nm:'Porta-janela com veneziana',mat:'madeira',types:[{id:'j3',ds:'',w:1.43,h:1.96}]},
 {id:'f5',cat:'jan',nm:'Maxim-ar',mat:'madeira',types:[{id:'j5',ds:'',w:.8,h:1.2}]},
 {id:'f7',cat:'por',nm:'De abrir',mat:'madeira',types:[{id:'p1',ds:'',w:.8,h:2.04},{id:'p2',ds:'',w:.9,h:2.04}]},
 {id:'f8',cat:'vao',nm:'Vão livre',mat:'outro',types:[{id:'v1',ds:'',w:.85,h:2.13},{id:'v2',ds:'',w:1.5,h:2.17},{id:'v3',ds:'',w:1.1,h:2.1},{id:'v4',ds:'',w:1.4,h:2.1}]},
 {id:'f9',cat:'pis',nm:'Assoalho de madeira',mat:'madeira',types:[{id:'s1',ds:'',t:.1,est:1}]},{id:'f10',cat:'pis',nm:'Piso cerâmico',mat:'ceramica',types:[{id:'s2',ds:'',t:.1,est:1}]},
 {id:'f11',cat:'for',nm:'Forro de PVC',mat:'pvc',types:[{id:'c1',ds:'',t:.01,est:1}]},{id:'f12',cat:'for',nm:'Lambri de madeira',mat:'madeira',types:[{id:'c2',ds:'',t:.01,est:1}]},
 {id:'f13',cat:'tel',nm:'Telha ondulada',mat:'telha',types:[{id:'r1',ds:'',t:.05,est:1}]}];
// elemento, rotulo, categoria, tipo inicial
const ELS=[['P1','Sala, norte'],['P2','A2 e A4, sul'],['P3','A3, sul'],['P4','Sala com A3 e A5'],['P5','Sala com A2'],['P6','A2, frente'],['P7','Recuo da frente'],['P8','A6 e A7, fundos',,'w3'],['P9','A3, varanda'],['P10','A2 com A4 e A5'],['P11','A3 com A4 e A5'],['P12','Sala, frente'],['P13','Sala com A6 e A7',,'w4'],['P14','A7, varanda',,'w3'],['P15','A4 com A5'],['P16','A6 com A7',,'w4'],['P17','A6, norte',,'w3']]
 .map(e=>[e[0],e[1],'par',e[3]||(['P4','P5','P10','P11','P15'].includes(e[0])?'w2':'w1')]).concat(
 [['S1','Sala, quartos e circulação','pis','s1'],['S2','Banheiro e A7','pis','s2'],['S3','Varanda dos fundos','pis','s2']],
 [['CA1','A1 · Área de acesso (sala)','for',''],['CA2','A2 · Quarto 1','for',''],['CA3','A3 · Quarto 2','for',''],['CA4','A4 · Quarto 3 ou escritório','for',''],['CA5','A5 · Circulação','for',''],['CA6','A6 · Banheiro','for','c1'],['CA7','A7 · Cozinha','for','c1'],['CVF','Varanda dos fundos','for','c2']],
 [['R1','Tipo do telhado','tel','r1']]);
const TX=f=>v=>v.toFixed(f).replace('.',',');
const meas=(c,t)=>isM(c)?MC[c][3](t):CATS[c][1][0]=='w'?`${TX(2)(t.w)} × ${TX(2)(t.h)} m`:t.t<.03?`${+(t.t*1000).toFixed(1)} mm`.replace('.',','):`${+(t.t*100).toFixed(1)} cm`.replace('.',',');
const tname=(f,t)=>(t.ds?t.ds+' ':'')+meas(f.cat,t);
const index=cat=>{const o={};cat.forEach(f=>f.types.forEach(t=>o[t.id]={f,t,nm:tname(f,t)}));return o};
const MIN={t:.005,w:.1,h:.1,L1:1,W1:1,X2:1,X3:1,X4:.8,D:1,W5:.5,L6:.8,W6:.6,H:1.8,zr:2,inc:1,bf:0,bt:0,bl:0,vl:0.1,vw:0.1,ps:.05,pn:0,vz:1,vh:.05};
function defaults(){const p={},el={};PARAMS.forEach(g=>g[1].forEach(q=>p[q[0]]=q[2]));OPEN.forEach(o=>{p[o[0]+'.s']=o[2];p[o[0]+'.d']=o[3];p[o[0]+'.on']=o[7]!==false;el[o[0]]=o[5]});ELS.forEach(e=>el[e[0]]=e[3]);const s={p,el,cat:[...FAMS(),...MFAMS()],c:{vt:true,vs:true},d:dadosIni(),r:15};p.spd=true;s.mep=sugere(build(s));return s}
function build(st){
 const p=st.p,ty=index(st.cat),TT=id=>ty[st.el[id]],th=id=>TT(id).t.t,{L1,W1,X2,X3,X4,D,W5,L6,W6,H}=p, warn=[];
 const [t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13,t14,t15,t16,t17]=Array.from({length:17},(_,i)=>th('P'+(i+1)));
 const W7=W1-t16-W6, Ys=-t4-D, x4=X3+t11, x10=x4+X4, x2=x10+t10, XS=x2+X2, xi=-t13-L6, X8=xi-t8, yc=t7-t5, W4=D-W5-t15, y15=-t4-W5-t15;
 const wl=(n,x0,y0,x1,y1,ax,ext)=>({n,x0,y0,x1,y1,ax,ty:TT(n),mat:TT(n).f.mat,ext,L:ax=='x'?x1-x0:y1-y0,t:ax=='x'?y1-y0:x1-x0,op:[]});
 const walls=[
  wl('P1',-t13,W1,L1+t12,W1+t1,'x',1),wl('P2',X3,Ys-t2,XS,Ys,'x',1),wl('P3',-t9,Ys-t3,X3,Ys,'x',1),
  wl('P4',-t9,-t4,x2,0,'x',0),wl('P5',x2,-t5,L1,0,'x',0),wl('P6',XS,Ys-t2,XS+t6,yc,'y',1),wl('P7',L1,-t5,XS,yc,'x',1),
  wl('P8',X8,-t14,xi,W1,'y',1),wl('P9',-t9,Ys,0,-t4,'y',1),wl('P10',x10,Ys,x2,-t4,'y',0),wl('P11',X3,Ys,x4,-t4,'y',0),
  wl('P12',L1,yc,L1+t12,W1,'y',1),wl('P13',-t13,0,0,W1,'y',0),wl('P14',xi,-t14,-t9,0,'x',1),wl('P15',x4,y15,x10,y15+t15,'x',0),
  wl('P16',xi,W7,-t13,W7+t16,'x',0),wl('P17',X8,W1,-t13,W1+t17,'x',1)];
 const W=Object.fromEntries(walls.map(w=>[w.n,w]));
 const rooms=[['A1','Área de acesso (sala)',0,0,L1,W1,'S1'],['A2','Quarto 1',x2,Ys,XS,-t5,'S1'],['A3','Quarto 2',0,Ys,X3,-t4,'S1'],['A4','Quarto 3 ou escritório',x4,Ys,x10,y15,'S1'],
  ['A5','Circulação',x4,y15+t15,x10,-t4,'S1'],['A6','Banheiro',xi,W7+t16,-t13,W1,'S2'],['A7','Cozinha',xi,0,-t13,W7,'S2']]
  .map(r=>({n:r[0],nm:r[1],x0:r[2],y0:r[3],x1:r[4],y1:r[5],piso:r[6],A:(r[4]-r[2])*(r[5]-r[3]),P:2*(r[4]-r[2]+r[5]-r[3]),loss:0}));
 const Rm=Object.fromEntries(rooms.map(r=>[r.n,r]));
 // origem e limite livre de cada abertura: [parede, inicio, fim, ambientes ligados]
 const base={J1:['P1',0,L1,'A1'],J2:['P1',0,L1,'A1'],V1:['P1',0,L1,'A1'],V3:['P12',0,W1,'A1'],V2:['P4',0,x2,'A1','A5'],V4:['P13',0,W7,'A1','A7'],PT1:['P10',y15+t15,-t4,'A2','A5'],PT2:['P11',y15+t15,-t4,'A3','A5'],
  PT3:['P14',xi,-t13,'A7'],PT4:['P15',x4,x10,'A4','A5'],PT5:['P16',xi,-t13,'A6','A7'],J3:['P2',x4,x10,'A4'],J4:['P6',Ys,-t5,'A2'],J5:['P8',0,W7,'A7'],J6:['P9',Ys,-t4,'A3']};
 const e=1e-6, ops=[], f=v=>v.toFixed(2).replace('.',',');
 for(const o of OPEN){const id=o[0];if(!p[id+'.on'])continue;const b=base[id],w=W[b[0]],a0=b[1]+p[id+'.d'],tt=TT(id),a1=a0+tt.t.w,z0=p[id+'.s'],z1=z0+tt.t.h;
  const q={id,ty:tt,k:{jan:'j',por:'p',vao:'v'}[tt.f.cat],w,a0,a1,z0,z1,rooms:b.slice(3),ref:b[1],lim:b[2]};
  if(a1>b[2]+.0051||a0<b[1]-e){warn.push(`${id} não cabe na parede ${w.n}: passa ${f(Math.max(a1-b[2],b[1]-a0))} m do canto.`)}
  if(id=='V2'&&(a0<x4-.0051||a1>x10+.0051))warn.push('V2 não cai dentro da circulação (A5).');
  if(z1>H+e)warn.push(`${id} passa ${f(z1-H)} m do topo da parede.`);
  const c0=w.ax=='x'?w.x0:w.y0,c1=w.ax=='x'?w.x1:w.y1;q.a0=Math.max(a0,c0);q.a1=Math.min(a1,c1);q.zt=Math.min(z1,H);
  if(q.a1-q.a0<=.001||q.zt-z0<=.001){warn.push(`${id} ficou fora da parede ${w.n} e não foi desenhada.`);continue}
  for(const r of w.op)if(q.a0<r.a1-e&&q.a1>r.a0+e&&q.z0<r.zt-e&&q.zt>r.z0+e)warn.push(`${id} e ${r.id} se sobrepõem na parede ${w.n}.`);
  q.A=(q.a1-q.a0)*(q.zt-q.z0);w.op.push(q);ops.push(q);q.rooms.forEach(r=>Rm[r].loss+=q.A)}
 walls.forEach(w=>{w.Ab=w.L*H;w.av=w.op.reduce((s,o)=>s+o.A,0);w.An=w.Ab-w.av;w.V=w.An*w.t});
 rooms.forEach(r=>r.Wn=r.P*H-r.loss);
 if(W7<.5)warn.push(`A7 ficou com ${f(W7)} m de largura. Confira a largura da sala e a do banheiro.`);
 if(W4<.5)warn.push(`A4 ficou com ${f(W4)} m de largura. Confira a largura dos quartos e a da circulação.`);
 if(L1<=x2)warn.push('A sala termina antes do Quarto 1. A planta depende dessa sobreposição.');
 if(XS-L1<.05)warn.push('O recuo da frente sumiu: a sala ficou do mesmo tamanho ou maior que a fila dos quartos.');
 // telhado
 const yN=W1+Math.max(t1,t17),yS=Ys-Math.max(t2,t3),yr=(yN+yS)/2,k=p.inc/100,zu=y=>p.zr-k*Math.abs(y-yr),xF=XS+t6+p.bf,xB=Math.min(X8,-t9)-p.bt,eN=yN+p.bl,eS=yS-p.bl,sl=Math.sqrt(1+k*k);
 if(zu(yN)<H-e)warn.push(`O telhado passa ${f(H-zu(yN))} m abaixo do topo das paredes laterais. Suba a cumeeira ou diminua a inclinação.`);
 const roof={xF,xB,yr,eN,eS,k,zr:p.zr,zu,A:(eN-eS)*sl*(xF-xB),Pj:(eN-eS)*(xF-xB),ty:TT('R1'),t:th('R1')*sl};
 const g=[];const gp=(n,y0,y1,x0,x1)=>{const c=[[y0,H],[y1,H],[y1,zu(y1)]];if(y0<yr&&yr<y1)c.push([yr,p.zr]);c.push([y0,zu(y0)]);if(zu(y0)<H+.002||zu(y1)<H+.002)return;let A=0;c.forEach((a,i)=>{const b=c[(i+1)%c.length];A+=a[0]*b[1]-b[0]*a[1]});g.push({n,poly:c,x0,x1,A:Math.abs(A)/2})};
 if(XS>L1){gp('Empena P6',Ys-t2,yc,XS,XS+t6);gp('Empena P12',yc,W1+t1,L1,L1+t12);const z=Math.min(zu(-t5),zu(yc));if(z>H+.002)g.push({n:'Empena P7',box:[L1+t12,-t5,H,XS,yc,z],A:(XS-L1-t12)*(z-H)})}
 g.forEach(x=>{x.w=W[x.n.slice(7)];x.V=x.A*x.w.t});
 const px=XS+t6-p.ps/2,py=W1+t1-p.pn-p.ps/2,extra=[];
 if(XS-L1>.05){extra.push({n:'Pilar da frente',c:'COLUMN',b:[px-p.ps/2,py-p.ps/2,-.2,px+p.ps/2,py+p.ps/2,Math.max(zu(py+p.ps/2),.5)]});extra.push({n:'Viga do recuo',c:'BEAM',b:[px-.025,yc,p.vz,px+.025,py-p.ps/2,p.vz+p.vh]})}
 const yv=-t14;
 const floors=[{id:'S1',g:'Assoalho de madeira',n:'Piso da sala, quartos e circulação',poly:[[-t9,Ys-t3],[X3,Ys-t3],[X3,Ys-t2],[XS+t6,Ys-t2],[XS+t6,yc],[L1+t12,yc],[L1+t12,W1+t1],[-t13,W1+t1],[-t13,0],[-t9,0]]},{id:'S2',g:'Piso cerâmico dos fundos (A6 e A7)',n:'Piso dos fundos (A6 e A7)',poly:[[X8,-t14],[-t9,-t14],[-t9,0],[-t13,0],[-t13,W1+t17],[X8,W1+t17]]},{id:'S3',g:'Piso da varanda dos fundos',n:'Piso da varanda dos fundos',poly:[[-t9-p.vl,yv-p.vw],[-t9,yv-p.vw],[-t9,yv],[-t9-p.vl,yv]]}];
 floors.forEach(f=>{f.ty=TT(f.id);f.t=f.ty.t.t;f.net=f.id=='S3'?p.vl*p.vw:rooms.filter(r=>r.piso==f.id).reduce((s,r)=>s+r.A,0)});
 const ceil=rooms.map(r=>({id:'C'+r.n,n:'Forro '+r.n,b:[r.x0,r.y0,r.x1,r.y1],A:r.A})).concat([{id:'CVF',n:'Forro da varanda',b:[-t9-p.vl,yv-p.vw,-t9,yv],A:p.vl*p.vw}]).map(c=>({...c,ty:TT(c.id)||null}));
 const area=q=>{let A=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];A+=a[0]*b[1]-b[0]*a[1]});return Math.abs(A)/2};floors.forEach(q=>{q.poly=q.poly.filter((a,i,s)=>{const b=s[(i+1)%s.length];return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>1e-6});q.poly=q.poly.filter((b,i,s)=>{const a=s[(i+s.length-1)%s.length],c=s[(i+1)%s.length];return Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1e-9});q.A=area(q.poly)});
 const sum=(a,h)=>a.reduce((s,x)=>s+h(x),0);
 const rec={x0:L1+t12,y0:yc,x1:XS+t6,y1:W1+t1};rec.A=Math.max(0,(rec.x1-rec.x0)*(rec.y1-rec.y0));
 const Q={util:sum(rooms,r=>r.A),fechada:floors[0].A+floors[1].A,varanda:floors[2].A,recuo:rec.A,telhado:roof.A,proj:roof.Pj,emp:sum(g,x=>x.A),
  par:sum(walls,w=>w.An),int:sum(rooms,r=>r.Wn),rod:sum(rooms.filter(r=>r.piso=='S1'),r=>r.P-sum(ops.filter(o=>o.rooms.includes(r.n)&&o.z0<.05),o=>o.a1-o.a0))};
 // resumo por tipo
 const S={},ad=(ty,id,o)=>{const s=S[ty.t.id]??={ty,ids:[],L:0,A:0,V:0};s.ids.push(id);for(const k in o)s[k]+=o[k]};
 walls.forEach(w=>ad(w.ty,w.n,{L:w.L,A:w.An,V:w.V}));g.forEach(x=>{const s=S[x.w.ty.t.id];s.A+=x.A;s.V+=x.V;s.emp=(s.emp||0)+x.A});
 ops.forEach(o=>ad(o.ty,o.id,{A:o.A}));floors.forEach(f=>ad(f.ty,{S1:'Sala, quartos e circulação',S2:'A6 e A7',S3:'Varanda'}[f.id],{A:f.net}));ceil.forEach(c=>c.ty&&ad(c.ty,c.id.slice(1)=='VF'?'Varanda':c.id.slice(1),{A:c.A}));ad(roof.ty,'2 águas',{A:roof.A});
 const sched=Object.keys(CATS).map(c=>[c,st.cat.filter(f=>f.cat==c).flatMap(f=>f.types.map(t=>S[t.id]).filter(Boolean))]).filter(x=>x[1].length);
 Q.semforro=sum(ceil.filter(c=>!c.ty),c=>c.A);
 const M_={d:st.d||dadosIni(),y15,x4,x10,x2,Ys,XS,xi,X8,yc,W,sched,p,walls,W,rooms,ops,roof,gables:g,extra,floors,rec,Q,warn,W7,W4,recuo:XS-L1,H,ty,el:st.el,cat:st.cat,ceil,ext:[xB,eS,xF,eN]};return st.mep?instala(M_,st):M_}
