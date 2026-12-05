(() => {
  'use strict';

  const DATA = window.SON_INDIA_DATA;
  if (!DATA) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------
   * 1. Floating Navbar (Transparent -> Glass) + Active Section + Drawer
   * ----------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const desktopNavLinks = Array.from(document.querySelectorAll('.desktop-nav a[data-nav]'));

  const updateHeaderGlass = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', updateHeaderGlass, { passive: true });
  updateHeaderGlass();

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  if ('IntersectionObserver' in window && desktopNavLinks.length) {
    const sections = ['hero', 'about', 'catalogue', 'showcase', 'gallery', 'location', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const navIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        desktopNavLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
      });
    }, { rootMargin: '-40% 0px -45% 0px' });

    sections.forEach((sec) => navIo.observe(sec));
  }

  /* -------------------------------------------------------------
   * 2. Shared 3D Tilt Helper
   * ----------------------------------------------------------- */
  function attachTilt(el, maxDeg = 5.5) {
    if (prefersReducedMotion) return;
    const setTilt = (cx, cy) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((cx - r.left) / r.width - 0.5) * 2;
      const ny = ((cy - r.top) / r.height - 0.5) * 2;
      el.style.setProperty('--ry', `${(nx * maxDeg).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-ny * maxDeg).toFixed(2)}deg`);
    };
    const clearTilt = () => {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    };
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') setTilt(e.clientX, e.clientY);
    });
    el.addEventListener('pointerleave', clearTilt);
  }

  /* -------------------------------------------------------------
   * 3. Hero Real Boat Photo Showcase + GSAP Entrance
   * ----------------------------------------------------------- */
  function initHeroExperience() {
    if (!prefersReducedMotion && window.gsap) {
      window.gsap.from('.gsap-hero', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    const heroSlides = [
      {
        src: 'images/gk4/gk4-01.jpg',
        tag: 'Coastal FRP Fleet',
        title: 'GK 4 — On the Coast',
        alt: 'SON INDIA orange and teal FRP fishing boat on the beach by the sea'
      },
      {
        src: 'images/long-shaft-33ft/long-shaft-33ft-01.jpg',
        tag: 'Long Shaft Series',
        title: 'FRP 33 ft Long Shaft Fishing Boat',
        alt: 'FRP 33 ft Long Shaft Fishing Boat in yellow, teal and red workshop finish'
      },
      {
        src: 'images/speed-36ft/speed-36ft-03.jpg',
        tag: 'Vertical Shaft Speed Series',
        title: 'FRP 36 ft Vertical Shaft Speed Boat',
        alt: 'FRP 36 ft Vertical Shaft Speed Fishing Boat full side profile'
      },
      {
        src: 'images/g5plus/g5plus-01.jpg',
        tag: 'Marine Hull Craftsmanship',
        title: 'G5plus — Workshop Finish',
        alt: 'G5plus FRP fishing boat three-quarter workshop view'
      }
    ];

    const featureImg = document.getElementById('hero-feature-img');
    const bgImg = document.getElementById('hero-bg-img');
    const featureTag = document.getElementById('hero-feature-tag');
    const featureTitle = document.getElementById('hero-feature-title');
    const dotsWrap = document.getElementById('hero-photo-dots');
    const stage = document.getElementById('hero-photo-stage');
    const frame = document.getElementById('hero-photo-frame');

    if (!featureImg || !dotsWrap) return;

    let heroIdx = 0;
    let heroTimer = null;

    const showHeroSlide = (nextIdx) => {
      heroIdx = (nextIdx + heroSlides.length) % heroSlides.length;
      const slide = heroSlides[heroIdx];
      featureImg.src = slide.src;
      featureImg.alt = slide.alt;
      if (bgImg) bgImg.src = slide.src;
      if (featureTag) featureTag.textContent = slide.tag;
      if (featureTitle) featureTitle.textContent = slide.title;
      dotsWrap.querySelectorAll('.hero-photo-dot').forEach((d, i) => {
        d.classList.toggle('is-active', i === heroIdx);
        d.setAttribute('aria-selected', String(i === heroIdx));
      });
    };

    heroSlides.forEach((s, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `hero-photo-dot${i === 0 ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Show ${s.title}`);
      dot.setAttribute('aria-selected', String(i === 0));
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        showHeroSlide(i);
      });
      dotsWrap.appendChild(dot);
    });

    if (stage) {
      const openHeroLightbox = () => {
        openLightbox({
          title: 'SON INDIA Featured Fleet',
          items: heroSlides.map((s) => ({ type: 'image', src: s.src, alt: s.alt })),
          startIndex: heroIdx
        });
      };
      stage.addEventListener('click', openHeroLightbox);
      stage.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHeroLightbox();
        }
      });
    }

    if (!prefersReducedMotion) {
      const startAuto = () => {
        heroTimer = setInterval(() => showHeroSlide(heroIdx + 1), 5000);
      };
      const stopAuto = () => {
        if (heroTimer) clearInterval(heroTimer);
        heroTimer = null;
      };
      startAuto();
      if (frame) {
        frame.addEventListener('mouseenter', stopAuto);
        frame.addEventListener('mouseleave', startAuto);
      }
    }
  }

  /* -------------------------------------------------------------
   * 4. Render About Mosaic Lightbox Clicks
   * ----------------------------------------------------------- */
  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.getAttribute('data-lightbox-src');
      const title = el.getAttribute('data-lightbox-title') || 'SON INDIA — Son Fabrication';
      const img = el.querySelector('img');
      openLightbox({
        title,
        items: [{ type: 'image', src, alt: img ? img.alt : title }],
        startIndex: 0
      });
    });
  });

  /* -------------------------------------------------------------
   * 5. Interactive Boat Catalogue + Filtering
   * ----------------------------------------------------------- */
  const catalogueGrid = document.getElementById('catalogue-grid');
  const filterPills = Array.from(document.querySelectorAll('#catalogue-filters .filter-pill'));

  function renderCatalogue(filter = 'all') {
    if (!catalogueGrid) return;
    catalogueGrid.innerHTML = '';

    const filtered = filter === 'all'
      ? DATA.boats
      : DATA.boats.filter((b) => b.category === filter);

    filtered.forEach((boat, idx) => {
      const imageItems = boat.media.filter((m) => m.type === 'image');
      const videoCount = boat.media.filter((m) => m.type === 'video').length;
      const badgeText = videoCount > 0
        ? `${imageItems.length} Photos · ${videoCount} ${videoCount === 1 ? 'Video' : 'Videos'}`
        : `${imageItems.length} Photos`;

      const card = document.createElement('article');
      card.className = 'cat-card';

      const miniThumbs = imageItems.slice(0, 4).map((m, i) => `
        <button type="button" class="cat-mini-thumb${i === 0 ? ' is-active' : ''}" data-src="${m.src}" data-alt="${m.alt}" aria-label="${m.angle}">
          <img src="${m.src}" alt="${boat.name} ${m.angle}" loading="lazy" />
        </button>
      `).join('');

      card.innerHTML = `
        <div class="cat-card-media" role="button" tabindex="0" aria-label="View details for ${boat.name}">
          <img class="cat-main-img" src="${boat.cover}" alt="${boat.media[0].alt}" loading="${idx < 3 ? 'eager' : 'lazy'}" decoding="async" />
          <div class="cat-card-badges">
            <span class="cat-pill">${badgeText}</span>
            <span class="cat-pill cat-pill-aqua">${boat.type.split(' ')[0]}</span>
          </div>
        </div>

        <div class="cat-angle-thumbs">${miniThumbs}</div>

        <div class="cat-card-body">
          <span class="cat-type">${boat.type}</span>
          <h3 class="cat-title">${boat.name}</h3>
          <p class="cat-desc">${boat.shortDesc}</p>

          <div class="cat-specs-box">
            <div><span>Length</span><strong>${boat.specs.length}</strong></div>
            <div><span>Colours</span><strong>Custom on request</strong></div>
            <div><span>Specifications / Price</span><strong>Contact us for details</strong></div>
          </div>

          <button type="button" class="cat-expand-toggle" aria-expanded="false">+ Design &amp; Layout Notes</button>
          <div class="cat-expand-panel" hidden>
            <p><strong>Hull &amp; Bow:</strong> ${boat.designPoints.hull} ${boat.designPoints.bow}</p>
            <p><strong>Deck &amp; Storage:</strong> ${boat.designPoints.layout} ${boat.designPoints.storage}</p>
            <p><strong>Colours:</strong> ${boat.coloursNote}</p>
          </div>

          <div class="cat-card-actions">
            <button type="button" class="btn btn-glass btn-sm view-details-btn">View Details</button>
            <button type="button" class="btn btn-primary btn-sm enquire-price-btn">Enquire for Price</button>
          </div>
        </div>
      `;

      const mainImg = card.querySelector('.cat-main-img');
      card.querySelectorAll('.cat-mini-thumb').forEach((thumbBtn) => {
        thumbBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          mainImg.src = thumbBtn.dataset.src;
          mainImg.alt = thumbBtn.dataset.alt;
          card.querySelectorAll('.cat-mini-thumb').forEach((b) => b.classList.remove('is-active'));
          thumbBtn.classList.add('is-active');
        });
      });

      const expandBtn = card.querySelector('.cat-expand-toggle');
      const expandPanel = card.querySelector('.cat-expand-panel');
      expandBtn.addEventListener('click', () => {
        const isClosed = expandPanel.hidden;
        expandPanel.hidden = !isClosed;
        expandBtn.setAttribute('aria-expanded', String(isClosed));
        expandBtn.textContent = isClosed ? '− Hide Design Notes' : '+ Design & Layout Notes';
      });

      const openModel = () => openBoatModal(boat);
      const mediaArea = card.querySelector('.cat-card-media');
      mediaArea.addEventListener('click', openModel);
      mediaArea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModel();
        }
      });
      card.querySelector('.view-details-btn').addEventListener('click', openModel);
      card.querySelector('.enquire-price-btn').addEventListener('click', () => triggerBoatEnquiry(boat.name));

      attachTilt(card, 4.5);
      catalogueGrid.appendChild(card);
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => {
        p.classList.remove('is-active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-selected', 'true');
      renderCatalogue(pill.dataset.filter);
    });
  });
  renderCatalogue('all');

  /* -------------------------------------------------------------
   * 6. Individual Boat Detail Modal
   * ----------------------------------------------------------- */
  const bm = document.getElementById('boat-modal');
  const bmBackdrop = document.getElementById('bm-backdrop');
  const bmClose = document.getElementById('bm-close');
  const bmType = document.getElementById('bm-type');
  const bmTitle = document.getElementById('bm-title');
  const bmStage = document.getElementById('bm-stage');
  const bmAngleName = document.getElementById('bm-angle-name');
  const bmAngleStrip = document.getElementById('bm-angle-strip');
  const bmFullscreenBtn = document.getElementById('bm-fullscreen-btn');
  const bmOverview = document.getElementById('bm-overview');
  const bmColours = document.getElementById('bm-colours');
  const bmFeatures = document.getElementById('bm-features');
  const bmSpecs = document.getElementById('bm-specs');
  const bmEnquireBtn = document.getElementById('bm-enquire-btn');

  let activeModalBoat = null;
  let activeModalMediaIdx = 0;
  let bmLastFocus = null;

  function renderBoatModalStage(index) {
    if (!activeModalBoat || !bmStage) return;
    const prevVid = bmStage.querySelector('video');
    if (prevVid) {
      prevVid.pause();
      prevVid.removeAttribute('src');
      prevVid.load();
    }

    activeModalMediaIdx = Math.max(0, Math.min(activeModalBoat.media.length - 1, index));
    const item = activeModalBoat.media[activeModalMediaIdx];
    bmAngleName.textContent = item.angle || 'Boat View';
    bmStage.innerHTML = '';

    if (item.type === 'video') {
      const vid = document.createElement('video');
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      if (item.poster) vid.poster = item.poster;
      vid.src = item.src;
      bmStage.appendChild(vid);
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      bmStage.appendChild(img);
    }

    bmAngleStrip.querySelectorAll('.bm-angle-thumb').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeModalMediaIdx);
    });
  }

  function openBoatModal(boat) {
    if (!bm || !boat) return;
    bmLastFocus = document.activeElement;
    activeModalBoat = boat;

    bmType.textContent = boat.type;
    bmTitle.textContent = boat.name;
    bmOverview.textContent = boat.shortDesc;
    bmColours.textContent = `Available Colours: ${boat.coloursNote}`;

    bmFeatures.innerHTML = [
      ['Hull Design & Shape', boat.designPoints.hull],
      ['Bow Configuration', boat.designPoints.bow],
      ['Seating & Deck Layout', boat.designPoints.layout],
      ['Fishing Activity Suitability', boat.designPoints.suitability],
      ['Storage Arrangement', boat.designPoints.storage],
      ['Construction & Finishing', boat.designPoints.finishing],
      ['Customisation Options', boat.designPoints.customisation]
    ].map(([label, val]) => `<div><dt>${label}</dt><dd>${val}</dd></div>`).join('');

    bmSpecs.innerHTML = [
      ['Model', boat.name],
      ['Length', boat.specs.length],
      ['Propulsion', boat.specs.propulsion],
      ['Engine Capacity', boat.specs.engineCapacity],
      ['Passenger Capacity', boat.specs.passengerCapacity],
      ['Load / Price', boat.specs.price]
    ].map(([k, v]) => `<div class="bm-spec-cell"><span>${k}</span><strong>${v}</strong></div>`).join('');

    bmAngleStrip.innerHTML = '';
    boat.media.forEach((m, idx) => {
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = `bm-angle-thumb${idx === 0 ? ' is-active' : ''}`;
      const thumbSrc = m.type === 'video' ? (m.poster || boat.cover) : m.src;
      thumb.innerHTML = `<img src="${thumbSrc}" alt="" loading="lazy" /><span>${m.angle}</span>`;
      thumb.addEventListener('click', () => renderBoatModalStage(idx));
      bmAngleStrip.appendChild(thumb);
    });

    bm.hidden = false;
    document.body.style.overflow = 'hidden';
    renderBoatModalStage(0);
    if (bmClose) bmClose.focus();
  }

  function closeBoatModal() {
    if (!bm || bm.hidden) return;
    const vid = bmStage ? bmStage.querySelector('video') : null;
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    }
    bm.hidden = true;
    document.body.style.overflow = '';
    if (bmLastFocus && typeof bmLastFocus.focus === 'function') bmLastFocus.focus();
  }

  if (bmClose) bmClose.addEventListener('click', closeBoatModal);
  if (bmBackdrop) bmBackdrop.addEventListener('click', closeBoatModal);
  if (bmFullscreenBtn) {
    bmFullscreenBtn.addEventListener('click', () => {
      if (!activeModalBoat) return;
      openLightbox({
        title: activeModalBoat.name,
        items: activeModalBoat.media,
        startIndex: activeModalMediaIdx
      });
    });
  }
  if (bmEnquireBtn) {
    bmEnquireBtn.addEventListener('click', () => {
      const name = activeModalBoat ? activeModalBoat.name : '';
      closeBoatModal();
      triggerBoatEnquiry(name);
    });
  }

  /* -------------------------------------------------------------
   * 7. EXPLORE OUR BOATS IN 3D (Real Multi-Angle Interactive Showcase)
   * ----------------------------------------------------------- */
  const scTabs = document.getElementById('showcase-model-tabs');
  const scStage = document.getElementById('showcase-stage');
  const scFrame = document.getElementById('showcase-frame');
  const scMainImg = document.getElementById('showcase-main-img');
  const scAngleBadge = document.getElementById('showcase-angle-badge');
  const scTypeLabel = document.getElementById('showcase-type-label');
  const scBoatTitle = document.getElementById('showcase-boat-title');
  const scBoatDesc = document.getElementById('showcase-boat-desc');
  const scAnglePills = document.getElementById('showcase-angle-pills');
  const scSpecLength = document.getElementById('showcase-spec-length');
  const scDetailsBtn = document.getElementById('showcase-details-btn');
  const scEnquireBtn = document.getElementById('showcase-enquire-btn');
  const scOrbitBtn = document.getElementById('showcase-orbit-btn');
  const scFullscreenBtn = document.getElementById('showcase-fullscreen-btn');
  const scZoomIn = document.getElementById('sc-zoom-in');
  const scZoomOut = document.getElementById('sc-zoom-out');
  const scZoomReset = document.getElementById('sc-zoom-reset');

  let scBoatIdx = 7; // Default to GK 4 (rich 6-angle beach & deck set)
  let scAngleIdx = 0;
  let scScale = 1;
  let scOrbitTimer = null;

  function applyShowcaseTransform(tiltDeg = 0) {
    if (!scFrame) return;
    scFrame.style.transform = `perspective(1100px) rotateY(${tiltDeg}deg) scale(${scScale})`;
    if (scZoomReset) scZoomReset.textContent = `${scScale.toFixed(1).replace('.0', '')}x`;
  }

  function renderShowcaseAngle(idx) {
    const boat = DATA.boats[scBoatIdx];
    const photos = boat.media.filter((m) => m.type === 'image');
    scAngleIdx = (idx + photos.length) % photos.length;
    const item = photos[scAngleIdx];

    if (scMainImg) {
      scMainImg.src = item.src;
      scMainImg.alt = item.alt;
    }
    if (scAngleBadge) scAngleBadge.textContent = `${item.angle} (${scAngleIdx + 1}/${photos.length})`;
    if (scAnglePills) {
      scAnglePills.querySelectorAll('.angle-pill').forEach((p, i) => {
        p.classList.toggle('is-active', i === scAngleIdx);
      });
    }
  }

  function selectShowcaseBoat(boatIndex) {
    scBoatIdx = boatIndex;
    scAngleIdx = 0;
    scScale = 1;
    applyShowcaseTransform(0);

    const boat = DATA.boats[scBoatIdx];
    const photos = boat.media.filter((m) => m.type === 'image');

    if (scTabs) {
      scTabs.querySelectorAll('.sc-tab').forEach((t, i) => t.classList.toggle('is-active', i === scBoatIdx));
    }
    if (scTypeLabel) scTypeLabel.textContent = boat.type;
    if (scBoatTitle) scBoatTitle.textContent = boat.name;
    if (scBoatDesc) scBoatDesc.textContent = boat.shortDesc;
    if (scSpecLength) scSpecLength.textContent = boat.specs.length;

    if (scAnglePills) {
      scAnglePills.innerHTML = '';
      photos.forEach((p, i) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `angle-pill${i === 0 ? ' is-active' : ''}`;
        pill.textContent = p.angle;
        pill.addEventListener('click', () => renderShowcaseAngle(i));
        scAnglePills.appendChild(pill);
      });
    }
    renderShowcaseAngle(0);
  }

  if (scTabs) {
    DATA.boats.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sc-tab${i === scBoatIdx ? ' is-active' : ''}`;
      btn.textContent = b.name.replace('FRP ', '');
      btn.addEventListener('click', () => selectShowcaseBoat(i));
      scTabs.appendChild(btn);
    });
    selectShowcaseBoat(scBoatIdx);
  }

  if (scZoomIn) scZoomIn.addEventListener('click', () => { scScale = Math.min(2.8, scScale + 0.45); applyShowcaseTransform(0); });
  if (scZoomOut) scZoomOut.addEventListener('click', () => { scScale = Math.max(1, scScale - 0.45); applyShowcaseTransform(0); });
  if (scZoomReset) scZoomReset.addEventListener('click', () => { scScale = 1; applyShowcaseTransform(0); });

  if (scDetailsBtn) scDetailsBtn.addEventListener('click', () => openBoatModal(DATA.boats[scBoatIdx]));
  if (scEnquireBtn) scEnquireBtn.addEventListener('click', () => triggerBoatEnquiry(DATA.boats[scBoatIdx].name));
  if (scFullscreenBtn) {
    scFullscreenBtn.addEventListener('click', () => {
      const boat = DATA.boats[scBoatIdx];
      openLightbox({
        title: boat.name,
        items: boat.media,
        startIndex: scAngleIdx
      });
    });
  }

  if (scOrbitBtn) {
    scOrbitBtn.addEventListener('click', () => {
      if (scOrbitTimer) {
        clearInterval(scOrbitTimer);
        scOrbitTimer = null;
        scOrbitBtn.setAttribute('aria-pressed', 'false');
        scOrbitBtn.textContent = 'Auto-Cycle Angles';
      } else {
        scOrbitBtn.setAttribute('aria-pressed', 'true');
        scOrbitBtn.textContent = 'Stop Auto-Cycle';
        scOrbitTimer = setInterval(() => renderShowcaseAngle(scAngleIdx + 1), 1650);
      }
    });
  }

  if (scStage) {
    let dragging = false;
    let startX = 0;

    const onStart = (x) => {
      dragging = true;
      startX = x;
      scStage.classList.add('is-dragging');
    };
    const onMove = (x) => {
      if (!dragging) return;
      const dx = x - startX;
      applyShowcaseTransform(Math.max(-14, Math.min(14, dx * 0.14)));
      if (Math.abs(dx) > 54) {
        renderShowcaseAngle(scAngleIdx + (dx < 0 ? 1 : -1));
        startX = x;
      }
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      scStage.classList.remove('is-dragging');
      applyShowcaseTransform(0);
    };

    scStage.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      onStart(e.clientX);
    });
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', onEnd);

    scStage.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) onStart(e.touches[0].clientX);
    }, { passive: true });
    scStage.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX);
    }, { passive: true });
    scStage.addEventListener('touchend', onEnd, { passive: true });
  }

  /* -------------------------------------------------------------
   * 8. Render Crafting Panels & Why Explore Son India
   * ----------------------------------------------------------- */
  const craftingGrid = document.getElementById('crafting-grid');
  if (craftingGrid) {
    DATA.craftingPanels.forEach((p) => {
      const article = document.createElement('article');
      article.className = 'craft-panel glass-panel reveal-block';
      article.innerHTML = `
        <div class="craft-media">
          <img src="${p.src}" alt="${p.alt}" loading="lazy" decoding="async" />
          <span class="craft-num">${p.num}</span>
        </div>
        <div class="craft-body">
          <h3>${p.num} — ${p.title}</h3>
          <p>${p.desc}</p>
        </div>
      `;
      craftingGrid.appendChild(article);
    });
  }

  const WHY_ICONS = {
    boat: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 16l4-7h12l4 7c-4 2-16 2-20 0z"/><path d="M12 9V4"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    layout: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
    wave: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>',
    quote: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
  };

  const whyGrid = document.getElementById('why-grid');
  if (whyGrid) {
    DATA.whyExplore.forEach((item) => {
      const div = document.createElement('div');
      div.className = 'why-item';
      div.innerHTML = `
        <span class="why-icon" aria-hidden="true">${WHY_ICONS[item.icon] || WHY_ICONS.boat}</span>
        <p>${item.text}</p>
      `;
      whyGrid.appendChild(div);
    });
  }

  /* -------------------------------------------------------------
   * 9. Photo Gallery (Masonry + Filter)
   * ----------------------------------------------------------- */
  const masonryGallery = document.getElementById('masonry-gallery');
  const galleryFilters = Array.from(document.querySelectorAll('#gallery-filters .filter-pill'));

  function renderGallery(filter = 'all') {
    if (!masonryGallery) return;
    masonryGallery.innerHTML = '';

    const items = filter === 'all'
      ? DATA.galleryPhotos
      : DATA.galleryPhotos.filter((p) => p.category === filter);

    const lbItems = items.map((p) => ({ type: 'image', src: p.src, alt: p.alt }));

    items.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'masonry-item';
      btn.setAttribute('aria-label', `Open photo: ${photo.title}`);
      btn.innerHTML = `
        <img src="${photo.src}" alt="${photo.alt}" loading="lazy" decoding="async" />
        <span class="masonry-caption">${photo.title}</span>
      `;
      btn.addEventListener('click', () => {
        openLightbox({
          title: 'SON INDIA Marine Gallery',
          items: lbItems,
          startIndex: idx
        });
      });
      masonryGallery.appendChild(btn);
    });
  }

  galleryFilters.forEach((pill) => {
    pill.addEventListener('click', () => {
      galleryFilters.forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderGallery(pill.dataset.galleryFilter);
    });
  });
  renderGallery('all');

  /* -------------------------------------------------------------
   * 10. Full-Screen Lightbox (Swipe, Pinch-Zoom, Video)
   * ----------------------------------------------------------- */
  const lb = document.getElementById('lightbox');
  const lbBackdrop = document.getElementById('lb-backdrop');
  const lbClose = document.getElementById('lb-close');
  const lbTitle = document.getElementById('lb-title');
  const lbCounter = document.getElementById('lb-counter');
  const lbViewport = document.getElementById('lb-viewport');
  const lbCaption = document.getElementById('lb-caption');
  const lbThumbs = document.getElementById('lb-thumbs');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbZoomControls = document.getElementById('lb-zoom-controls');
  const lbZoomIn = document.getElementById('lb-zoom-in');
  const lbZoomOut = document.getElementById('lb-zoom-out');
  const lbZoomReset = document.getElementById('lb-zoom-reset');

  const lbState = { items: [], index: 0, scale: 1, panX: 0, panY: 0, lastFocus: null };

  function applyLbTransform() {
    const img = lbViewport ? lbViewport.querySelector('img') : null;
    if (!img) return;
    img.style.transform = `translate3d(${lbState.panX}px, ${lbState.panY}px, 0) scale(${lbState.scale})`;
    if (lbZoomReset) lbZoomReset.textContent = `${lbState.scale.toFixed(1).replace('.0', '')}x`;
  }

  function resetLbZoom() {
    lbState.scale = 1;
    lbState.panX = 0;
    lbState.panY = 0;
    applyLbTransform();
  }

  function setLbZoom(next) {
    lbState.scale = Math.max(1, Math.min(4, next));
    if (lbState.scale === 1) {
      lbState.panX = 0;
      lbState.panY = 0;
    }
    applyLbTransform();
  }

  function stopLbVideo() {
    const vid = lbViewport ? lbViewport.querySelector('video') : null;
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    }
  }

  function renderLbSlide() {
    if (!lbViewport || !lbState.items.length) return;
    stopLbVideo();
    resetLbZoom();

    const item = lbState.items[lbState.index];
    lbCounter.textContent = `${lbState.index + 1} / ${lbState.items.length}`;
    lbCaption.textContent = item.alt || '';
    lbViewport.innerHTML = '';

    if (item.type === 'video') {
      if (lbZoomControls) lbZoomControls.hidden = true;
      const vid = document.createElement('video');
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      if (item.poster) vid.poster = item.poster;
      vid.src = item.src;
      lbViewport.appendChild(vid);
    } else {
      if (lbZoomControls) lbZoomControls.hidden = false;
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt || '';
      img.addEventListener('dblclick', () => setLbZoom(lbState.scale > 1.2 ? 1 : 2.2));
      lbViewport.appendChild(img);
    }

    lbThumbs.querySelectorAll('.lb-thumb').forEach((t, i) => t.classList.toggle('is-active', i === lbState.index));
    const multi = lbState.items.length > 1;
    if (lbPrev) lbPrev.hidden = !multi;
    if (lbNext) lbNext.hidden = !multi;
  }

  function openLightbox({ title, items, startIndex = 0 }) {
    if (!lb || !items || !items.length) return;
    lbState.lastFocus = document.activeElement;
    lbState.items = items;
    lbState.index = Math.max(0, Math.min(items.length - 1, startIndex));
    lbTitle.textContent = title;

    lbThumbs.innerHTML = '';
    items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lb-thumb${idx === lbState.index ? ' is-active' : ''}`;
      const src = item.type === 'video' ? (item.poster || items[0].src) : item.src;
      btn.innerHTML = `<img src="${src}" alt="" loading="lazy" />`;
      btn.addEventListener('click', () => {
        lbState.index = idx;
        renderLbSlide();
      });
      lbThumbs.appendChild(btn);
    });

    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLbSlide();
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lb || lb.hidden) return;
    stopLbVideo();
    lb.hidden = true;
    document.body.style.overflow = bm && !bm.hidden ? 'hidden' : '';
    if (lbState.lastFocus && typeof lbState.lastFocus.focus === 'function') lbState.lastFocus.focus();
  }

  const stepLb = (d) => {
    if (!lbState.items.length) return;
    lbState.index = (lbState.index + d + lbState.items.length) % lbState.items.length;
    renderLbSlide();
  };

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => stepLb(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLb(1));
  if (lbZoomIn) lbZoomIn.addEventListener('click', () => setLbZoom(lbState.scale + 0.6));
  if (lbZoomOut) lbZoomOut.addEventListener('click', () => setLbZoom(lbState.scale - 0.6));
  if (lbZoomReset) lbZoomReset.addEventListener('click', resetLbZoom);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lb && !lb.hidden) closeLightbox();
      else if (bm && !bm.hidden) closeBoatModal();
    }
    if (lb && !lb.hidden) {
      if (e.key === 'ArrowLeft') stepLb(-1);
      if (e.key === 'ArrowRight') stepLb(1);
    }
  });

  if (lbViewport) {
    let mode = null;
    let sx = 0;
    let sy = 0;
    let spx = 0;
    let spy = 0;
    let pinchDist = 0;
    let pinchScale = 1;
    const dist = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);

    lbViewport.addEventListener('touchstart', (e) => {
      if (lbState.items[lbState.index]?.type === 'video') return;
      if (e.touches.length === 2) {
        mode = 'pinch';
        pinchDist = dist(e.touches[0], e.touches[1]);
        pinchScale = lbState.scale;
      } else if (e.touches.length === 1) {
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        spx = lbState.panX;
        spy = lbState.panY;
        mode = lbState.scale > 1.05 ? 'pan' : 'swipe';
      }
    }, { passive: true });

    lbViewport.addEventListener('touchmove', (e) => {
      if (mode === 'pinch' && e.touches.length === 2) {
        e.preventDefault();
        setLbZoom(pinchScale * (dist(e.touches[0], e.touches[1]) / Math.max(1, pinchDist)));
      } else if (mode === 'pan' && e.touches.length === 1) {
        e.preventDefault();
        lbState.panX = spx + (e.touches[0].clientX - sx);
        lbState.panY = spy + (e.touches[0].clientY - sy);
        applyLbTransform();
      }
    }, { passive: false });

    lbViewport.addEventListener('touchend', (e) => {
      if (mode === 'swipe' && e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) stepLb(dx < 0 ? 1 : -1);
      }
      if (e.touches.length === 0) mode = null;
    }, { passive: true });
  }

  /* -------------------------------------------------------------
   * 11. Contact & Quotation Form + Validation + WhatsApp Fallback
   * ----------------------------------------------------------- */
  const quoteForm = document.getElementById('quote-form');
  const quoteName = document.getElementById('quote-name');
  const quotePhone = document.getElementById('quote-phone');
  const quoteModel = document.getElementById('quote-model');
  const quoteQty = document.getElementById('quote-qty');
  const quoteLocation = document.getElementById('quote-location');
  const quoteMessage = document.getElementById('quote-message');
  const formFeedback = document.getElementById('form-feedback');
  const copyEnquiryBtn = document.getElementById('copy-enquiry-btn');

  if (quoteModel) {
    DATA.boats.forEach((b) => {
      const opt = document.createElement('option');
      opt.value = b.name;
      opt.textContent = b.name;
      quoteModel.appendChild(opt);
    });
    const generalOpt = document.createElement('option');
    generalOpt.value = 'General Enquiry / Not Sure';
    generalOpt.textContent = 'General Enquiry / Not Sure';
    quoteModel.appendChild(generalOpt);
  }

  function triggerBoatEnquiry(modelName) {
    if (quoteModel && modelName) quoteModel.value = modelName;
    const contactSec = document.getElementById('contact');
    if (contactSec) {
      contactSec.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
    setTimeout(() => {
      if (quoteName) quoteName.focus({ preventScroll: true });
    }, 450);
  }

  function validateAndBuildEnquiry() {
    const name = (quoteName?.value || '').trim();
    const rawPhone = (quotePhone?.value || '').trim();
    const digitsOnly = rawPhone.replace(/\D/g, '');

    if (!name) {
      formFeedback.className = 'form-feedback is-error';
      formFeedback.textContent = 'Please enter your name.';
      if (quoteName) quoteName.focus();
      return null;
    }

    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      formFeedback.className = 'form-feedback is-error';
      formFeedback.textContent = 'Please enter a valid 10-digit mobile number.';
      if (quotePhone) quotePhone.focus();
      return null;
    }

    const lines = [
      'Hello SON INDIA — Son Fabrication,',
      'I would like to request a boat quotation:',
      `• Customer Name: ${name}`,
      `• Mobile Number: ${rawPhone}`,
      `• Boat Model: ${quoteModel?.value || 'Not specified'}`,
      `• Quantity: ${(quoteQty?.value || '1').trim()}`,
      `• Location: ${(quoteLocation?.value || '').trim() || 'Not specified'}`,
      `• Requirements / Message: ${(quoteMessage?.value || '').trim() || 'Please share details and pricing.'}`
    ];

    return lines.join('\n');
  }

  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = validateAndBuildEnquiry();
      if (!text) return;

      const waUrl = `${DATA.company.whatsappUrl}?text=${encodeURIComponent(text)}`;
      formFeedback.className = 'form-feedback is-success';
      formFeedback.textContent = 'Enquiry ready — opening WhatsApp (+91 98412 19733)...';
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  if (copyEnquiryBtn) {
    copyEnquiryBtn.addEventListener('click', async () => {
      const text = validateAndBuildEnquiry();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        formFeedback.className = 'form-feedback is-success';
        formFeedback.textContent = 'Enquiry details copied. You can paste and send on WhatsApp (+91 98412 19733).';
      } catch (_err) {
        formFeedback.className = 'form-feedback is-success';
        formFeedback.textContent = 'Ready to send via WhatsApp using the REQUEST A QUOTATION button.';
      }
    });
  }

  /* -------------------------------------------------------------
   * 12. ScrollTrigger Section Reveals
   * ----------------------------------------------------------- */
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll('.reveal-block').forEach((el) => {
      window.gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.72,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  initHeroExperience();
})();
