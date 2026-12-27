function makeIFC(m,conf,fname,GU){
 const H=m.H*1000,out=[];let n=0;const add=s=>{out.push(`#${++n}=${s};`);return'#'+n};
 const R=v=>{let s=(Math.round(v*1e4)/1e4).toString();if(s=='-0')s='0';if(s.includes('e'))s=v.toFixed(6);return s.includes('.')?s:s+'.'};
 const S=s=>"'"+[...s].map(c=>c=="'"?"''":c=='\\'?'\\\\':c.charCodeAt(0)<127?c:'\\X2\\'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')+'\\X0\\').join('')+"'";
 const CH='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';
 const G=k=>{if(GU[k])return S(GU[k]);let r='',h=[2166136261,16777619,3141592653,2718281828].map(x=>x>>>0);for(const c of 'casa|'+k)for(let i=0;i<4;i++){h[i]=Math.imul(h[i]^(c.charCodeAt(0)+i*77),16777619+i*2)>>>0;h[i]^=h[i]>>>13}
  for(let i=0;i<22;i++){const j=i%4;h[j]=Math.imul(h[j]^(h[(j+1)%4]>>>7)^i,2654435761)>>>0;h[j]^=h[j]>>>15;r+=CH[(h[j]>>>5)%(i?64:4)]}return S(r)};
 const P3=(x,y,z)=>add(`IFCCARTESIANPOINT((${R(x)},${R(y)},${R(z)}))`),P2=(x,y)=>add(`IFCCARTESIANPOINT((${R(x)},${R(y)}))`),D=(...a)=>add(`IFCDIRECTION((${a.map(R)}))`);
 const u=[['LENGTHUNIT','.MILLI.','METRE'],['AREAUNIT','$','SQUARE_METRE'],['VOLUMEUNIT','$','CUBIC_METRE'],['PLANEANGLEUNIT','$','RADIAN']].map(a=>add(`IFCSIUNIT(*,.${a[0]}.,${a[1]},.${a[2]}.)`));
 const O=P3(0,0,0),ax=add(`IFCAXIS2PLACEMENT3D(${O},$,$)`),ctx=add(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${ax},$)`),ua=add(`IFCUNITASSIGNMENT((${u}))`);
 const proj=add(`IFCPROJECT(${G('IfcProject')},$,${S(m.d.obra||'CASA')},$,$,$,$,(${ctx}),${ua})`),pb=add(`IFCLOCALPLACEMENT($,${ax})`),bl=add(`IFCBUILDING(${G('IfcBuilding')},$,${S(m.d.obra||'CASA')},$,$,${pb},$,$,.ELEMENT.,0.,$,$)`),
  ps=add(`IFCLOCALPLACEMENT(${pb},${ax})`),st=add(`IFCBUILDINGSTOREY(${G('IfcBuildingStorey')},$,${S('Térreo')},$,$,${ps},$,$,.ELEMENT.,0.)`);
 add(`IFCRELAGGREGATES(${G('rel proj')},$,$,$,${proj},(${bl}))`);add(`IFCRELAGGREGATES(${G('rel bld')},$,$,$,${bl},(${st}))`);
 const Z=D(0,0,1),dx=D(1,0,0),dy=D(0,1,0);
 const ext=(poly,z,h)=>{const q=poly.map(a=>P2(a[0]*1000,a[1]*1000)),pl=add(`IFCPOLYLINE((${[...q,q[0]]}))`),pr=add(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${pl})`);return add(`IFCEXTRUDEDAREASOLID(${pr},${add(`IFCAXIS2PLACEMENT3D(${P3(0,0,z*1000)},$,$)`)},${Z},${R(h*1000)})`)};
 const extX=(poly,x0,x1)=>{const q=poly.map(a=>P2(a[0]*1000,a[1]*1000)),pl=add(`IFCPOLYLINE((${[...q,q[0]]}))`),pr=add(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${pl})`);return add(`IFCEXTRUDEDAREASOLID(${pr},${add(`IFCAXIS2PLACEMENT3D(${P3(x0*1000,0,0)},${dx},${dy})`)},${Z},${R((x1-x0)*1000)})`)};
 const box=b=>ext([[b[0],b[1]],[b[3],b[1]],[b[3],b[4]],[b[0],b[4]]],b[2],b[5]-b[2]);
 const shp=s=>add(`IFCPRODUCTDEFINITIONSHAPE($,$,(${add(`IFCSHAPEREPRESENTATION(${ctx},'Body','SweptSolid',(${s}))`)}))`),pl=()=>add(`IFCLOCALPLACEMENT(${ps},${ax})`);
 const rel=(e,d,k)=>add(`IFCRELDEFINESBYPROPERTIES(${G('rdp '+k)},$,$,$,(${e}),${d})`);
 const val=v=>typeof v=='boolean'?`IFCBOOLEAN(${v?'.T.':'.F.'})`:typeof v=='number'?`IFCREAL(${R(v)})`:`IFCTEXT(${S(v)})`;
 const pset=(e,k,nm,o)=>rel(e,add(`IFCPROPERTYSET(${G('ps '+k+nm)},$,${S(nm)},$,(${Object.entries(o).map(([a,v])=>add(`IFCPROPERTYSINGLEVALUE(${S(a)},$,${val(v)},$)`))}))`),'ps '+k+nm);
 const qto=(e,k,nm,o)=>rel(e,add(`IFCELEMENTQUANTITY(${G('q '+k+nm)},$,${S(nm)},$,$,(${Object.entries(o).map(([a,[t,v]])=>add(`IFCQUANTITY${t}(${S(a)},$,$,${R(t=='LENGTH'?v*1000:v)},$)`))}))`),'q '+k+nm);
 const cont=[],MT={},TU={},use=(ty,e)=>{(TU[ty.t.id]??={ty,es:[]}).es.push(e);(MT[ty.f.mat]??=[]).push(e)},OT=ty=>S(ty.f.nm+':'+ty.nm);
 for(const w of m.walls){const e=add(`IFCWALL(${G(w.n)},$,'${w.n}',$,${OT(w.ty)},${pl()},${shp(box([w.x0,w.y0,0,w.x1,w.y1,m.H]))},$,$)`);cont.push(e);use(w.ty,e);
  pset(e,w.n,'Pset_WallCommon',{IsExternal:!!w.ext});qto(e,w.n,'Qto_WallBaseQuantities',{Length:['LENGTH',w.L],Width:['LENGTH',w.t],Height:['LENGTH',m.H],GrossFootprintArea:['AREA',w.L*w.t],GrossSideArea:['AREA',w.Ab],NetSideArea:['AREA',w.An],GrossVolume:['VOLUME',w.Ab*w.t],NetVolume:['VOLUME',w.V]});
  for(const o of w.op){const bx=(t0,t1)=>w.ax=='x'?[o.a0,t0,o.z0,o.a1,t1,o.zt]:[t0,o.a0,o.z0,t1,o.a1,o.zt],lo=w.ax=='x'?w.y0:w.x0,hi=lo+w.t,on=o.id[0]=='V'?o.id:'Vão '+o.id,fk=o.id[0]=='V'?'Esquadria '+o.id:o.id;
   const oe=add(`IFCOPENINGELEMENT(${G(on)},$,${S(on)},$,${o.k=='v'?OT(o.ty):'$'},${pl()},${shp(box(bx(lo-.05,hi+.05)))},$,.OPENING.)`);add(`IFCRELVOIDSELEMENT(${G('void '+o.id)},$,$,$,${e},${oe})`);
   if(o.k!='v'){const c=(lo+hi)/2,h=Math.min(.04,w.t/2),dr=o.k=='p',T=dr?'DOOR':'WINDOW',fe=add(`IFC${T}(${G(fk)},$,${S(fk)},$,${OT(o.ty)},${pl()},${shp(box(bx(c-h,c+h)))},$,${R((o.zt-o.z0)*1000)},${R((o.a1-o.a0)*1000)},$,$,$)`);cont.push(fe);use(o.ty,fe);
    add(`IFCRELFILLSELEMENT(${G('fill '+o.id)},$,$,$,${oe},${fe})`);pset(fe,o.id,dr?'Pset_DoorCommon':'Pset_WindowCommon',{IsExternal:!!w.ext});
    qto(fe,o.id,dr?'Qto_DoorBaseQuantities':'Qto_WindowBaseQuantities',{Width:['LENGTH',o.a1-o.a0],Height:['LENGTH',o.zt-o.z0],Perimeter:['LENGTH',2*(o.a1-o.a0+o.zt-o.z0)],Area:['AREA',o.A]})}}}
 for(const g of m.gables){const e=add(`IFCWALL(${G(g.n)},$,${S(g.n)},$,${OT(g.w.ty)},${pl()},${shp(g.box?box(g.box):extX(g.poly,g.x0,g.x1))},$,$)`);cont.push(e);use(g.w.ty,e);pset(e,g.n,'Pset_WallCommon',{IsExternal:true});qto(e,g.n,'Qto_WallBaseQuantities',{NetSideArea:['AREA',g.A]})}
 for(const f of m.floors){const e=add(`IFCSLAB(${G(f.g)},$,${S(f.n)},$,${OT(f.ty)},${pl()},${shp(ext(f.poly,-f.t,f.t))},$,.FLOOR.)`);cont.push(e);use(f.ty,e);qto(e,f.g,'Qto_SlabBaseQuantities',{Width:['LENGTH',f.t],GrossArea:['AREA',f.A]})}
 const r=m.roof,ro=add(`IFCROOF(${G('Telhado de duas águas')},$,${S('Telhado de duas águas')},$,$,${pl()},$,$,.GABLE_ROOF.)`);cont.push(ro);
 const ag=[['Água norte',r.eN],['Água sul',r.eS]].map(([nm,ye])=>{const z=r.zu(ye),e=add(`IFCSLAB(${G(nm)},$,${S(nm)},$,${OT(r.ty)},${pl()},${shp(extX([[r.yr,r.zr],[ye,z],[ye,z+r.t],[r.yr,r.zr+r.t]],r.xB,r.xF))},$,.ROOF.)`);use(r.ty,e);qto(e,nm,'Qto_SlabBaseQuantities',{GrossArea:['AREA',r.A/2]});return e});
 add(`IFCRELAGGREGATES(${G('rel roof')},$,$,$,${ro},(${ag}))`);qto(ro,'roof','Qto_RoofBaseQuantities',{GrossArea:['AREA',r.A],ProjectedArea:['AREA',r.Pj]});
 for(const x of m.extra){if(x.b[4]-x.b[1]<.01||x.b[5]-x.b[2]<.01)continue;const e=add(`IFC${x.c}(${G(x.n)},$,${S(x.n)},$,$,${pl()},${shp(box(x.b))},$,.${x.c}.)`);cont.push(e);(MT.madeira??=[]).push(e)}
 const sp=[];const space=(k,nm,b,inn,q)=>{const e=add(`IFCSPACE(${G(k)},$,'${k}',$,$,${pl()},${shp(box(b))},${S(nm)},.ELEMENT.,.${inn?'INTERNAL':'EXTERNAL'}.,$)`);sp.push(e);pset(e,k,'Pset_SpaceCommon',{IsExternal:!inn});qto(e,k,'Qto_SpaceBaseQuantities',q)};
 for(const a of m.rooms){space(a.n,a.nm,[a.x0,a.y0,0,a.x1,a.y1,m.H],true,{NetFloorArea:['AREA',a.A],NetPerimeter:['LENGTH',a.P],Height:['LENGTH',m.H],NetWallArea:['AREA',a.Wn],NetVolume:['VOLUME',a.A*m.H]});}
 for(const c of m.ceil)if(c.ty){const h=c.ty.t.t,e=add(`IFCCOVERING(${G(c.n)},$,${S(c.n)},$,${OT(c.ty)},${pl()},${shp(box([c.b[0],c.b[1],m.H-h,c.b[2],c.b[3],m.H]))},$,.CEILING.)`);cont.push(e);use(c.ty,e);qto(e,c.n,'Qto_CoveringBaseQuantities',{Width:['LENGTH',h],NetArea:['AREA',c.A]})}
 // instalações
 const SY={},gS=(k,e)=>(SY[k]??=[]).push(e),SN={ele:['Instalação elétrica','ELECTRICAL'],hid:['Água fria','DOMESTICCOLDWATER'],esg:['Esgoto sanitário','SEWAGE'],plu:['Águas pluviais','STORMWATER'],ven:['Ventilação do banheiro','VENTILATION'],gas:['Gás','GAS'],inc:['Proteção contra incêndio','FIREPROTECTION'],spd:['Para-raios e aterramento','LIGHTNINGPROTECTION']};
 const cil=(a,d,l,r)=>{const h=Math.abs(d[2])>.9?dx:Z,pr=add(`IFCCIRCLEPROFILEDEF(.AREA.,$,$,${R(r*1000)})`);return add(`IFCEXTRUDEDAREASOLID(${pr},${add(`IFCAXIS2PLACEMENT3D(${P3(...a.map(v=>v*1000))},${D(...d)},${h})`)},${Z},${R(l*1000)})`)};
 const mk=(k,nm,T,kd,sh)=>{const q=KD[T.f.cat][kd],e=add(`IFC${q[1]}(${G(k)},$,${S(nm)},$,${OT(T)},${pl()},${sh},$,.${q[2]}.)`);cont.push(e);use(T,e);return e};
 for(const i of m.mep.items){const q=i.b,e=mk('mep '+i.id,i.id,i.ty,i.k,shp(CYL.has(i.cat)?cil([i.cx,i.cy,q[2]],[0,0,1],q[5]-q[2],(q[3]-q[0])/2):box(q)));gS(discOf(i.cat),e);
  pset(e,'mep '+i.id,'Posicao_Casa',{Ambiente:AREAS[i.r]||'Cobertura e terreno',Referencia:SIDES[i.s]||'Automática',...(i.auto?{}:{[i.s=='C'?'Posicao_percentual':'Distancia_m']:i.d||0,Altura_m:i.zc}),...(i.ci?{Circuito:i.ci}:{}),Situacao:i.ad?'Local a definir':i.u?'Posição informada':'Proposta, a confirmar'})}
 const CS={};m.mep.segs.forEach((s,j)=>{const nm=ELS.find(e=>e[0]==s.el)[1]+' '+(j+1),d=s.b.map((v,i)=>(v-s.a[i])/s.l),e=mk('seg '+s.el+j,s.c?`C${s.c} eletroduto ${j+1}`:nm,s.ty,kindOf(s.ty.f),shp(cil(s.a,d,s.l,s.dn/2)));if(s.c>0)(CS[s.c]??=[]).push(e);gS(s.sys,e);qto(e,'seg '+s.el+j,'Qto_SegmentoLinear',{Length:['LENGTH',s.l]})});
 const dv=(id,nm,T)=>{const e=mk('mep '+id,nm,T,kindOf(T.f),'$');gS('ele',e);return e};for(const k of['DJG','DR1','DR2','DPS'])dv(k,ELS.find(e=>e[0]==k)[1],m.ty[m.el[k]]);
 for(const c of m.mep.cir)if(c.VA){const es=[dv('DJ'+c.n,'Disjuntor C'+c.n,c.dj),dv('CB'+c.n,'Condutores C'+c.n,c.cb)];qto(es[1],'CB'+c.n,'Qto_CableSegmentBaseQuantities',{Length:['LENGTH',3*c.l]});const g=add(`IFCDISTRIBUTIONCIRCUIT(${G('circ '+c.n)},$,${S('C'+c.n)},${S(c.nm)},$,${S(c.nm)},.${c.n<3?'LIGHTING':'ELECTRICAL'}.)`);add(`IFCRELASSIGNSTOGROUP(${G('rcirc '+c.n)},$,$,$,(${[...es,...(CS[c.n]||[])]}),$,${g})`);pset(g,'circ '+c.n,'Circuito_Casa',{Carga_VA:c.VA,Tensao_V:c.V,Corrente_A:c.I,Disjuntor_A:c.dj.t.A,Secao_mm2:c.cb.t.s,Capacidade_do_cabo_A:c.Iz})}
 for(const k in SY){const s=add(`IFCDISTRIBUTIONSYSTEM(${G('sis '+k)},$,${S(SN[k][0])},$,$,$,.${SN[k][1]}.)`);add(`IFCRELASSIGNSTOGROUP(${G('rsis '+k)},$,$,$,(${SY[k]}),$,${s})`);add(`IFCRELSERVICESBUILDINGS(${G('serv '+k)},$,$,$,${s},(${bl}))`)}
 const v=m.floors[2].poly;space('VF','Varanda dos fundos',[v[0][0],v[0][1],0,v[2][0],v[2][1],m.H],false,{NetFloorArea:['AREA',m.floors[2].A]});
 if(m.recuo>.05)space('VC','Recuo coberto da frente',[m.rec.x0,m.rec.y0,0,m.rec.x1,m.rec.y1,m.H],false,{NetFloorArea:['AREA',m.rec.A]});
 add(`IFCRELAGGREGATES(${G('rel sp')},$,$,$,${st},(${sp}))`);add(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${G('rel cont')},$,$,$,(${cont}),${st})`);
 const MI={};for(const k of Object.keys(MT)){MI[k]=add(`IFCMATERIAL(${S(MATS[k][0])},$,$)`);add(`IFCRELASSOCIATESMATERIAL(${G('mat '+k)},$,$,$,(${MT[k]}),${MI[k]})`)}
 const KK=f=>KD[f.cat][kindOf(f)],TC={par:'WALL',jan:'WINDOW',por:'DOOR',pis:'SLAB',tel:'SLAB',for:'COVERING'};
 for(const id in TU){const{ty,es}=TU[id],{f,t}=ty,o={Categoria:CATS[f.cat][0],Familia:f.nm,Tipo:ty.nm,Material:MATS[f.mat][0],MedidaConferida:!!conf['t:'+id]};CATS[f.cat][1].forEach(k=>o[isM(f.cat)?FL[k].replace('.','')+'_'+KEYS[k][1].replace('²','2').replace('³/','3_'):FL[k]+'_m']=t[k]);if(isM(f.cat))o.Funcao=KK(f)[0];
  const ps_=add(`IFCPROPERTYSET(${G('tps '+id)},$,'Tipo_Casa',$,(${Object.entries(o).map(([a,v])=>add(`IFCPROPERTYSINGLEVALUE(${S(a)},$,${val(v)},$)`))}))`),
   tail={par:'.NOTDEFINED.',jan:'.WINDOW.,.NOTDEFINED.,.F.,$',por:'.DOOR.,.NOTDEFINED.,.F.,$',pis:'.FLOOR.',tel:'.ROOF.',for:'.CEILING.'}[f.cat]||`.${KK(f)[2]}.`,te=add(`IFC${TC[f.cat]||KK(f)[1]}TYPE(${G('tipo '+id)},$,${OT(ty)},$,$,(${ps_}),$,$,${S(ty.nm)},${tail})`);
  add(`IFCRELDEFINESBYTYPE(${G('rdt '+id)},$,$,$,(${es}),${te})`);
  const ml=CATS[f.cat][1][0]=='t'?add(`IFCMATERIALLAYERSET((${add(`IFCMATERIALLAYER(${MI[f.mat]},${R(t.t*1000)},$,$,$,$,$)`)}),${OT(ty)},$)`):MI[f.mat];add(`IFCRELASSOCIATESMATERIAL(${G('tmat '+id)},$,$,$,(${te}),${ml})`)}
 const pp={},pc=[];for(const k in m.p)pp[k]=m.p[k];for(const k in m.p)if(conf[k])pc.push(k);
 pset(bl,'bld','Parametros_Casa',pp);for(const id in TU)if(conf['t:'+id])pc.push(TU[id].ty.f.nm+':'+TU[id].ty.nm);pset(bl,'bldc','Parametros_Conferidos',{Conferidos:pc.join(', ')||'nenhum',Observacao:'Medidas em metros. As não conferidas vêm do levantamento magicplan ou de estimativa por foto'});
 const ts=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,19);
 return`ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [DesignTransferView]'),'2;1');\nFILE_NAME(${S(fname)},'${ts}',(''),(''),'Casa parametrica','Casa parametrica','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${out.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`}
