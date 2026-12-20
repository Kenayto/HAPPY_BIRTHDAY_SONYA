/* Birthday site for Sonya — customise the text and photo list below. */
const $ = (selector) => document.querySelector(selector);
const backgroundMusic = $('#background-music');

// Sound can only start after a real user gesture in most mobile browsers.
// The first tap on the opening screen starts the music and it keeps playing
// across all screens. The audio element is outside the screen containers.
function startBackgroundMusic({ restart = false } = {}) {
  if (!backgroundMusic) return;
  if (restart) {
    backgroundMusic.pause();
    try { backgroundMusic.currentTime = 0; } catch (_) { /* wait for metadata */ }
  }
  backgroundMusic.loop = true;
  backgroundMusic.volume = 0.42;
  if (backgroundMusic.paused) {
    const playRequest = backgroundMusic.play();
    if (playRequest && typeof playRequest.catch === 'function') {
      playRequest.catch(() => {
        // If a browser blocks playback, the next tap will retry.
      });
    }
  }
}
const screens = [...document.querySelectorAll('.screen')];
const photoPages = [
  { note: 'little moments, big memories ♡', photos: ['photo_01.jpg', 'photo_02.jpg'] },
  { note: 'you make ordinary days special', photos: ['photo_03.jpg', 'photo_04.jpg'] },
  { note: 'more memories to keep forever ✦', photos: ['photo_05.jpg', 'photo_06.jpg'] },
  { note: 'a little bit of magic in every day ♡', photos: ['photo_07.jpg', 'photo_08.jpg'] },
  { note: 'beautiful places, brighter memories', photos: ['photo_09.jpg', 'photo_10.jpg'] },
  { note: 'the world looks better with you in it ✦', photos: ['photo_11.jpg', 'photo_12.jpg'] },
  { note: 'your smile is a whole mood ♡', photos: ['photo_13.jpg', 'photo_14.jpg'] },
  { note: 'the little things become big memories', photos: ['photo_15.jpg', 'photo_16.jpg'] },
  { note: 'one of a kind, always', photos: ['photo_17.jpg', 'photo_18.jpg'] },
  { note: 'moments worth keeping forever ♡', photos: ['photo_19.jpg', 'photo_20.jpg'] },
  { note: 'better together ✦', photos: ['photo_21.jpg', 'photo_22.jpg'] },
  { note: 'and many more memories to come ♡', photos: ['photo_23.jpg', 'photo_24.jpg'] }
];
const allPhotoNames = photoPages.flatMap(page => page.photos);
// Exact filenames from the user's videos folder (extensions are case-sensitive on GitHub Pages).
const heartVideoNames = [
  'video1.mp4', 'video2.mp4', 'video3.mp4', 'video4.mp4', 'video5.mp4',
  'video6.mp4', 'video7.mp4', 'video8.mp4', 'video9.mp4', 'video10.mp4',
  'video11.mp4', 'video12.mp4', 'video13.mp4', 'video14.mp4', 'video15.mp4',
  'video16.mp4', 'video17.mp4', 'video18.mp4', 'video19.mp4', 'video20.mp4',
  'video21.mp4', 'video22.mp4', 'video23.mp4', 'video24.mp4', 'video25.mp4',
  'video26.mp4', 'video27.mp4'
];
const imagePath = (filename) => `assets/images/${filename}`;
const videoPath = (filename) => `assets/videos/${filename}`;
let currentScreen = 'rain-screen';
let currentPage = -1; // -1 = cover, 0..n-1 = photo spreads
let countdownStarted = false;
let touchStartX = null;
let touchStartY = null;
let transitionLock = false;
let memoryBubbleTimer = null;
const HEART_CELLS = [
  // 7 columns × 6 rows = 27 video tiles, arranged as a heart.
  [1,0],[2,0],[4,0],[5,0],
  [0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],
  [0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],
  [1,3],[2,3],[3,3],[4,3],[5,3],
  [2,4],[3,4],[4,4],
  [3,5]
];

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  currentScreen = id;
  syncMemoryBubbles(id);
}

