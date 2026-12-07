const CONTACT_EMAIL='tracy@sinyubath.com';; // IMPORTANT: add your verified sales email before enabling inquiry email
let products=[];let category='All';const grid=document.getElementById('product-grid');
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(){const list=products.filter(p=>category==='All'||p.category===category);grid.innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image">${p.image?`<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">`:`<span class="placeholder">${escapeHTML(p.category)}</span>`}</div><div class="product-info"><p>${escapeHTML(p.category)}</p><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.model)}</p><button type="button" data-id="${escapeHTML(p.id)}">View Details & Inquire →</button></div></article>`).join(''):'<p>No products in this category yet.</p>'}
document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;document.querySelectorAll('[data-category]').forEach(x=>x.classList.toggle('active',x===b));render()}));
grid.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;const p=products.find(x=>x.id===b.dataset.id);if(!p)return;document.getElementById('detail-body').innerHTML=`<p class="eyebrow">${escapeHTML(p.category)}</p><h2>${escapeHTML(p.name)}</h2><div class="detail-list"><div>Model: ${escapeHTML(p.model)}</div><div>Material: ${escapeHTML(p.material)}</div><div>Finish: ${escapeHTML(p.finish)}</div></div><p>${escapeHTML(p.description)}</p><a class="btn" href="#contact" id="detail-inquiry">Request a Quote →</a>`;document.getElementById('detail').showModal();document.getElementById('detail-inquiry').addEventListener('click',()=>{document.getElementById('detail').close();document.querySelector('[name=message]').value=`I would like a quotation for ${p.name} (${p.model}). Please share specifications and quotation.\n`;});});
document.getElementById('close-detail').addEventListener('click',()=>document.getElementById('detail').close());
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
document.getElementById('year').textContent=new Date().getFullYear();fetch('products.json').then(r=>{if(!r.ok)throw Error('Unable to load products');return r.json()}).then(data=>{products=data;render()}).catch(()=>grid.textContent='Product catalog temporarily unavailable.');
