import{initializeApp}from'firebase/app';
import*as AU from'firebase/auth';
import*as FS from'firebase/firestore';
const fbApp=initializeApp({apiKey:"AIzaSyBxsICPtcm7mWrEeXp8zqgbskfltysWzDE",authDomain:"carnet-cuisine-2ce0e.firebaseapp.com",projectId:"carnet-cuisine-2ce0e",storageBucket:"carnet-cuisine-2ce0e.firebasestorage.app",messagingSenderId:"2238458640",appId:"1:2238458640:web:838ce80bc49db4d6e35395"});
const db=FS.initializeFirestore(fbApp,{localCache:FS.persistentLocalCache()});
const auth=AU.getAuth(fbApp);

const $=s=>document.querySelector(s),p2=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mon=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const DJ=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const MO=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const CATS=['Petit-déj','Apéritif','Entrée','Plat','Dessert','Goûter','Boissons','Sauce','Condiments','Autre'],TAGS=['Sans gluten','Sans lactose','Végétarien','Végan'];
let S={recipes:[],plan:{},extra:[],checked:{},aisle:{}};
const save=()=>push();
const CV={kg:['g',1000],l:['ml',1000],cl:['ml',10]};
function parse(t){return t.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l|càs|càc)?\s+(.+)$/i);if(!m)return{q:null,u:'',n:l};let q=parseFloat(m[1].replace(',','.')),u=(m[2]||'').toLowerCase();if(CV[u]){q*=CV[u][1];u=CV[u][0]}return{q,u,n:m[3].trim()}})}
const fq=(q,u)=>fq0(q,u).replace('.',',');const fq0=(q,u)=>{if(q==null)return'';if(u==='g'&&q>=1000)return+(q/1000).toFixed(2)+' kg';if(u==='ml'&&q>=1000)return+(q/1000).toFixed(2)+' l';return+q.toFixed(2)+(u?' '+pl(q,u):'')};
const fi=(i,f=1)=>jn(i.q==null?null:i.q*f,i.u,i.n);
let pimg='';const pvh=()=>pimg?`<img class="hero" src="${pimg}" alt="Photo du plat">`:'';
function shrink(f,cb){const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.72))};im.src=fr.result};fr.readAsDataURL(f)}
const UN=['g','kg','ml','cl','l','càs','càc','pincée','tranche','verre','branche','feuille','goutte'];
const DEU=['pincée','tranche','verre','branche','feuille','goutte'];
const pl=(q,u)=>q>1&&DEU.includes(u)?u+'s':u;
const jn=(q,u,n)=>q==null?n:fq(q,u)+' '+(u&&DEU.includes(u)?(/^[aeiouyhàâéèêîôûœ]/i.test(n)?'d’':'de '):'')+n;
const irow=i=>`<div class="ir"><input class="in" value="${esc(i?i.n:'')}" placeholder="Ingrédient"><i class="sep"></i><input class="iq" inputmode="decimal" value="${i&&i.q!=null?+i.q.toFixed(2):''}" placeholder="Qté" aria-label="Quantité"><select class="iu" aria-label="Unité"><option value="">—</option>${UN.map(u=>`<option${i&&i.u===u?' selected':''}>${u}</option>`).join('')}</select></div>`;
const lnk=v=>{v=v.trim();if(!v)return'';if(!/^https?:\/\//i.test(v))v='https://'+v;try{const u=new URL(v);return /^https?:$/.test(u.protocol)?u.href:''}catch(e){return''}};
const lbl=u=>{let h='';try{h=new URL(u).hostname}catch(e){}return /instagram/.test(h)?'Voir la vidéo sur Instagram':/tiktok/.test(h)?'Voir la vidéo sur TikTok':/youtu/.test(h)?'Voir la vidéo sur YouTube':'Ouvrir le lien'};
const lkH=r=>r.url?`<p><a class="lk" href="${esc(r.url)}" target="_blank" rel="noopener">▶ ${lbl(r.url)}</a></p>`:'';
const stepsOf=r=>Array.isArray(r.steps)?r.steps:String(r.steps||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);
const srow=x=>`<div class="sr">${x&&typeof x==='object'?`<input class="ist" placeholder="Titre (ex. Pâte à pizza)" value="${esc(x.t||'')}">`:`<textarea class="is" rows="2" placeholder="Décrivez l’étape">${esc(x||'')}</textarea>`}<span class="mv"><button type="button" data-act="up" aria-label="Monter">▲</button><button type="button" data-act="dn" aria-label="Descendre">▼</button></span></div>`;
const stp=r=>{const a=stepsOf(r);if(!a.length)return'';let n=0;return '<h4>Préparation</h4>'+a.map(s=>typeof s==='object'?(n=0,`<h3 class="stt">${esc(s.t)}</h3>`):`<p class="st"><b>Étape ${++n}&nbsp;:</b> ${esc(s)}</p>`).join('')};
const pe=x=>typeof x==='string'?{id:x}:x;
const slot=(d,s)=>(S.plan[d]&&S.plan[d][s])||[];
const addPlan=(d,s,id,n)=>{S.plan[d]=S.plan[d]||{midi:[],soir:[]};(S.plan[d][s]=S.plan[d][s]||[]).push({id,n});save()};
/* Courses : repas d'aujourd'hui à dimanche */
function shop(){const t=new Date(),a=iso(t),e=ce||iso(addD(t,7)),M={};for(const d in S.plan){if(d<a||d>e)continue;for(const s of['midi','soir','autre'])for(const x of S.plan[d][s]||[]){const e=pe(x),r=S.recipes.find(y=>y.id===e.id);if(!r)continue;const f=(e.n||r.por)/r.por;for(const i of r.ing){const k=norm(i.n)+'|'+i.u,o=M[k]=M[k]||{k,n:i.n,u:i.u,q:null};if(i.q!=null)o.q=(o.q||0)+i.q*f}}}return Object.values(M).sort((x,y)=>x.n.localeCompare(y.n,'fr'))}
let px=0,dId='',rc={},ce='',tab='rec',F={c:'',t:[]},open=null,dc=null,wk=0,q='';
const chip=(a,l,on,n)=>`<button class="chip${on?' on':''}${n===0?' off':''}" data-act="${a}" data-v="${esc(l)}">${esc(l)}${n==null?'':` <small>${n}</small>`}</button>`;
const cardFull=r=>{const o=open===r.id;return `<article class="card"><div class="hd" data-act="tog" data-id="${r.id}">${r.img?`<img class="th" src="${r.img}" alt="">`:''}<div style="flex:1"><h3>${esc(r.name)}</h3><small class="mut">${esc(r.cat)}, pour ${r.por} pers.</small><div>${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div></div><span>${o?'▴':'▾'}</span></div>${o?`<div class="bd"><h4>Ingrédients</h4><ul>${r.ing.map(i=>`<li>${esc(fi(i))}</li>`).join('')}</ul>${stp(r)}${lkH(r)}<button class="btn" data-act="plan" data-id="${r.id}">Ajouter au planning</button></div>`:''}</article>`};
const card=(r,full)=>{if(full)return cardFull(r);const o=open===r.id;return `<article class="card"><div class="hd">${r.img?`<img class="th" data-act="det" data-id="${r.id}" src="${r.img}" alt="">`:''}<div class="tt" data-act="det" data-id="${r.id}"><h3>${esc(r.name)}</h3><small class="mut">${esc(r.cat)}, pour ${r.por} pers.</small><div>${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div></div><button class="arr" data-act="tog" data-id="${r.id}" aria-label="${o?'Replier':'Dérouler'}">${o?'▴':'▾'}</button></div>${o?`<div class="bd"><h4>Ingrédients</h4><ul>${r.ing.map(i=>`<li>${esc(fi(i))}</li>`).join('')}</ul><button class="btn" data-act="plan" data-id="${r.id}">Ajouter au planning</button></div>`:''}</article>`};
const sresOld=()=>{if(!q.trim())return'<p class="mut">Tapez un ingrédient pour voir les recettes qui le contiennent.</p>';const n=norm(q.trim()),L=S.recipes.filter(r=>r.ing.some(i=>norm(i.n).includes(n)));return L.map(r=>card(r,1)).join('')||'<p class="mut">Aucune recette avec cet ingrédient.</p>'};
const V={
rec(){const D=S.recipes.filter(r=>F.t.every(x=>r.tags.includes(x))),L=D.filter(r=>!F.c||r.cat===F.c);return `<h1>Nos recettes</h1><p class="fl">Régime</p><div class="chips">${TAGS.map(c=>chip('ft',c,F.t.includes(c))).join('')}</div><p class="fl">Type de plat</p><div class="chips">${CATS.map(c=>chip('fc',c,F.c===c,D.filter(r=>r.cat===c).length)).join('')}</div>${L.map(r=>card(r)).join('')||'<p class="mut">Aucune recette ne correspond. Ajoutez-en une ou changez les filtres.</p>'}<button class="btn fab" data-act="add">+ Nouvelle recette</button>`},
plan(){const m=addD(mon(new Date()),wk*7),e=addD(m,6),td=iso(new Date());return `<h1>Planning</h1><div class="wk"><button class="btn ghost" data-act="wk" data-v="-1" aria-label="Semaine précédente">‹</button><b>${m.getDate()} ${MO[m.getMonth()]} au ${e.getDate()} ${MO[e.getMonth()]}</b><button class="btn ghost" data-act="wk" data-v="1" aria-label="Semaine suivante">›</button></div>`+DJ.map((n,i)=>{const d=addD(m,i),k=iso(d);return `<section class="day${k===td?' today':''}"><h3>${n} ${d.getDate()}</h3>`+['midi','soir','autre'].map(s=>`<div class="slot"><span class="sl">${{midi:'Midi',soir:'Soir',autre:'Autre'}[s]}</span><div class="sv">${slot(k,s).map((x,j)=>{const e=pe(x),r=S.recipes.find(y=>y.id===e.id);return `<span class="pill">${r&&r.img?`<img class="pt" src="${r.img}" alt="">`:''}${r?esc(r.name)+' <small>'+(e.n||r.por)+' pers.</small>':'(recette supprimée)'}<button data-act="rm" data-d="${k}" data-s="${s}" data-j="${j}" aria-label="Retirer">×</button></span>`}).join('')}<button class="add" data-act="pick" data-d="${k}" data-s="${s}" aria-label="Ajouter une recette">+</button></div></div>`).join('')+'</section>'}).join('')},
cour(){const w=iso(mon(new Date())),L=shop().map(o=>({key:w+'|'+o.k,label:(o.q!=null?fq(o.q,o.u)+' ':'')+o.n})).map(o=>({...o,d:!!S.checked[o.key]})).sort((a,b)=>a.d-b.d),X=[...S.extra].sort((a,b)=>a.d-b.d);
return `<h1>Courses</h1><label>Afficher les repas jusqu’au<input type="date" id="ce" value="${ce||iso(addD(new Date(),7))}" min="${iso(new Date())}"></label><h2>Pour les repas</h2>${L.map(o=>`<div class="it${o.d?' done':''}" data-act="chk" data-k="${esc(o.key)}"><span class="bx">${o.d?'✓':''}</span><span>${esc(o.label)}</span></div>`).join('')||'<p class="mut">Rien sur cette période. Ajoutez des recettes au planning.</p>'}<h2>Autres articles</h2>${X.map(o=>`<div class="it${o.d?' done':''}" data-act="chkx" data-id="${o.id}"><span class="bx">${o.d?'✓':''}</span><span>${esc(o.t)}</span><button class="x" data-act="delx" data-id="${o.id}" aria-label="Supprimer">×</button></div>`).join('')||'<p class="mut">Hygiène, entretien… ajoutez ce qu’il vous faut.</p>'}<div class="add2"><input id="nx" placeholder="Ajouter un article (ex. liquide vaisselle)"><button class="btn" data-act="addx">Ajouter</button></div><button class="btn ghost" data-act="unchk">Tout décocher</button><button class="btn ghost" data-act="clrx">Retirer les articles cochés</button>`},
srch(){return `<h1>Recherche</h1><input id="sq" type="search" placeholder="Un ingrédient (ex. courgette)" value="${esc(q)}" autocomplete="off"><div id="sr">${sres()}</div>`}};
/* Rayons : dictionnaire de mots-clés, le mot le plus précis l'emporte */
const AIS=['À classer','Fruits et légumes','Boulangerie','Boucherie / Charcuterie','Poissonnerie','Frais','Épicerie sèche','Boissons','Hygiène / Entretien','Surgelé'];
const DI={'Fruits et légumes':'tomate,courgette,aubergine,poivron,oignon,echalote,ail,carotte,pomme de terre,patate douce,pomme,poire,banane,citron,orange,clementine,mandarine,fraise,framboise,myrtille,raisin,avocat,mangue,ananas,kiwi,peche,abricot,cerise,melon,salade,laitue,roquette,epinard,mache,champignon,poireau,chou,chou fleur,brocoli,haricot vert,concombre,radis,betterave,navet,celeri,fenouil,courge,potiron,butternut,gingembre,persil,coriandre,basilic,menthe,ciboulette,thym,romarin,asperge,endive,piment,legume,fruit,petit pois',
'Boulangerie':'pain,baguette,brioche,croissant,pain de mie,pain burger,naan',
'Boucherie / Charcuterie':'poulet,boeuf,veau,porc,agneau,canard,dinde,lapin,steak,viande,saucisse,merguez,jambon,lardon,bacon,chorizo,saucisson,rillette,boudin,escalope,magret,gigot,cuisse,charcuterie,roti,viande hachee',
'Poissonnerie':'saumon,thon,cabillaud,colin,merlu,dorade,truite,sardine,crevette,gambas,moule,huitre,calamar,poisson,saint jacques,crabe,lieu,sole,maquereau,lotte',
'Frais':'lait,creme,beurre,fromage,gruyere,emmental,mozzarella,parmesan,comte,chevre,feta,ricotta,mascarpone,yaourt,oeuf,creme fraiche,fromage blanc,skyr,tofu,pate feuilletee,pate brisee,pate sablee,pate a pizza,houmous,surimi,camembert,margarine,gnocchi',
'Épicerie sèche':'farine,sucre,sel,poivre,huile,vinaigre,riz,pate,spaghetti,penne,tagliatelle,macaroni,semoule,couscous,quinoa,boulgour,lentille,pois chiche,haricot rouge,haricot blanc,concentre de tomate,coulis,tomate pelee,sauce tomate,lait de coco,creme de coco,pate de curry,curry,epice,paprika,cumin,cannelle,muscade,origan,bouillon,levure,bicarbonate,chocolat,cacao,miel,confiture,cereale,muesli,flocon d avoine,biscuit,chapelure,moutarde,mayonnaise,ketchup,sauce soja,sauce,amande,noix,noisette,cacahuete,pignon,raisin sec,fruit sec,datte,maizena,fecule,vanille,sucre glace,the,cafe,tisane,chips,olive,cornichon,compote,curcuma,+en boite,+boite,+conserve',
'Boissons':'jus,soda,biere,vin,cidre,limonade,coca,champagne,eau minerale,eau gazeuse,boisson',
'Hygiène / Entretien':'savon,shampoing,dentifrice,papier toilette,essuie tout,sopalin,liquide vaisselle,lessive,adoucissant,eponge,sac poubelle,nettoyant,deodorant,coton,mouchoir,brosse a dent,gel douche,javel,film alimentaire,papier alu,papier cuisson,produit,lingette,serviette',
'Surgelé':'+surgele,+congele,glace,glacon'};
const tk=s=>norm(s).replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(w=>w.replace(/[sx]$/,''));
const KW=[];for(const a in DI)DI[a].split(',').forEach(k=>{let b=0;if(k[0]==='+'){b=100;k=k.slice(1)}const t=tk(k).join(' ');KW.push([a,' '+t+' ',t.length+b])});
const guess=n=>{const t=' '+tk(n).join(' ')+' ';let r='À classer',m=0;for(const[a,k,s]of KW)if(t.includes(k)&&s>m){r=a;m=s}return r};
const ay=n=>S.aisle[norm(n)]||guess(n),dfx=v=>{const g=guess(v);return g==='À classer'?'Hygiène / Entretien':g};
V.cour=()=>{let hn=0;const w=iso(mon(new Date())),G={};AIS.forEach(a=>G[a]=[]);
shop().forEach(o=>{const k=w+'|'+o.k;if(S.checked[k]===2){hn++;return}(G[ay(o.n)]||G['À classer']).push({act:'chk',a:`data-k="${esc(k)}"`,d:!!S.checked[k],t:jn(o.q,o.u,o.n),n:o.n,id:'',hk:k})});
S.extra.forEach(o=>G[G[o.a]?o.a:dfx(o.t)].push({act:'chkx',a:`data-id="${o.id}"`,d:!!o.d,t:o.t,n:o.t,id:o.id,q:o.q||1}));
const row=o=>`<div class="it${o.d?' done':''}" data-act="${o.act}" ${o.a}><span class="bx">${o.d?'✓':''}</span><span>${esc(o.t)}</span><span class="acs">${o.id?`<span class="qt"><button data-act="qp" data-id="${o.id}" aria-label="Augmenter">+</button><b>${o.q}</b><button data-act="qm" data-id="${o.id}" aria-label="Diminuer">−</button></span>`:''}<button class="x" data-act="ray" data-n="${esc(o.n)}" data-id="${o.id}" aria-label="Changer de rayon">✎</button>${o.id?`<button class="x" data-act="delx" data-id="${o.id}" aria-label="Supprimer">×</button>`:`<button class="x" data-act="hid" data-k="${esc(o.hk)}" aria-label="Retirer de la liste">×</button>`}</span></div>`;
const body=AIS.filter(a=>G[a].length).map(a=>`<h3 class="ay">${a}</h3>${a==='À classer'?'<p class="mut">Touchez ✎ pour choisir le rayon : il sera retenu pour la suite.</p>':''}${G[a].sort((x,y)=>x.d-y.d||x.t.localeCompare(y.t,'fr')).map(row).join('')}`).join('')||'<p class="mut">Rien sur cette période. Ajoutez des recettes au planning.</p>';
return `<h1>Courses</h1><label>Afficher les repas jusqu’au<input type="date" id="ce" value="${ce||iso(addD(new Date(),7))}" min="${iso(new Date())}"></label>${body}<h3 class="ay">Ajouter un article</h3><input id="nx" placeholder="Ex. liquide vaisselle"><div class="add2"><select id="nr" aria-label="Rayon"><option value="">Rayon : automatique</option>${AIS.map(a=>`<option>${a}</option>`).join('')}</select><button class="btn" data-act="addx">Ajouter</button></div>${hn?`<button class="btn ghost" data-act="unhide">Remettre les articles retirés (${hn})</button>`:''}<button class="btn ghost" data-act="unchk">Tout décocher</button><button class="btn ghost" data-act="clrx">Retirer les articles cochés</button>`};
let qs=[],SF=[];
const nz=s=>norm(s).replace(/œ/g,'oe');
const scH=()=>qs.map((x,i)=>`<button class="chip on" data-act="srm" data-i="${i}">${esc(x)} ×</button>`).join('');
const sfH=()=>TAGS.map(c=>chip('sft',c,SF.includes(c))).join('');
const sres=()=>{const T=[...qs,q.trim()].filter(Boolean).map(x=>nz(x).replace(/s$/,''));if(!T.length&&!SF.length)return'<p class="mut">Tapez un ou plusieurs ingrédients : seules les recettes qui les contiennent tous s’affichent.</p>';const L=S.recipes.filter(r=>T.every(n=>r.ing.some(i=>nz(i.n).includes(n)))&&SF.every(x=>r.tags.includes(x)));return L.map(r=>card(r,1)).join('')||'<p class="mut">Aucune recette ne correspond.</p>'};
const supd=()=>{$('#sc').innerHTML=scH();$('#sf').innerHTML=sfH();$('#sr').innerHTML=sres()};
const sinp=el=>{let v=el.value;if(/[,;]/.test(v)){const p=v.split(/[,;]/);qs.push(...p.slice(0,-1).map(x=>x.trim()).filter(Boolean));v=p[p.length-1].trimStart();el.value=v}q=v;supd()};
V.srch=()=>`<h1>Recherche</h1><div class="add2"><input id="sq" type="search" placeholder="Un ingrédient (ex. farine)" value="${esc(q)}" autocomplete="off"><button class="btn" data-act="sadd">Ajouter</button></div><div class="chips" id="sc">${scH()}</div><p class="fl">Régime</p><div class="chips" id="sf">${sfH()}</div><div id="sr">${sres()}</div>`;
const TB=[['rec','📖','Recettes'],['plan','📅','Planning'],['cour','🛒','Courses'],['srch','🔍','Recherche']];
function render(){$('#v').innerHTML=V[tab]();$('#nav').innerHTML=TB.map(([k,i,l])=>`<button data-act="tab" data-v="${k}" class="${tab===k?'on':''}"><b>${i}</b>${l}</button>`).join('')}
const mo=(h,c='')=>{$('#m').innerHTML=`<div class="sheet ${c}">${h}</div>`;$('#m').hidden=false},cl=()=>{dc=null;dId='';$('#m').hidden=true;$('#m').innerHTML=''};
let tm;const toast=s=>{const t=$('#t');t.textContent=s;t.hidden=false;clearTimeout(tm);tm=setTimeout(()=>t.hidden=true,1800)};
function form(r){r=r||{name:'',cat:'Plat',tags:[],por:2,ing:[],steps:''};pimg=r.img||'';mo(`<h2>${r.id?'Modifier la recette':'Nouvelle recette'}</h2><label>Nom<input id="fn" value="${esc(r.name)}"></label><div id="pv">${pvh()}</div><div style="margin-bottom:14px"><label class="btn ghost">Ajouter ou changer la photo<input type="file" id="pf" accept="image/*" hidden></label><button type="button" class="btn ghost" data-act="nophoto">Retirer la photo</button></div><label>Catégorie<select id="fc2">${CATS.map(c=>`<option${c===r.cat?' selected':''}>${c}</option>`).join('')}</select></label><div class="chips">${TAGS.map(t=>`<label class="chip"><input type="checkbox" name="tg" value="${t}"${r.tags.includes(t)?' checked':''}>${t}</label>`).join('')}</div><label>Nombre de personnes<input id="fp" type="number" min="1" value="${r.por}"></label><label>Lien de la vidéo (Instagram, TikTok…)<input id="fu" type="url" inputmode="url" placeholder="https://" autocapitalize="off" value="${esc(r.url||'')}"></label><label>Ingrédients (nom, quantité, unité)</label><div class="ig">${(()=>{let b=5;while(b<r.ing.length)b+=6;return Array.from({length:b},(_,k)=>irow(r.ing[k])).join('')})()}<button type="button" class="btn ghost" data-act="moreI">+ Ajouter des ingrédients</button></div><label>Préparation (une case par étape)</label><div class="sg">${(()=>{const a=stepsOf(r),b=Math.max(1,a.length);return Array.from({length:b},(_,i)=>srow(a[i])).join('')})()}<div class="sb"><button type="button" class="btn ghost" data-act="moreS">+ Ajouter une étape</button><button type="button" class="btn ghost" data-act="moreT">+ Ajouter un titre</button></div></div><button class="btn" data-act="saveR" data-id="${r.id||''}">Enregistrer</button><button class="btn ghost" data-act="close">Annuler</button>`)}
const planDlg=id=>mo(`<h2>Ajouter au planning</h2><label>Jour<input type="date" id="pd" value="${iso(new Date())}"></label><label>Repas<select id="ps"><option value="midi">Midi</option><option value="soir">Soir</option><option value="autre">Autre</option></select></label><label>Nombre de personnes<input id="pn" type="number" min="1" value="${dId===id?px:((S.recipes.find(x=>x.id===id)||{}).por||2)}"></label><button class="btn" data-act="doPlan" data-id="${id}">Ajouter</button><button class="btn ghost" data-act="close">Annuler</button>`);
const detail=id=>{const r=S.recipes.find(x=>x.id===id);if(!r)return;if(dId!==id){dId=id;px=r.por}mo(`<button class="btn ghost" data-act="close">‹ Retour</button>${r.img?`<img class="hero" src="${r.img}" alt="">`:''}<h2>${esc(r.name)}</h2><small class="mut">${esc(r.cat)}, pour ${r.por} pers.</small><div>${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>${lkH(r)}<div class="pp"><span>Pour</span><button data-act="pp" aria-label="Augmenter le nombre de personnes">+</button><b>${px}</b><button data-act="pm" aria-label="Diminuer le nombre de personnes">−</button><span>personnes</span></div>${px!==r.por?`<small class="mut">Recette de base : ${r.por} pers.</small>`:''}<h4>Ingrédients</h4><ul>${r.ing.map(i=>`<li>${esc(fi(i,px/r.por))}</li>`).join('')}</ul>${stp(r)}<button class="btn" data-act="plan" data-id="${id}">Ajouter au planning</button><button class="btn ghost" data-act="edit" data-id="${id}">Modifier</button><button class="btn ghost" data-act="del" data-id="${id}">${dc===id?'Confirmer la suppression':'Supprimer'}</button>`,'full')};
const upd=()=>{const y=$('#m .sheet').scrollTop;detail(dId);$('#m .sheet').scrollTop=y};
const H={
det:t=>detail(t.dataset.id),
tab:t=>{tab=t.dataset.v;render();scrollTo(0,0)},
fc:t=>{F.c=F.c===t.dataset.v?'':t.dataset.v;render()},
ft:t=>{const v=t.dataset.v;F.t=F.t.includes(v)?F.t.filter(x=>x!==v):[...F.t,v];render()},
tog:t=>{open=open===t.dataset.id?null:t.dataset.id;dc=null;render()},
add:()=>form(),edit:t=>form(S.recipes.find(r=>r.id===t.dataset.id)),
del:t=>{const id=t.dataset.id;if(dc===id){S.recipes=S.recipes.filter(r=>r.id!==id);open=null;save();cl();render()}else{dc=id;$('#m').hidden?render():detail(id)}},
saveR:t=>{const n=$('#fn').value.trim();if(!n){$('#fn').focus();return}const id=t.dataset.id,o={id:id||uid(),name:n,cat:$('#fc2').value,tags:[...document.querySelectorAll('[name=tg]:checked')].map(x=>x.value),por:Math.max(1,+$('#fp').value||2),img:pimg,url:lnk($('#fu').value),ing:[...document.querySelectorAll('.ir')].map(e=>{const n=e.querySelector('.in').value.trim();let q=parseFloat(e.querySelector('.iq').value.replace(',','.')),u=e.querySelector('.iu').value;if(isNaN(q))q=null;if(q!=null&&CV[u]){q*=CV[u][1];u=CV[u][0]}return{n,q,u:q==null?'':u}}).filter(x=>x.n),steps:[...document.querySelectorAll('.sg .is,.sg .ist')].map(x=>x.classList.contains('ist')?{t:x.value.trim()}:x.value.trim()).filter(x=>typeof x==='object'?x.t:x)},i=S.recipes.findIndex(x=>x.id===id);i<0?S.recipes.unshift(o):S.recipes[i]=o;save();cl();render()},
ray:t=>{rc={n:t.dataset.n,id:t.dataset.id};mo(`<h2>Quel rayon ?</h2><p class="mut">${esc(rc.n)}</p>${AIS.map((a,i)=>`<button class="pr" data-act="setay" data-i="${i}">${a}</button>`).join('')}<button class="btn ghost" data-act="close">Annuler</button>`)},
setay:t=>{const a=AIS[+t.dataset.i];if(rc.id){const o=S.extra.find(x=>x.id===rc.id);if(o)o.a=a}else S.aisle[norm(rc.n)]=a;save();cl();render()},
sadd:()=>{const v=q.trim();if(v){qs.push(v);q='';$('#sq').value='';supd()}},
srm:t=>{qs.splice(+t.dataset.i,1);supd()},
sft:t=>{const v=t.dataset.v;SF=SF.includes(v)?SF.filter(x=>x!==v):[...SF,v];supd()},
qp:t=>{const o=S.extra.find(x=>x.id===t.dataset.id);if(o){o.q=(o.q||1)+1;save();render()}},
qm:t=>{const o=S.extra.find(x=>x.id===t.dataset.id);if(o){o.q=Math.max(1,(o.q||1)-1);save();render()}},
pp:()=>{px++;upd()},pm:()=>{px=Math.max(1,px-1);upd()},
hid:t=>{S.checked[t.dataset.k]=2;save();render()},
unhide:()=>{for(const k in S.checked)if(S.checked[k]===2)delete S.checked[k];save();render()},
notes:()=>showNotes(true),
nophoto:()=>{pimg='';$('#pv').innerHTML=pvh()},
moreS:()=>{const b=$('.sg .sb');b.insertAdjacentHTML('beforebegin',srow(''));b.previousElementSibling.querySelector('.is').focus()},
moreT:()=>{const b=$('.sg .sb');b.insertAdjacentHTML('beforebegin',srow({t:''}));b.previousElementSibling.querySelector('.ist').focus()},
up:t=>{const r=t.closest('.sr'),p=r.previousElementSibling;if(p){p.before(r);r.scrollIntoView({block:'nearest'})}},
dn:t=>{const r=t.closest('.sr'),n=r.nextElementSibling;if(n&&n.classList.contains('sr')){n.after(r);r.scrollIntoView({block:'nearest'})}},
moreI:t=>{for(let i=0;i<6;i++)t.insertAdjacentHTML('beforebegin',irow())},
close:cl,plan:t=>planDlg(t.dataset.id),
doPlan:t=>{const d=$('#pd').value;if(!d)return;const r=S.recipes.find(x=>x.id===t.dataset.id);addPlan(d,$('#ps').value,t.dataset.id,Math.max(1,+$('#pn').value||r.por));cl();render();toast('Ajouté au planning')},
pick:t=>{const{d,s}=t.dataset;mo(`<h2>Quelle recette ?</h2><label>Nombre de personnes (vide : celui de la recette)<input id="pn2" type="number" min="1" inputmode="numeric"></label>${[...S.recipes].sort((a,b)=>a.name.localeCompare(b.name,'fr')).map(r=>`<button class="pr" data-act="put" data-id="${r.id}" data-d="${d}" data-s="${s}">${r.img?`<img src="${r.img}" alt="">`:'<span class="pe"></span>'}${esc(r.name)}</button>`).join('')||'<p class="mut">Ajoutez d’abord une recette dans l’onglet Recettes.</p>'}<br><button class="btn ghost" data-act="close">Annuler</button>`)},
put:t=>{const r=S.recipes.find(x=>x.id===t.dataset.id);addPlan(t.dataset.d,t.dataset.s,t.dataset.id,Math.max(1,+$('#pn2').value||r.por));cl();render()},
rm:t=>{S.plan[t.dataset.d][t.dataset.s].splice(+t.dataset.j,1);save();render()},
wk:t=>{wk+=+t.dataset.v;render()},
chk:t=>{const k=t.dataset.k;S.checked[k]=!S.checked[k];save();render()},
chkx:t=>{const o=S.extra.find(x=>x.id===t.dataset.id);o.d=!o.d;save();render()},
delx:t=>{S.extra=S.extra.filter(x=>x.id!==t.dataset.id);save();render()},
addx:()=>{const v=$('#nx').value.trim();if(!v)return;S.extra.push({id:uid(),t:v,d:false,a:$('#nr').value||dfx(v)});save();render();$('#nx').focus()},
unchk:()=>{for(const k in S.checked)if(S.checked[k]!==2)delete S.checked[k];S.extra.forEach(x=>x.d=false);save();render()},
clrx:()=>{S.extra=S.extra.filter(x=>!x.d);for(const k in S.checked)if(S.checked[k]&&S.checked[k]!==2)S.checked[k]=2;save();render()}};
document.addEventListener('click',e=>{if(e.target.id==='m'){cl();return}const t=e.target.closest('[data-act]');if(t&&H[t.dataset.act]){e.stopPropagation();H[t.dataset.act](t)}});
document.addEventListener('input',e=>{if(e.target.id==='sq')sinp(e.target)});
document.addEventListener('change',e=>{if(e.target.id==='ce'){ce=e.target.value;render();return}if(e.target.id==='pf'&&e.target.files[0])shrink(e.target.files[0],d=>{pimg=d;$('#pv').innerHTML=pvh()})});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nx')H.addx();if(e.key==='Enter'&&e.target.id==='sq')H.sadd()});

/* ---- Synchronisation Firebase ---- */
let FOY=localStorage.getItem('foyer')||'',LIV=localStorage.getItem('livre')||FOY,dirty=false;
const mir={recipes:{},plan:{},extra:{},checked:{},aisle:{}};
const bs=c=>c==='recipes'?LIV:FOY,dref=(c,id)=>FS.doc(db,'foyers',bs(c),c,id),clean=o=>JSON.parse(JSON.stringify(o)),er=e=>toast('Synchro : '+(e.code||e.message));
function push(){if(!FOY)return;
const sync=(c,items)=>{const seen={};for(const[id,o]of items){const j=JSON.stringify(o);seen[id]=1;if(mir[c][id]!==j){mir[c][id]=j;FS.setDoc(dref(c,id),clean(o)).catch(er)}}for(const id in mir[c])if(!seen[id]){delete mir[c][id];FS.deleteDoc(dref(c,id)).catch(er)}};
sync('recipes',S.recipes.map(r=>[r.id,r]));sync('extra',S.extra.map(o=>[o.id,o]));
sync('plan',Object.entries(S.plan).filter(([d,v])=>['midi','soir','autre'].some(s=>(v[s]||[]).length)));
for(const m of['checked','aisle']){const cur=S[m],old=mir[m],p={};let ch=0;
for(const k in cur)if(cur[k]&&old[k]!==cur[k]){p[k]=cur[k];ch=1}
for(const k in old)if(!cur[k]){p[k]=FS.deleteField();ch=1}
if(ch){mir[m]=Object.fromEntries(Object.entries(cur).filter(e=>e[1]));FS.setDoc(dref('misc',m),{m:p},{merge:true}).catch(er)}}}
const busy=()=>{const a=document.activeElement;return a&&$('#v').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)};
const soft=()=>{if(busy())dirty=true;else render()};
document.addEventListener('focusout',()=>{if(dirty)setTimeout(()=>{if(!busy()){dirty=false;render()}},60)});
async function start(){try{await AU.signInAnonymously(auth)}catch(e){er(e)}
const col=c=>FS.collection(db,'foyers',bs(c),c),fill=(s,key,sortFn)=>{const a=[];mir[key]={};s.forEach(d=>{const o=d.data();a.push(o);mir[key][d.id]=JSON.stringify(o)});return a.sort(sortFn)};
const L={recipes:s=>{S.recipes=fill(s,'recipes',(a,b)=>b.id.localeCompare(a.id))},
extra:s=>{S.extra=fill(s,'extra',(a,b)=>a.id.localeCompare(b.id))},
plan:s=>{S.plan={};mir.plan={};s.forEach(d=>{const o=d.data();S.plan[d.id]=o;mir.plan[d.id]=JSON.stringify(o)})},
misc:s=>{S.checked={};S.aisle={};mir.checked={};mir.aisle={};s.forEach(d=>{if(d.id==='checked'||d.id==='aisle'){const o=d.data().m||{};S[d.id]={...o};mir[d.id]={...o}}})}};
for(const c in L)FS.onSnapshot(col(c),s=>{L[c](s);soft()},er)}
function setup(){$('#nav').innerHTML='';$('#v').innerHTML='<h1>Bienvenue</h1><p>Code du foyer : planning et liste de courses, partagés avec votre conjoint. C’est le même code sur vos deux téléphones.</p><input id="fcode" placeholder="Code du foyer" autocapitalize="off" autocomplete="off"><p>Code du livre de recettes (facultatif) : laissez vide pour garder les recettes avec votre foyer, ou saisissez le code d’une autre personne pour partager vos recettes avec elle.</p><input id="lcode" placeholder="Code du livre de recettes (facultatif)" autocapitalize="off" autocomplete="off"><button class="btn" data-act="fok">Valider</button><p class="mut">Premier téléphone ? Créez un code, notez-le, puis saisissez-le sur l’autre téléphone.</p><button class="btn ghost" data-act="fnew">Créer un nouveau code</button>'}
Object.assign(H,{fnew:()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);$('#fcode').value=[...a].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');toast('Notez bien ce code')},
fok:()=>{const cc=x=>x.trim().toLowerCase().replace(/[\/\s]/g,''),v=cc($('#fcode').value),l=cc($('#lcode').value);if(v.length<8||(l&&l.length<8)){toast('Code trop court (8 caractères minimum)');return}localStorage.setItem('foyer',v);l?localStorage.setItem('livre',l):localStorage.removeItem('livre');FOY=v;LIV=l||v;render();start();setTimeout(showNotes,800)},
code:()=>mo('<h2>Codes de partage</h2><p>Foyer (planning et courses), à saisir sur le téléphone de votre conjoint :</p><p><b style="font-size:20px;word-break:break-all">'+esc(FOY)+'</b></p><p>Livre de recettes, à donner à quelqu’un avec qui vous partagez vos recettes :</p><p><b style="font-size:20px;word-break:break-all">'+esc(LIV)+'</b></p><button class="btn ghost" data-act="reset">Changer de codes</button><button class="btn ghost" data-act="close">Fermer</button>'),
reset:()=>{localStorage.removeItem('foyer');localStorage.removeItem('livre');location.reload()}});
const r0=V.rec;V.rec=()=>r0()+'<button class="btn ghost" data-act="code">Codes de partage</button><button class="btn ghost" data-act="notes">Notes de mise à jour</button>';
/* ---- Notes de mise à jour ---- */
const NOTES=[{n:1,d:'2026-12-24',t:[
'Lien de la vidéo (Instagram, TikTok…) sur chaque recette, cliquable dans la fiche',
'Nouvelles catégories de recettes : Sauce, Condiments et Autre',
'Multiplicateur de personnes dans la fiche recette : les quantités se recalculent',
'Le nombre de personnes choisi s’affiche dans le planning et ajuste la liste de courses',
'Liste de courses : on peut retirer un ingrédient avec la croix, et le remettre ensuite',
'Correction du bouton « Retirer les articles cochés »',
'Nouvelles unités : tranche, verre, branche, feuille, goutte (pluriel et « de » automatiques)',
'Titres de section dans la préparation (ex. Pâte, Garniture)',
'Les étapes de préparation peuvent être réordonnées avec les flèches ▲ ▼',
'Nouveau logo pour l’application',
'Notes de mise à jour, consultables en bas de l’onglet Recettes']}];
const LOGO='<svg viewBox="0 0 512 512" width="72" height="72" aria-hidden="true"><rect width="512" height="512" rx="110" fill="#2f6b4f"/><path d="M96 226a160 190 0 0 0 320 0z" fill="#f3f6ef"/><rect x="76" y="196" width="360" height="38" rx="19" fill="#f3f6ef"/><g fill="none" stroke="#f2c230" stroke-width="14" stroke-linecap="round"><path d="M180 70q-26 28 0 56t0 56"/><path d="M256 70q-26 28 0 56t0 56"/><path d="M332 70q-26 28 0 56t0 56"/></g></svg>';
const dfmt=d=>new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lss=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const showNotes=all=>{const vu=+lsg('notesVu')||0,L=NOTES.filter(x=>all===true||x.n>vu);if(!L.length)return;lss('notesVu',NOTES[0].n);mo(`<div style="text-align:center;margin-bottom:6px">${LOGO}</div><h2 style="text-align:center">Notes de mise à jour</h2>${L.map(x=>`<h3 class="ay">${dfmt(x.d)}</h3><ul>${x.t.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join('')}<button class="btn" data-act="close">Fermer</button>`)};
render();FOY?start():setup();if(FOY)setTimeout(showNotes,500);