function spawnMemoryBubble(layer, initial = false) {
  if (!layer || !layer.isConnected) return;
  const bubble = document.createElement('span');
  const symbols = ['♡', '♥', 'ღ', '❥'];
  bubble.className = 'memory-bubble';
  bubble.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  const duration = 7.2 + Math.random() * 5.4;
  bubble.style.left = `${3 + Math.random() * 94}%`;
  bubble.style.fontSize = `${13 + Math.random() * 23}px`;
  bubble.style.setProperty('--bubble-duration', `${duration.toFixed(2)}s`);
  bubble.style.setProperty('--bubble-drift', `${Math.round(Math.random() * 150 - 75)}px`);
  bubble.style.setProperty('--bubble-tilt', `${Math.round(Math.random() * 70 - 35)}deg`);
  bubble.style.setProperty('--bubble-opacity', (0.17 + Math.random() * 0.2).toFixed(2));
  if (initial) bubble.style.animationDelay = `${-(Math.random() * duration).toFixed(2)}s`;
  bubble.addEventListener('animationend', () => bubble.remove(), { once: true });
  layer.appendChild(bubble);
}

function syncMemoryBubbles(screenId) {
  if (memoryBubbleTimer) {
    clearInterval(memoryBubbleTimer);
    memoryBubbleTimer = null;
  }
  document.querySelectorAll('.bubble-layer').forEach(layer => {
    if (layer.id !== `${screenId.replace('-screen', '')}-bubbles`) layer.replaceChildren();
  });
  if (!['character-screen', 'card-screen', 'portrait-screen', 'final-screen'].includes(screenId)) return;
  const layer = document.querySelector(`#${screenId} .bubble-layer`);
  if (!layer) return;
  // Populate the scene immediately, then continuously add new hearts as older ones pop.
  for (let i = 0; i < 13; i++) spawnMemoryBubble(layer, true);
  memoryBubbleTimer = window.setInterval(() => spawnMemoryBubble(layer), 620);
}
function makeRain() {
  const rain = $('#rain');
  // Decorative rain: hearts and tiny stars only — no binary strings or random letters.
  const hearts = ['♥', '♡', '❤', '❥', '❣', 'ღ'];
  const heartClusters = ['♡ ♥ ♡', '♥ ♡ ♥', '♡  ♡  ♥', '♥  ♥  ♡', 'ღ ♥ ღ'];
  const isMobile = window.matchMedia('(max-width: 600px)').matches;
  // Dense enough to fill the viewport while keeping the middle readable.
  const count = isMobile ? 150 : 260;

  for (let i = 0; i < count; i++) {
    const item = document.createElement('span');
    const choice = Math.random();
    let type;
    if (choice > 0.91) {
      type = 'star';
      item.textContent = Math.random() > 0.5 ? '✦' : '✧';
    } else if (choice > 0.77 || i % 11 === 0) {
      type = 'heart-cluster';
      item.textContent = heartClusters[Math.floor(Math.random() * heartClusters.length)];
    } else if (Math.random() > 0.47) {
      type = 'heart-solid';
      item.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    } else {
      type = 'heart-outline';
      item.textContent = '♡';
    }
    item.className = `rain-heart ${type}`;

    const x = Math.random() * 100;
    const duration = 5.2 + Math.random() * 7.2;
    const opacity = 0.34 + Math.random() * 0.48;
    const startAngle = (Math.random() * 100) - 50;
    const endAngle = startAngle + (Math.random() * 190 + 70);
    const minFont = isMobile ? 10 : 11;
    const maxFont = isMobile ? 19 : 25;
    const fontSize = minFont + Math.random() * (maxFont - minFont);

    item.style.left = `${x}%`;
    item.style.fontSize = `${fontSize.toFixed(1)}px`;
    item.style.animationDuration = `${duration.toFixed(2)}s`;
    // Negative delays populate the whole screen immediately on page load.
    item.style.animationDelay = `${-Math.random() * duration}s`;
    item.style.setProperty('--drift', `${Math.random() * 220 - 110}px`);
    item.style.setProperty('--rotate-start', `${startAngle}deg`);
    item.style.setProperty('--rotate-end', `${endAngle}deg`);
    item.style.setProperty('--rain-opacity', opacity.toFixed(2));
    rain.appendChild(item);
  }
}

