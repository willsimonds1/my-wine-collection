'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{announce('Could not save. Your browser storage may be full or unavailable.');return false}}
function announce(message){$('notice').textContent=message;$('notice').hidden=false;}
let inventory=load('wine-inventory-v2',WINES.map(w=>({...w,qty:null})));
function commit(next){if(!save('wine-inventory-v2',next))return false;inventory=next;render();return true;}
function photo(w){return w.img?`<img src="${esc(w.img)}" alt="${esc(w.name)} bottle photograph" loading="lazy">`:'<div class="placeholder">No photo yet</div>';}
function quantity(w){return `<div class="quantity"><span>Bottles <strong>${w.qty??'—'}</strong></span><span class="qty-actions"><button data-minus="${w.id}" aria-label="Remove one bottle">−</button><button data-plus="${w.id}" aria-label="Add one bottle">+</button></span></div>`; }
function changeQty(id,n){let w=inventory.find(x=>x.id===id);if(!w)return;let value=Math.min(9999,Math.max(0,(w.qty??0)+n));commit(inventory.map(x=>x.id===id?{...x,qty:value}:x));}
let favorites=new Set(load('wine-favorites',[])),notes=load('wine-notes',{}),color='All',onlyFavorites=false;
const price=w=>w.price==null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:w.price%1===0?0:2}).format(w.price);
const rating=w=>w.rating==null?'—':w.rating.toFixed(1);
const by=w=>w.by??'—';
const metrics=w=>`<div class="metrics"><div class="metric"><span>Rating /5</span><strong class="rating">${rating(w)}</strong></div><div class="metric"><span>Drink by</span><strong>${by(w)}</strong></div><div class="metric"><span>Est. price</span><strong>${price(w)}</strong></div></div>`;
function toggle(id){favorites.has(id)?favorites.delete(id):favorites.add(id);save('wine-favorites',[...favorites]);render()}
function varietal(w){
 const t=(w.type||'Type unknown').trim();
 const k=t.toLowerCase();
 const names={'bordeaux blend':'Bordeaux blends','tempranillo blend':'Tempranillo blends','zinfandel / petite sirah':'Zinfandel-led blends','zinfandel / merlot / cabernet':'Zinfandel-led blends','shiraz / cabernet / merlot':'Shiraz-led blends','garganega / chardonnay':'Garganega / Chardonnay blend','grenache / mourvèdre':'Grenache / Mourvèdre blend'};
 return names[k]||t;
}
function varietalOrder(a,b){const order=['Red','White','Rosé'];return order.indexOf(a.color)-order.indexOf(b.color)||varietal(a).localeCompare(varietal(b));}
function syncVarietals(){
 const select=$('varietal');
 if(!select)return 'All';
 const current=select.value||'All', types=[...new Set(inventory.filter(w=>color==='All'||w.color===color).sort(varietalOrder).map(varietal))];
 select.innerHTML='<option value="All">All varietals</option>'+types.map(t=>'<option value="'+esc(t)+'">'+esc(t)+' ('+inventory.filter(w=>(color==='All'||w.color===color)&&varietal(w)===t).length+')</option>').join('');
 select.value=types.includes(current)?current:'All';
 return select.value;
}
function render(){let chosen=syncVarietals(),q=$('search').value.toLocaleLowerCase().trim(),yr=new Date().getFullYear(),list=inventory.filter(w=>(chosen==='All'||varietal(w)===chosen)&&(color==='All'||color===w.color)&&(!onlyFavorites||favorites.has(w.id))&&(!$('soon').checked||(w.by!==null&&w.by<=yr+1))&&(!q||[w.name,w.region,w.type,w.vintage,w.color,varietal(w)].join(' ').toLowerCase().includes(q)));
let s=$('sort').value;if(s==='rating')list.sort((a,b)=>(b.rating??-1)-(a.rating??-1)); if(s==='drink')list.sort((a,b)=>(a.by??9999)-(b.by??9999)); if(s==='price')list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));if(s==='name')list.sort((a,b)=>a.name.localeCompare(b.name)); 
$('total').textContent=inventory.length;document.querySelectorAll('[data-color]').forEach(b=>b.querySelector('span').textContent=b.dataset.color==='All'?inventory.length:inventory.filter(w=>w.color===b.dataset.color).length);$('count').textContent=list.length+' '+(list.length===1?'wine':'wines');$('heading').textContent=onlyFavorites?'Your favorites':color==='All'?'Your collection':color+' wines';$('empty').hidden=list.length>0;
const card=w=>`<article class="wine-card"><div class="photo">${photo(w)}<span class="tag ${w.color==='White'?'white':w.color==='Rosé'?'rose':'red'}">${esc(w.color)}</span><button class="favorite" data-favorite="${w.id}" aria-pressed="${favorites.has(w.id)}" aria-label="${favorites.has(w.id)?'Remove from':'Add to'} favorites">${favorites.has(w.id)?'♥':'♡'}</button></div><div class="card-info"><p class="vintage">${esc(w.vintage==='vintage unconfirmed'?'Vintage not confirmed':w.vintage)} · ${esc(w.type)}</p><h3>${esc(w.name)}</h3><p class="region">${esc(w.region)}</p>${metrics(w)}${quantity(w)}<button class="detail-btn" data-detail="${w.id}">Bottle details</button></div></article>`;
 const grouped=$('group-varietal')?.checked??false;
 $('cards').classList.toggle('grouped',grouped);
 if(grouped){
  const sections=new Map();
  for(const w of [...list].sort(varietalOrder)){const key=w.color+'|'+varietal(w);if(!sections.has(key))sections.set(key,{label:varietal(w),color:w.color,wines:[]});sections.get(key).wines.push(w);}
  $('cards').innerHTML=[...sections.values()].map(g=>`<section class="varietal-section"><div class="varietal-heading"><h3>${esc(g.label)}</h3><span>${esc(g.color)} · ${g.wines.length} ${g.wines.length===1?'wine':'wines'}</span></div><div class="cards">${g.wines.map(card).join('')}</div></section>`).join('');
 }else $('cards').innerHTML=list.map(card).join('');

}
function openDetail(id){let w=inventory.find(x=>x.id===id);if(!w)return;
$('detail-content').innerHTML=`<div class="detail-body">${photo(w)}<div><p class="vintage">${esc(w.color)} · ${esc(w.vintage)}</p><h2>${esc(w.name)}</h2><p class="region">${esc(w.region)} · ${esc(w.type)}</p>${metrics(w)}<h3>Drinking window</h3><p class="status">${esc(w.drink)}</p><h3>Critic ratings</h3><p>${esc(w.ratings)}</p><p>Retail reference: ${esc(w.priceLabel)}</p><h3>Tasting & food pairing</h3><p>${esc(w.notes)}</p><h3><label for="personal-note">My notes</label></h3><textarea id="personal-note" class="note-box" placeholder="Add a tasting note…">${esc(notes[w.id]??'')}</textarea><p class="vintage">Saved on this device only.</p><h3>Original references</h3>${w.links.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noreferrer">${esc(n)}</a>`).join('')}<div class="detail-action"><button class="primary" id="edit-wine">Edit wine</button><button class="danger" id="remove-wine">Remove wine</button></div></div></div>`;
$('personal-note').addEventListener('input',e=>{notes[w.id]=e.target.value;save('wine-notes',notes)});$('edit-wine').addEventListener('click',()=>{$('detail').close();openEditor(w)});$('remove-wine').addEventListener('click',()=>{if(confirm('Remove '+w.name+' from your collection?')){if(commit(inventory.filter(x=>x.id!==w.id))) $('detail').close()}});$('detail').showModal();
}
$('cards').addEventListener('click',e=>{let f=e.target.closest('[data-favorite]'),d=e.target.closest('[data-detail]');let plus=e.target.closest('[data-plus]'),minus=e.target.closest('[data-minus]');if(f)toggle(Number(f.dataset.favorite));else if(d)openDetail(Number(d.dataset.detail));else if(plus)changeQty(Number(plus.dataset.plus),1);else if(minus)changeQty(Number(minus.dataset.minus),-1)});
$('search').addEventListener('input',render);$('sort').addEventListener('change',render);$('soon').addEventListener('change',render);$('varietal')?.addEventListener('change',render);$('group-varietal')?.addEventListener('change',render);
document.querySelectorAll('[data-color]').forEach(b=>b.addEventListener('click',()=>{color=b.dataset.color;document.querySelectorAll('[data-color]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render()}));
$('saved').addEventListener('click',()=>{onlyFavorites=!onlyFavorites;$('saved').setAttribute('aria-pressed',String(onlyFavorites));$('saved').textContent=onlyFavorites?'♥ Favorites':'♡ Favorites';render()});
$('close').addEventListener('click',()=>$('detail').close());$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});render();
let editing=null;
function openEditor(w=null){editing=w;$('editor-title').textContent=w?'Edit wine':'Add wine';const form=$('wine-form');form.reset();$('editor-error').textContent='';if(w){for(const key of ['name','type','color','region','rating','by','price','qty','notes'])form.elements[key].value=w[key]??'';form.elements.vintage.value=/^\d{4}$/.test(w.vintage)?w.vintage:'';} $('editor').showModal();}
$('add').addEventListener('click',()=>openEditor());$('editor-close').addEventListener('click',()=>$('editor').close());
function readPhoto(file){return new Promise((resolve,reject)=>{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1500000){reject(new Error('Choose a JPEG, PNG or WebP under 1.5 MB.'));return;}let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Could not read the photo.'));reader.readAsDataURL(file);});}
$('wine-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),num=k=>f.get(k)===''?null:Number(f.get(k));let img=editing?.img??'';try{if(f.get('photo')?.size)img=await readPhoto(f.get('photo'));let w={id:editing?.id??Date.now(),name:f.get('name').trim(),vintage:f.get('vintage')||'vintage unconfirmed',color:f.get('color'),type:f.get('type').trim()||'Type unknown',region:f.get('region').trim()||'Region unknown',rating:num('rating'),by:num('by'),price:num('price'),qty:num('qty'),notes:f.get('notes').trim(),img,drink:editing?.by===num('by')?editing.drink:(num('by')?'Personal drink-by estimate: '+num('by'):'Not specified'),ratings:editing?.ratings??'Personal entry; no critic rating verified.',priceLabel:editing?.priceLabel??'Personal estimate',links:editing?.links??[]};if(!w.name)throw new Error('Enter a wine name.');if(commit(editing?inventory.map(x=>x.id===w.id?w:x):[...inventory,w])){$('editor').close();announce('Wine saved.');}else $('editor-error').textContent='Could not save; your browser storage may be full.';}catch(error){$('editor-error').textContent=error.message;}});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
