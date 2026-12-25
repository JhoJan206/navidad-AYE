'use strict';

const chapters = [
  ['portada', 'Portada'],
  ['carta', 'Una carta para ti'],
  ['playlist', 'La playlist'],
  ['posters-1', 'Pósters · Primera parte'],
  ['posters-2', 'Pósters · Segunda parte'],
  ['biblioteca', 'La biblioteca'],
  ['misterio', 'El código de medianoche'],
  ['maraton', 'Palomitas, cobijita y maratón'],
  ['armar', 'Pieza por pieza'],
  ['bonus', 'Navidad en colores'],
  ['despedida', 'Contraportada'],
];

const byId = (id) => document.getElementById(id);
const indexDialog = byId('index-dialog');
const detailDialog = byId('detail-dialog');
const previous = byId('previous-page');
const next = byId('next-page');
const magazine = byId('magazine');
const stage = byId('book-stage');
const singlePageLayout = window.matchMedia('(max-width: 759px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let pageIndex = 0;
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function buttonLink(text, href, { download = false, external = false, outline = false } = {}) {
  const link = element('a', `button ${outline ? 'button-outline' : 'button-primary'}`, text);
  link.href = href;
  if (download) link.download = typeof download === 'string' ? download : '';
  if (external) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  return link;
}

function setCurrent(node, current) {
  if (current) node.setAttribute('aria-current', 'page');
  else node.removeAttribute('aria-current');
}

let turn;
let gesture;
const pageAt = index => byId(chapters[index][0]);
const clamp = value => Math.max(0, Math.min(1, value));

function displayPage(index) {
  magazine.dataset.view = index === 0 ? 'front' : index === chapters.length - 1 ? 'back' : 'spread';
  chapters.forEach(([id], position) => {
    byId(id).hidden = position !== index;
    setCurrent(byId('index-' + id), position === index);
  });
  previous.hidden = index === 0;
  next.hidden = index === chapters.length - 1;
}

function snapshot(index, right) {
  const page = pageAt(index);
  const rect = page.getBoundingClientRect();
  const split = !singlePageLayout.matches && page.classList.contains('spread');
  const width = split ? rect.width / 2 : rect.width;
  const offset = split && right ? width : 0;
  const face = element('div', 'paper-face');
  const copy = page.cloneNode(true);
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach(node => {
    node.classList.add('print-' + node.id);
    node.removeAttribute('id');
  });
  copy.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
  if (copy.querySelector('canvas')) {
    copy.querySelector('canvas').getContext('2d').drawImage(page.querySelector('canvas'), 0, 0);
  }
  Object.assign(copy.style, {
    position: 'absolute', left: -offset + 'px', top: '0',
    width: rect.width + 'px', height: rect.height + 'px',
  });
  face.append(copy);
  return { face, split, width, height: rect.height, left: rect.left - stage.getBoundingClientRect().left + offset };
}

function beginTurn(target) {
  const forward = target > pageIndex;
  const front = snapshot(pageIndex, forward);
  const rest = front.split && snapshot(pageIndex, !forward);
  displayPage(target);
  const back = snapshot(target, !forward);
  const layer = element('div', 'turn-layer');
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  const leaf = element('div', 'leaf');
  leaf.style.transformOrigin = forward ? 'left center' : 'right center';
  back.face.classList.add('reverse');
  if (rest) {
    layer.append(rest.face);
    Object.assign(rest.face.style, { left: rest.left + 'px', width: rest.width + 'px', height: rest.height + 'px' });
  }
  // Each strip has both printed sides and shares an edge with its neighbour.
  const strips = Array.from({ length: 8 }, (_, i) => {
    const strip = element('div', 'strip');
    for (const side of [front, back]) {
      const face = side.face.cloneNode(true);
      const canvas = face.querySelector('canvas');
      if (canvas) canvas.getContext('2d').drawImage(side.face.querySelector('canvas'), 0, 0);
      const start = (side === front ? i : 7 - i) * 12.5;
      const print = face.firstChild;
      print.style.left = (parseFloat(print.style.left) - start * side.width / 100) + 'px';
      face.style.setProperty('--shade-start', Math.abs(start - 50) / 180);
      face.style.setProperty('--shade-end', Math.abs(start + 12.5 - 50) / 180);
      strip.append(face);
    }
    leaf.append(strip);
    return strip;
  });
  layer.append(leaf);
  stage.append(layer);
  turn = { target, forward, front, rest, back, layer, leaf, strips, progress: 0 };
  drawTurn(0);
}

function drawTurn(progress) {
  const { front, back, leaf, forward, rest } = turn;
  turn.progress = progress;
  const direction = forward ? 1 : -1;
  const bend = Math.sin(progress * Math.PI);
  const mix = (a, b) => a + (b - a) * progress;
  const width = mix(front.width, back.width);
  const height = mix(front.height, back.height);
  const end = back.left + direction * back.width;
  Object.assign(leaf.style, {
    left: mix(front.left, end) + 'px', width: width + 'px', height: height + 'px',
    transform: 'rotateY(' + (-direction * 180 * progress) + 'deg) skewY(' + (-direction * bend * 2) + 'deg)',
  });
  leaf.style.setProperty('--curl', bend);
  // Integrate the slope along the sheet, starting at the bound edge.
  let x = forward ? 0 : width;
  let z = 0;
  const span = width / turn.strips.length;
  for (let i = 0; i < turn.strips.length; i++) {
    const strip = turn.strips[forward ? i : turn.strips.length - 1 - i];
    const position = (i + .5) / turn.strips.length;
    const slope = direction * bend * (.5 - position) * 1.1;
    const origin = forward ? 0 : span;
    strip.style.width = span + .7 + 'px';
    strip.style.transformOrigin = origin + 'px center';
    strip.style.transform = 'translate3d(' + (x - origin) + 'px,0,' + z + 'px) rotateY(' + slope + 'rad)';
    x += direction * span * Math.cos(slope);
    z -= direction * span * Math.sin(slope);
    for (const side of [front, back]) {
      if (front.height === back.height && front.width === back.width) break;
      const face = side === front ? strip.firstChild : strip.lastChild;
      face.firstChild.style.transformOrigin = 'left top';
      face.firstChild.style.transform = 'scale(' + width / side.width + ',' + height / side.height + ')';
    }
  }
  if (rest && back.split) {
    // Retira el papel ya cubierto para que los estantes no asomen entre los pliegues.
    const angle = Math.PI * progress;
    const depth = (forward ? x : width - x) * Math.sin(angle) + z * Math.cos(angle);
    const projection = 2450 / (2450 - depth);
    const covered = Math.max(0, -Math.cos(angle) * (forward ? x : width - x) * projection - 2);
    rest.face.style.clipPath = forward
      ? 'inset(0 ' + covered + 'px 0 0)'
      : 'inset(0 0 0 ' + covered + 'px)';
  } else if (rest) rest.face.style.opacity = clamp(1.4 - progress * 2);
  if (!front.split && back.split) {
    magazine.style.clipPath = forward ? 'inset(-50px -60px -80px 50%)' : 'inset(-50px 50% -80px -60px)';
    magazine.style.opacity = clamp(progress * 4);
  }
}

function finishTurn(commit) {
  if (!turn) return;
  cancelAnimationFrame(turn.frame);
  turn.layer.remove();
  magazine.style.clipPath = '';
  magazine.style.opacity = '';
  if (commit) pageIndex = turn.target;
  turn = undefined;
  displayPage(pageIndex);
  if (commit) {
    const hash = '#' + chapters[pageIndex][0];
    if (location.hash !== hash) history.pushState(null, '', hash);
    window.scrollTo(0, 0);
    pageAt(pageIndex).querySelector('h1,h2').focus({ preventScroll: true });
  }
}

function settle(commit) {
  const start = turn.progress;
  const end = commit ? 1 : 0;
  const duration = 180 + 540 * Math.abs(end - start);
  const time = performance.now();
  function step(now) {
    const t = clamp((now - time) / duration);
    const eased = start === 0 ? (1 - Math.cos(t * Math.PI)) / 2 : 1 - (1 - t) ** 3;
    drawTurn(start + (end - start) * eased);
    if (t < 1) turn.frame = requestAnimationFrame(step);
    else finishTurn(commit);
  }
  turn.frame = requestAnimationFrame(step);
}

function goTo(index) {
  if (index < 0 || index >= chapters.length || index === pageIndex || turn) return;
  if (reducedMotion.matches) {
    location.hash = chapters[index][0];
    return;
  }
  beginTurn(index);
  settle(true);
}

function showPage(focusHeading = false) {
  gesture = undefined;
  finishTurn(false);
  const requested = Math.max(0, chapters.findIndex(([id]) => '#' + id === location.hash));
  if (focusHeading && requested !== pageIndex && !reducedMotion.matches) return goTo(requested);
  pageIndex = requested;
  displayPage(pageIndex);
  if (focusHeading) {
    window.scrollTo(0, 0);
    pageAt(pageIndex).querySelector('h1,h2').focus({ preventScroll: true });
  }
}

stage.addEventListener('pointerdown', event => {
  if (turn || gesture || !event.isPrimary || event.button !== 0) return;
  const edge = event.target.closest('.edge');
  if (!edge) return;
  const direction = edge === next ? 1 : -1;
  gesture = { id: event.pointerId, direction, x: event.clientX, width: magazine.clientWidth, distance: 0 };
  stage.setPointerCapture(event.pointerId);
  event.preventDefault();
});

stage.addEventListener('pointermove', event => {
  if (event.pointerId !== gesture?.id) return;
  gesture.distance = (gesture.x - event.clientX) * gesture.direction;
  if (gesture.distance < 5 && !turn) return;
  if (reducedMotion.matches) return;
  if (!turn) beginTurn(pageIndex + gesture.direction);
  drawTurn(clamp(gesture.distance / (gesture.width * .82)));
});

function release(event) {
  if (event.pointerId !== gesture?.id) return;
  const { distance, direction, width } = gesture;
  gesture = undefined;
  const commit = event.type === 'pointerup' && (distance >= width * .23 || (!turn && Math.abs(distance) < 5));
  if (turn) settle(commit);
  else if (commit) goTo(pageIndex + direction);
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(name, release);
window.addEventListener('resize', () => {
  gesture = undefined;
  finishTurn(false);
});


chapters.forEach(([id, title], index) => {
  const page = byId(id);
  if (page.classList.contains('spread')) {
    const folio = element('span', 'folio', 'Aye  /  ' + String(index * 2).padStart(2, '0'));
    folio.setAttribute('aria-hidden', 'true');
    page.append(folio);
  }
  const entry = element('a', 'index-link');
  entry.id = `index-${id}`;
  entry.href = `#${id}`;
  entry.append(element('span', '', String(index + 1).padStart(2, '0')), document.createTextNode(title));
  entry.addEventListener('click', () => indexDialog.close());
  byId('index-links').append(entry);
});

previous.addEventListener('click', event => { if (!event.detail) goTo(pageIndex - 1); });
next.addEventListener('click', event => { if (!event.detail) goTo(pageIndex + 1); });
byId('open-index').addEventListener('click', () => indexDialog.showModal());
window.addEventListener('hashchange', () => showPage(true));


document.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || indexDialog.open || detailDialog.open) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    goTo(pageIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

for (const dialog of [indexDialog, detailDialog]) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

function openDetail(title, ...content) {
  byId('detail-heading').textContent = title;
  byId('detail-body').replaceChildren(...content);
  detailDialog.showModal();
}

function renderPlaylist() {
  const description = byId('playlist-description');
  const action = byId('playlist-link');
  if (playlist.url) {
    description.textContent = 'Para cantar un ratito, pintar con calma o convertir cualquier tarde en un concierto privado.';
    const card = element('a', 'spotify-card');
    card.href = playlist.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    const play = element('span', 'spotify-card-icon', '▶');
    play.setAttribute('aria-hidden', 'true');
    const label = element('span', 'spotify-card-label');
    label.append(element('strong', '', playlist.title), element('span', '', 'Escuchar en Spotify'));
    const arrow = element('span', 'spotify-card-arrow', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    card.append(play, label, arrow);
    action.append(card);
  } else {
    description.textContent = 'Una selección para cantar un ratito, pintar con calma o convertir cualquier tarde en un concierto privado.';
    action.append(element('span', 'playlist-pending', 'La playlist llega pronto'));
  }
  const tracks = byId('playlist-tracks');
  tracks.hidden = playlist.tracks.length === 0;
  for (const { title, artist } of playlist.tracks) tracks.append(element('li', '', `${title} · ${artist}`));
}

function posterImage(poster) {
  const image = element('img');
  image.src = `assets/posters/${poster.file}`;
  image.alt = `Póster de ${poster.name}`;
  image.loading = 'lazy';
  return image;
}

function localPosterData(id) {
  // Los navegadores suelen bloquear fetch() para archivos abiertos con file://.
  return new Promise((resolve, reject) => {
    const script = element('script');
    script.src = `assets/posters/local/${id}.js`;
    script.onload = () => {
      const data = window.posterDownloads?.[id];
      if (data) resolve(data);
      else reject(new Error('El póster no está disponible.'));
      script.remove();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('No se pudo cargar el póster.'));
    };
    document.head.append(script);
  });
}

posters.forEach((poster, index) => {
  const card = element('button', 'poster-button');
  card.type = 'button';
  card.setAttribute('aria-label', `Ampliar póster de ${poster.name}`);
  card.setAttribute('aria-haspopup', 'dialog');
  const label = element('span', 'poster-label');
  const expand = element('span', '', '↗');
  expand.setAttribute('aria-hidden', 'true');
  label.append(element('span', '', poster.name), expand);
  const frame = element('span', 'poster-frame');
  const artist = element('button', 'artist', poster.name);
  artist.setAttribute('aria-haspopup', 'dialog');
  artist.setAttribute('aria-label', 'Ver póster de ' + poster.name);
  artist.addEventListener('click', () => card.click());
  document.querySelector('.artists').append(artist);
  frame.append(posterImage(poster));
  card.append(frame, label);
  card.addEventListener('click', () => {
    const image = posterImage(poster);
    image.loading = 'eager';
    const download = element('button', 'button button-primary', 'Descargar imagen ↓');
    download.type = 'button';
    const status = element('p');
    status.setAttribute('role', 'status');
    status.hidden = true;
    download.addEventListener('click', async () => {
      download.disabled = true;
      status.hidden = true;
      try {
        const source = location.protocol === 'file:' ? await localPosterData(poster.id) : image.src;
        const response = await fetch(source);
        if (!response.ok) throw new Error('El póster no está disponible.');
        const url = URL.createObjectURL(await response.blob());
        const link = buttonLink('', url, { download: `${poster.id}.png` });
        document.body.append(link);
        try {
          link.click();
        } finally {
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 30_000);
        }
      } catch {
        status.textContent = 'No se pudo descargar el póster. Inténtalo de nuevo.';
        status.hidden = false;
      } finally {
        download.disabled = false;
      }
    });
    openDetail(poster.name, image, download, status);
  });
  const wall = index < 3 ? 1 : 2;
  const featured = index % 3 === 0;
  byId(featured ? `poster-feature-${wall}` : `poster-grid-${wall}`).append(card);
});

function bookCover(book) {
  const cover = element('span', 'book-cover');
  if (book.cover) {
    const image = element('img');
    image.src = book.cover;
    image.alt = '';
    image.loading = 'lazy';
    cover.append(image);
    if (book.coloring) cover.classList.add('coloring');
  } else {
    cover.classList.add('blank-cover');
  }
  cover.setAttribute('aria-hidden', 'true');
  return cover;
}

function featuredBook(book) {
  if (!book.pdf && !book.url) {
    const slot = element('div', 'book-button');
    slot.append(bookCover(book));
    return slot;
  }
  const card = element('button', 'book-button');
  card.type = 'button';
  card.setAttribute('aria-haspopup', 'dialog');
  card.setAttribute('aria-label', book.title || 'Abrir libro');
  card.append(bookCover(book));
  card.addEventListener('click', () => {
    const actions = element('div', 'button-row');
    if (book.pdf) {
      actions.append(buttonLink('Leer PDF ↗', book.pdf, { external: true, outline: true }));
      actions.append(buttonLink('Descargar PDF ↓', book.pdf, { download: true }));
    }
    if (book.url) actions.append(buttonLink('Abrir enlace ↗', book.url, { external: true }));
    const description = element('p', '', book.description || book.author);
    description.hidden = !description.textContent;
    openDetail(book.title || 'Libro', bookCover(book), description, actions);
  });
  return card;
}

const spineColors = ['#954937', '#cc9355', '#40776e', '#653f54', '#c17978', '#a8a594', '#255659', '#bd7043', '#6d5073'];
const spineHeights = [83, 92, 72, 93, 78, 87, 94, 76, 89];

function bookSpines(count, start) {
  const group = element('div', 'shelf-spines');
  group.style.flex = count + ' 1 0';
  group.setAttribute('aria-hidden', 'true');
  for (let position = 0; position < count; position++) {
    const index = (position + start) % spineColors.length;
    const spine = element('span', 'book-spine');
    spine.style.setProperty('--spine-color', spineColors[index]);
    spine.style.setProperty('--spine-height', `${spineHeights[index]}%`);
    spine.style.setProperty('--spine-width', `${13 + (index * 7) % 15}px`);
    group.append(spine);
  }
  return group;
}

const libraryShelves = byId('book-grid');
const shelfLayouts = [[1, 3, 6], [5, 2, 3], [3, 4, 3], [7, 1, 2]];
for (let index = 0; index < books.length; index += 2) {
  const row = index / 2;
  const shelf = element('div', 'shelf');
  const [left, middle, right] = shelfLayouts[row % shelfLayouts.length];
  shelf.append(bookSpines(left, row * 2), featuredBook(books[index]));
  if (books[index + 1]) {
    shelf.append(bookSpines(middle, row + 2), featuredBook(books[index + 1]));
  }
  shelf.append(bookSpines(right, row + 5));
  libraryShelves.append(shelf);
}
const watchlistTabs = byId('genre-tabs');
const recommendations = byId('recommendations');
const genres = Object.keys(watchlist);
const ratingStorageKey = 'revista-aye-estrellas';
const ratings = new Map();

try {
  const saved = JSON.parse(localStorage.getItem(ratingStorageKey) || '{}');
  for (const [title, score] of Object.entries(saved || {})) {
    if (Number.isInteger(score) && score >= 1 && score <= 5) ratings.set(title, score);
  }
} catch {
  // Las estrellas también funcionan durante la visita si el navegador bloquea el almacenamiento.
}

function renderFilm([title, type, year, description, poster]) {
  const card = element('article', 'film');
  const cover = element('img', 'film-cover');
  cover.src = `assets/cartelera/${poster}.jpg`;
  cover.alt = '';
  cover.loading = 'lazy';
  cover.width = 64;
  cover.height = 96;
  const copy = element('div', 'film-copy');
  const rating = element('div', 'rating');
  rating.setAttribute('role', 'group');
  rating.setAttribute('aria-label', `Tu puntuación para ${title}`);
  const status = element('span', 'rating-status');
  status.setAttribute('aria-live', 'polite');
  const stars = Array.from({ length: 5 }, (_, index) => {
    const value = index + 1;
    const star = element('button');
    star.type = 'button';
    star.setAttribute('aria-label', value === 1 ? '1 estrella' : `${value} estrellas`);
    star.addEventListener('click', () => {
      if (ratings.get(title) === value) ratings.delete(title);
      else ratings.set(title, value);
      try { localStorage.setItem(ratingStorageKey, JSON.stringify(Object.fromEntries(ratings))); } catch { /* Sigue disponible durante la visita. */ }
      updateRating();
    });
    return star;
  });

  function updateRating() {
    const score = ratings.get(title) || 0;
    stars.forEach((star, index) => {
      star.textContent = index < score ? '★' : '☆';
      star.setAttribute('aria-pressed', String(index + 1 === score));
    });
    status.textContent = score ? `${score} de 5` : 'Sin puntuar';
  }

  updateRating();
  rating.append(...stars, status);
  copy.append(element('p', 'film-meta', `${type} · ${year}`), element('h3', '', title), element('p', '', description), rating);
  card.append(cover, copy);
  return card;
}

function selectGenre(index, focus = false) {
  const tabs = [...watchlistTabs.children];
  tabs.forEach((tab, position) => {
    tab.setAttribute('aria-selected', String(position === index));
    tab.tabIndex = position === index ? 0 : -1;
  });
  document.querySelector('.pick').textContent = '';
  recommendations.setAttribute('aria-labelledby', tabs[index].id);
  recommendations.replaceChildren(...watchlist[genres[index]].map(renderFilm));
  if (focus) tabs[index].focus();
}

genres.forEach((genre, index) => {
  const tab = element('button', 'genre-tab', genre);
  tab.id = `genre-${index}`;
  tab.type = 'button';
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', 'recommendations');
  tab.addEventListener('click', () => selectGenre(index));
  tab.addEventListener('keydown', (event) => {
    const positions = { ArrowLeft: (index + genres.length - 1) % genres.length, ArrowRight: (index + 1) % genres.length, Home: 0, End: genres.length - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    selectGenre(positions[event.key], true);
  });
  watchlistTabs.append(tab);
});

byId('choose-film').addEventListener('click', () => {
  const films = [...recommendations.children];
  const choices = films.filter(film => !film.classList.contains('chosen'));
  const selected = choices[Math.floor(Math.random() * choices.length)];
  for (const film of films) film.classList.toggle('chosen', film === selected);
  document.querySelector('.pick').textContent = 'Hoy toca «' + selected.querySelector('h3').textContent + '».';
});

const palettes = [
  [['Lila', '#c4a4e6'], ['Rosa', '#f3a6cc'], ['Ciruela', '#7c3b75'], ['Crema', '#ffe8d7']],
  [['Uva', '#633778'], ['Fucsia', '#de5f9e'], ['Lavanda', '#e2ccf4'], ['Menta', '#a5d3bd']],
  [['Malva', '#b178b1'], ['Rosa viejo', '#c7829c'], ['Violeta', '#694f9d'], ['Durazno', '#ffd1af']],
  [['Mora', '#694765'], ['Chicle', '#efa0c9'], ['Azul nube', '#bbc9ec'], ['Canela', '#c68f6e']],
];
let paletteIndex = 0;
let paintColor;

function renderPalette() {
  paintColor = palettes[paletteIndex][0][1];
  const swatches = palettes[paletteIndex].map(([name, color]) => {
    const swatch = element('button', 'swatch', name);
    swatch.setAttribute('aria-pressed', String(color === palettes[paletteIndex][0][1]));
    swatch.addEventListener('click', () => {
      paintColor = color;
      for (const item of byId('color-palette').children) item.setAttribute('aria-pressed', String(item === swatch));
    });
    swatch.style.setProperty('--swatch', color);
    return swatch;
  });
  byId('color-palette').replaceChildren(...swatches);
}

byId('shuffle-colors').addEventListener('click', () => {
  paletteIndex = (paletteIndex + 1) % palettes.length;
  renderPalette();
});

renderPlaylist();
selectGenre(0);
renderPalette();
showPage();

byId('case-code').addEventListener('submit', (event) => {
  event.preventDefault();
  const solved = byId('digits').value === '643';
  byId('clue').textContent = solved
    ? '¡Abriste la caja! Dentro hay una llave diminuta y una nota de tu Santa secreto. «Es la llave del reloj. Lo detuve para regalarte un minuto más de Navidad».'
    : 'La cerradura hace clic, pero sigue cerrada. Comprueba primero si las tres cifras suman trece.';
});

const pieces = [3, 2, 5, 6, 4, 8, 7, 1, 0];
let selectedPiece = null;
let preview = false;
let moves = 0;
const tiles = byId('tiles');
function renderPuzzle() {
  const solved = pieces.every((piece, i) => piece === i);
  byId('puzzle-status').textContent = solved ? '¡Foto completa! Movimientos: ' + moves
    : selectedPiece === null ? 'Movimientos: ' + moves : 'Ahora elige la segunda pieza.';
  byId('peek').textContent = preview ? 'Volver al juego' : 'Ver foto';
  byId('peek').setAttribute('aria-pressed', String(preview));
  pieces.forEach((piece, index) => {
    const tile = tiles.children[index];
    const photo = preview ? index : piece;
    tile.style.backgroundPosition = (photo % 3) * 50 + '% ' + Math.floor(photo / 3) * 50 + '%';
    tile.setAttribute('aria-pressed', String(index === selectedPiece && !preview));
    tile.setAttribute('aria-label', 'Casilla ' + (index + 1) + ', pieza ' + (photo + 1));
    tile.disabled = preview || solved;
  });
}
pieces.forEach((_, index) => {
  const tile = element('button');
  tile.addEventListener('click', () => {
    if (selectedPiece === null) selectedPiece = index;
    else {
      if (selectedPiece !== index) {
        [pieces[index], pieces[selectedPiece]] = [pieces[selectedPiece], pieces[index]];
        moves++;
      }
      selectedPiece = null;
    }
    renderPuzzle();
  });
  tiles.append(tile);
});
byId('mix').addEventListener('click', () => {
  for (let i = pieces.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[other]] = [pieces[other], pieces[i]];
  }
  if (pieces.every((piece, i) => piece === i)) pieces.push(pieces.shift());
  moves = 0;
  selectedPiece = null;
  preview = false;
  renderPuzzle();
});
byId('peek').addEventListener('click', () => {
  preview = !preview;
  renderPuzzle();
});
renderPuzzle();

const painting = byId('painting');
const illustration = document.querySelector('#bonus .color-preview img');
const brush = painting.getContext('2d', { willReadFrequently: true });
const undoStack = [];
illustration.loading = 'eager';
illustration.decode().then(() => {
  painting.width = illustration.naturalWidth;
  painting.height = illustration.naturalHeight;
  brush.drawImage(illustration, 0, 0);
  const pixels = brush.getImageData(0, 0, painting.width, painting.height);
  // Keep the original ink boundaries separate so even dark colors can be repainted.
  const ink = new Uint8Array(painting.width * painting.height);
  for (let i = 0; i < ink.length; i++) ink[i] = pixels.data[4 * i] < 150;
  painting.hidden = false;
  illustration.hidden = true;
  byId('paint-tools').hidden = false;
  painting.addEventListener('click', event => {
    const { width, height } = painting;
    const x = Math.floor(event.offsetX * width / painting.clientWidth);
    const y = Math.floor(event.offsetY * height / painting.clientHeight);
    const start = y * width + x;
    if (ink[start] || start >= ink.length) return;
    const fill = parseInt(paintColor.slice(1), 16);
    const region = new Int32Array(ink.length);
    const visited = ink.slice();
    let count = 0;
    function visit(i) {
      if (visited[i] !== 0) return;
      visited[i] = 1;
      region[count++] = i;
    }
    visit(start);
    for (let cursor = 0; cursor < count; cursor++) {
      const i = region[cursor];
      if (i % width) visit(i - 1);
      if (i % width !== width - 1) visit(i + 1);
      visit(i - width);
      visit(i + width);
    }
    const old = pixels.data.slice(start * 4, start * 4 + 3);
    undoStack.push({ region: region.slice(0, count), old });
    if (undoStack.length > 12) undoStack.shift();
    byId('undo').disabled = false;
    const rgb = [fill >> 16, (fill >> 8) & 255, fill & 255];
    for (let i = 0; i < count; i++) pixels.data.set(rgb, region[i] * 4);
    brush.putImageData(pixels, 0, 0);
  });
  byId('undo').addEventListener('click', () => {
    const { region, old } = undoStack.pop();
    for (const i of region) pixels.data.set(old, i * 4);
    brush.putImageData(pixels, 0, 0);
    byId('undo').disabled = !undoStack.length;
  });
  byId('save-art').addEventListener('click', () => {
    const save = element('a');
    save.download = 'navidad-de-aye.png';
    save.href = painting.toDataURL();
    save.click();
  });
}).catch(() => {
  document.querySelector('#bonus .activity-content > p:not(.kicker)').textContent = 'Descarga la lámina para imprimirla y pintarla a tu manera.';
});