function spawnContourBurst(word) {
  const layer = $('#countdown-fx');
  const target = $('#countdown-word');
  if (!layer || !word) return;

  // Render the current word to a small off-screen canvas and sample its glyph edges.
  // This lets the tiny hearts appear around the actual letter/digit shapes, not a box.
  const css = getComputedStyle(target);
  const fontSize = Number.parseFloat(css.fontSize) || 64;
  const letterSpacing = css.letterSpacing === 'normal' ? 0 : (Number.parseFloat(css.letterSpacing) || 0);
  const font = `${css.fontWeight} ${fontSize}px ${css.fontFamily}`;
  const chars = [...word];
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) return;
  measureCtx.font = font;
  const widths = chars.map(char => measureCtx.measureText(char).width);
  const textWidth = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, chars.length - 1) * letterSpacing;
  const padding = 8;
  const cssWidth = Math.max(12, textWidth + padding * 2);
  const cssHeight = fontSize * 1.55;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(cssWidth * scale);
  canvas.height = Math.ceil(cssHeight * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  let cursor = padding;
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, cssHeight / 2);
    cursor += widths[index] + letterSpacing;
  });

  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  const pixelAlpha = (x, y) => {
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return 0;
    return data[(y * canvas.width + x) * 4 + 3];
  };
  const outline = [];
  // Pixel step 2 (one CSS pixel) keeps sampling quick on phones.
  for (let y = 2; y < canvas.height - 2; y += 2) {
    for (let x = 2; x < canvas.width - 2; x += 2) {
      if (pixelAlpha(x, y) < 100) continue;
      if (pixelAlpha(x - 2, y) < 35 || pixelAlpha(x + 2, y) < 35 ||
          pixelAlpha(x, y - 2) < 35 || pixelAlpha(x, y + 2) < 35) {
        outline.push({ x: x / scale, y: y / scale });
      }
    }
  }
  if (!outline.length) return;

  const rect = target.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const particleCount = Math.min(120, Math.max(42, word.length * 9));
  const particleSymbols = ['♥', '♡', '❤', '✦'];
  const particleColors = ['#ff70b7', '#ff2e72', '#ffd1e5', '#d7194d'];

  for (let i = 0; i < particleCount; i++) {
    const point = outline[Math.floor(Math.random() * outline.length)];
    const particle = document.createElement('span');
    particle.className = 'countdown-particle';
    particle.textContent = particleSymbols[Math.floor(Math.random() * particleSymbols.length)];
    particle.style.left = `${centerX - cssWidth / 2 + point.x + (Math.random() * 3 - 1.5)}px`;
    particle.style.top = `${centerY - cssHeight / 2 + point.y + (Math.random() * 3 - 1.5)}px`;
    particle.style.color = particleColors[Math.floor(Math.random() * particleColors.length)];
    const dx = point.x - cssWidth / 2;
    const dy = point.y - cssHeight / 2;
    const angle = Math.atan2(dy, dx) + (Math.random() * 0.7 - 0.35);
    const distance = 22 + Math.random() * 48;
    particle.style.setProperty('--burst-x', `${Math.cos(angle) * distance}px`);
    particle.style.setProperty('--burst-y', `${Math.sin(angle) * distance}px`);
    particle.style.setProperty('--spin', `${Math.random() * 130 - 65}deg`);
    particle.style.setProperty('--particle-size', `${8 + Math.random() * 8}px`);
    particle.style.animationDuration = `${760 + Math.random() * 260}ms`;
    layer.appendChild(particle);
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
  }
}
function runCountdown() {
  if (countdownStarted) return;
  countdownStarted = true;
  const target = $('#countdown-word');
  $('.tap-hint').style.opacity = '0';
  const words = ['3', '2', '1', 'HAPPY', 'BIRTHDAY', 'TO', 'SONYA', '20 YEARS', '♥'];
  let index = 0;

  const showNext = () => {
    const word = words[index];
    target.textContent = word;
    target.classList.remove('word-fading', 'finished');
    target.style.animation = 'none';
    void target.offsetWidth;
    target.style.animation = '';
    spawnContourBurst(word);

    // The last heart is the transition point: the rain fades only once it appears.
    if (word === '♥') {
      window.setTimeout(() => $('#rain').classList.add('rain-ended'), 500);
    }

    const holdDuration = index < 3 ? 1050 : 1320;
    window.setTimeout(() => target.classList.add('word-fading'), holdDuration - 360);
    index++;
    if (index < words.length) {
      window.setTimeout(showNext, holdDuration);
    } else {
      window.setTimeout(() => {
        const next = $('#rain-screen').querySelector('.screen-hit');
        next.dataset.next = 'character-screen';
        next.setAttribute('aria-label', 'Перейти до привітання');
        $('#countdown-word').classList.add('finished');
        $('#rain-screen .tap-hint').textContent = 'tap to continue';
        $('#rain-screen .tap-hint').style.opacity = '1';
      }, 820);
    }
  };
  showNext();
}
function renderSpread(direction = 'next') {
  const pair = $('#photo-pair');
  pair.className = `photo-pair ${direction === 'prev' ? 'from-prev' : 'from-next'}`;
  pair.innerHTML = '';
  const page = photoPages[currentPage];
  const note = $('#page-note');
  note.classList.remove('note-enter');
  note.textContent = page.note;
  void note.offsetWidth;
  note.classList.add('note-enter');

  page.photos.forEach((filename, index) => {
    const frame = document.createElement('div');
    frame.className = 'memory-photo';
    frame.style.setProperty('--photo-index', index);
    const img = document.createElement('img');
    img.src = imagePath(filename);
    img.alt = `Фото ${currentPage * 2 + index + 1}`;
    img.loading = 'eager';
    img.decoding = 'async';
    img.onload = () => {
      const landscape = img.naturalWidth > img.naturalHeight;
      frame.classList.toggle('is-landscape', landscape);
      frame.classList.toggle('is-portrait', !landscape);
    };
    img.onerror = () => {
      img.remove();
      const placeholder = document.createElement('span');
      placeholder.className = 'photo-placeholder';
      placeholder.textContent = `Не вдалося завантажити ${filename}`;
      frame.appendChild(placeholder);
    };
    frame.appendChild(img);
    pair.appendChild(frame);
  });
  void pair.offsetWidth;
  requestAnimationFrame(() => pair.classList.add('is-entering'));

  $('#page-number').textContent = `${String(currentPage + 1).padStart(2, '0')} / ${String(photoPages.length).padStart(2, '0')}`;
  $('#page-counter').textContent = `Розворот ${currentPage + 1} з ${photoPages.length}`;
  $('#prev-page').disabled = currentPage <= 0;
  $('#next-page').disabled = false;
  $('#card').style.transform = 'rotateY(180deg)';
}
function openCover() {
  currentPage = -1;
  $('#card').style.transform = 'rotateY(0deg)';
  $('#page-counter').textContent = 'Обкладинка';
  $('#prev-page').disabled = true;
  $('#next-page').disabled = false;
}
function nextPage() {
  if (transitionLock) return;
  if (currentPage === -1) {
    currentPage = 0;
    renderSpread();
  } else if (currentPage < photoPages.length - 1) {
    currentPage++;
    renderSpread('next');
  } else {
    transitionLock = true;
    $('#card').style.transform = 'rotateY(0deg) scale(.94)';
    $('#page-counter').textContent = 'Закриваємо листівку…';
    setTimeout(() => { showPortraitMoment(); transitionLock = false; }, 850);
  }
}
function previousPage() {
  if (transitionLock) return;
  if (currentScreen !== 'card-screen') return;
  if (currentPage > 0) {
    currentPage--;
    renderSpread('prev');
  } else if (currentPage === 0) {
    currentPage = -1;
    openCover();
  }
}
function showPortraitMoment() {
  showScreen('portrait-screen');
}

