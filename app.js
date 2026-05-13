const ALL_ESSENCES = ["Chêne","Hêtre","Frêne","Châtaignier","Tilleul","Peuplier","Érable sycomore","Érable champêtre","Tremble","Merisier","Érable plane","Bouleau","Charme","Douglas","Épicéa commun","Épicéa de Sitka","Sapin pectiné","Sapin de Vancouver","Pin sylvestre","Pin Laricio","Pin maritime"];
const DEFAULT_PROJECT_ESSENCES = ["Chêne","Châtaignier","Frêne"];
const QUALITES = ["déclassé","sec","chauffage","câblage","chablis volis","bordure","Gélif"];
const DIAMETRES = Array.from({length:19},(_,i)=>20+i*5);
const HAUTEURS = Array.from({length:17},(_,i)=>4+i);
const SUP_HAUTEURS = [2,3,4,5,6,7,8,9,10,12];
const DEFAULT_PRICES = {superieur:300,sciage:120,tete:35};
let state = JSON.parse(localStorage.getItem('cubageV4') || localStorage.getItem('cubageV3') || localStorage.getItem('cubageV2') || '{}');
state.trees ||= [];
state.settings ||= {headCoeff:1.5, prices:{}};
state.projectEssences ||= [...DEFAULT_PROJECT_ESSENCES];
ALL_ESSENCES.forEach(e=>state.settings.prices[e] ||= {...DEFAULT_PRICES});
let current = {essence:null, diametre:null, hauteur:null, qualite:null, hasSup:false, supHauteur:null};
let editIndex = null;
function save(){localStorage.setItem('cubageV4',JSON.stringify(state));}
function adrianII(d,h){const a=97,b=1,k=0; return Math.pow((a-b*h-k*d)/100,2)*Math.PI*d*d/40000*h;}
function adrianI(d,h){return Math.PI*d*d/40000*h;}
function euro(n){return (n||0).toLocaleString('fr-FR',{maximumFractionDigits:0});}
function m3(n){return (n||0).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2});}
function cleanSheetName(s){return String(s).replace(/[\\/?*\[\]:]/g,'-').slice(0,31);}
function xmlEscape(s){return String(s ?? '').replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[m]));}
function renderButtons(id, arr, key){const el=document.getElementById(id);el.innerHTML='';arr.forEach(v=>{const b=document.createElement('button');b.textContent=v;b.className=current[key]===v?'selected':'';b.onclick=()=>{current[key]= current[key]===v?null:v; if(key==='essence'&&v!=='Chêne'){current.hasSup=false;current.supHauteur=null;} render();};el.appendChild(b);});}
function renderEssences(){
  const el=document.getElementById('essences'); el.innerHTML='';
  state.projectEssences.forEach(e=>{const b=document.createElement('button');b.textContent=e;b.className=current.essence===e?'selected':'';b.onclick=()=>{current.essence=current.essence===e?null:e;if(e!=='Chêne'){current.hasSup=false;current.supHauteur=null;}render();};el.appendChild(b);});
  const blank=document.createElement('button'); blank.textContent='+'; blank.title='Ajouter une essence'; blank.className='blank'; blank.onclick=()=>toggleEssencePicker(true); el.appendChild(blank);
  fillEssenceSelect();
}
function fillEssenceSelect(){const s=document.getElementById('essenceSelect'); if(!s)return; const available=ALL_ESSENCES.filter(e=>!state.projectEssences.includes(e)); s.innerHTML=available.map(e=>`<option value="${xmlEscape(e)}">${xmlEscape(e)}</option>`).join('') || '<option value="">Toutes les essences sont déjà affichées</option>';}
function toggleEssencePicker(show){document.getElementById('essencePicker').className=show?'picker':'picker hidden';}
function confirmEssence(){const e=document.getElementById('essenceSelect').value; if(!e)return; if(!state.projectEssences.includes(e)) state.projectEssences.push(e); current.essence=e; toggleEssencePicker(false); save(); render();}
function renderQualites(){const el=document.getElementById('qualites');el.innerHTML='';QUALITES.forEach(q=>{const b=document.createElement('button');b.textContent=q;b.className=current.qualite===q?'selected':'';b.onclick=()=>{current.qualite=current.qualite===q?null:q;render();};el.appendChild(b);});}
function calcCurrent(){if(!current.essence||!current.diametre||!current.hauteur)return null; let sup=0, sciage=0; if(current.essence==='Chêne'&&current.hasSup&&current.supHauteur){const hs=Math.min(current.supHauteur,current.hauteur);sup=adrianI(current.diametre,hs);sciage=adrianII(current.diametre,Math.max(0,current.hauteur-hs));}else{sciage=adrianII(current.diametre,current.hauteur);} return {sup,sciage,totalBO:sup+sciage};}
function renderPreview(){const p=document.getElementById('preview'); const c=calcCurrent(); if(!c){p.textContent='Sélectionnez une essence, un diamètre et une hauteur.';return;} p.innerHTML=`<div>Qualité supérieure : <strong>${m3(c.sup)} m³</strong></div><div>Sciage courant : <strong>${m3(c.sciage)} m³</strong></div><div>Total bois d’œuvre : <strong>${m3(c.totalBO)} m³</strong></div><p class="muted">La tête est calculée uniquement en synthèse finale par essence.</p>`;}
function resetAfterSave(){current.diametre=null; current.hauteur=null; current.hasSup=false; current.supHauteur=null; current.qualite=null; editIndex=null;}
function addTree(){const c=calcCurrent(); if(!c)return alert('Essence, diamètre et hauteur sont nécessaires.'); state.chantier=document.getElementById('chantier').value; const tree={...current,...c,date:new Date().toISOString()}; if(editIndex!==null){state.trees[editIndex]=tree;}else{state.trees.push(tree);} save(); resetAfterSave(); render();}
function editTree(i){const t=state.trees[i]; if(!t)return; if(!state.projectEssences.includes(t.essence))state.projectEssences.push(t.essence); current={essence:t.essence, diametre:t.diametre, hauteur:t.hauteur, qualite:t.qualite||null, hasSup:!!t.hasSup, supHauteur:t.supHauteur||null}; editIndex=i; render(); window.scrollTo({top:0,behavior:'smooth'});}
function deleteTree(i){if(confirm('Supprimer cet arbre ?')){state.trees.splice(i,1); if(editIndex===i)editIndex=null; save(); render();}}
function cancelEdit(){resetAfterSave(); render();}
function renderLast(){const el=document.getElementById('lastTrees'); const last=state.trees.map((t,i)=>({...t,i})).slice(-10).reverse(); el.innerHTML=last.map(t=>`<div class="tree"><span><strong>${t.essence}</strong> ${t.diametre} cm × ${t.hauteur} m ${t.qualite?'— '+t.qualite:''}<br><span class="muted">BO ${m3(t.totalBO)} m³${t.sup?` — Sup. ${m3(t.sup)} m³`:''}</span></span><span class="tree-actions"><button class="mini" onclick="editTree(${t.i})">Modifier</button><button class="mini danger" onclick="deleteTree(${t.i})">×</button></span></div>`).join('')||'<p class="muted">Aucun arbre saisi.</p>';}
function groupedEssence(){const g={}; state.trees.forEach(t=>{g[t.essence] ||= {nb:0,sup:0,sciage:0,totalBO:0}; g[t.essence].nb++; g[t.essence].sup+=t.sup; g[t.essence].sciage+=t.sciage; g[t.essence].totalBO+=t.totalBO;}); return g;}
function exportGroups(){
  const byEssence={};
  state.trees.forEach(t=>{const q=t.qualite||'sain'; byEssence[t.essence] ||= {total:0, qualities:{}}; byEssence[t.essence].total+=t.totalBO; const k=q; byEssence[t.essence].qualities[k] ||= {essence:t.essence, qualite:q, nb:0, sup:0, sciage:0, totalBO:0, trees:[]}; const g=byEssence[t.essence].qualities[k]; g.nb++; g.sup+=t.sup; g.sciage+=t.sciage; g.totalBO+=t.totalBO; g.trees.push(t);});
  return Object.values(byEssence).sort((a,b)=>b.total-a.total).flatMap(e=>Object.values(e.qualities).sort((a,b)=>b.totalBO-a.totalBO));
}
function renderSummary(){const g=groupedEssence(); let totalVal=0; let rows=Object.entries(g).sort((a,b)=>b[1].totalBO-a[1].totalBO).map(([e,v])=>{const pr=state.settings.prices[e]; const tete=v.totalBO*state.settings.headCoeff; const val=v.sup*pr.superieur+v.sciage*pr.sciage+tete*pr.tete; totalVal+=val; return `<tr><td>${e}</td><td>${v.nb}</td><td>${m3(v.sup)}</td><td>${m3(v.sciage)}</td><td>${m3(v.totalBO)}</td><td>${m3(tete)}</td><td>${euro(val)} €</td></tr>`}).join(''); document.getElementById('summary').innerHTML=`<p><strong>Chantier :</strong> ${state.chantier||''}</p><table><thead><tr><th>Essence</th><th>Nb</th><th>Sup.</th><th>Sciage</th><th>Total BO</th><th>Tête</th><th>Valeur</th></tr></thead><tbody>${rows}</tbody></table><h2>Total estimatif : ${euro(totalVal)} €</h2>`;}
function renderExportPlan(){const el=document.getElementById('exportPlan'); const groups=exportGroups(); el.innerHTML=groups.map((g,i)=>`<div class="export-sheet"><strong>Page/feuille ${i+1} — ${g.essence}${g.qualite==='sain'?'':' '+g.qualite}</strong><br><span class="muted">${g.nb} arbre(s) — ${m3(g.totalBO)} m³ BO</span></div>`).join('')||'<p class="muted">Aucune donnée à exporter.</p>';}
function renderPrices(){document.getElementById('headCoeff').value=state.settings.headCoeff; const el=document.getElementById('prices'); el.innerHTML=''; ALL_ESSENCES.forEach(e=>{const p=state.settings.prices[e]; const row=document.createElement('div'); row.className='price-row'; row.innerHTML=`<span>${e}</span><input data-e="${xmlEscape(e)}" data-k="superieur" type="number" value="${p.superieur}"><input data-e="${xmlEscape(e)}" data-k="sciage" type="number" value="${p.sciage}"><input data-e="${xmlEscape(e)}" data-k="tete" type="number" value="${p.tete}">`; el.appendChild(row);}); el.insertAdjacentHTML('afterbegin','<div class="price-row"><span>Essence</span><span>Supérieur</span><span>Sciage</span><span>Tête</span></div>');}
function saveSettings(){state.settings.headCoeff=parseFloat(document.getElementById('headCoeff').value)||1.5; document.querySelectorAll('#prices input').forEach(i=>{state.settings.prices[i.dataset.e][i.dataset.k]=parseFloat(i.value)||0;}); save(); alert('Paramètres enregistrés.'); render();}
function resetProject(){state.trees=[]; state.projectEssences=[...DEFAULT_PROJECT_ESSENCES]; current={essence:null,diametre:null,hauteur:null,qualite:null,hasSup:false,supHauteur:null}; editIndex=null; save(); render();}
function confirmReset(){if(confirm('⚠️ Réinitialiser le projet ? Tous les arbres saisis seront supprimés.')) resetProject();}
function afterExport(){setTimeout(()=>{if(confirm('L’export a-t-il bien été réalisé ?\n\nOK = effacer les données du projet.\nAnnuler = conserver les données.')) resetProject();},700);}
function exportCsv(){
  if(!state.trees.length)return alert('Aucune donnée à exporter.');
  const groups=exportGroups();
  let lines=[];
  groups.forEach((g,i)=>{lines.push(`Feuille ${i+1};${g.essence}${g.qualite==='sain'?'':' '+g.qualite}`); lines.push('Chantier;Essence;Qualite;Diametre;Hauteur;Hauteur_sup;Sup_m3;Sciage_m3;Total_BO_m3'); g.trees.forEach(t=>lines.push(`${state.chantier||''};${t.essence};${t.qualite||'sain'};${t.diametre};${t.hauteur};${t.supHauteur||''};${t.sup.toFixed(3)};${t.sciage.toFixed(3)};${t.totalBO.toFixed(3)}`)); lines.push(`TOTAL;;;;;;${g.sup.toFixed(3)};${g.sciage.toFixed(3)};${g.totalBO.toFixed(3)}`); lines.push('');});
  const blob=new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='cubage-bois-v4.csv'; a.click(); afterExport();
}
function exportExcel(){
  if(!state.trees.length)return alert('Aucune donnée à exporter.');
  const groups=exportGroups();
  const worksheets=groups.map((g,i)=>{const rows=[['Chantier','Essence','Qualité','Diamètre','Hauteur','Hauteur sup.','Sup. m³','Sciage m³','Total BO m³'],...g.trees.map(t=>[state.chantier||'',t.essence,t.qualite||'sain',t.diametre,t.hauteur,t.supHauteur||'',t.sup.toFixed(3),t.sciage.toFixed(3),t.totalBO.toFixed(3)]),['TOTAL','','','','','',g.sup.toFixed(3),g.sciage.toFixed(3),g.totalBO.toFixed(3)]];
    const xmlRows=rows.map(r=>'<Row>'+r.map(c=>`<Cell><Data ss:Type="String">${xmlEscape(c)}</Data></Cell>`).join('')+'</Row>').join('');
    return `<Worksheet ss:Name="${xmlEscape(cleanSheetName((i+1)+' '+g.essence+' '+(g.qualite==='sain'?'sain':g.qualite)))}"><Table>${xmlRows}</Table></Worksheet>`;
  }).join('');
  const xml=`<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${worksheets}</Workbook>`;
  const blob=new Blob([xml],{type:'application/vnd.ms-excel'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='cubage-bois-v4.xls'; a.click(); afterExport();
}
function buildPrintArea(){const groups=exportGroups(); const html=groups.map((g,i)=>`<div class="print-page"><h1>${i+1}. ${xmlEscape(g.essence)}${g.qualite==='sain'?'':' — '+xmlEscape(g.qualite)}</h1><p><strong>Chantier :</strong> ${xmlEscape(state.chantier||'')}</p><table><thead><tr><th>Essence</th><th>Qualité</th><th>Diam.</th><th>Haut.</th><th>Haut. sup.</th><th>Sup. m³</th><th>Sciage m³</th><th>Total BO</th></tr></thead><tbody>${g.trees.map(t=>`<tr><td>${xmlEscape(t.essence)}</td><td>${xmlEscape(t.qualite||'sain')}</td><td>${t.diametre}</td><td>${t.hauteur}</td><td>${t.supHauteur||''}</td><td>${m3(t.sup)}</td><td>${m3(t.sciage)}</td><td>${m3(t.totalBO)}</td></tr>`).join('')}</tbody></table><div class="totals">Total feuille : ${m3(g.totalBO)} m³ BO — Sup. ${m3(g.sup)} m³ — Sciage ${m3(g.sciage)} m³</div></div>`).join(''); document.getElementById('printArea').innerHTML=html;}
function printPdf(){if(!state.trees.length)return alert('Aucune donnée à exporter.'); buildPrintArea(); window.print(); afterExport();}
function render(){document.getElementById('chantier').value=state.chantier||''; renderEssences(); renderButtons('diametres',DIAMETRES,'diametre'); renderButtons('hauteurs',HAUTEURS,'hauteur'); renderButtons('supHauteurs',SUP_HAUTEURS,'supHauteur'); renderQualites(); document.getElementById('diametreValue').textContent=current.diametre||'—'; document.getElementById('hauteurValue').textContent=current.hauteur||'—'; document.getElementById('supHauteurValue').textContent=current.supHauteur||'—'; document.getElementById('cheneSupCard').style.display=current.essence==='Chêne'?'block':'none'; document.getElementById('hasSup').checked=current.hasSup; document.getElementById('supOptions').className=current.hasSup?'':'hidden'; renderPreview(); renderLast(); renderSummary(); renderExportPlan(); renderPrices(); document.getElementById('addTree').textContent=editIndex!==null?'Enregistrer la modification':'Ajouter l’arbre'; document.getElementById('cancelEdit').className=editIndex!==null?'secondary':'secondary hidden';}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(x=>x.classList.remove('active')); b.classList.add('active'); document.getElementById(b.dataset.tab).classList.add('active'); render();});
document.getElementById('hasSup').onchange=e=>{current.hasSup=e.target.checked;render();};
document.getElementById('confirmEssence').onclick=confirmEssence;
document.getElementById('addTree').onclick=addTree; document.getElementById('cancelEdit').onclick=cancelEdit; document.getElementById('chantier').onchange=e=>{state.chantier=e.target.value;save();}; document.getElementById('exportCsv').onclick=()=>{ if(confirm('Choisissez OK pour exporter au format Excel multi-feuilles.\nChoisissez Annuler pour exporter un CSV simple avec sections.')) exportExcel(); else exportCsv();}; document.getElementById('printPdf').onclick=printPdf; document.getElementById('saveSettings').onclick=saveSettings; document.getElementById('clearAll').onclick=confirmReset;
if('serviceWorker' in navigator){navigator.serviceWorker.register('service-worker.js');}
render();
