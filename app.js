/**
 * Avishek's Wedding Album - Interactive Application Logic
 * Full-featured luxury wedding photobook, 1,258 photo gallery, and cinema player.
 */

(function() {
  'use strict';

  // Verify Data
  if (!window.WEDDING_DATA) {
    console.error('Wedding data not loaded!');
    return;
  }

  const DATA = window.WEDDING_DATA;

  // Global State
  const state = {
    currentSpread: 0,
    isBookAutoPlaying: false,
    bookAutoPlayTimer: null,
    
    currentCategory: 'all',
    searchQuery: '',
    sortOrder: 'asc',
    currentView: 'masonry',
    showFavoritesOnly: false,
    renderedPhotosCount: 36,
    itemsPerBatch: 36,
    
    favorites: JSON.parse(localStorage.getItem('avishek_wedding_favs') || '[]'),
    
    lightbox: {
      isOpen: false,
      currentIndex: 0,
      zoom: 1,
      panX: 0,
      panY: 0,
      isPanning: false,
      startX: 0,
      startY: 0,
      isPlayingSlideshow: false,
      slideshowTimer: null
    },
    
    currentVideoId: 'v1',
    isTheaterMode: false,
    
    isMusicPlaying: false,
    audioCtx: null,
    synthInterval: null,
    
    blessings: JSON.parse(localStorage.getItem('avishek_wedding_blessings') || 'null') || [
      {
        name: 'Joydev & Family',
        relation: 'Family',
        message: 'Wishing Avishek and Shilpa an eternity of joy, prosperity, and timeless love! May every day be as bright as your wedding day.',
        time: 'November 2024'
      },
      {
        name: 'Abir Lal Ghosh',
        relation: 'Brother / Friend',
        message: 'Congratulations Dada! So blessed and thrilled to celebrate this historic day with you both. Forever wishing you laughter and happiness!',
        time: 'November 2024'
      },
      {
        name: 'The Ghosh Family & Relatives',
        relation: 'Elders & Family',
        message: 'শুভ বিবাহ! ঈশ্বর তোমাদের দাম্পত্য জীবন সুখ, শান্তি ও অনাবিল ভালোবাসায় ভরিয়ে তুলুন। শতায়ু হও!',
        time: 'November 2024'
      }
    ]
  };

  // DOM Elements Cache
  const dom = {
    // Navigation
    favBadge: document.getElementById('fav-badge-count'),
    favDrawerBtn: document.getElementById('btn-open-favs'),
    favDrawer: document.getElementById('favorites-drawer'),
    closeFavDrawerBtn: document.getElementById('btn-close-favs'),
    favListContainer: document.getElementById('fav-list-container'),
    copyFavsBtn: document.getElementById('btn-copy-favs'),
    clearFavsBtn: document.getElementById('btn-clear-favs'),
    
    // Photobook
    spreadDropdown: document.getElementById('spread-dropdown'),
    bookPrevBtn: document.getElementById('book-prev-btn'),
    bookNextBtn: document.getElementById('book-next-btn'),
    bookAutoPlayBtn: document.getElementById('book-autoplay-btn'),
    bookFullscreenBtn: document.getElementById('book-fullscreen-btn'),
    photobookContainer: document.getElementById('photobook-container'),
    pageLeft: document.getElementById('page-left'),
    pageRight: document.getElementById('page-right'),
    spreadFilmstrip: document.getElementById('spread-filmstrip'),
    
    // Gallery
    galleryTabs: document.getElementById('gallery-tabs'),
    searchInput: document.getElementById('gallery-search'),
    sortSelect: document.getElementById('gallery-sort'),
    viewMasonryBtn: document.getElementById('view-masonry-btn'),
    viewUniformBtn: document.getElementById('view-uniform-btn'),
    photosGrid: document.getElementById('photos-grid'),
    loadMoreBtn: document.getElementById('btn-load-more'),
    galleryCountText: document.getElementById('gallery-count-text'),
    
    // Cinema
    videoPlayer: document.getElementById('wedding-video-player'),
    videoTitle: document.getElementById('current-video-title'),
    videoDesc: document.getElementById('current-video-desc'),
    videoDownloadLink: document.getElementById('video-download-btn'),
    cinemaPlaylist: document.getElementById('cinema-playlist'),
    theaterModeBtn: document.getElementById('btn-theater-mode'),
    cinemaSection: document.getElementById('cinema-section'),
    
    // Guestbook
    blessingForm: document.getElementById('blessing-form'),
    blessingsWall: document.getElementById('blessings-wall'),
    
    // Lightbox
    lightboxModal: document.getElementById('lightbox-modal'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxImgContainer: document.getElementById('lightbox-img-container'),
    lightboxTitle: document.getElementById('lightbox-photo-title'),
    lightboxMeta: document.getElementById('lightbox-photo-meta'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
    lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
    lightboxNextBtn: document.getElementById('lightbox-next-btn'),
    lightboxZoomInBtn: document.getElementById('lightbox-zoom-in'),
    lightboxZoomOutBtn: document.getElementById('lightbox-zoom-out'),
    lightboxZoomResetBtn: document.getElementById('lightbox-zoom-reset'),
    lightboxSlideshowBtn: document.getElementById('lightbox-slideshow-btn'),
    lightboxFavBtn: document.getElementById('lightbox-fav-btn'),
    lightboxDownloadBtn: document.getElementById('lightbox-download-btn'),
    
    // Music
    musicWidget: document.getElementById('music-widget'),
    musicDisk: document.getElementById('music-disk'),
    musicTitle: document.getElementById('music-track-title'),
    musicStatus: document.getElementById('music-status'),
    
    // Canvas
    ambientCanvas: document.getElementById('ambient-canvas')
  };

  /* ==========================================================================
     Utility Helpers
     ========================================================================== */
  function showToast(message, icon = '✨') {
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function playPaperTurnSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      osc.type = 'pink';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      // Audio autoplay restrictions
    }
  }

  /* ==========================================================================
     Photobook (Flipbook) Logic
     ========================================================================== */
  function initPhotobook() {
    // Populate dropdown
    dom.spreadDropdown.innerHTML = '';
    DATA.spreads.forEach((spread, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = `Spread ${spread.spreadNum}: ${spread.title} (${spread.titleBn})`;
      dom.spreadDropdown.appendChild(opt);
    });

    dom.spreadDropdown.addEventListener('change', (e) => {
      renderSpread(parseInt(e.target.value, 10));
    });

    // Populate filmstrip
    dom.spreadFilmstrip.innerHTML = '';
    DATA.spreads.forEach((spread, idx) => {
      const item = document.createElement('div');
      item.className = `filmstrip-item ${idx === 0 ? 'active' : ''}`;
      item.dataset.spread = idx;
      
      const firstPhoto = spread.leftPhotos[0] || spread.rightPhotos[0];
      const imgSrc = firstPhoto ? (firstPhoto.hasThumb ? firstPhoto.thumb : firstPhoto.path) : '';
      
      item.innerHTML = `
        <img src="${imgSrc}" alt="${spread.title}" loading="lazy">
        <div class="filmstrip-label">${spread.spreadNum}. ${spread.title}</div>
      `;
      item.addEventListener('click', () => {
        renderSpread(idx);
      });
      dom.spreadFilmstrip.appendChild(item);
    });

    // Button Listeners
    dom.bookPrevBtn.addEventListener('click', prevSpread);
    dom.bookNextBtn.addEventListener('click', nextSpread);
    
    dom.bookAutoPlayBtn.addEventListener('click', toggleBookAutoPlay);
    dom.bookFullscreenBtn.addEventListener('click', toggleBookFullscreen);

    // Touch Swipe Navigation on Mobile for Photobook
    let bookTouchStartX = 0;
    let bookTouchEndX = 0;
    dom.photobookContainer.addEventListener('touchstart', (e) => {
      bookTouchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    dom.photobookContainer.addEventListener('touchend', (e) => {
      bookTouchEndX = e.changedTouches[0].screenX;
      const diff = bookTouchEndX - bookTouchStartX;
      if (Math.abs(diff) > 40) {
        if (diff < 0) nextSpread();
        else prevSpread();
      }
    }, { passive: true });

    // Initial Render
    renderSpread(0);
  }

  function renderSpread(index) {
    if (index < 0 || index >= DATA.spreads.length) return;
    state.currentSpread = index;
    dom.spreadDropdown.value = index;

    playPaperTurnSound();

    const spread = DATA.spreads[index];

    // Update filmstrip active state
    const stripItems = dom.spreadFilmstrip.querySelectorAll('.filmstrip-item');
    stripItems.forEach((it, i) => {
      it.classList.toggle('active', i === index);
      if (i === index) {
        it.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    // Render Left Page
    dom.pageLeft.innerHTML = `
      <div class="page-header-info">
        <div class="page-category-badge">${spread.category.toUpperCase()} • SPREAD ${spread.spreadNum}</div>
        <h3 class="page-spread-title">${spread.title}</h3>
        <div class="page-spread-title-bn">${spread.titleBn}</div>
      </div>
      <div class="spread-gallery-layout ${getLayoutClass(spread.leftPhotos.length)}">
        ${renderSpreadPhotosHtml(spread.leftPhotos)}
      </div>
      <div class="page-footer-info">
        <span>${spread.description}</span>
        <span class="page-number">P. ${spread.spreadNum * 2 - 1}</span>
      </div>
    `;

    // Render Right Page
    dom.pageRight.innerHTML = `
      <div class="page-header-info">
        <div class="page-category-badge">ETERNAL MEMORIES • 2024</div>
        <h3 class="page-spread-title">${spread.titleBn}</h3>
        <div class="page-spread-title-bn">Avishek & Shilpa's Wedding Collection</div>
      </div>
      <div class="spread-gallery-layout ${getLayoutClass(spread.rightPhotos.length)}">
        ${renderSpreadPhotosHtml(spread.rightPhotos)}
      </div>
      <div class="page-footer-info">
        <span>Curated Album Highlights</span>
        <span class="page-number">P. ${spread.spreadNum * 2}</span>
      </div>
    `;

    // Bind click events on spread photo cards
    const cards = dom.photobookContainer.querySelectorAll('.spread-photo-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        const photoId = parseInt(card.dataset.photoId, 10);
        openLightboxById(photoId);
      });
    });
  }

  function getLayoutClass(count) {
    if (count <= 1) return 'layout-single';
    if (count === 2) return 'layout-double';
    if (count === 3) return 'layout-triple';
    return 'layout-quad';
  }

  function renderSpreadPhotosHtml(photos) {
    if (!photos || photos.length === 0) {
      return `<div class="spread-empty-message">Auspicious Wedding Memories</div>`;
    }
    return photos.map(photo => {
      const src = photo.hasThumb ? photo.thumb : photo.path;
      return `
        <div class="spread-photo-card" data-photo-id="${photo.id}">
          <img src="${src}" alt="${photo.cleanId}" loading="lazy" onerror="this.src='${photo.path}'">
          <div class="photo-badge-star">★ Album Selected</div>
          <div class="photo-id-caption">${photo.cleanId} • Click to Inspect</div>
        </div>
      `;
    }).join('');
  }

  function prevSpread() {
    if (state.currentSpread > 0) {
      renderSpread(state.currentSpread - 1);
    } else {
      renderSpread(DATA.spreads.length - 1);
    }
  }

  function nextSpread() {
    if (state.currentSpread < DATA.spreads.length - 1) {
      renderSpread(state.currentSpread + 1);
    } else {
      renderSpread(0);
    }
  }

  function toggleBookAutoPlay() {
    state.isBookAutoPlaying = !state.isBookAutoPlaying;
    dom.bookAutoPlayBtn.classList.toggle('active', state.isBookAutoPlaying);
    dom.bookAutoPlayBtn.innerHTML = state.isBookAutoPlaying 
      ? `<span>⏸</span> <span>Pause Flipping</span>`
      : `<span>▶</span> <span>Auto-Flip Album</span>`;

    if (state.isBookAutoPlaying) {
      state.bookAutoPlayTimer = setInterval(nextSpread, 4500);
      showToast('Photobook auto-slideshow started!', '📖');
    } else {
      clearInterval(state.bookAutoPlayTimer);
      state.bookAutoPlayTimer = null;
    }
  }

  function toggleBookFullscreen() {
    if (!document.fullscreenElement) {
      dom.photobookContainer.requestFullscreen().catch(err => {
        showToast('Fullscreen not supported in this view', '⚠️');
      });
    } else {
      document.exitFullscreen();
    }
  }

  /* ==========================================================================
     Complete Gallery & Archive Logic (1,258 Photos)
     ========================================================================== */
  function initGallery() {
    // Render Filter Tabs
    dom.galleryTabs.innerHTML = '';
    
    const allTab = document.createElement('button');
    allTab.className = 'gallery-tab-btn active';
    allTab.dataset.cat = 'all';
    allTab.innerHTML = `<span>All Photos & Videos</span> <span class="tab-badge">${DATA.totalPhotos}</span>`;
    dom.galleryTabs.appendChild(allTab);

    const curatedTab = document.createElement('button');
    curatedTab.className = 'gallery-tab-btn';
    curatedTab.dataset.cat = 'curated';
    curatedTab.innerHTML = `<span>★ Album Highlights</span> <span class="tab-badge">${DATA.totalSelected}</span>`;
    dom.galleryTabs.appendChild(curatedTab);

    DATA.categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'gallery-tab-btn';
      btn.dataset.cat = cat.id;
      btn.innerHTML = `<span>${cat.name}</span> <span class="tab-badge">${cat.count}</span>`;
      dom.galleryTabs.appendChild(btn);
    });

    // Tab Click Listeners
    dom.galleryTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.gallery-tab-btn');
      if (!btn) return;
      dom.galleryTabs.querySelectorAll('.gallery-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentCategory = btn.dataset.cat;
      state.renderedPhotosCount = state.itemsPerBatch;
      renderGallery();
    });

    // Search Listener
    dom.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim().toLowerCase();
      state.renderedPhotosCount = state.itemsPerBatch;
      renderGallery();
    });

    // Sort Listener
    dom.sortSelect.addEventListener('change', (e) => {
      state.sortOrder = e.target.value;
      renderGallery();
    });

    // View Toggles
    dom.viewMasonryBtn.addEventListener('click', () => {
      state.currentView = 'masonry';
      dom.viewMasonryBtn.classList.add('active');
      dom.viewUniformBtn.classList.remove('active');
      dom.photosGrid.className = 'photos-grid view-masonry';
    });

    dom.viewUniformBtn.addEventListener('click', () => {
      state.currentView = 'uniform';
      dom.viewUniformBtn.classList.add('active');
      dom.viewMasonryBtn.classList.remove('active');
      dom.photosGrid.className = 'photos-grid view-uniform';
    });

    // Load More Listener
    dom.loadMoreBtn.addEventListener('click', () => {
      state.renderedPhotosCount += state.itemsPerBatch;
      renderGallery(false);
    });

    // Initial Gallery Render
    renderGallery();
  }

  function getFilteredPhotos() {
    let photos = DATA.photos;

    // Category Filter
    if (state.currentCategory === 'curated') {
      photos = photos.filter(p => p.isSelected);
    } else if (state.currentCategory !== 'all') {
      photos = photos.filter(p => p.category === state.currentCategory);
    }

    // Favorites Filter
    if (state.showFavoritesOnly) {
      photos = photos.filter(p => state.favorites.includes(p.cleanId));
    }

    // Search Filter
    if (state.searchQuery) {
      photos = photos.filter(p => 
        p.filename.toLowerCase().includes(state.searchQuery) ||
        p.cleanId.toLowerCase().includes(state.searchQuery) ||
        p.categoryName.toLowerCase().includes(state.searchQuery)
      );
    }

    // Sort
    photos = [...photos].sort((a, b) => {
      if (state.sortOrder === 'asc') {
        return a.cleanId.localeCompare(b.cleanId, undefined, { numeric: true, sensitivity: 'base' });
      } else {
        return b.cleanId.localeCompare(a.cleanId, undefined, { numeric: true, sensitivity: 'base' });
      }
    });

    return photos;
  }

  function renderGallery(resetScroll = true) {
    const filtered = getFilteredPhotos();
    const toRender = filtered.slice(0, state.renderedPhotosCount);

    dom.galleryCountText.innerHTML = `Showing <strong>${toRender.length}</strong> of <strong>${filtered.length}</strong> memories`;

    // Load More visibility
    dom.loadMoreBtn.style.display = (toRender.length < filtered.length) ? 'inline-flex' : 'none';

    if (resetScroll) {
      dom.photosGrid.innerHTML = '';
    }

    // Render cards
    const fragment = document.createDocumentFragment();

    toRender.slice(resetScroll ? 0 : dom.photosGrid.children.length).forEach(photo => {
      const isFav = state.favorites.includes(photo.cleanId);
      const card = document.createElement('div');
      card.className = 'grid-photo-card';
      card.dataset.photoId = photo.id;

      const src = photo.hasThumb ? photo.thumb : photo.path;

      card.innerHTML = `
        <img src="${src}" alt="${photo.cleanId}" loading="lazy" decoding="async" onerror="this.src='${photo.path}'">
        <div class="card-overlay">
          <div class="card-top-row">
            ${photo.isSelected ? '<span class="badge-curated">★ Album Selected</span>' : '<span></span>'}
            <button class="card-fav-btn ${isFav ? 'favorited' : ''}" data-clean-id="${photo.cleanId}" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}">
              ${isFav ? '❤️' : '🤍'}
            </button>
          </div>
          <div class="card-bottom-info">
            <div class="card-photo-title">${photo.cleanId}</div>
            <div class="card-photo-meta">
              <span>${photo.categoryName}</span>
              <span>•</span>
              <span>${photo.sizeFormatted}</span>
            </div>
          </div>
        </div>
      `;

      // Click card to open lightbox
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-fav-btn')) return;
        openLightboxById(photo.id);
      });

      // Favorite toggle
      const favBtn = card.querySelector('.card-fav-btn');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(photo.cleanId, favBtn);
      });

      fragment.appendChild(card);
    });

    dom.photosGrid.appendChild(fragment);
  }

  /* ==========================================================================
     Favorites System
     ========================================================================== */
  function toggleFavorite(cleanId, btnEl) {
    const idx = state.favorites.indexOf(cleanId);
    let added = false;
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push(cleanId);
      added = true;
    }
    localStorage.setItem('avishek_wedding_favs', JSON.stringify(state.favorites));

    // Update UI button
    if (btnEl) {
      btnEl.classList.toggle('favorited', added);
      btnEl.innerHTML = added ? '❤️' : '🤍';
    }

    updateFavoritesUI();
    showToast(added ? `Added ${cleanId} to Favorites` : `Removed ${cleanId} from Favorites`, added ? '❤️' : '🤍');
  }

  function updateFavoritesUI() {
    dom.favBadge.textContent = state.favorites.length;
    dom.favBadge.style.display = state.favorites.length > 0 ? 'inline-block' : 'none';

    // Update drawer list
    if (dom.favListContainer) {
      if (state.favorites.length === 0) {
        dom.favListContainer.innerHTML = `
          <div class="drawer-empty-state">
            <div style="font-size: 2rem; margin-bottom: 8px;">🤍</div>
            <p>No favorites chosen yet.</p>
            <p style="font-size: 0.8rem; margin-top: 4px;">Click the heart on any photo to save it here!</p>
          </div>
        `;
      } else {
        dom.favListContainer.innerHTML = '';
        state.favorites.forEach(cleanId => {
          const photo = DATA.photos.find(p => p.cleanId === cleanId);
          if (!photo) return;
          const item = document.createElement('div');
          item.className = 'fav-item-card';
          const src = photo.hasThumb ? photo.thumb : photo.path;
          item.innerHTML = `
            <img src="${src}" alt="${cleanId}" loading="lazy">
            <button class="fav-item-remove" data-id="${cleanId}" title="Remove">✕</button>
          `;
          item.querySelector('.fav-item-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(cleanId);
          });
          item.addEventListener('click', () => {
            openLightboxById(photo.id);
          });
          dom.favListContainer.appendChild(item);
        });
      }
    }
  }

  function initFavoritesDrawer() {
    dom.favDrawerBtn.addEventListener('click', () => {
      updateFavoritesUI();
      dom.favDrawer.classList.add('open');
    });

    dom.closeFavDrawerBtn.addEventListener('click', () => {
      dom.favDrawer.classList.remove('open');
    });

    dom.copyFavsBtn.addEventListener('click', () => {
      if (state.favorites.length === 0) {
        showToast('No favorites to copy!', '⚠️');
        return;
      }
      const text = state.favorites.join(', ');
      navigator.clipboard.writeText(text).then(() => {
        showToast(`Copied ${state.favorites.length} photo IDs to clipboard!`, '📋');
      }).catch(() => {
        showToast('Clipboard access denied', '⚠️');
      });
    });

    dom.clearFavsBtn.addEventListener('click', () => {
      if (confirm('Clear all favorites?')) {
        state.favorites = [];
        localStorage.setItem('avishek_wedding_favs', JSON.stringify([]));
        updateFavoritesUI();
        renderGallery(false);
        showToast('Favorites cleared', '🧹');
      }
    });

    updateFavoritesUI();
  }

  /* ==========================================================================
     Cinema Video Theater
     ========================================================================== */
  function initCinema() {
    dom.cinemaPlaylist.innerHTML = '';

    DATA.videos.forEach((video, idx) => {
      const card = document.createElement('div');
      card.className = `playlist-card ${video.id === state.currentVideoId ? 'active' : ''}`;
      card.dataset.videoId = video.id;

      card.innerHTML = `
        <div class="playlist-thumb-wrapper">
          <img src="${encodeURI(video.thumb || '')}" alt="${video.title}" class="playlist-thumb-img" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'playlist-thumb-placeholder\\'><span>🎬</span></div>'">
          <div class="playlist-play-overlay">
            <span class="playlist-play-icon">▶</span>
          </div>
        </div>
        <div class="playlist-info">
          <h4>${video.title}</h4>
          <span>${video.titleBn} • ${video.size}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        switchVideo(video.id);
      });

      dom.cinemaPlaylist.appendChild(card);
    });

    // Theater Mode Toggle
    dom.theaterModeBtn.addEventListener('click', toggleTheaterMode);

    // Initial Video Load
    switchVideo('v1');
  }

  function switchVideo(videoId) {
    const video = DATA.videos.find(v => v.id === videoId);
    if (!video) return;

    state.currentVideoId = videoId;
    dom.videoPlayer.src = encodeURI(video.path);
    if (video.thumb) {
      dom.videoPlayer.poster = encodeURI(video.thumb);
    }
    dom.videoTitle.textContent = `${video.title} (${video.titleBn})`;
    dom.videoDesc.textContent = `${video.desc} • File Size: ${video.size} • High Definition`;
    dom.videoDownloadLink.href = encodeURI(video.path);
    dom.videoDownloadLink.download = video.file;

    // Highlight card
    const cards = dom.cinemaPlaylist.querySelectorAll('.playlist-card');
    cards.forEach(c => c.classList.toggle('active', c.dataset.videoId === videoId));
  }

  function toggleTheaterMode() {
    state.isTheaterMode = !state.isTheaterMode;
    dom.cinemaSection.classList.toggle('theater-mode-active', state.isTheaterMode);
    dom.theaterModeBtn.innerHTML = state.isTheaterMode
      ? `<span>💡</span> <span>Normal Lights</span>`
      : `<span>🏮</span> <span>Dim Lights (Theater)</span>`;
    
    if (state.isTheaterMode) {
      dom.cinemaSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* ==========================================================================
     Lightbox Modal
     ========================================================================== */
  function initLightbox() {
    dom.lightboxCloseBtn.addEventListener('click', closeLightbox);
    dom.lightboxPrevBtn.addEventListener('click', prevLightboxPhoto);
    dom.lightboxNextBtn.addEventListener('click', nextLightboxPhoto);
    
    dom.lightboxZoomInBtn.addEventListener('click', () => adjustZoom(0.3));
    dom.lightboxZoomOutBtn.addEventListener('click', () => adjustZoom(-0.3));
    dom.lightboxZoomResetBtn.addEventListener('click', resetZoom);
    
    dom.lightboxSlideshowBtn.addEventListener('click', toggleLightboxSlideshow);
    
    dom.lightboxFavBtn.addEventListener('click', () => {
      const currentPhoto = DATA.photos[state.lightbox.currentIndex];
      if (currentPhoto) {
        toggleFavorite(currentPhoto.cleanId);
        updateLightboxFavBtn();
      }
    });

    // Keyboard Navigation
    window.addEventListener('keydown', (e) => {
      if (!state.lightbox.isOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prevLightboxPhoto();
      if (e.key === 'ArrowRight') nextLightboxPhoto();
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        toggleLightboxSlideshow();
      }
    });

    // Pan / Dragging
    const container = dom.lightboxImgContainer;
    container.addEventListener('mousedown', (e) => {
      if (state.lightbox.zoom <= 1) return;
      state.lightbox.isPanning = true;
      state.lightbox.startX = e.clientX - state.lightbox.panX;
      state.lightbox.startY = e.clientY - state.lightbox.panY;
      container.classList.add('panning');
    });

    window.addEventListener('mousemove', (e) => {
      if (!state.lightbox.isPanning) return;
      state.lightbox.panX = e.clientX - state.lightbox.startX;
      state.lightbox.panY = e.clientY - state.lightbox.startY;
      updateLightboxTransform();
    });

    window.addEventListener('mouseup', () => {
      state.lightbox.isPanning = false;
      container.classList.remove('panning');
    });

    // Touch Swipe Navigation on Mobile for Lightbox
    let lbTouchStartX = 0;
    let lbTouchEndX = 0;
    dom.lightboxModal.addEventListener('touchstart', (e) => {
      if (state.lightbox.zoom > 1) return;
      lbTouchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    dom.lightboxModal.addEventListener('touchend', (e) => {
      if (state.lightbox.zoom > 1) return;
      lbTouchEndX = e.changedTouches[0].screenX;
      const diff = lbTouchEndX - lbTouchStartX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) nextLightboxPhoto();
        else prevLightboxPhoto();
      }
    }, { passive: true });
  }

  function openLightboxById(photoId) {
    const idx = DATA.photos.findIndex(p => p.id === photoId);
    if (idx === -1) return;
    openLightboxIndex(idx);
  }

  function openLightboxIndex(index) {
    state.lightbox.currentIndex = index;
    state.lightbox.isOpen = true;
    resetZoom();

    const photo = DATA.photos[index];
    
    // Instant display: load thumb first, then seamlessly upgrade to full master res if available
    const initialSrc = photo.hasThumb ? photo.thumb : photo.path;
    dom.lightboxImg.src = initialSrc;

    // Asynchronously try full-res original if thumb was loaded first
    if (photo.hasThumb && photo.path !== photo.thumb) {
      const fullImg = new Image();
      fullImg.onload = () => {
        if (state.lightbox.isOpen && state.lightbox.currentIndex === index) {
          dom.lightboxImg.src = photo.path;
        }
      };
      fullImg.src = photo.path;
    }

    dom.lightboxTitle.textContent = `${photo.cleanId} • ${photo.categoryName}`;
    dom.lightboxMeta.textContent = `${photo.categoryNameBn} • ${photo.sizeFormatted}`;
    dom.lightboxDownloadBtn.href = encodeURI(photo.path);
    dom.lightboxDownloadBtn.download = photo.filename;

    updateLightboxFavBtn();
    dom.lightboxModal.classList.add('active');
  }

  function closeLightbox() {
    state.lightbox.isOpen = false;
    dom.lightboxModal.classList.remove('active');
    if (state.lightbox.isPlayingSlideshow) {
      toggleLightboxSlideshow();
    }
  }

  function nextLightboxPhoto() {
    let nextIdx = state.lightbox.currentIndex + 1;
    if (nextIdx >= DATA.photos.length) nextIdx = 0;
    openLightboxIndex(nextIdx);
  }

  function prevLightboxPhoto() {
    let prevIdx = state.lightbox.currentIndex - 1;
    if (prevIdx < 0) prevIdx = DATA.photos.length - 1;
    openLightboxIndex(prevIdx);
  }

  function adjustZoom(delta) {
    state.lightbox.zoom = Math.max(1, Math.min(4, state.lightbox.zoom + delta));
    if (state.lightbox.zoom === 1) {
      state.lightbox.panX = 0;
      state.lightbox.panY = 0;
    }
    updateLightboxTransform();
  }

  function resetZoom() {
    state.lightbox.zoom = 1;
    state.lightbox.panX = 0;
    state.lightbox.panY = 0;
    updateLightboxTransform();
  }

  function updateLightboxTransform() {
    dom.lightboxImgContainer.style.transform = `translate(${state.lightbox.panX}px, ${state.lightbox.panY}px) scale(${state.lightbox.zoom})`;
  }

  function updateLightboxFavBtn() {
    const currentPhoto = DATA.photos[state.lightbox.currentIndex];
    if (!currentPhoto) return;
    const isFav = state.favorites.includes(currentPhoto.cleanId);
    dom.lightboxFavBtn.innerHTML = isFav ? '❤️' : '🤍';
    dom.lightboxFavBtn.title = isFav ? 'Remove from favorites' : 'Add to favorites';
  }

  function toggleLightboxSlideshow() {
    state.lightbox.isPlayingSlideshow = !state.lightbox.isPlayingSlideshow;
    dom.lightboxSlideshowBtn.classList.toggle('active', state.lightbox.isPlayingSlideshow);
    dom.lightboxSlideshowBtn.innerHTML = state.lightbox.isPlayingSlideshow ? '⏸' : '▶';

    if (state.lightbox.isPlayingSlideshow) {
      state.lightbox.slideshowTimer = setInterval(nextLightboxPhoto, 3200);
      showToast('Slideshow playing (Space to toggle)', '▶');
    } else {
      clearInterval(state.lightbox.slideshowTimer);
      state.lightbox.slideshowTimer = null;
    }
  }

  /* ==========================================================================
     Guestbook & Wishes
     ========================================================================== */
  function initGuestbook() {
    renderBlessingsWall();

    dom.blessingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('blessing-name').value.trim();
      const relation = document.getElementById('blessing-relation').value.trim() || 'Well Wisher';
      const message = document.getElementById('blessing-message').value.trim();

      if (!name || !message) {
        showToast('Please fill in your name and message', '⚠️');
        return;
      }

      const newBlessing = {
        name,
        relation,
        message,
        time: 'Just now'
      };

      state.blessings.unshift(newBlessing);
      localStorage.setItem('avishek_wedding_blessings', JSON.stringify(state.blessings));

      dom.blessingForm.reset();
      renderBlessingsWall();
      triggerConfettiBurst();
      showToast('Thank you! Your auspicious blessings have been placed on the wall.', '🌸');
    });
  }

  function renderBlessingsWall() {
    dom.blessingsWall.innerHTML = '';
    state.blessings.forEach(item => {
      const card = document.createElement('div');
      card.className = 'blessing-card';
      card.innerHTML = `
        <div class="blessing-sender">
          <h4>${item.name} <small style="color: var(--gold-600); font-weight: 500;">(${item.relation})</small></h4>
          <span class="blessing-time">${item.time}</span>
        </div>
        <p class="blessing-text">"${item.message}"</p>
      `;
      dom.blessingsWall.appendChild(card);
    });
  }

  /* ==========================================================================
     Ambient Audio Synthesizer (Shehnai & Tanpura Raga)
     ========================================================================== */
  function getAudioContext() {
    if (!state.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        state.audioCtx = new AudioCtx();
      }
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }
    return state.audioCtx;
  }

  function initMusicWidget() {
    dom.musicWidget.addEventListener('click', toggleMusic);
  }

  function toggleMusic() {
    state.isMusicPlaying = !state.isMusicPlaying;
    dom.musicDisk.classList.toggle('playing', state.isMusicPlaying);
    dom.musicStatus.textContent = state.isMusicPlaying ? 'Playing Classical Raga' : 'Click to Play';

    if (state.isMusicPlaying) {
      startAmbientSynth();
      showToast('Auspicious Wedding Music Playing 🎶', '🎵');
    } else {
      stopAmbientSynth();
      showToast('Wedding Music Paused', '⏸');
    }
  }

  // Pentatonic Auspicious Indian Raga Frequencies (Bilawal / Kalyani scale)
  const ragaScale = [
    261.63, // Sa (C4)
    293.66, // Re (D4)
    329.63, // Ga (E4)
    349.23, // Ma (F4)
    392.00, // Pa (G4)
    440.00, // Dha (A4)
    493.88, // Ni (B4)
    523.25  // Sa (C5)
  ];

  function playRagaNote(freq, duration = 1.2, detune = 0) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Sitar / Shehnai timbre simulation
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.detune.setValueAtTime(detune, ctx.currentTime);

    // Warm resonant acoustic filter
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.Q.setValueAtTime(4, ctx.currentTime);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  let noteIndex = 0;
  const ragaSequence = [0, 1, 2, 4, 5, 4, 2, 1, 0, 4, 7, 5, 4, 2, 0];

  function startAmbientSynth() {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Start melodious note loop
    state.synthInterval = setInterval(() => {
      if (!state.isMusicPlaying) return;
      const noteFreq = ragaScale[ragaSequence[noteIndex % ragaSequence.length]];
      playRagaNote(noteFreq, 1.4, Math.sin(noteIndex) * 5);
      noteIndex++;
    }, 750);
  }

  function stopAmbientSynth() {
    if (state.synthInterval) {
      clearInterval(state.synthInterval);
      state.synthInterval = null;
    }
  }

  /* ==========================================================================
     Ambient Rose Petal & Gold Leaf Canvas
     ========================================================================== */
  const particles = [];
  let canvasCtx = null;

  function initAmbientCanvas() {
    const canvas = dom.ambientCanvas;
    if (!canvas) return;
    canvasCtx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Optimize particle count for mobile screens to save battery & maintain 60fps
    const particleCount = window.innerWidth < 768 ? 10 : 26;
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle());
    }

    requestAnimationFrame(renderCanvas);
  }

  function createParticle(x, y, burst = false) {
    const isGold = Math.random() > 0.45;
    return {
      x: x !== undefined ? x : Math.random() * window.innerWidth,
      y: y !== undefined ? y : Math.random() * window.innerHeight,
      vx: burst ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 1.5,
      vy: burst ? -(Math.random() * 6 + 2) : (Math.random() * 0.8 + 0.5),
      size: Math.random() * 8 + 6,
      color: isGold ? '#d8b25e' : '#b12842',
      opacity: Math.random() * 0.5 + 0.3,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 4,
      burst: burst
    };
  }

  function triggerConfettiBurst() {
    for (let i = 0; i < 60; i++) {
      particles.push(createParticle(window.innerWidth / 2, window.innerHeight * 0.7, true));
    }
  }

  function renderCanvas() {
    if (!canvasCtx) return;
    canvasCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;

      if (p.burst) {
        p.vy += 0.15; // Gravity
        p.opacity -= 0.008;
      }

      // Wrap around for gentle ambient particles
      if (!p.burst && p.y > window.innerHeight + 20) {
        p.y = -20;
        p.x = Math.random() * window.innerWidth;
      }

      if (p.opacity <= 0) {
        particles.splice(i, 1);
        continue;
      }

      canvasCtx.save();
      canvasCtx.translate(p.x, p.y);
      canvasCtx.rotate((p.rotation * Math.PI) / 180);
      canvasCtx.globalAlpha = p.opacity;
      canvasCtx.fillStyle = p.color;

      // Draw petal shape
      canvasCtx.beginPath();
      canvasCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      canvasCtx.fill();
      canvasCtx.restore();
    }

    requestAnimationFrame(renderCanvas);
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById('btn-mobile-menu');
    const menu = document.getElementById('mobile-nav-menu');
    const icon = document.getElementById('mobile-menu-icon');
    if (!toggleBtn || !menu) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      if (icon) icon.textContent = isOpen ? '✕' : '☰';
    });

    // Close menu when clicking any navigation link
    menu.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        menu.classList.remove('open');
        if (icon) icon.textContent = '☰';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!toggleBtn.contains(e.target) && !menu.contains(e.target) && menu.classList.contains('open')) {
        menu.classList.remove('open');
        if (icon) icon.textContent = '☰';
      }
    });
  }

  /* ==========================================================================
     Application Bootstrapper
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initPhotobook();
    initGallery();
    initFavoritesDrawer();
    initCinema();
    initLightbox();
    initGuestbook();
    initMusicWidget();
    initAmbientCanvas();

    // Featured Portrait Click
    const heroPortrait = document.getElementById('hero-featured-portrait');
    if (heroPortrait) {
      heroPortrait.addEventListener('click', () => {
        const photoId = parseInt(heroPortrait.dataset.photoId, 10);
        openLightboxById(photoId);
      });
    }

    console.log('Avishek Wedding Album Application Loaded Successfully!');
  });

})();
