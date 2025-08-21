// Asahi Aesthetic Records — App Logic + WebAudio Backsound
const currency = (n) => new Intl.NumberFormat('id-ID',{style:'currency', currency:'IDR'}).format(n);
const el = (q) => document.querySelector(q);
const els = (q) => Array.from(document.querySelectorAll(q));

let audioCtx = null, seqTimer = null, isPlaying = false;
const scale = [0,2,5,7,9];
const baseFreq = 392;
function playNote(freq, dur=0.32){
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 1800;
  osc.type = 'sine'; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(filter).connect(gain).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function startBacksound(){
  if(isPlaying) return;
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  let step = 0;
  isPlaying = true;
  seqTimer = setInterval(()=>{
    const pattern = [0,2,4,2,1,2,0,0];
    const deg = pattern[step % pattern.length];
    const semitone = scale[deg % scale.length] + (deg>3 ? 12 : 0);
    const freq = baseFreq * Math.pow(2, semitone/12);
    playNote(freq, 0.28);
    step++;
  }, 360);
}
function stopBacksound(){
  isPlaying = false;
  if(seqTimer) { clearInterval(seqTimer); seqTimer = null; }
  if(audioCtx) audioCtx.suspend();
}
function toggleBacksound(){
  if(!isPlaying){ startBacksound(); el('#audioToggle').textContent = '⏸ Backsound'; }
  else { stopBacksound(); el('#audioToggle').textContent = '♫ Backsound'; }
}

const products = [
  {id:1, title:"City Pop Classics — Cassette", format:"Kaset", price:259000, img:"assets/svg/product_cassette1.svg"},
  {id:2, title:"Osaka Night Grooves — Vinyl", format:"Vinyl", price:599000, img:"assets/svg/product_vinyl1.svg"},
  {id:3, title:"Shibuya Chill Beats — Vinyl", format:"Vinyl", price:579000, img:"assets/svg/product_vinyl2.svg"},
  {id:4, title:"Showa Idol Gems — Cassette", format:"Kaset", price:239000, img:"assets/svg/product_cassette2.svg"},
  {id:5, title:"Neo City Pop — Vinyl", format:"Vinyl", price:629000, img:"assets/svg/product_vinyl3.svg"},
  {id:6, title:"Enka Selection — Cassette", format:"Kaset", price:219000, img:"assets/svg/product_cassette3.svg"},
];
let cart = JSON.parse(localStorage.getItem('asahi-aesthetic-cart') || '[]');

function saveCart(){
  localStorage.setItem('asahi-aesthetic-cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount(){
  el('#cartCount').textContent = cart.reduce((a,c)=>a+c.qty,0);
}

function renderProducts(){
  const grid = el('#productGrid');
  grid.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.tag = p.format;
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}"/>
      <div class="info">
        <span class="badge">${p.format}</span>
        <h3>${p.title}</h3>
        <div class="price">${currency(p.price)}</div>
        <button class="btn primary add" data-id="${p.id}">Tambah ke Keranjang</button>
      </div>`;
    grid.appendChild(card);
  });
  grid.addEventListener('click', (e)=>{
    const btn = e.target.closest('.add');
    if(!btn) return;
    const id = +btn.dataset.id;
    const item = cart.find(i=>i.id===id);
    if(item) item.qty++;
    else{
      const p = products.find(x=>x.id===id);
      cart.push({id:p.id, title:p.title, price:p.price, img:p.img, qty:1, format:p.format});
    }
    saveCart();
    openCart();
    renderCart();
  });
}

function renderCart(){
  const wrap = el('#cartItems');
  wrap.innerHTML = '';
  if(cart.length === 0){
    wrap.innerHTML = '<p>Keranjang kosong. Pilih rilisan favoritmu!</p>';
  } else {
    cart.forEach((item, idx)=>{
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${item.img}" alt="${item.title}"/>
        <div>
          <strong>${item.title}</strong>
          <div class="meta">${item.format} • ${currency(item.price)}</div>
        </div>
        <div class="qty">
          <button class="icon-btn minus" data-i="${idx}">–</button>
          <span>${item.qty}</span>
          <button class="icon-btn plus" data-i="${idx}">+</button>
          <button class="icon-btn remove" data-i="${idx}" title="Hapus">🗑️</button>
        </div>`;
      wrap.appendChild(row);
    });
  }
  const subtotal = cart.reduce((a,c)=>a+(c.price*c.qty),0);
  el('#cartSubtotal').textContent = currency(subtotal);
  const shipping = cart.length ? 30000 : 0;
  el('#cartShipping').textContent = currency(shipping);
  el('#cartTotal').textContent = currency(subtotal + shipping);
}

