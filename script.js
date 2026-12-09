'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const gameGrid = $('#game-grid');
const pairsCount = $('#pairs-count');
const movesCount = $('#moves-count');
const gameHint = $('#game-hint');
const unlockMessage = $('#unlock-message');
const memoriesSection = $('#memories-section');
const finaleSection = $('#finale-section');
const toast = $('#toast');

const symbols = ['☾', '✦', '♡', '✿'];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matchedPairs = 0;
let moves = 0;
let mismatchTimer = null;
let toastTimer = null;

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createCard(symbol, index) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'memory-card';
  card.dataset.symbol = symbol;
  card.dataset.index = String(index);
  card.setAttribute('aria-label', 'Closed memory card');
  card.innerHTML = `
    <span class="card-inner" aria-hidden="true">
      <span class="card-face card-back">✳</span>
      <span class="card-face card-front">${symbol}</span>
    </span>`;
  card.addEventListener('click', () => flipCard(card));
  return card;
}

function setupGame() {
  window.clearTimeout(mismatchTimer);
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  matchedPairs = 0;
  moves = 0;
  pairsCount.textContent = '0';
  movesCount.textContent = '0';
  gameHint.textContent = "Take your time. There's no rush here.";
  unlockMessage.hidden = true;
  memoriesSection.hidden = true;
  finaleSection.hidden = true;
  gameGrid.replaceChildren();

  const deck = shuffled([...symbols, ...symbols]);
  deck.forEach((symbol, index) => gameGrid.appendChild(createCard(symbol, index)));
}