function showFinalHeart() {
  const container = $('#photo-heart');
  container.classList.remove('is-building');
  container.innerHTML = '';
  HEART_CELLS.forEach(([x, y], i) => {
    const tile = document.createElement('div');
    tile.className = 'heart-tile';
    tile.style.gridColumn = x + 1;
    tile.style.gridRow = y + 1;
    tile.style.setProperty('--tile-index', i);
    const angle = Math.random() * Math.PI * 2;
    const distance = 48 + Math.random() * 96;
    tile.style.setProperty('--scatter-x', `${Math.cos(angle) * distance}px`);
    tile.style.setProperty('--scatter-y', `${Math.sin(angle) * distance}px`);
    tile.style.setProperty('--scatter-rotate', `${Math.round(Math.random() * 70 - 35)}deg`);

    const filename = heartVideoNames[i];
    const video = document.createElement('video');
    video.src = videoPath(filename);
    video.setAttribute('aria-label', `Анімований спогад ${i + 1}`);
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.disablePictureInPicture = true;
    video.addEventListener('error', () => {
      video.remove();
      tile.classList.add('heart-tile-fallback');
      tile.textContent = `Перевір ${filename}`;
      tile.title = `Перевір формат/кодек файлу ${filename} у assets/videos/`;
    }, { once: true });
    tile.appendChild(video);
    // Explicit play() helps mobile browsers start muted inline videos after the final-screen interaction.
    video.play().catch(() => {});
    container.appendChild(tile);
  });
  showScreen('final-screen');
  requestAnimationFrame(() => container.classList.add('is-building'));
}
function goBack() {
  if (currentScreen === 'final-screen') { showScreen('portrait-screen'); }
  else if (currentScreen === 'portrait-screen') { showScreen('card-screen'); currentPage = photoPages.length - 1; renderSpread('prev'); }
  else if (currentScreen === 'card-screen') { showScreen('character-screen'); }
  else if (currentScreen === 'character-screen') { showScreen('rain-screen'); }
}
makeRain();
$('#start-countdown').addEventListener('click', () => {
  // This click is the required user gesture for audible autoplay on phones.
  startBackgroundMusic();
  if (!countdownStarted) runCountdown();
  else if ($('#countdown-word').textContent === '♥' || $('#countdown-word').classList.contains('finished')) showScreen('character-screen');
});
$('#rain-screen .screen-hit').addEventListener('click', (event) => {
  if (event.currentTarget.dataset.next === 'character-screen') showScreen('character-screen');
});
document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => showScreen(button.dataset.next)));
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', goBack));
$('#character-screen .screen-hit').addEventListener('click', () => { showScreen('card-screen'); openCover(); });
$('#next-page').addEventListener('click', nextPage);
$('#prev-page').addEventListener('click', previousPage);
$('#swipe-catcher').addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; touchStartY = event.changedTouches[0].clientY; }, {passive:true});
$('#swipe-catcher').addEventListener('touchend', event => {
  if (touchStartX === null) return;
  const dx = event.changedTouches[0].clientX - touchStartX;
  const dy = event.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? nextPage() : previousPage();
  touchStartX = touchStartY = null;
}, {passive:true});
$('#swipe-catcher').addEventListener('click', event => {
  // Desktop fallback: click right half to advance, left half to go back.
  const rect = event.currentTarget.getBoundingClientRect();
  event.clientX > rect.left + rect.width / 2 ? nextPage() : previousPage();
});
$('#portrait-continue').addEventListener('click', showFinalHeart);
$('#portrait-screen .screen-hit').addEventListener('click', showFinalHeart);
$('#restart').addEventListener('click', () => {
  startBackgroundMusic({ restart: true });
  countdownStarted = false;
  $('#countdown-word').textContent = '';
  $('#countdown-word').classList.remove('finished', 'word-fading');
  $('#countdown-fx').innerHTML = '';
  $('#rain-screen .tap-hint').textContent = 'tap to begin';
  $('#rain-screen .tap-hint').style.opacity = '1';
  $('#start-countdown').dataset.next = '';
  $('#rain').classList.remove('rain-ended');
  showScreen('rain-screen');
});