function openCart(){
  el('#cartBackdrop').classList.add('show');
  el('#cartPanel').classList.add('open');
  el('#cartBackdrop').setAttribute('aria-hidden','false');
  el('#cartPanel').setAttribute('aria-hidden','false');
}
function closeCart(){
  el('#cartBackdrop').classList.remove('show');
  el('#cartPanel').classList.remove('open');
  el('#cartBackdrop').setAttribute('aria-hidden','true');
  el('#cartPanel').setAttribute('aria-hidden','true');
}

function bindCartEvents(){
  el('#cartButton').addEventListener('click', openCart);
  el('#closeCart').addEventListener('click', closeCart);
  el('#cartBackdrop').addEventListener('click', closeCart);
  el('#clearCart').addEventListener('click', ()=>{cart=[]; saveCart(); renderCart();});
  el('#goCheckout').addEventListener('click', ()=>{
    closeCart();
    location.hash = '#checkout';
    el('#checkoutForm').scrollIntoView({behavior:'smooth'});
  });
  el('#cartItems').addEventListener('click', (e)=>{
    const minus = e.target.closest('.minus');
    const plus = e.target.closest('.plus');
    const remove = e.target.closest('.remove');
    if(minus){ const i = +minus.dataset.i; cart[i].qty--; if(cart[i].qty<=0) cart.splice(i,1); saveCart(); renderCart(); }
    if(plus){ const i = +plus.dataset.i; cart[i].qty++; saveCart(); renderCart(); }
    if(remove){ const i = +remove.dataset.i; cart.splice(i,1); saveCart(); renderCart(); }
  });
}

function bindCheckout(){
  el('#checkoutForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    if(cart.length===0){ alert('Keranjang masih kosong. Tambahkan produk dulu ya!'); return; }
    const data = Object.fromEntries(new FormData(e.target).entries());
    const orderId = 'ASAHI-AE-' + Math.random().toString(36).slice(2,8).toUpperCase();
    const total = el('#cartTotal').textContent;
    alert(`Arigatou, ${data.name}!\n\nPesananmu (${orderId}) sedang diproses.\nTotal: ${total}\nDikirim ke: ${data.address}, ${data.city} ${data.zip} (Osaka)\n\nRincian dikirim ke ${data.email}.`);
    cart = []; saveCart(); renderCart(); e.target.reset();
  });
}

function renderReviews(){
  const list = el('#reviewsList');
  const sample = [
    {name:'Hana', rating:5, text:'Packaging cantik, vibes Jepang banget. Vinyl mulus!'},
    {name:'Kenji', rating:4, text:'Kaset enka nostalgia, pengiriman cepat dari Osaka.'},
  ];
  list.innerHTML = sample.map(r=>`<div class="review">
    <div class="meta">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)} • ${r.name}</div>
    <div>${r.text}</div>
  </div>`).join('');
  el('#reviewForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('reviewer'); const rating = +fd.get('rating'); const comment = fd.get('comment');
    const div = document.createElement('div');
    div.className = 'review';
    div.innerHTML = `<div class="meta">${'★'.repeat(rating)}${'☆'.repeat(5-rating)} • ${name}</div><div>${comment}</div>`;
    list.prepend(div);
    e.target.reset();
  });
}

function bindFilters(){
  const chips = els('.chip');
  chips.forEach(ch => ch.addEventListener('click', ()=>{
    chips.forEach(c=>c.classList.remove('active'));
    ch.classList.add('active');
    const f = ch.dataset.filter;
    els('#productGrid .card').forEach(card=>{
      const tag = card.dataset.tag;
      card.style.display = (f==='all' || tag===f) ? '' : 'none';
    });
  }));
}

function slider(){
  const slidesWrap = document.querySelector('.slides');
  const slides = els('.slide');
  const dotsWrap = document.querySelector('.dots');
  let i=0;
  function go(n){
    i = (n + slides.length) % slides.length;
    slidesWrap.style.transform = `translateX(-${i*100}%)`;
    els('.dots button').forEach((d,idx)=>d.classList.toggle('active', idx===i));
  }
  slides.forEach((_,idx)=>{
    const b = document.createElement('button');
    if(idx===0) b.classList.add('active');
    b.addEventListener('click', ()=>go(idx));
    dotsWrap.appendChild(b);
  });
  document.querySelector('.prev').addEventListener('click', ()=>go(i-1));
  document.querySelector('.next').addEventListener('click', ()=>go(i+1));
  setInterval(()=>go(i+1), 5000);
}

function init(){
  el('#year').textContent = new Date().getFullYear();
  renderProducts(); renderCart(); bindCartEvents(); bindCheckout(); renderReviews(); slider(); updateCartCount(); bindFilters();
  el('#audioToggle').addEventListener('click', toggleBacksound);
}
document.addEventListener('DOMContentLoaded', init);