function flipCard(card) {
  if (lockBoard || card === firstCard || card.classList.contains('is-matched') || card.classList.contains('is-flipped')) return;

  card.classList.add('is-flipped');
  card.setAttribute('aria-label', `Revealed ${card.dataset.symbol}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves += 1;
  movesCount.textContent = String(moves);

  if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
    firstCard.classList.add('is-matched');
    secondCard.classList.add('is-matched');
    firstCard.disabled = true;
    secondCard.disabled = true;
    firstCard.setAttribute('aria-label', `Matched ${firstCard.dataset.symbol}`);
    secondCard.setAttribute('aria-label', `Matched ${secondCard.dataset.symbol}`);
    matchedPairs += 1;
    pairsCount.textContent = String(matchedPairs);
    gameHint.textContent = matchedPairs === 4 ? 'You found every pair. A little surprise is waiting.' : 'A match! Two little pieces found each other.';
    resetTurn();
    if (matchedPairs === 4) {
      unlockMessage.hidden = false;
      unlockMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  } else {
    lockBoard = true;
    gameHint.textContent = 'Not quite a pair. Try another combination.';
    mismatchTimer = window.setTimeout(() => {
      firstCard.classList.remove('is-flipped');
      secondCard.classList.remove('is-flipped');
      firstCard.setAttribute('aria-label', 'Closed memory card');
      secondCard.setAttribute('aria-label', 'Closed memory card');
      resetTurn();
    }, 850);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

// The scrapbook photographs are intentionally local files. Add them to
// assets/memories/ using the paths listed in index.html; missing files keep
// their designed placeholder artwork instead of showing broken-image icons.
const memoryRecords = Array.from(document.querySelectorAll('.photo-frame')).map((frame, index) => {
  const note = frame.closest('.memory-note');
  return {
    frame,
    index,
    source: frame.dataset.photo,
    alt: frame.dataset.alt || 'A memory from our first month',
    title: $('h3', note)?.textContent.trim() || 'A little memory',
    category: $('.note-date', note)?.textContent.trim() || 'A LITTLE MEMORY',
    copy: $('.note-copy > p:last-of-type', note)?.textContent.trim() || '',
    symbol: $('.photo-symbol', frame)?.textContent.trim() || '♡',
    caption: $('.photo-caption', frame)?.textContent.trim() || 'a little moment',
    artworkClass: Array.from(frame.classList).find(name => ['photo-sunrise', 'photo-evening', 'photo-flowers', 'photo-sky', 'photo-midnight', 'photo-notes'].includes(name)) || 'photo-sunrise'
  };
});

const memoryViewer = $('#memory-viewer');
const viewerArt = $('#viewer-art');
const viewerTitle = $('#viewer-title');
const viewerCopy = $('#viewer-copy');
const viewerKicker = $('#viewer-kicker');
const viewerCounter = $('#viewer-counter');
const viewerProgressFill = $('#viewer-progress-fill');
const viewerZoom = $('#viewer-zoom');
const viewerZoomLabel = $('#viewer-zoom-label');
let activeMemoryIndex = 0;
let previouslyFocusedElement = null;
let swipeStart = null;

function loadScrapbookPhoto(record) {
  if (record.frame.querySelector('.memory-photo')) return Promise.resolve(true);
  if (!record.source) return Promise.resolve(false);
  if (record.photoPromise) return record.photoPromise;

  record.photoPromise = new Promise(resolve => {
    const image = new Image();
    image.className = 'memory-photo';
    image.alt = record.alt;
    image.decoding = 'async';
    image.onload = () => {
      record.frame.appendChild(image);
      record.frame.classList.add('has-photo');
      resolve(true);
    };
    image.onerror = () => {
      record.frame.classList.remove('has-photo');
      resolve(false);
    };
    image.src = record.source;
  });
  return record.photoPromise;
}

// Load each large photo only as its frame approaches the viewport. This keeps
// the first page light on mobile data and memory, especially on an iPhone.
if ('IntersectionObserver' in window) {
  const memoryObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const record = memoryRecords.find(item => item.frame === entry.target);
      if (record) loadScrapbookPhoto(record);
      memoryObserver.unobserve(entry.target);
    });
  }, { rootMargin: '180px 0px' });
  memoryRecords.forEach(record => memoryObserver.observe(record.frame));
} else {
  memoryRecords.forEach(loadScrapbookPhoto);
}

function setViewerZoom(zoomed) {
  viewerArt.classList.toggle('is-zoomed', zoomed);
  viewerZoom.setAttribute('aria-pressed', String(zoomed));
  viewerZoomLabel.textContent = zoomed ? 'Fit to frame' : 'Zoom in';
}

function renderMemory(index) {
  if (!memoryRecords.length) return;
  activeMemoryIndex = (index + memoryRecords.length) % memoryRecords.length;
  const record = memoryRecords[activeMemoryIndex];
  viewerArt.className = `viewer-art ${record.artworkClass}`;
  viewerArt.replaceChildren();

  const sourceImage = record.frame.querySelector('.memory-photo');
  if (sourceImage) {
    const image = document.createElement('img');
    image.className = 'viewer-image';
    image.src = sourceImage.currentSrc || sourceImage.src;
    image.alt = record.alt;
    image.draggable = false;
    viewerArt.classList.add('has-photo');
    viewerArt.appendChild(image);
  }

  const stamp = document.createElement('span');
  stamp.className = 'photo-stamp';
  stamp.textContent = `${String(activeMemoryIndex + 1).padStart(2, '0')} / ${String(memoryRecords.length).padStart(2, '0')}`;
  const symbol = document.createElement('span');
  symbol.className = 'photo-symbol';
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = record.symbol;
  const caption = document.createElement('span');
  caption.className = 'photo-caption';
  caption.textContent = record.caption;
  viewerArt.append(stamp, symbol, caption);

  viewerCounter.textContent = `MEMORY ${String(activeMemoryIndex + 1).padStart(2, '0')} / ${String(memoryRecords.length).padStart(2, '0')}`;
  viewerProgressFill.style.width = `${((activeMemoryIndex + 1) / memoryRecords.length) * 100}%`;
  viewerKicker.textContent = `${record.category} · ${String(activeMemoryIndex + 1).padStart(2, '0')}`;
  viewerTitle.textContent = record.title;
  viewerCopy.textContent = record.copy;
  setViewerZoom(false);
}

function openMemory(index) {
  previouslyFocusedElement = document.activeElement;
  renderMemory(index);
  const openedIndex = activeMemoryIndex;
  loadScrapbookPhoto(memoryRecords[openedIndex]).then(loaded => {
    if (loaded && memoryViewer.open && activeMemoryIndex === openedIndex) renderMemory(openedIndex);
  });
  if (typeof memoryViewer.showModal === 'function') {
    memoryViewer.showModal();
  } else {
    memoryViewer.setAttribute('open', '');
  }
  document.body.classList.add('memory-viewer-open');
  window.requestAnimationFrame(() => $('#viewer-close').focus());
}

function closeMemoryViewer() {
  if (typeof memoryViewer.close === 'function' && memoryViewer.open) {
    memoryViewer.close();
  } else {
    memoryViewer.removeAttribute('open');
  }
}

function moveMemory(direction) {
  renderMemory(activeMemoryIndex + direction);
  const nextIndex = activeMemoryIndex;
  loadScrapbookPhoto(memoryRecords[nextIndex]).then(loaded => {
    if (loaded && memoryViewer.open && activeMemoryIndex === nextIndex) renderMemory(nextIndex);
  });
}

memoryRecords.forEach((record, index) => {
  record.frame.addEventListener('click', () => openMemory(index));
});

$('#viewer-close').addEventListener('click', closeMemoryViewer);
$('#viewer-prev').addEventListener('click', () => moveMemory(-1));
$('#viewer-next').addEventListener('click', () => moveMemory(1));
viewerZoom.addEventListener('click', () => setViewerZoom(!viewerArt.classList.contains('is-zoomed')));

// Tapping the image itself toggles zoom; the explicit control remains available
// for discoverability and accessibility on both desktop and mobile.
viewerArt.addEventListener('dblclick', () => setViewerZoom(!viewerArt.classList.contains('is-zoomed')));
viewerArt.addEventListener('pointerdown', event => {
  swipeStart = { x: event.clientX, y: event.clientY };
});
viewerArt.addEventListener('pointerup', event => {
  if (!swipeStart || viewerArt.classList.contains('is-zoomed')) {
    swipeStart = null;
    return;
  }
  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
    moveMemory(deltaX < 0 ? 1 : -1);
  }
  swipeStart = null;
});
viewerArt.addEventListener('pointercancel', () => { swipeStart = null; });

memoryViewer.addEventListener('click', event => {
  if (event.target === memoryViewer) closeMemoryViewer();
});
memoryViewer.addEventListener('close', () => {
  document.body.classList.remove('memory-viewer-open');
  setViewerZoom(false);
  if (previouslyFocusedElement instanceof HTMLElement) previouslyFocusedElement.focus();
});
document.addEventListener('keydown', event => {
  if (!memoryViewer.open) return;
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    moveMemory(1);
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    moveMemory(-1);
  }
});

$('#begin-button').addEventListener('click', () => {
  $('#game-section').scrollIntoView({ behavior: 'smooth' });
});

$('#restart-button').addEventListener('click', setupGame);

$('#unlock-button').addEventListener('click', () => {
  memoriesSection.hidden = false;
  memoriesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

$('#finale-button').addEventListener('click', () => {
  finaleSection.hidden = false;
  finaleSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(startHeartAnimation, 350);
});

$('#back-to-top').addEventListener('click', () => {
  $('#top').scrollIntoView({ behavior: 'smooth' });
});

// Optional music: add your own audio file at assets/music.mp3.
const music = $('#background-music');
const musicToggle = $('#music-toggle');
const musicLabel = $('#music-label');
musicToggle.addEventListener('click', async () => {
  if (music.paused) {
    try {
      await music.play();
      musicToggle.classList.add('is-playing');
      musicToggle.setAttribute('aria-pressed', 'true');
      musicLabel.textContent = 'Pause our song';
    } catch (error) {
      showToast('Add your chosen audio as assets/music.mp3 to enable the music button.');
    }
  } else {
    music.pause();
    musicToggle.classList.remove('is-playing');
    musicToggle.setAttribute('aria-pressed', 'false');
    musicLabel.textContent = 'Play our song';
  }
});

// A soft particle heart forms when the final chapter is opened.
let heartAnimationStarted = false;
let heartFrame = null;
function startHeartAnimation() {
  if (heartAnimationStarted) return;
  heartAnimationStarted = true;

  const canvas = $('#heart-canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compactScreen = window.matchMedia('(max-width: 700px)').matches;
  const particleCount = reducedMotion ? 100 : (compactScreen ? 150 : 230);
  const particles = [];
  let width = 0;
  let height = 0;
  let startTime = null;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function heartPoint(t) {
    // Parametric heart curve, normalized to the canvas area.
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return {
      x: width / 2 + (x / 18) * Math.min(width * .31, 145),
      y: height * .49 - (y / 18) * Math.min(height * .34, 105)
    };
  }

  function seedParticles() {
    particles.length = 0;
    for (let i = 0; i < particleCount; i += 1) {
      const angle = (i / particleCount) * Math.PI * 2;
      const target = heartPoint(angle);
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        targetX: target.x + (Math.random() - .5) * 8,
        targetY: target.y + (Math.random() - .5) * 8,
        size: Math.random() * 1.8 + .7,
        phase: Math.random() * Math.PI * 2,
        drift: Math.random() * 5 + 2,
        alpha: Math.random() * .45 + .45
      });
    }
  }

  function draw(timestamp) {
    if (!finaleSection || finaleSection.hidden) {
      heartFrame = window.requestAnimationFrame(draw);
      return;
    }
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = reducedMotion ? 1 : Math.min(elapsed / 2600, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    context.clearRect(0, 0, width, height);
    particles.forEach((particle, index) => {
      const float = Math.sin(timestamp * .001 + particle.phase) * (1 - eased) * particle.drift;
      const x = particle.x + (particle.targetX - particle.x) * eased + float;
      const y = particle.y + (particle.targetY - particle.y) * eased + float * .55;
      const twinkle = .72 + Math.sin(timestamp * .002 + index) * .2;
      const alpha = particle.alpha * twinkle * Math.min(1, .25 + progress * 1.15);
      context.beginPath();
      context.fillStyle = `rgba(185, 119, 113, ${alpha})`;
      context.arc(x, y, particle.size, 0, Math.PI * 2);
      context.fill();
    });

    if (reducedMotion) {
      window.cancelAnimationFrame(heartFrame);
      return;
    }
    heartFrame = window.requestAnimationFrame(draw);
  }

  resizeCanvas();
  seedParticles();
  window.addEventListener('resize', () => {
    resizeCanvas();
    seedParticles();
  }, { passive: true });
  heartFrame = window.requestAnimationFrame(draw);
}

setupGame();
