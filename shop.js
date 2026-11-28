const items = [
  {name:'Forest Green Silk Saree', group:'Sarees', price:4299, id:'forest', detail:'Forest green silk with a fine antique-gold border.'},
  {name:'Plum Silk Suit', group:'Suits', price:3499, id:'plum', detail:'Deep plum silk with embroidery at the neckline and a matching dupatta.'},
  {name:'Ivory Silk Saree', group:'Sarees', price:3999, id:'ivory', detail:'Ivory silk with a soft sage border.'},
  {name:'Indigo Silk Saree', group:'Sarees', price:4199, id:'indigo', detail:'Indigo silk with a softly pleated drape.'},
  {name:'Sage Embroidered Suit', group:'Suits', price:3299, id:'sage', detail:'Muted sage cotton with tonal embroidery.'},
  {name:'Dusty Rose Suit', group:'Suits', price:3599, id:'rose', detail:'Dusty rose with floral embroidery and a matching dupatta.'},
];
const price = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const grid = document.querySelector('#products');
const search = document.querySelector('input[type=search]');
const filters = [...document.querySelectorAll('[data-filter]')];
const dialog = document.querySelector('dialog');
const gallery = dialog.querySelector('.gallery');
const status = dialog.querySelector('.photo-status');
const prev = dialog.querySelector('.prev');
const next = dialog.querySelector('.next');
const sizes = dialog.querySelector('.sizes');
const message = dialog.querySelector('.message');
let category = 'All';
let current;
let photo = 0;
let originatingCard;

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = items.filter(item =>
    (category === 'All' || item.group === category) &&
    (item.name + ' ' + item.detail).toLowerCase().includes(query)
  );
  grid.innerHTML = visible.map(item =>
    '<button class="card" type="button" data-product="' + item.id + '"><figure><img src="assets/' + item.id + '.webp" alt="" loading="lazy"></figure><strong>' + item.name + '</strong><span>' + price.format(item.price) + '</span></button>'
  ).join('');
  document.querySelector('#empty').hidden = visible.length !== 0;
  document.querySelector('#results').textContent = visible.length + ' products found';
}
function filter(value) {
  category = value;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  render();
}
function updatePhoto(index) {
  photo = index;
  status.textContent = (index + 1) + ' / ' + gallery.children.length;
  prev.disabled = index === 0;
  next.disabled = index === gallery.children.length - 1;
}
function movePhoto(index) {
  if (index < 0 || index >= gallery.children.length) return;
  gallery.scrollTo({left:gallery.clientWidth * index, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function openProduct(item) {
  current = item;
  dialog.querySelector('h2').textContent = item.name;
  dialog.querySelector('.detail-price').textContent = price.format(item.price);
  dialog.querySelector('.description').textContent = item.detail;
  gallery.innerHTML = '<img src="assets/' + item.id + '.webp" alt="' + item.name + ', outfit view"><img src="assets/' + item.id + '-detail.webp" alt="' + item.name + ', fabric and embroidery detail">';
  sizes.hidden = item.group !== 'Suits';
  sizes.querySelector('div').innerHTML = sizes.hidden ? '' : ['S','M','L','XL'].map(size => '<label><input type="radio" name="size" value="' + size + '">' + size + '</label>').join('');
  message.hidden = true;
  dialog.showModal();
  gallery.scrollLeft = 0;
  dialog.querySelector('.detail-content').scrollTop = 0;
  updatePhoto(0);
}
filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));
document.querySelectorAll('[data-category]').forEach(link => link.addEventListener('click', () => {search.value = ''; filter(link.dataset.category);}));
document.querySelector('.search-link').addEventListener('click', () => search.focus({preventScroll:true}));
search.addEventListener('input',render);
grid.addEventListener('click', event => {
  const card = event.target.closest('[data-product]');
  if (!card) return;
  originatingCard = card;
  openProduct(items.find(item => item.id === card.dataset.product));
});
gallery.addEventListener('scroll', () => {
  if (gallery.clientWidth) updatePhoto(Math.min(gallery.children.length - 1, Math.round(gallery.scrollLeft / gallery.clientWidth)));
}, {passive:true});
gallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  movePhoto(photo + (event.key === 'ArrowLeft' ? -1 : 1));
});
prev.addEventListener('click', () => movePhoto(photo - 1));
next.addEventListener('click', () => movePhoto(photo + 1));
sizes.addEventListener('change', () => {message.hidden = true;});
dialog.addEventListener('close', () => originatingCard?.focus({preventScroll:true}));
dialog.querySelector('.buy').addEventListener('click', () => {
  const size = sizes.querySelector('input:checked')?.value;
  message.hidden = false;
  if (!sizes.hidden && !size) {
    message.textContent = 'Please select a size.';
    sizes.querySelector('input').focus();
    return;
  }
  message.textContent = 'WhatsApp draft preview: “Hi Tina Collections, I’d like to order the ' + current.name + (size ? ', size ' + size : '') + ', listed at ' + price.format(current.price) + '. Is it available?”';
});
render();
