const CONTACT_EMAIL='tracy@sinyubath.com';
let products=[],category='All',page=1,query='',collection='';
const PAGE_SIZE=24;
const grid=document.getElementById('product-grid');
const search=document.getElementById('catalog-search');
const select=document.getElementById('collection-filter');
const count=document.getElementById('catalog-count');
const prev=document.getElementById('page-prev');
const next=document.getElementById('page-next');
const pageInfo=document.getElementById('page-info');
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function categoryProducts(){return products.filter(p=>category==='All'||p.category===category);}
function syncCollections(){
  const choices=[...new Set(categoryProducts().map(p=>p.collection).filter(Boolean))].sort();
  if(!choices.includes(collection))collection='';
  select.innerHTML='<option value="">All collections</option>'+choices.map(v=>`<option value="${escapeHTML(v)}">${escapeHTML(v)}</option>`).join('');
  select.value=collection;
}
function filteredProducts(){
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return categoryProducts().filter(p=>(!collection||p.collection===collection)&&words.every(w=>[p.name,p.model,p.category,p.collection].join(' ').toLowerCase().includes(w)));
}
function render(){
  const list=filteredProducts();
  const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
  page=Math.min(Math.max(page,1),pages);
  const offset=(page-1)*PAGE_SIZE;
  const visible=list.slice(offset,offset+PAGE_SIZE);
  grid.innerHTML=visible.length?visible.map(p=>`<article class="product-card"><div class="product-image${p.collection?' catalog-photo':''}">${p.image?`<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" decoding="async">`:`<span class="placeholder">${escapeHTML(p.category)}</span>`}</div><div class="product-info"><p>${escapeHTML(p.category)}${p.collection?' · '+escapeHTML(p.collection):''}</p><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.model)}</p><button type="button" data-id="${escapeHTML(p.id)}">View Details & Inquire →</button></div></article>`).join(''):'<p class="catalog-empty">No matching products. Try another search or category.</p>';
  count.textContent=list.length?`Showing ${offset+1}–${Math.min(offset+PAGE_SIZE,list.length)} of ${list.length.toLocaleString()} products`:'0 products';
  pageInfo.textContent=`Page ${page} of ${pages}`;prev.disabled=page===1;next.disabled=page===pages;
}
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{
  category=b.dataset.category;collection='';page=1;
  document.querySelectorAll('[data-category]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});
  syncCollections();render();
}));
document.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.category==='All')));
search.addEventListener('input',()=>{query=search.value;page=1;render();});
select.addEventListener('change',()=>{collection=select.value;page=1;render();});
function changePage(delta){page+=delta;render();document.getElementById('filters').scrollIntoView({block:'start',behavior:'smooth'});}
prev.addEventListener('click',()=>changePage(-1));next.addEventListener('click',()=>changePage(1));
function fallbackImage(e){const el=e.target;if(el.tagName==='IMG'){const placeholder=document.createElement('span');placeholder.className='placeholder';placeholder.textContent='Image unavailable';el.replaceWith(placeholder);}}
grid.addEventListener('error',fallbackImage,true);
const detail=document.getElementById('detail');
document.getElementById('detail-body').addEventListener('error',fallbackImage,true);
grid.addEventListener('click',e=>{
  const b=e.target.closest('[data-id]');if(!b)return;
  const p=products.find(x=>x.id===b.dataset.id);if(!p)return;
  document.getElementById('detail-body').innerHTML=`<p class="eyebrow">${escapeHTML(p.category)}${p.collection?' · '+escapeHTML(p.collection):''}</p><h2>${escapeHTML(p.name)}</h2>${p.image?`<div class="catalog-detail-photo"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}"></div>`:''}<div class="detail-list"><div>Model: ${escapeHTML(p.model)}</div><div>Material: ${escapeHTML(p.material)}</div><div>Finish: ${escapeHTML(p.finish)}</div></div><p>${escapeHTML(p.description)}</p><a class="btn" href="#contact" id="detail-inquiry">Request a Quote →</a>`;
  detail.showModal();
  document.getElementById('detail-inquiry').addEventListener('click',()=>{
    detail.close();
    document.querySelector('[name=message]').value=`I would like a quotation for ${p.name} (${p.model}). Please share specifications and quotation.\n`;
  });
});
document.getElementById('close-detail').addEventListener('click',()=>detail.close());

const inquiryForm = document.getElementById('inquiry-form');
const inquiryButton = inquiryForm.querySelector('button[type="submit"]');
const inquiryNote = document.getElementById('form-note');
const inquiryIntro = document.querySelector('#contact h2')?.nextElementSibling;
const salesEmail = 'tracy@sinyubath.com';

if (inquiryIntro) inquiryIntro.textContent = 'Send us your product requirements, quantities and destination. We will reply by email.';
inquiryButton.textContent = 'Send Inquiry →';
inquiryNote.setAttribute('role', 'status');
inquiryNote.textContent = 'We use Formspree to process inquiries. You can also email ' + salesEmail + '.';

inquiryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (inquiryButton.disabled) return;
 const inquiry = new FormData(inquiryForm);
if (!inquiry.get('cf-turnstile-response')) {
  inquiryNote.style.color = '#a53d2d';
  inquiryNote.textContent = 'Please complete the security verification.';
  return;
}
  inquiryButton.disabled = true;
  inquiryButton.textContent = 'Sending…';
  inquiryNote.style.color = '';
  inquiryNote.textContent = 'Sending your inquiry…';
  try {
    const response = await fetch('https://formspree.io/f/xzegpplz', {
      method: 'POST',
      body: inquiry,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('Submission failed');
    inquiryForm.reset();
    inquiryNote.textContent = 'Thank you. Your inquiry was submitted.';
  } catch (error) {
    inquiryNote.style.color = '#a53d2d';
    inquiryNote.textContent = 'We could not submit your inquiry. Please try again or email ' + salesEmail + '.';
  } finally {
  if (window.turnstile) {
    window.turnstile.reset();
  }
    inquiryButton.disabled = false;
    inquiryButton.textContent = 'Send Inquiry →';
  }
});
document.getElementById('year').textContent=new Date().getFullYear();fetch('products.json?v=20261223-hs',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Unable to load products');return r.json()}).then(data=>{products=data;syncCollections();render()}).catch(()=>{grid.textContent='Product catalog temporarily unavailable.';count.textContent='';prev.disabled=true;next.disabled=true;});
