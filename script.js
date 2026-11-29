// STUDENT SETUP: Replace the example below with the shop owner's WhatsApp number.
// Use country code + number, digits only. Nigeria example format: 2348012345678
const WHATSAPP_NUMBER = '07038129772';

const products = [
  {id:1,name:'Sunday Canvas Tote',category:'Accessories',price:18500,image:'assets/tote.svg',badge:'Bestseller',rating:'4.9 (38)'},
  {id:2,name:'Everyday Ceramic Set',category:'Home',price:32000,image:'assets/ceramics.svg',badge:'New in',rating:'4.8 (24)'},
  {id:3,name:'Cloud Nine Headphones',category:'Tech',price:47500,image:'assets/headphones.svg',badge:'Popular',rating:'4.9 (51)'},
  {id:4,name:'Soft Steps Sneakers',category:'Style',price:56000,image:'assets/sneakers.svg',badge:'',rating:'4.7 (19)'},
  {id:5,name:'Pocket Film Camera',category:'Tech',price:69000,image:'assets/camera.svg',badge:'Limited',rating:'4.8 (32)'},
  {id:6,name:'Little Sunday Lamp',category:'Home',price:38500,image:'assets/lamp.svg',badge:'',rating:'4.9 (27)'},
  {id:7,name:'Weekend Crossbody',category:'Accessories',price:29500,image:'assets/bag.svg',badge:'New in',rating:'4.8 (16)'},
  {id:8,name:'Soft Knit Throw',category:'Home',price:42000,image:'assets/throw.svg',badge:'Customer love',rating:'5.0 (41)'}
];
const formatMoney = amount => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(amount);
let cart = JSON.parse(localStorage.getItem('sunday-market-cart') || '{}');
let activeCategory = 'All';
let searchTerm = '';
const grid = document.querySelector('#productGrid');
const drawer = document.querySelector('#cartDrawer');
const overlay = document.querySelector('#overlay');
const dialog = document.querySelector('#checkoutDialog');

