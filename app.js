const $=s=>document.querySelector(s);let all=[],start=0,chunk=100,rendered=[];
const fmtDate=ts=>new Date(ts).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fmtTime=ts=>new Date(ts).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function attachmentHTML(path){if(!path)return '<div class="bubble">Média indisponible dans l’export</div>';let ext=path.split('.').pop().toLowerCase(),url=encodeURI(path);if(['jpg','jpeg','png','gif','webp'].includes(ext))return `<div class="attachment"><img loading="lazy" src="${url}" alt="Photo partagée" onclick="window.open(this.src,'_blank')"></div>`;if(['mp4','webm'].includes(ext))return `<div class="attachment"><video controls preload="metadata" src="${url}"></video></div>`;if(['ogg','mp3','m4a','wav'].includes(ext))return `<div class="attachment"><audio controls preload="none" src="${url}"></audio></div>`;return `<div class="attachment"><a href="${url}" target="_blank">Ouvrir le fichier joint</a></div>`}
function messageHTML(m,i){let cls=m.s==='me'?'me':'them',content=m.t?`<div class="bubble">${esc(m.t)}</div>`:'';let media=(m.media||[]).map(attachmentHTML).join('');if(!content&&!media)content='<div class="bubble">Message non disponible</div>';return `<div class="message-row ${cls}" data-index="${i}">${m.s==='them'?'<span class="time">'+fmtTime(m.ts)+'</span>':''}${content}${media}${m.s==='me'?'<span class="time">'+fmtTime(m.ts)+'</span>':''}</div>`}
function renderOlder(){if(start<=0)return;let end=start;start=Math.max(0,start-chunk);let html='',prevDate='';for(let i=start;i<end;i++){let d=fmtDate(all[i].ts);if(d!==prevDate){html+=`<div class="date-divider">${esc(d)}</div>`;prevDate=d;}html+=messageHTML(all[i],i)}$('#messages').insertAdjacentHTML('afterbegin',html);$('#loadOlder').hidden=start===0;$('#status').textContent=`${all.length.toLocaleString('fr-FR')} messages · ${all.length-start} affichés`; }
function renderInitial(){let end=all.length;start=Math.max(0,end-chunk);let html='',prevDate='';for(let i=start;i<end;i++){let d=fmtDate(all[i].ts);if(d!==prevDate){html+=`<div class="date-divider">${esc(d)}</div>`;prevDate=d;}html+=messageHTML(all[i],i)}$('#messages').innerHTML=html;$('#loadOlder').hidden=start===0;$('#status').textContent=`${all.length.toLocaleString('fr-FR')} messages`;$('#period').textContent=`Du ${fmtDate(all[0].ts)} au ${fmtDate(all.at(-1).ts)}`;$('#stats').textContent=`${all.length.toLocaleString('fr-FR')} messages · ${all.filter(m=>m.media?.length).length} messages avec pièces jointes.`}
function jumpTo(i){let oldH=$('#timeline').scrollHeight;start=Math.max(0,i-35);let end=Math.min(all.length,i+65),html='',pd='';for(let j=start;j<end;j++){let d=fmtDate(all[j].ts);if(d!==pd){html+=`<div class="date-divider">${esc(d)}</div>`;pd=d}html+=messageHTML(all[j],j)}$('#messages').innerHTML=html;$('#loadOlder').hidden=start===0;$('#timeline').scrollTop=0;let el=document.querySelector(`[data-index="${i}"]`);if(el){el.scrollIntoView({block:'center'});el.style.outline='2px solid #8ab4f8';setTimeout(()=>el.style.outline='',1800)}}
$('#loadOlder').onclick=()=>{let before=$('#timeline').scrollHeight;renderOlder();$('#timeline').scrollTop=$('#timeline').scrollHeight-before};
$('#searchToggle').onclick=()=>{$('#searchbar').hidden=!$('#searchbar').hidden;if(!$('#searchbar').hidden)$('#searchInput').focus()};
$('#clearSearch').onclick=()=>{$('#searchInput').value='';$('#searchResults').innerHTML='';$('#searchCount').textContent=''};
let timer;$('#searchInput').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{let q=$('#searchInput').value.trim().toLocaleLowerCase('fr');let res=[];if(q.length>=2){for(let i=all.length-1;i>=0&&res.length<80;i--){if((all[i].t||'').toLocaleLowerCase('fr').includes(q))res.push(i)}}$('#searchCount').textContent=q.length>=2?`${res.length} résultat(s) affiché(s)`:'';$('#searchResults').innerHTML=res.map(i=>`<div class="result" data-jump="${i}">${esc(all[i].t.slice(0,180)||'[Pièce jointe]')}<small>${all[i].s==='me'?'Laurent':'Lieantha'} · ${fmtDate(all[i].ts)} · ${fmtTime(all[i].ts)}</small></div>`).join('');document.querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>{jumpTo(+el.dataset.jump);$('#searchbar').hidden=true})},180)});
$('#infoToggle').onclick=()=>$('#infoPanel').hidden=!$('#infoPanel').hidden;$('#closeInfo').onclick=()=>$('#infoPanel').hidden=true;
fetch('messages.json').then(r=>{if(!r.ok)throw Error('Fichier messages.json introuvable');return r.json()}).then(d=>{all=d.messages.sort((a,b)=>a.ts-b.ts);renderInitial();$('#timeline').scrollTop=$('#timeline').scrollHeight}).catch(e=>{$('#status').textContent='Erreur : '+e.message});

// Navigation directe vers une journée précise
function localDateKey(ts){const d=new Date(ts);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function showDate(dateValue){
  if(!dateValue||!all.length)return;
  const indices=[];
  for(let i=0;i<all.length;i++){if(localDateKey(all[i].ts)===dateValue)indices.push(i);}
  if(!indices.length){$('#dateStatus').textContent='Aucun message à cette date.';return;}
  const first=indices[0],last=indices[indices.length-1];
  let html=`<div class="date-divider">${esc(fmtDate(all[first].ts))} · ${indices.length} message(s)</div>`;
  for(let i=first;i<=last;i++)html+=messageHTML(all[i],i);
  $('#messages').innerHTML=html;
  $('#loadOlder').hidden=true;
  $('#timeline').scrollTop=0;
  $('#dateStatus').textContent=`${indices.length} message(s) trouvé(s)`;
  $('#status').textContent=`${indices.length} message(s) · ${fmtDate(all[first].ts)}`;
  $('#timeline').scrollTop=$('#timeline').scrollHeight;
}
$('#dateToggle').onclick=()=>{
  $('#datebar').hidden=!$('#datebar').hidden;
  if(!$('#datebar').hidden){
    if(all.length){$('#dateInput').min=localDateKey(all[0].ts);$('#dateInput').max=localDateKey(all[all.length-1].ts);}
    $('#dateInput').focus();
  }
};
$('#dateGo').onclick=()=>showDate($('#dateInput').value);
$('#dateInput').addEventListener('keydown',e=>{if(e.key==='Enter')showDate($('#dateInput').value)});
$('#dateReset').onclick=()=>{ $('#datebar').hidden=true;renderInitial();$('#timeline').scrollTop=$('#timeline').scrollHeight; };
