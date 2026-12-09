/* RAPPORT PRO mobile : moteur 100 % navigateur (remplace le serveur Python) */
const ORDER=['intro','ch1','ch2','ch3','concl'],TPL={classique:['000000',1],moderne:['1F3864',0],admin:['1F3864',1],minimaliste:['404040',0],ofppt:['0B5394',1]};
const {LAB,SIMPLE,ACT_PARTS,ACT_SRC,ACT_NEED,ALAB,ORG_STYLE,PROVIDERS,ACTIONS,EXAMPLE}=DATA;
// ---- stockage (IndexedDB)
let _db;const DB=()=>_db||(_db=new Promise((res,rej)=>{const q=indexedDB.open('rp',1);q.onupgradeneeded=()=>['reports','files'].forEach(s=>q.result.createObjectStore(s,{keyPath:'id',autoIncrement:true}));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
const tx=(s,m,fn)=>DB().then(d=>new Promise((res,rej)=>{const t=d.transaction(s,m),r=fn(t.objectStore(s));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}));
const dbAll=s=>tx(s,'readonly',o=>o.getAll()),dbGet=(s,k)=>tx(s,'readonly',o=>o.get(k)),dbPut=(s,v)=>tx(s,'readwrite',o=>o.put(v)),dbDel=(s,k)=>tx(s,'readwrite',o=>o.delete(k));
const FC={};const FU=n=>FC[n]||'';
const READY=typeof indexedDB==='undefined'?Promise.resolve():dbAll('files').then(a=>a.forEach(f=>FC[f.name]=f.data));
// ---- construction du rapport (port de build.py)
const g=(r,k)=>{const v=String((r.d||{})[k]||'').trim(),m=v.match(/^(\d{4})-(\d\d)-(\d\d)$/);return m?`${m[3]}/${m[2]}/${m[1]}`:v};
const fem=r=>g(r,'sexe')==='Féminin',L=(r,ks)=>ks.filter(k=>g(r,k)).map(k=>`${LAB[k]||k} : ${g(r,k)}`).join('\n'),RJ=(r,ks)=>ks.filter(k=>g(r,k)).map(k=>g(r,k)).join('\n');
function spec(key,r){const G=k=>g(r,k);
 if(key==='intro'){const ok=!!(G('nom')&&G('org_nom'));let raw='';if(ok){raw=`Dans le cadre de ma formation en ${G('filiere')||'cursus'}`+(G('etab')?` à ${G('etab')}`:'')+`, j'ai effectué un stage au sein de ${G('org_nom')}.`;if(G('desc_stage'))raw+='\n'+G('desc_stage')}
  return['Introduction',"Rédige l'introduction : contexte de formation, raison du stage, brève présentation de l'organisme, objectifs du stage, annonce du plan (trois chapitres puis conclusion).",L(r,['nom','etab','filiere','option','niveau','annee_univ','org_nom','org_type','type_stage','poste','date_debut','date_fin','duree','desc_stage','ville','pays']),raw,ok]}
 if(SIMPLE[key]){const[t,i,nk,rk]=SIMPLE[key],raw=RJ(r,rk);return[t,i,L(r,nk),raw,!!raw]}
 if(key==='rm'){const ro=[['rm_directeur',"au directeur de l'organisme"],['rm_pro','à mon encadrant professionnel'],['rm_ped','à mon encadrant pédagogique'],['rm_admin','au personnel administratif'],['rm_formateurs','aux formateurs'],['rm_autres','à']];
  const raw=ro.filter(([k])=>G(k)).map(([k,t])=>`Je tiens à exprimer mes sincères remerciements ${t} ${G(k)}.`).join('\n');return['Remerciements',"Rédige des remerciements formels et sobres adressés à chaque personne mentionnée.",L(r,ro.map(x=>x[0])),raw,!!raw]}
 if(key==='dd'){const ks=['dd_parents','dd_famille','dd_amis','dd_autres'],raw=RJ(r,ks)?'Je dédie ce travail à '+ks.filter(G).map(G).join(' ; ')+'.':'';return['Dédicace','Rédige une dédicace courte et sincère.',L(r,ks),raw,!!raw]}
 let m=key.match(/^svc(\d+)$/);if(m){const s=r.services[+m[1]],t=x=>(s[x]||'').trim(),p=[['responsable','Responsable'],['fonctionnement','Fonctionnement'],['missions','Missions principales'],['activites','Activités'],['relations','Relations avec les autres services']];
  const raw=['fonctionnement','missions','activites','relations'].filter(t).map(t).join('\n');return['Service : '+(s.nom||''),'Présente ce service de l\'organisme.',`Service : ${s.nom||''}\n`+p.filter(x=>t(x[0])).map(x=>`${x[1]} : ${t(x[0])}`).join('\n'),raw,!!raw]}
 m=key.match(/^act(\d+)_(\w+)$/);if(m){const a=r.activities[+m[1]],p=m[2],f=k=>(a[k]||'').trim(),pt=ACT_PARTS.find(x=>x[0]===p);
  return[`${f('titre')} – ${pt[1]}`,pt[2],`Titre de l'activité : ${f('titre')}\n`+Object.keys(ALAB).filter(f).map(k=>`${ALAB[k]} : ${f(k)}`).join('\n'),ACT_SRC[p].filter(f).map(f).join('\n'),!!f('titre')&&ACT_NEED[p].some(f)]}
 throw Error('Section inconnue.')}
const allKeys=r=>['intro',...Object.keys(SIMPLE),'rm','dd',...(r.services||[]).map((_,i)=>'svc'+i),...(r.activities||[]).flatMap((_,i)=>ACT_PARTS.map(p=>`act${i}_${p[0]}`))].filter(k=>spec(k,r)[4]);
const progress=r=>Math.min(100,Math.round((Object.values(r.d||{}).filter(v=>String(v).trim()).length+3*(r.activities||[]).filter(a=>a.titre).length+2*(r.services||[]).length)/60*100));
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
function chartURL(nodes){nodes=nodes.filter(n=>(n.nom||'').trim());if(!nodes.length)return null;const ids={},ch={},roots=[];nodes.forEach(n=>ids[n.id]=n);
 nodes.forEach(n=>{if(n.parent&&ids[n.parent]&&n.parent!==n.id)(ch[n.parent]=ch[n.parent]||[]).push(n);else roots.push(n)});const W=220,H=80,GX=30,GY=60,pos={},seen=new Set();let nx=0;
 const lay=(n,d)=>{if(seen.has(n.id))return 0;seen.add(n.id);const k=ch[n.id]||[];let x;if(!k.length){x=nx;nx+=W+GX}else{const xs=k.map(c=>lay(c,d+1));x=(xs[0]+xs[xs.length-1])/2}pos[n.id]=[x,d];return x};roots.forEach(n=>lay(n,0));
 const ps=Object.values(pos);if(!ps.length)return null;const md=Math.max(...ps.map(p=>p[1])),mx=Math.max(...ps.map(p=>p[0])),cv=document.createElement('canvas');cv.width=mx+W+40;cv.height=(md+1)*(H+GY)+20;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
 const bx=i=>[pos[i][0]+20,pos[i][1]*(H+GY)+10];c.strokeStyle='#1F3864';c.lineWidth=2;
 nodes.forEach(n=>{if(pos[n.id]&&pos[n.parent]){const[a,b]=bx(n.parent),[e,f]=bx(n.id),ym=b+H+GY/2;c.beginPath();c.moveTo(a+W/2,b+H);c.lineTo(a+W/2,ym);c.lineTo(e+W/2,ym);c.lineTo(e+W/2,f);c.stroke()}});
 c.font='15px Arial';c.textAlign='center';nodes.forEach(n=>{if(!pos[n.id])return;const[x,y]=bx(n.id),top=!pos[n.id][1];c.fillStyle=top?'#1F3864':'#E8EEF7';c.fillRect(x,y,W,H);c.strokeRect(x,y,W,H);
  const lines=[];let cur='';n.nom.split(/\s+/).forEach(w=>{if(c.measureText((cur+' '+w).trim()).width>W-16&&cur){lines.push(cur);cur=w}else cur=(cur+' '+w).trim()});lines.push(cur);
  c.fillStyle=top?'#fff':'#1F3864';lines.slice(0,4).forEach((l,i,a)=>c.fillText(l,x+W/2,y+H/2+(i-(a.length-1)/2)*19+5))});return cv.toDataURL('image/png')}
function orgFile(r){const nodes=r.org||[];if(!nodes.some(n=>(n.nom||'').trim()))return null;const name='gen/org_'+hash(JSON.stringify(nodes));if(!FC[name]){const u=chartURL(nodes);if(!u)return null;FC[name]=u}return name}
function blocks(r){const T=r.texts||{},TT=r.titles||{},S=r.sections||{},IO=r.imgopts||{},IR=r.imgrep||{},PB=new Set(r.pbs||[]),B=[];let fig=0;const on=k=>S[k]!==false;
 const H=(l,tk,tx,pb)=>{if(PB.has(tk)&&!pb)B.push({t:'pb'});B.push({t:'h'+l,tk,text:TT[tk]||tx,pb:!!pb})};
 const P=key=>{let s=T[key];if(s==null){try{s=spec(key,r)[3]}catch(e){s=''}}s=(s||'').trim();if(s)B.push({t:'p',key,text:s})};
 const IMG=(f,cap)=>{f=IR[f]||f;const u=FC[f];if(u&&u.startsWith('data:image')){const o=IO[f]||{};fig++;B.push({t:'img',id:f,url:u,cap:cap?`Figure ${fig} : ${cap}`:`Figure ${fig}`,align:o.align||'center',w:o.w||70})}};
 const sect=(l,tk,title,fn,pb)=>{const n=B.length;H(l,tk,title,pb);fn();if(!B.slice(n).some(b=>['p','img','table','toc'].includes(b.t)))B.length=n};const d=k=>g(r,k);
 const lg=FC[IR[r.logo]||r.logo]||null;
 B.push({t:'cover',logo:lg,logo_url:lg,title:d('poste')||d('type_stage'),nom:d('nom'),org:d('org_nom'),sup:(d('superviseur')+(d('fonction_sup')?' – '+d('fonction_sup'):'')).trim(),ped:d('encadrant_ped'),etab:d('etab'),dates:d('date_debut')&&d('date_fin')?`Du ${d('date_debut')} au ${d('date_fin')}`:d('duree'),annee:d('annee_univ')||d('annee')});
 if(on('remerciements'))sect(1,'rem','REMERCIEMENTS',()=>P('rm'),1);if(on('dedicace'))sect(1,'ded','DÉDICACE',()=>P('dd'),1);if(on('sommaire'))B.push({t:'toc',tk:'som',text:TT.som||'SOMMAIRE'});
 const ch1=()=>{sect(2,'ch1_1','1. Présentation générale',()=>{P('org_general');(r.photos||[]).forEach(p=>IMG(p.f,p.cap))});sect(2,'ch1_2','2. Historique',()=>P('org_history'));sect(2,'ch1_3','3. Missions et objectifs',()=>P('org_missions'));
  sect(2,'ch1_4','4. Organigramme',()=>{const f=IR[r.orgchart_img]||r.orgchart_img||orgFile(r);if(f)IMG(f,'Organigramme de '+(d('org_nom')||"l'organisme"))});
  sect(2,'ch1_5','5. Présentation des services',()=>(r.services||[]).forEach((s,i)=>{if((s.nom||'').trim())sect(3,`svc${i}h`,`5.${i+1} ${s.nom.trim()}`,()=>P('svc'+i))}));
  sect(2,'ch1_6','6. Fiche signalétique',()=>{const rows=[['Dénomination','org_nom'],["Type d'organisme",'org_type'],['Adresse','org_adresse'],['Ville','org_ville'],['Date de création','org_creation'],["Domaine d'activité",'org_domaine'],["Secteur d'activité",'org_secteur'],['Effectif','org_effectif'],['Site Internet','org_site']].filter(x=>d(x[1])).map(x=>[x[0],d(x[1])]);if(rows.length)B.push({t:'table',rows})})};
 const ch2=()=>{let n=0;(r.activities||[]).forEach((a,i)=>{if(!(a.titre||'').trim())return;n++;sect(2,'act'+i,`${n}. ${a.titre.trim()}`,()=>{ACT_PARTS.forEach(([c,t])=>sect(3,`act${i}_${c}`,t,()=>P(`act${i}_${c}`)));(a.photos||[]).forEach(p=>IMG(p.f,p.cap))})})};
 const ch3=()=>[['ap1','1. Découverte du milieu professionnel'],['ap2','2. Acquisition des compétences techniques'],['ap3','3. Développement des compétences personnelles'],['ap4','4. Gestion du temps et organisation'],['ap5','5. Difficultés rencontrées et solutions']].forEach(([k,t])=>sect(2,'ch3_'+k,t,()=>P(k)));
 const chap={ch1:["PRÉSENTATION DE L'ORGANISME D'ACCUEIL",ch1],ch2:['TRAVAUX EFFECTUÉS DURANT LE STAGE',ch2],ch3:['APPORTS ET BÉNÉFICES DU STAGE',ch3]},rom=['I','II','III'];let cn=0;
 (r.order||ORDER).forEach(k=>{if(!on(k))return;if(k==='intro')sect(1,'intro','INTRODUCTION',()=>P('intro'),1);else if(k==='concl')sect(1,'concl','CONCLUSION GÉNÉRALE',()=>P('concl'),1);else if(chap[k]){sect(1,k,`CHAPITRE ${rom[cn]} – ${chap[k][0]}`,chap[k][1],1);cn++}});
 if(on('annexes')&&(r.annexes||[]).length)sect(1,'annexes','ANNEXES',()=>r.annexes.forEach((a,i)=>IMG(a.f,a.cap||`Annexe ${i+1}`)),1);return B}
// ---- IA (appel direct depuis le téléphone)
const cfgGet=()=>JSON.parse(localStorage.getItem('rp_cfg')||'{}');
function sysPrompt(r){return`Tu es un rédacteur spécialisé dans les rapports de stage académiques en français.\nRègles impératives :\n- Français formel, académique et administratif ; paragraphes cohérents ; pas de répétitions ni d'exagération.\n- Rédige à la première personne (« j'ai », « mon stage »).\n- L'auteur est ${fem(r)?'une étudiante : accorde tout au féminin':'un étudiant : accorde au masculin'}.\n- N'INVENTE JAMAIS de noms, dates, chiffres, statistiques, outils ou activités absents des informations fournies. Si une information manque, ne la mentionne pas.\n- Adapte le registre : ${ORG_STYLE[g(r,'org_type')]||'registre professionnel neutre'}.\n- Utilise une terminologie cohérente avec les informations fournies.\n- Réponds uniquement par le texte demandé : pas de titre, pas de markdown, pas de commentaire. Sépare les paragraphes par une ligne vide.`}
async function callAI(sys,user){const c=cfgGet(),p=c.provider||'openai',[b0,m0]=PROVIDERS[p]||['',''],base=(c.base||b0).replace(/\/$/,''),model=c.model||m0,E=m=>Object.assign(new Error(m),{status:502});
 if(!c.key)throw E('Aucune clé API configurée. Ouvrez « Paramètres » pour la renseigner.');if(!c.consent)throw E("Vous n'avez pas autorisé l'envoi de vos données au fournisseur IA (Paramètres).");if(!base||!model)throw E("Adresse de l'API ou modèle manquant dans les Paramètres.");
 const an=p==='anthropic',hd={'Content-Type':'application/json',...(an?{'x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:{Authorization:'Bearer '+c.key})},
 body=an?{model,max_tokens:2000,system:sys,messages:[{role:'user',content:user}]}:{model,temperature:.4,messages:[{role:'system',content:sys},{role:'user',content:user}]};
 let r;try{r=await _f(base+(an?'/messages':'/chat/completions'),{method:'POST',headers:hd,body:JSON.stringify(body)})}catch(e){throw E('Impossible de joindre le fournisseur IA. Vérifiez votre connexion Internet.')}
 if(!r.ok)throw E(`Le fournisseur IA a refusé la requête (code ${r.status}). Vérifiez la clé API et le modèle.`);const j=await r.json();try{return(an?j.content[0].text:j.choices[0].message.content).trim()}catch(e){throw E('Réponse inattendue du fournisseur IA.')}}
async function runAI(r,key,action,text){const[title,ins,notes,raw,ok]=spec(key,r);if(action==='generate'){if(!ok)return{missing:`Informations insuffisantes pour « ${title} » : complétez d'abord les champs correspondants, l'IA n'inventera rien.`};
 return{text:await callAI(sysPrompt(r),`${ins}\n\nINFORMATIONS FOURNIES PAR L'ÉTUDIANT (seule source autorisée) :\n${notes}`)}}
 if(!(text||'').trim())throw Object.assign(new Error("Aucun texte à traiter : générez ou saisissez d'abord le texte."),{status:502});
 return{text:await callAI(sysPrompt(r),`${ACTIONS[action]}\n\nTEXTE :\n${text}\n\nINFORMATIONS DE RÉFÉRENCE (ne rien ajouter qui n'y figure pas) :\n${notes}`)}}
// ---- exports
const II={};const imgInfo=u=>II[u]||(II[u]=new Promise(res=>{const i=new Image();i.onload=()=>res({w:i.naturalWidth,h:i.naturalHeight});i.src=u}));
const u8=u=>Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0));
async function toDocx(B,r){const D=window.docx,font=r.font||'Times New Roman',sz=(r.size||12)*2,[col,ctr]=TPL[r.template]||TPL.classique,AT=D.AlignmentType;const run=(t,o={})=>new D.TextRun({text:t,font,size:sz,...o});
 const par=(t,o={})=>new D.Paragraph({alignment:AT.JUSTIFIED,spacing:{line:360,after:120},children:[run(t)],...o}),cen=(t,s,bold,c)=>new D.Paragraph({alignment:AT.CENTER,spacing:{after:120},children:[new D.TextRun({text:t,font,size:s*2,bold,color:c})]});const K=[];
 for(const b of B){const t=b.t;
  if(t==='cover'){if(b.logo){const i=await imgInfo(b.logo);K.push(new D.Paragraph({alignment:AT.CENTER,children:[new D.ImageRun({data:u8(b.logo),transformation:{width:140,height:140*i.h/i.w}})]}))}
   K.push(cen('',12),cen('RAPPORT DE STAGE',30,true,col));if(b.title)K.push(cen(b.title,18,true));[['Réalisé par',b.nom],["Organisme d'accueil",b.org],['Encadrant professionnel',b.sup],['Encadrant pédagogique',b.ped],['Établissement de formation',b.etab],['Période du stage',b.dates],['Année scolaire',b.annee]].forEach(([l,v])=>{if(v)K.push(cen(l,11,false,'595959'),cen(v,14,true))})}
  else if(/^h[123]$/.test(t)){const n=+t[1];K.push(new D.Paragraph({heading:[0,D.HeadingLevel.HEADING_1,D.HeadingLevel.HEADING_2,D.HeadingLevel.HEADING_3][n],pageBreakBefore:!!b.pb||(n===1&&K.length>0&&0),alignment:n===1&&ctr?AT.CENTER:AT.LEFT,spacing:{before:240,after:160},keepNext:true,
   border:n===1?{bottom:{style:D.BorderStyle.SINGLE,size:12,color:col,space:4}}:undefined,children:[new D.TextRun({text:b.text,font,size:[0,40,30,26][n],bold:true,color:col})]}))}
  else if(t==='pb')K.push(new D.Paragraph({children:[new D.PageBreak()]}));
  else if(t==='toc'){K.push(new D.Paragraph({pageBreakBefore:true,alignment:ctr?AT.CENTER:AT.LEFT,children:[new D.TextRun({text:b.text,font,size:40,bold:true,color:col})]}),new D.TableOfContents('Sommaire',{hyperlink:true,headingStyleRange:'1-3'}))}
  else if(t==='p')b.text.split(/\n+/).filter(x=>x.trim()).forEach(l=>K.push(/^(- |• )/.test(l)?par(l.slice(2),{bullet:{level:0}}):par(l)));
  else if(t==='img'){const i=await imgInfo(b.url),w=Math.round(450*Math.min(Math.max(+b.w,20),100)/100);K.push(new D.Paragraph({alignment:{left:AT.LEFT,right:AT.RIGHT}[b.align]||AT.CENTER,keepNext:true,children:[new D.ImageRun({data:u8(b.url),transformation:{width:w,height:w*i.h/i.w}})]}),new D.Paragraph({alignment:AT.CENTER,spacing:{after:200},children:[run(b.cap,{italics:true,size:Math.max(sz-4,18)})]}))}
  else if(t==='table')K.push(new D.Table({width:{size:100,type:D.WidthType.PERCENTAGE},rows:b.rows.map(([l,v])=>new D.TableRow({children:[new D.TableCell({width:{size:35,type:D.WidthType.PERCENTAGE},children:[new D.Paragraph({children:[run(l,{bold:true})]})]}),new D.TableCell({width:{size:65,type:D.WidthType.PERCENTAGE},children:[new D.Paragraph({children:[run(v)]})]})]}))}),new D.Paragraph(''))}
 const doc=new D.Document({features:{updateFields:true},sections:[{properties:{titlePage:true,page:{size:{width:11906,height:16838},margin:{top:1417,right:1417,bottom:1417,left:1417}}},
  headers:{default:new D.Header({children:[new D.Paragraph({alignment:AT.RIGHT,children:[new D.TextRun({text:'Rapport de stage'+(g(r,'org_nom')?' – '+g(r,'org_nom'):''),font,size:18,italics:true,color:col})]})]})},
  footers:{default:new D.Footer({children:[new D.Paragraph({alignment:AT.CENTER,children:[new D.TextRun({children:[D.PageNumber.CURRENT],font,size:20})]})]})},children:K}]});return D.Packer.toBlob(doc)}
async function toPdf(B,r){const d=new window.jspdf.jsPDF({unit:'pt',format:'a4'}),M=71,PW=595.28,PH=841.89,W=PW-2*M,fn=['Arial','Calibri'].includes(r.font)?'helvetica':'times',sz=+r.size||12,[col,ctr]=TPL[r.template]||TPL.classique,rgb=[0,2,4].map(i=>parseInt(col.substr(i,2),16));let y=M,tocPage=0;const heads=[],clean=s=>String(s).replace(/[’‘]/g,"'");
 const np=()=>{d.addPage();y=M},need=h=>{if(y+h>PH-M)np()};
 const txt=(t,s,st,o={})=>{d.setFont(fn,st||'normal');d.setFontSize(s);d.setTextColor(...(o.c||[0,0,0]));const lh=s*(o.lh||1.5),L=d.splitTextToSize(clean(t),W-(o.ind||0));L.forEach((l,i)=>{need(lh);y+=lh;const last=i===L.length-1;
   if(o.ctr)d.text(l,PW/2,y-s*.3,{align:'center'});else if(o.just&&!last)d.text(l,M+(o.ind||0),y-s*.3,{align:'justify',maxWidth:W-(o.ind||0)});else d.text(l,M+(o.ind||0),y-s*.3)})};
 for(const b of B){const t=b.t;
  if(t==='cover'){if(b.logo){const i=await imgInfo(b.logo),h=140*i.h/i.w;d.addImage(b.logo,b.logo.includes('png')?'PNG':'JPEG',PW/2-70,y,140,h);y+=h+20}y+=30;txt('RAPPORT DE STAGE',30,'bold',{ctr:1,c:rgb,lh:1.3});y+=10;if(b.title){txt(b.title,18,'bold',{ctr:1});y+=20}
   [['Réalisé par',b.nom],["Organisme d'accueil",b.org],['Encadrant professionnel',b.sup],['Encadrant pédagogique',b.ped],['Établissement de formation',b.etab],['Période du stage',b.dates],['Année scolaire',b.annee]].forEach(([l,v])=>{if(v){txt(l,11,'normal',{ctr:1,c:[90,90,90],lh:1.3});txt(v,14,'bold',{ctr:1,lh:1.3});y+=8}})}
  else if(t==='h1'){if(b.pb)np();heads.push([b.text,1,d.getNumberOfPages()]);txt(b.text,20,'bold',{c:rgb,ctr:ctr,lh:1.3});d.setDrawColor(...rgb);d.setLineWidth(1.2);d.line(M,y+2,M+W,y+2);y+=16}
  else if(t==='h2'||t==='h3'){need(60);y+=8;if(t==='h2')heads.push([b.text,2,d.getNumberOfPages()]);txt(b.text,t==='h2'?15:13,'bold',{c:rgb,lh:1.3});y+=4}
  else if(t==='pb')np();
  else if(t==='toc'){np();tocPage=d.getNumberOfPages();txt(b.text,20,'bold',{c:rgb,ctr:ctr,lh:1.3});np()}
  else if(t==='p')b.text.split(/\n+/).filter(x=>x.trim()).forEach(l=>{const bl=/^(- |• )/.test(l);txt((bl?'• ':'')+(bl?l.slice(2):l),sz,'normal',{just:1,ind:bl?14:0});y+=6});
  else if(t==='img'){const i=await imgInfo(b.url);let w=W*Math.min(Math.max(+b.w,20),100)/100,h=w*i.h/i.w;if(h>420){h=420;w=h*i.w/i.h}need(h+40);const x={left:M,right:M+W-w}[b.align]??M+(W-w)/2;d.addImage(b.url,b.url.includes('png')?'PNG':'JPEG',x,y,w,h);y+=h+4;txt(b.cap,sz-2,'italic',{ctr:1,lh:1.3});y+=8}
  else if(t==='table')b.rows.forEach(([l,v])=>{const lines=d.splitTextToSize(clean(v),W*.62).length,h=Math.max(1,lines)*sz*1.3+8;need(h);d.setDrawColor(150);d.rect(M,y,W*.35,h);d.rect(M+W*.35,y,W*.65,h);d.setFont(fn,'bold');d.setFontSize(sz);d.text(clean(l),M+5,y+sz+2,{maxWidth:W*.33});d.setFont(fn,'normal');d.text(clean(v),M+W*.35+5,y+sz+2,{maxWidth:W*.62});y+=h})}
 if(tocPage){d.setPage(tocPage);y=M+50;heads.slice(0,34).forEach(([x,l,p])=>{d.setFont(fn,l===1?'bold':'normal');d.setFontSize(sz-(l===2));d.setTextColor(0);const yy=y+(l===1?4:0);d.text(clean(x).slice(0,70),M+(l===2?18:0),yy);d.text(String(p),M+W,yy,{align:'right'});y+=sz*1.5+(l===1?4:0)})}
 const n=d.getNumberOfPages();for(let i=2;i<=n;i++){d.setPage(i);d.setFont(fn,'normal');d.setFontSize(9);d.setTextColor(0);d.text(String(i),PW/2,PH-40,{align:'center'});d.setTextColor(...rgb);d.setFont(fn,'italic');d.text(clean('Rapport de stage'+(g(r,'org_nom')?' – '+g(r,'org_nom'):'')),PW-M,40,{align:'right'})}
 return d.output('blob')}
// ---- « serveur » local : remplace les appels /api
const _f=window.fetch.bind(window);const J_=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
const NR=(name,tpl)=>({name,status:'en cours',template:tpl||'classique',font:'Times New Roman',size:12,d:{},org:[],services:[],activities:[],texts:{},titles:{},sections:{},order:[...ORDER],photos:[],annexes:[],logo:'',orgchart_img:'',imgopts:{},imgrep:{},pbs:[]});
const ins=async o=>{o=JSON.parse(JSON.stringify(o));delete o.id;o._u=Date.now()/1000;o.id=await dbPut('reports',o);return o};
async function shrink(file){if(!file.type.startsWith('image/'))return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file)});
 const bm=await createImageBitmap(file),k=Math.min(1,1400/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=bm.width*k;c.height=bm.height*k;const x=c.getContext('2d');if(file.type!=='image/png'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(bm,0,0,c.width,c.height);return c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.85)}
window.fetch=async(u,o={})=>{if(!String(u).startsWith('/api/'))return _f(u,o);const m=(o.method||'GET').toUpperCase();let b=o.body;if(typeof b==='string')b=JSON.parse(b);
 try{let x;
  if(u==='/api/reports'){if(m==='GET')return J_((await dbAll('reports')).sort((a,c)=>c._u-a._u).map(r=>({id:r.id,name:r.name,status:r.status,updated:r._u,progress:progress(r)})));return J_(await ins(NR((b.name||'Nouveau rapport').trim(),b.template)))}
  if(u==='/api/example')return J_(await ins(EXAMPLE));
  if(x=u.match(/^\/api\/reports\/(\d+)(\/duplicate)?$/)){const id=+x[1];if(m==='GET'){const r=await dbGet('reports',id);return r?J_(r):J_({error:'Introuvable'},404)}
   if(m==='PUT'){b.id=id;b._u=Date.now()/1000;await dbPut('reports',b);return J_({ok:1})}if(m==='DELETE'){await dbDel('reports',id);return J_({ok:1})}
   if(x[2]){const r=await dbGet('reports',id);r.name+=' (copie)';r.status='en cours';return J_(await ins(r))}}
  if(u==='/api/settings'){if(m==='GET'){const c=cfgGet(),k=c.key||'';delete c.key;return J_({...c,has_key:!!k,masked:k?'••••••••'+k.slice(-4):''})}const old=cfgGet();localStorage.setItem('rp_cfg',JSON.stringify({provider:b.provider,model:b.model,base:b.base,consent:!!b.consent,key:(b.key||'').trim()||old.key||''}));return J_({ok:1})}
  if(u==='/api/ai/test'){await callAI('Réponds uniquement par OK.','Test de connexion.');return J_({ok:1})}
  if(u==='/api/ai')return J_(await runAI(b.report,b.key,b.action||'generate',b.text||''));
  if(u==='/api/keys')return J_({keys:allKeys(b)});
  if(u==='/api/preview')return J_({blocks:blocks(b)});
  if(u==='/api/orgchart'){const f=orgFile(b);return J_({url:f?FC[f]:''})}
  if(u==='/api/upload'){const f=b.get('file'),ext=(f.name.split('.').pop()||'').toLowerCase(),kind={png:'image',jpg:'image',jpeg:'image',gif:'image',webp:'image',pdf:'pdf',docx:'word'}[ext];
   if(!kind)return J_({error:'Type de fichier non autorisé. Formats acceptés : images, PDF, Word (.docx).'},400);const data=await shrink(f),name='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+'.'+ext;
   try{const id=await dbPut('files',{name,orig:f.name,kind,folder:b.get('folder')||'Général',created:Date.now()/1000,data});FC[name]=data;return J_({id,name,orig:f.name,kind,url:data})}catch(e){return J_({error:"Stockage plein sur l'appareil."},507)}}
  if(u==='/api/library')return J_((await dbAll('files')).map(({data,...f})=>f).sort((a,c)=>a.folder.localeCompare(c.folder)));
  if(x=u.match(/^\/api\/library\/(\d+)(\/analyze)?$/)){if(x[2])return J_({error:"L'analyse de documents n'est disponible que dans la version PC."},501);const f=await dbGet('files',+x[1]);if(f)delete FC[f.name];await dbDel('files',+x[1]);return J_({ok:1})}
  if(x=u.match(/^\/api\/export\/(docx|pdf)$/)){await Promise.all(Object.values(b.imgrep||{}).map(()=>0));const B=blocks(b);const bl=x[1]==='docx'?await toDocx(B,b):await toPdf(B,b);return new Response(bl)}
  return J_({error:'Route inconnue'},404)}catch(e){return J_({error:e.message||String(e)},e.status||500)}};