function renderCategories(){
  const categories=['All',...new Set(products.map(p=>p.category))];
  document.querySelector('#categoryTabs').innerHTML=categories.map(category=>`<button class="category-tab ${category===activeCategory?'active':''}" data-category="${category}">${category}</button>`).join('');
}
function visibleProducts(){
  const sort=document.querySelector('#sortSelect').value;
  let list=products.filter(p=>(activeCategory==='All'||p.category===activeCategory)&&p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  if(sort==='low')list.sort((a,b)=>a.price-b.price);
  if(sort==='high')list.sort((a,b)=>b.price-a.price);
  return list;
}
function renderProducts(){
  const list=visibleProducts();
  grid.innerHTML=list.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.badge?`<span class="product-badge">${p.badge}</span>`:''}<button class="quick-add" data-add="${p.id}" aria-label="Add ${p.name} to bag">+</button></div><div class="product-info"><span class="product-category">${p.category}</span><span class="product-name">${p.name}</span><strong class="product-price">${formatMoney(p.price)}</strong><span class="product-rating"><span>★★★★★</span>${p.rating}</span></div></article>`).join('');
  document.querySelector('#emptyState').hidden=list.length>0;
}
function saveCart(){localStorage.setItem('sunday-market-cart',JSON.stringify(cart));renderCart()}
function addToCart(id){cart[id]=(cart[id]||0)+1;saveCart();showToast(`${products.find(p=>p.id===id).name} added to your bag`)}
function renderCart(){
  const entries=Object.entries(cart).filter(([,qty])=>qty>0);
  const count=entries.reduce((sum,[,qty])=>sum+qty,0);
  document.querySelector('#cartCount').textContent=count;
  document.querySelector('#drawerCount').textContent=`(${count})`;
  document.querySelector('#cartEmpty').hidden=count>0;
  document.querySelector('#cartFooter').hidden=count===0;
  document.querySelector('#cartItems').innerHTML=entries.map(([id,qty])=>{const p=products.find(item=>item.id===Number(id));if(!p)return '';return `<div class="cart-line"><img src="${p.image}" alt=""><div><div class="cart-line-name">${p.name}</div><div class="cart-line-price">${formatMoney(p.price)}</div><div class="qty-control"><button data-change="${id}" data-delta="-1" aria-label="Remove one ${p.name}">−</button><span>${qty}</span><button data-change="${id}" data-delta="1" aria-label="Add one ${p.name}">+</button></div></div><button class="remove-item" data-remove="${id}">Remove</button></div>`}).join('');
  const subtotal=entries.reduce((sum,[id,qty])=>sum+products.find(p=>p.id===Number(id)).price*qty,0);
  document.querySelector('#subtotal').textContent=formatMoney(subtotal);
}
function openCart(){drawer.classList.add('open');overlay.classList.add('visible');drawer.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
function closeCart(){drawer.classList.remove('open');overlay.classList.remove('visible');drawer.setAttribute('aria-hidden','true');document.body.style.overflow=''}
let toastTimer;
function showToast(message){const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2200)}
function makeOrderMessage(form){
  const lines=Object.entries(cart).filter(([,qty])=>qty>0).map(([id,qty])=>{const p=products.find(item=>item.id===Number(id));return `• ${p.name} × ${qty} — ${formatMoney(p.price*qty)}`});
  const total=Object.entries(cart).reduce((sum,[id,qty])=>sum+products.find(p=>p.id===Number(id)).price*qty,0);
  return `Hello Sunday Market! I'd like to place an order:\n\n${lines.join('\n')}\n\nSubtotal: ${formatMoney(total)}\n\nName: ${form.name}\nDelivery area/address: ${form.address}${form.phone?`\nPhone: ${form.phone}`:''}\n\nPlease confirm availability, delivery fee, and payment details. Thank you!`;
}
document.addEventListener('click',event=>{
  const add=event.target.closest('[data-add]');if(add){addToCart(Number(add.dataset.add));return}
  const category=event.target.closest('[data-category]');if(category){activeCategory=category.dataset.category;renderCategories();renderProducts();return}
  const change=event.target.closest('[data-change]');if(change){const id=change.dataset.change;cart[id]=(cart[id]||0)+Number(change.dataset.delta);if(cart[id]<=0)delete cart[id];saveCart();return}
  const remove=event.target.closest('[data-remove]');if(remove){delete cart[remove.dataset.remove];saveCart()}
});
document.querySelector('#openCart').addEventListener('click',openCart);
document.querySelector('#closeCart').addEventListener('click',closeCart);
document.querySelector('#continueShopping').addEventListener('click',closeCart);
overlay.addEventListener('click',closeCart);
document.querySelector('#sortSelect').addEventListener('change',renderProducts);
document.querySelector('#searchInput').addEventListener('input',event=>{searchTerm=event.target.value;renderProducts()});
document.querySelectorAll('.search-open').forEach(button=>button.addEventListener('click',()=>{const panel=document.querySelector('#searchPanel');panel.classList.add('open');document.querySelector('#searchInput').focus();document.querySelector('#shop').scrollIntoView({behavior:'smooth'})}));
document.querySelector('#closeSearch').addEventListener('click',()=>{document.querySelector('#searchPanel').classList.remove('open');document.querySelector('#searchInput').value='';searchTerm='';renderProducts()});
document.querySelector('#checkoutButton').addEventListener('click',()=>{if(Object.keys(cart).length===0)return;closeCart();dialog.showModal()});
document.querySelector('#checkoutForm').addEventListener('submit',event=>{
  event.preventDefault();const data=new FormData(event.currentTarget);const form={name:data.get('name').trim(),address:data.get('address').trim(),phone:data.get('phone').trim()};
  if(WHATSAPP_NUMBER==='2348012345678'){showToast('Update the WhatsApp number in script.js before using checkout.');return}
  const phone=WHATSAPP_NUMBER.replace(/\D/g,'');const url=`https://wa.me/${phone}?text=${encodeURIComponent(makeOrderMessage(form))}`;
  window.open(url,'_blank','noopener,noreferrer');dialog.close();event.currentTarget.reset();cart={};saveCart();showToast('Your order message is ready in WhatsApp.');
});
document.querySelector('#newsletterForm').addEventListener('submit',event=>{event.preventDefault();document.querySelector('#newsletterMessage').textContent='Thanks! This demo form is ready to connect to an email service.';event.currentTarget.reset()});
document.querySelector('#menuToggle').addEventListener('click',()=>document.querySelector('.main-nav').classList.toggle('open'));
document.querySelectorAll('.main-nav a').forEach(link=>link.addEventListener('click',()=>document.querySelector('.main-nav').classList.remove('open')));
document.querySelector('#year').textContent=new Date().getFullYear();
renderCategories();renderProducts();renderCart();
