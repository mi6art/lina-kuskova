'use strict';
const $ = selector => document.querySelector(selector);
const services = [
  {group: 'Маникюр', image: 'pearl', alt: 'Молочно-розовый маникюр овальной формы', items: [
    [8068720, 'Комбинированный маникюр', '40 мин', '1 300'],
    [9455020, 'Маникюр с гель-лаком', '1 ч 30 мин', '2 300', 'Нюд или однотонное покрытие'],
    [22488293, 'Маникюр с френчем', '1 ч 30 мин', '2 500'],
    [8068782, 'Наращивание ногтей', '2 ч', '3 500']
  ]},
  {group: 'Педикюр', image: 'pedicure', alt: 'Педикюр с белым покрытием', items: [
    [8068832, 'Обработка пальцев с гель-лаком', '1 ч 30 мин', '2 300'],
    [8173044, 'Фруктовый пилинг стоп с гель-лаком', '2 ч', '2 700'],
    [8482734, 'Педикюр с фруктовым пилингом', '1 ч', '1 800', 'Обработка стоп и пальцев']
  ]},
  {group: 'Снятие и ремонт', image: 'pink', alt: 'Короткие ногти с розовым покрытием', items: [
    [11959726, 'Ремонт ногтя', '15 мин', '200'],
    [12283672, 'Снятие без дальнейшего покрытия', '1 ч', '500'],
    [8482728, 'Снятие покрытия другого мастера', '10 мин', '300']
  ]}
];
const photos = [
  ['gold', 'Нежный маникюр с золотыми линиями'],
  ['milk', 'Молочно-белое покрытие'],
  ['navy', 'Глянцевый маникюр в тёмно-синем цвете'],
  ['shimmer', 'Розовый маникюр с шиммером'],
  ['pink', 'Полупрозрачный розовый маникюр'],
  ['pedicure', 'Педикюр с белым покрытием'],
  ['pearl', 'Молочно-розовый маникюр'],
  ['onyx', 'Чёрный педикюр с шиммером']
];
const reviews = [
  ['Лина замечательный Мастер! Была сегодня у нее первый раз и я ооооочень довольна 😊 Приятная, комфортная, учитывает все пожелания!', 'Екатерина', '20 декабря 2024'],
  ['Маникюр щадящий, не агрессивный, руки долго сохраняют ухоженный вид.', 'Л.Ол.А.', '17 октября 2023'],
  ['Комфортная атмосфера, вежливый мастер. Палитра лаков просто огромная. Рекомендую', 'Ольга', '28 января 2025']
];

const menu = $('#menu');
const toggle = $('.menu-button');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const booking = $('#booking');
const select = $('#service');
const proceed = $('.continue');
const priceList = $('.price-list');
const allServices = services.flatMap(section => section.items);
function updateBooking() {
  const item = allServices.find(([id]) => id === Number(select.value));
  if (item) {
    const [id, , duration, price, detail] = item;
    $('#summary').textContent = (detail ? detail + '\n' : '') + duration + ' · ' + price.replace(' ', '\u00a0') + '\u00a0₽';
    proceed.href = 'https://dikidi.net/ru/record/353049?st_m=2&ss_s=' + id;
  } else {
    $('#summary').textContent = '';
    proceed.removeAttribute('href');
  }
  proceed.setAttribute('aria-disabled', String(!item));
}
select.onchange = updateBooking;
proceed.onclick = () => { if (!select.value) select.focus(); };
function openBooking(id = '') {
  select.value = String(id);
  updateBooking();
  booking.showModal();
  (id ? proceed : select).focus({preventScroll: true});
}
document.querySelectorAll('[data-book]').forEach(button => button.onclick = () => openBooking());
function showServices(index) {
  const {image, alt, items} = services[index];
  $('.service-image').src = 'images/' + image + '.webp';
  $('.service-image').alt = alt;
  document.querySelectorAll('.tabs button').forEach((tab, i) => tab.setAttribute('aria-pressed', i === index));
  priceList.replaceChildren();
  for (const [id, name, duration, price, detail] of items) {
    const row = document.createElement('button');
    row.innerHTML = `<span>${name}</span><small>${detail ? detail + ' · ' : ''}${duration}</small><b>${price} ₽</b><svg aria-hidden="true"><use href="#out"/></svg>`;
    row.setAttribute('aria-haspopup', 'dialog');
    row.onclick = () => openBooking(id);
    priceList.append(row);
  }
}
services.forEach(({group, items}, i) => {
  const tab = document.createElement('button');
  tab.textContent = group;
  tab.onclick = () => showServices(i);
  $('.tabs').append(tab);
  const options = document.createElement('optgroup');
  options.label = group;
  for (const [id, name] of items) options.append(new Option(name, id));
  select.append(options);
});
showServices(0);

const gallery = $('.gallery');
const viewer = $('#viewer');
let currentPhoto = 0;
function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const [file, alt] = photos[currentPhoto];
  $('#viewer img').src = 'images/' + file + '.webp';
  $('#viewer img').alt = alt;
  $('#viewer span').textContent = (currentPhoto + 1) + ' / ' + photos.length;
}
photos.forEach(([file, alt], i) => {
  const tile = document.createElement('button');
  tile.innerHTML = `<img src="images/${file}.webp" alt="${alt}" loading="lazy">`;
  tile.onclick = () => { showPhoto(i); viewer.showModal(); };
  gallery.append(tile);
});
function moveGallery(step) {
  const stride = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
  const end = gallery.scrollWidth - gallery.clientWidth;
  let left = gallery.scrollLeft + step * stride;
  if (step > 0 && gallery.scrollLeft >= end - 2) left = 0;
  if (step < 0 && gallery.scrollLeft < 2) left = end;
  gallery.scrollTo({left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
let review = 0;
function moveReview(step) {
  review = (review + step + reviews.length) % reviews.length;
  const [quote, name, date] = reviews[review];
  $('blockquote').textContent = '«' + quote + '»';
  $('figcaption').textContent = name + ', ' + date;
}
moveReview(0);
for (const [root, action] of [['#works', moveGallery], ['#viewer', step => showPhoto(currentPhoto + step)], ['#reviews', moveReview]]) {
  $(root + ' .prev').onclick = () => action(-1);
  $(root + ' .next').onclick = () => action(1);
}
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
};
let touchX;
viewer.ontouchstart = event => { touchX = event.touches[0].clientX; };
viewer.ontouchend = event => {
  const distance = touchX - event.changedTouches[0].clientX;
  if (Math.abs(distance) > 60) showPhoto(currentPhoto + Math.sign(distance));
};
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
});
