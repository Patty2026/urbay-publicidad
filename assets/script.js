'use strict';

const whatsappNumber = '522321191660';
const whatsappBase = `https://wa.me/${whatsappNumber}`;
const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=Urbay%20Publicidad&query_place_id=ChIJAWNmjvQD24URzRa73Yy8R58';

// Menú adaptable
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

function closeMenu() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(willOpen));
    navigation.classList.toggle('is-open', willOpen);
    document.body.classList.toggle('menu-open', willOpen);
  });

  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1020) closeMenu();
  });
}

// Sección activa del menú
const navLinks = [...document.querySelectorAll('.nav-link')];
const siteHeaderForSpy = document.querySelector('.site-header');
const navSectionIds = navLinks.map((link) => link.getAttribute('href')?.slice(1)).filter(Boolean);
let navSpyFrame = 0;

function setActiveNavLink(sectionId) {
  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${sectionId}`;
    link.classList.toggle('is-active', active);
    if (active) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function getSectionTop(sectionId) {
  if (sectionId === 'inicio') return 0;
  const section = document.getElementById(sectionId);
  if (!section) return Number.POSITIVE_INFINITY;
  return section.getBoundingClientRect().top + window.scrollY;
}

function updateActiveNavFromScroll() {
  navSpyFrame = 0;

  const headerHeight = siteHeaderForSpy?.offsetHeight || 0;
  const probeOffset = Math.min(190, Math.max(110, window.innerHeight * .24));
  const probeY = window.scrollY + headerHeight + probeOffset;
  const pageBottom = window.scrollY + window.innerHeight;
  const documentBottom = document.documentElement.scrollHeight;

  let activeId = 'inicio';

  navSectionIds.forEach((sectionId) => {
    if (getSectionTop(sectionId) <= probeY) activeId = sectionId;
  });

  // Al llegar al final de la página, Contacto debe quedar marcado aunque sea una sección corta.
  if (documentBottom - pageBottom <= 8 && navSectionIds.includes('contacto')) {
    activeId = 'contacto';
  }

  setActiveNavLink(activeId);
}

function requestNavSpyUpdate() {
  if (!navSpyFrame) {
    navSpyFrame = window.requestAnimationFrame(updateActiveNavFromScroll);
  }
}

window.addEventListener('scroll', requestNavSpyUpdate, { passive: true });
window.addEventListener('resize', requestNavSpyUpdate);
window.addEventListener('load', updateActiveNavFromScroll);
updateActiveNavFromScroll();

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const targetId = link.getAttribute('href')?.slice(1);
    if (targetId) setActiveNavLink(targetId);
  });
});

// Pestañas de misión, visión y valores
const aboutTabs = [...document.querySelectorAll('[data-about-tab]')];
const aboutPanels = [...document.querySelectorAll('[data-about-panel]')];

function selectAboutTab(selectedTab) {
  const key = selectedTab.dataset.aboutTab;

  aboutTabs.forEach((tab) => {
    const active = tab === selectedTab;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  aboutPanels.forEach((panel) => {
    const active = panel.dataset.aboutPanel === key;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });
}

aboutTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectAboutTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % aboutTabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + aboutTabs.length) % aboutTabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = aboutTabs.length - 1;
    selectAboutTab(aboutTabs[nextIndex]);
    aboutTabs[nextIndex].focus();
  });
});

if (aboutTabs.length) {
  selectAboutTab(aboutTabs.find((tab) => tab.classList.contains('is-active')) || aboutTabs[0]);
}

// Carrusel continuo de servicios
const serviceTrack = document.querySelector('#services-track');
const serviceSlides = [...document.querySelectorAll('.service-slide')];
const servicePrev = document.querySelector('#services-prev');
const serviceNext = document.querySelector('#services-next');
const serviceCurrent = document.querySelector('#service-current');
const serviceProgress = document.querySelector('#service-progress');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Motion premium ligado al scroll
const heroSection = document.querySelector('.hero');
const scrollProgressBar = document.querySelector('.scroll-progress-bar');
const clientMarqueeTracks = [...document.querySelectorAll('.clients-marquee-track')];
let premiumScrollFrame = 0;
let lastPremiumScrollY = window.scrollY;
let lastPremiumScrollTime = performance.now();
let marqueeResetTimer;

serviceSlides.forEach((slide, index) => {
  slide.style.setProperty('--card-delay', `${Math.min(index * 55, 330)}ms`);
});

function setMarqueePlaybackRate(rate = 1) {
  if (reduceMotion) return;
  clientMarqueeTracks.forEach((track) => {
    track.getAnimations().forEach((animation) => {
      if (typeof animation.updatePlaybackRate === 'function') {
        animation.updatePlaybackRate(rate);
      } else {
        animation.playbackRate = rate;
      }
    });
  });
}

function updatePremiumScrollEffects() {
  premiumScrollFrame = 0;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

  document.documentElement.style.setProperty('--scroll-progress', `${progress}%`);

  if (!reduceMotion && heroSection) {
    const heroHeight = Math.max(heroSection.offsetHeight, 1);
    const localScroll = Math.min(Math.max(scrollY, 0), heroHeight);
    heroSection.style.setProperty('--hero-brand-y', `${Math.min(localScroll * .07, 34)}px`);
    heroSection.style.setProperty('--hero-bg-y', `${Math.min(localScroll * .035, 22)}px`);
    heroSection.style.setProperty('--hero-grid-y', `${Math.min(localScroll * .025, 16)}px`);
  }
}

function requestPremiumScrollUpdate() {
  if (!premiumScrollFrame) {
    premiumScrollFrame = window.requestAnimationFrame(updatePremiumScrollEffects);
  }

  if (reduceMotion || !clientMarqueeTracks.length) return;

  const now = performance.now();
  const scrollY = window.scrollY;
  const elapsed = Math.max(now - lastPremiumScrollTime, 16);
  const velocity = Math.abs(scrollY - lastPremiumScrollY) / elapsed;
  const playbackRate = 1 + Math.min(.35, velocity * .24);

  setMarqueePlaybackRate(playbackRate);
  window.clearTimeout(marqueeResetTimer);
  marqueeResetTimer = window.setTimeout(() => setMarqueePlaybackRate(1), 150);

  lastPremiumScrollY = scrollY;
  lastPremiumScrollTime = now;
}

window.addEventListener('scroll', requestPremiumScrollUpdate, { passive: true });
window.addEventListener('resize', requestPremiumScrollUpdate);
updatePremiumScrollEffects();

// Microinteracción magnética en controles principales para puntero preciso
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const magneticElements = [
    ...document.querySelectorAll('.nav-quote, .quote-orb, .service-catalog-button, .catalog-quote, .portfolio-quote')
  ];

  magneticElements.forEach((element) => {
    element.classList.add('magnetic');

    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect();
      const offsetX = event.clientX - (rect.left + rect.width / 2);
      const offsetY = event.clientY - (rect.top + rect.height / 2);
      const maxShift = element.classList.contains('quote-orb') ? 9 : 6;
      const x = Math.max(-maxShift, Math.min(maxShift, offsetX * .12));
      const y = Math.max(-maxShift, Math.min(maxShift, offsetY * .12));

      element.style.setProperty('--magnet-x', `${x.toFixed(2)}px`);
      element.style.setProperty('--magnet-y', `${y.toFixed(2)}px`);
    });

    element.addEventListener('pointerleave', () => {
      element.style.setProperty('--magnet-x', '0px');
      element.style.setProperty('--magnet-y', '0px');
    });
  });
}


// Transiciones suaves al entrar en cada sección
const transitionSections = [...document.querySelectorAll('[data-section-transition]')];
const siteHeader = document.querySelector('.site-header');
let navigationMotionTimer;

transitionSections.forEach((section) => {
  section.querySelectorAll('[data-reveal-item]').forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index * 90, 270)}ms`);
  });
});

if (!reduceMotion) {
  document.documentElement.classList.add('motion-ready');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });

    transitionSections.forEach((section) => revealObserver.observe(section));
  } else {
    transitionSections.forEach((section) => section.classList.add('is-visible'));
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (!siteHeader) return;
      window.clearTimeout(navigationMotionTimer);
      siteHeader.classList.remove('is-navigating');
      void siteHeader.offsetWidth;
      siteHeader.classList.add('is-navigating');
      navigationMotionTimer = window.setTimeout(() => siteHeader.classList.remove('is-navigating'), 760);
    });
  });
} else {
  transitionSections.forEach((section) => section.classList.add('is-visible'));
}

let activeService = 0;
let carouselTimer;
let carouselScrollFrame;
let ignoreScrollUntil = 0;

function updateCarouselStatus(index) {
  activeService = Math.max(0, Math.min(index, serviceSlides.length - 1));

  serviceSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle('is-active', slideIndex === activeService);
    slide.classList.toggle('is-before', slideIndex < activeService);
    slide.classList.toggle('is-after', slideIndex > activeService);
    slide.setAttribute('aria-current', slideIndex === activeService ? 'true' : 'false');
  });

  if (serviceCurrent) serviceCurrent.textContent = String(activeService + 1).padStart(2, '0');
  if (serviceProgress) serviceProgress.style.width = `${((activeService + 1) / serviceSlides.length) * 100}%`;
}

function goToService(index) {
  if (!serviceTrack || !serviceSlides.length) return;
  const normalized = (index + serviceSlides.length) % serviceSlides.length;
  const slide = serviceSlides[normalized];
  const targetLeft = slide.offsetLeft - ((serviceTrack.clientWidth - slide.offsetWidth) / 2);

  ignoreScrollUntil = Date.now() + 760;
  serviceTrack.scrollTo({
    left: Math.max(0, targetLeft),
    behavior: reduceMotion ? 'auto' : 'smooth'
  });
  updateCarouselStatus(normalized);
}

function restartCarousel() {
  window.clearInterval(carouselTimer);
  if (reduceMotion || !serviceTrack) return;
  carouselTimer = window.setInterval(() => {
    if (!document.hidden) goToService(activeService + 1);
  }, 5200);
}

// Profundidad interactiva del catálogo de servicios
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  serviceSlides.forEach((slide) => {
    slide.addEventListener('pointermove', (event) => {
      if (!slide.classList.contains('is-active')) return;
      const image = slide.querySelector('.service-image > img');
      if (!image) return;
      const rect = slide.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      image.style.transform = `scale(1.025) translate3d(${(-x * 8).toFixed(2)}px, ${(-y * 6).toFixed(2)}px, 0)`;
    });

    slide.addEventListener('pointerleave', () => {
      const image = slide.querySelector('.service-image > img');
      if (image) image.style.removeProperty('transform');
    });
  });
}

if (serviceTrack && serviceSlides.length) {
  servicePrev?.addEventListener('click', () => {
    goToService(activeService - 1);
    restartCarousel();
  });
  serviceNext?.addEventListener('click', () => {
    goToService(activeService + 1);
    restartCarousel();
  });

  serviceTrack.addEventListener('scroll', () => {
    if (Date.now() < ignoreScrollUntil) return;
    window.cancelAnimationFrame(carouselScrollFrame);
    carouselScrollFrame = window.requestAnimationFrame(() => {
      const viewportCenter = serviceTrack.scrollLeft + (serviceTrack.clientWidth / 2);
      const closest = serviceSlides.reduce((bestIndex, slide, index) => {
        const currentCenter = slide.offsetLeft + (slide.offsetWidth / 2);
        const bestSlide = serviceSlides[bestIndex];
        const bestCenter = bestSlide.offsetLeft + (bestSlide.offsetWidth / 2);
        return Math.abs(currentCenter - viewportCenter) < Math.abs(bestCenter - viewportCenter) ? index : bestIndex;
      }, 0);
      updateCarouselStatus(closest);
    });
  }, { passive: true });

  serviceTrack.addEventListener('pointerenter', () => window.clearInterval(carouselTimer));
  serviceTrack.addEventListener('pointerleave', restartCarousel);
  serviceTrack.addEventListener('focusin', () => window.clearInterval(carouselTimer));
  serviceTrack.addEventListener('focusout', restartCarousel);
  serviceTrack.addEventListener('touchstart', () => window.clearInterval(carouselTimer), { passive: true });
  serviceTrack.addEventListener('touchend', restartCarousel, { passive: true });
  updateCarouselStatus(0);
  restartCarousel();
}

// Los 30 logotipos se reutilizan desde las tres filas originales de Clientes.
// Solo el carrusel aplica escala de grises; esta galería usa los colores originales.
// El mismo archivo de imagen sirve para ambos apartados, sin copias ni distorsión.
const logoPortfolioGallery = document.querySelector('#portfolio-gallery');
const clientLogoSources = [...document.querySelectorAll(
  '.clients-logo-group:not([aria-hidden="true"]) .client-logo-card img'
)];
const seenLogoSources = new Set();
const colorLogoCards = [];

clientLogoSources.forEach((originalImg) => {
  const sourcePath = originalImg.getAttribute('src');
  if (!sourcePath || seenLogoSources.has(sourcePath)) return;
  seenLogoSources.add(sourcePath);

  const brandName = originalImg.alt.trim() || 'Marca del portafolio';
  const card = document.createElement('article');
  card.className = 'portfolio-item portfolio-item--logo';
  card.dataset.portfolioCategory = 'diseno-grafico';
  card.dataset.portfolioSubtopic = 'logos';
  card.hidden = true;

  // Algunos logotipos son blancos sobre transparencia: se contrastan con fondo,
  // sin cambiar los píxeles, colores ni proporciones del archivo original.
  if (sourcePath.includes('25-novias-elegantes')) {
    card.classList.add('portfolio-item--logo-light');
  }

  const media = document.createElement('div');
  media.className = 'portfolio-media';
  const img = document.createElement('img');
  img.src = sourcePath;
  img.alt = `Logotipo original de ${brandName} a color`;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.dataset.fit = 'contain';
  if (originalImg.hasAttribute('width')) img.width = originalImg.width;
  if (originalImg.hasAttribute('height')) img.height = originalImg.height;
  const number = document.createElement('span');
  number.textContent = String(colorLogoCards.length + 1).padStart(2, '0');
  media.append(img, number);

  const body = document.createElement('div');
  body.className = 'portfolio-item-body';
  const label = document.createElement('p');
  label.textContent = 'Logotipo a color';
  const title = document.createElement('h3');
  title.textContent = brandName;
  const quote = document.createElement('button');
  quote.className = 'portfolio-quote';
  quote.type = 'button';
  quote.dataset.openAssistant = '';
  quote.dataset.chatView = 'quote';
  quote.dataset.service = 'Diseño gráfico';
  quote.textContent = 'Cotizar diseño de logotipo';
  const arrow = document.createElement('b');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  quote.append(arrow);
  body.append(label, title, quote);
  card.append(media, body);
  colorLogoCards.push(card);
});

// Los logotipos a color encabezan Diseño gráfico; RT200 ya no aparece en el catálogo.
const firstPortfolioItem = logoPortfolioGallery?.querySelector('.portfolio-item');
if (firstPortfolioItem) {
  firstPortfolioItem.before(...colorLogoCards);
} else {
  logoPortfolioGallery?.append(...colorLogoCards);
}

// Catálogos integrados en cada servicio
const portfolioItems = [...document.querySelectorAll('[data-portfolio-category]')];
const portfolioStatus = document.querySelector('#portfolio-status');
const catalogDialog = document.querySelector('#catalog-dialog');
const catalogClose = document.querySelector('#catalog-close');
const catalogTitle = document.querySelector('#catalog-title');
const catalogDescription = document.querySelector('#catalog-description');
const catalogFilters = document.querySelector('#catalog-filters');
const catalogEmpty = document.querySelector('#catalog-empty');
let activeCatalogCategory = 'diseno-grafico';

const catalogConfig = {
  'diseno-grafico': {
    title: 'Diseño gráfico',
    service: 'Diseño gráfico',
    description: 'Identidad y piezas visuales pensadas para comunicar tu marca con claridad, personalidad y coherencia.',
    extraProjects: ['Menú El Rinconcito'],
    subtopics: [
      { id: 'logos', label: 'Creación de logotipos', projects: [] },
      { id: 'menus', label: 'Menús y cartas', projects: ['Menú El Rinconcito', 'Menú Buen Desayuno', 'Menú Citro Gambas', 'Menú Mochis'] },
      { id: 'imagen', label: 'Imagen publicitaria', projects: ['Móvil Express — Publicidad integral', 'Cell Shop — Publicidad integral', 'Abarrotes Los Arcos — Publicidad integral', "Tecnocell — Imagen publicitaria", "Móvil Tech — Imagen publicitaria"] }
    ]
  },
  anuncios: {
    title: 'Anuncios luminosos',
    service: 'Anuncios luminosos',
    description: 'Anuncios fabricados para destacar tu negocio de día y mantener su presencia durante la noche.',
    subtopics: [
      { id: 'acrilico-led', label: 'Acrílico con LED', projects: ['Jr Dental'] },
      { id: 'backlight', label: 'Cajas de luz y backlight', projects: ['Cell Shop', 'Delmar Deportes', 'Florería D’Lirios Mtz.', 'Panificadora D’Panchos', 'Citrojugo', 'Mascovet Plus', "ADIDAS — Luminoso en lona canvas", "Nike — Luminoso en lona canvas"] },
      { id: 'banderas', label: 'Banderas doble vista', projects: ['Yaki Martínez', 'Salud Integral — Dra. María José Córdova Huesca', 'Minisúper Los Arcos — Corona Extra', 'Cecy CrossFit', 'Foto Estudio Omar Pescina'] },
      { id: 'interiores', label: 'Letreros interiores', projects: ['Kairos Ultraimagen', 'Villegas, Oliva & Herrera — Grupo Jurídico', 'Poder Judicial del Estado de Veracruz', 'Donas & Crepas Glotonas'] },
      { id: 'exterior', label: 'Exteriores con estructura', projects: ["Llantera Rivas — Anuncio luminoso exterior"] },
      { id: 'canvas', label: 'Lona canvas', projects: ["ADIDAS — Luminoso en lona canvas", "Nike — Luminoso en lona canvas"] }
    ]
  },
  'letras-3d': {
    title: 'Letras 3D',
    service: 'Letras 3D',
    description: 'Volumen, materiales e iluminación combinados para crear rótulos con presencia profesional.',
    subtopics: [
      { id: 'pvc-vinil', label: 'PVC y vinil', projects: ['El Buen Pan', 'Citrojugo', 'Comfru&ver'] },
      { id: 'acrilico-luz', label: 'Acrílico con iluminación', projects: ['Chuchulucos', 'La Catrina'] },
      { id: 'retroiluminadas', label: 'Retroiluminadas', projects: ['Black Rose Gym'] },
      { id: 'metalicas', label: 'Letras metálicas', projects: ['Tecnopiso', 'Beautique'] },
      { id: 'mantenimiento', label: 'Mantenimiento', projects: ['Super 2000'] }
    ]
  },
  'led-acrilico': {
    title: 'Acrílicos y neón',
    service: 'Acrílicos y neón',
    description: 'Piezas modernas en acrílico, neón flex y corte especializado para interiores, exhibición y reconocimiento.',
    subtopics: [
      { id: 'neon', label: 'Neón flex', projects: ['Helado', 'Bushers', 'Encanto', 'Suspiros'] },
      { id: 'logos-2d', label: 'Logotipos 2D', projects: ['Encanto', 'Suspiros'] },
      { id: 'exhibidores', label: 'Exhibidores y códigos QR', projects: ['Códigos QR San Carlos'] },
      { id: 'reconocimientos', label: 'Reconocimientos', projects: ['Reconocimientos'] }
    ]
  },
  senaletica: {
    title: 'Señalética',
    service: 'Señalética',
    description: 'Sistemas visuales para orientar, informar y reforzar la identidad de cada espacio.',
    subtopics: [
      { id: 'informativa', label: 'Informativa', projects: ['Reglamento del gimnasio — Black Rose', 'Directorio de servicios odontológicos'] },
      { id: 'direccional', label: 'Direccional', projects: ['Dirección a sanitarios (WC)', 'Plano de ruta de evacuación', "Salida de emergencia"] },
      { id: 'preventiva', label: 'Preventiva y seguridad', projects: ['Directorio de emergencias y seguridad — Jafrut', 'Señales de prohibición e higiene — La Espiga'] },
      { id: 'personalizada', label: 'Señalética personalizada', projects: ['Identificación industrial — Las Vegas Premium Limes'] }
    ]
  },
  'lonas-toldos': {
    title: 'Lonas y toldos',
    service: 'Lonas y toldos',
    description: 'Soluciones de gran formato para promociones, eventos, fachadas y protección exterior.',
    subtopics: [
      { id: 'publicitarias', label: 'Lonas publicitarias', projects: ["Lona publicitaria — MegaRecargas","Lonas publicitarias — Son Llantas"] },
      { id: 'eventos', label: 'Eventos y promociones', projects: ["Copa Beto Melgarejo 2026","Lona promocional — Son Llantas (18 meses)"] },
      { id: 'fachadas', label: 'Fachadas', projects: ["Lona para fachada — Mechas y Mechas","Lona para fachada — Riko-Suave","Lona y toldo — Chanclitas"] },
      { id: 'toldos', label: 'Toldos', projects: ["Lona y toldo — Chanclitas","Toldos — Panificadora Martínez","Toldos — Coca-Cola y Tecate","Toldo — St Vincent Café Bar","Toldo — Naturia","Toldo — El Jalisciense"] }
    ]
  },
  papeleria: {
    title: 'Papelería',
    service: 'Papelería',
    description: 'Piezas impresas que mantienen una imagen profesional y coherente en cada contacto con tus clientes. Explora trabajos realizados y ejemplos visuales de referencia de cada producto.',
    subtopics: [
      { id: 'tarjetas', label: 'Tarjetas de presentación', projects: ["Tarjetas de presentación — impresas","Tarjetas de presentación — distintos acabados", "Tarjetas de descuento — Cell Shop"] },
      { id: 'volantes', label: 'Volantes', projects: ["Volantes publicitarios — formato vertical","Volantes publicitarios — presentación impresa"] },
      { id: 'etiquetas', label: 'Etiquetas', projects: ["Etiquetas adhesivas en rollo","Etiquetas impresas para productos"] },
      { id: 'folders', label: 'Folders y membretados', projects: ["Folders corporativos personalizados","Hojas membretadas corporativas"] }
    ]
  },
  vinil: {
    title: 'Recorte de vinil',
    service: 'Recorte de vinil',
    description: 'Rotulación limpia y durable para identificar, decorar o promocionar sobre distintas superficies.',
    subtopics: [
      { id: 'cristales', label: 'Cristales y escaparates', projects: ['Andreea Bazar', 'Punto Fresco', 'Ohashi'] },
      { id: 'vehiculos', label: 'Vehículos', projects: ['Rotulación de montacargas — Grupo Heyna', 'Rotulación de camión — Abarrotes del Centro', 'Rotulación de camioneta — Casa Vázquez', 'Rotulación vehicular — Chevrolet GOMEX'] },
      { id: 'muros', label: 'Muros y puertas', projects: ['Rotulación de puerta WC — Mujeres', 'Rotulación de puerta WC — Hombres', 'Rotulación de muro — Boneless', 'Rotulación de muro — ACDelco', 'Rotulación de muro — Servicios para celulares', 'Rotulación de muro — Accesorios y recargas', 'Vinil decorativo — Marcas deportivas', 'Rotulación interior — Delmar Deportes'] },
      { id: 'otros', label: 'Otros usos', projects: ['Vinil decorativo aplicado en piso', 'Vasos personalizados con vinil', 'Vinil decorativo para globos', 'Rotulación de cajas y superficies planas', 'Planillas de vinil de corte por metro lineal — Básicos y metálicos', "Vasos de colores — Pool Party"] }
    ]
  },
  souvenirs: {
    title: 'Souvenirs',
    service: 'Souvenirs',
    description: 'Artículos personalizados para promocionar tu marca, celebrar eventos o crear recuerdos especiales.',
    subtopics: [
      { id: 'textiles', label: 'Playeras y mandiles', projects: ["Gorras y mandiles — Carnicería Jero’s","Playera polo — Cell Shop","Camisa bordada — Mahindra","Playera polo — SNTE 56","Playera personalizada — Planilla Inclusión","Playera navideña personalizada","Uniforme personalizado — Depósito Mixto","Tazas y playera para cumpleaños — Ben 10","Playeras deportivas — Body Muscle","Souvenirs — Tortillería Jireh"] },
      { id: 'gorras', label: 'Gorras', projects: ["Gorras y mandiles — Carnicería Jero’s","Gorras bordadas — Coctelería La Carga","Souvenirs — Tortillería Jireh"] },
      { id: 'tazas', label: 'Tazas y termos', projects: ["Tazas y playera para cumpleaños — Ben 10","Taza publicitaria — Dra. Temis Pastrana","Taza personalizada para mamá","Tazas personalizadas — Bautizo", "Termo rosa personalizado — Claudia", "Tazas navideñas — Carnicería Porky’s", "Vasos de cristal personalizados", "Tazas sublimadas — Diseños variados", "Souvenirs — Tortillería Jireh"] },
      { id: 'promocionales', label: 'Llaveros y promocionales', projects: ["Gorras y mandiles — Carnicería Jero’s","Gorras bordadas — Coctelería La Carga","Tazas y playera para cumpleaños — Ben 10","Taza publicitaria — Dra. Temis Pastrana","Playeras deportivas — Body Muscle","Souvenirs — Tortillería Jireh", "Llaveros con linterna", "Llavero personalizado — Fitwoman", "Pluma retráctil personalizada", "Plumas personalizadas de colores", "Llaveros destapadores personalizados", "Llavero redondo personalizado", "Calendario publicitario 2027 — Vertical", "Calendario publicitario 2027 — Horizontal", "Agenda personalizada 2027", "Agendas corporativas — Rodicer"] }
    ]
  },
  'productos-corporativos': {
    title: 'Productos corporativos',
    service: 'Productos corporativos',
    description: 'Soluciones personalizadas para empresas, negocios e instituciones que buscan reforzar su imagen y presentación profesional.',
    subtopics: [
      { id: 'banners', label: 'Banners', projects: ['Productos corporativos Urbay', "Ultrasonido — Banner doble vista (frente)", "Ultrasonido — Banner doble vista (reverso)", "EOS — Banners de interior", "Volkswagen — Banner de interior"] },
      { id: 'sellos', label: 'Sellos', projects: ['Productos corporativos Urbay'] },
      { id: 'grabado', label: 'Grabado láser', projects: ['Productos corporativos Urbay', 'Reconocimiento — Telebachillerato Los Reyes'] },
      { id: 'placas', label: 'Placas sublimadas', projects: ['Productos corporativos Urbay'] },
      { id: 'gafetes', label: 'Gafetes', projects: ['Productos corporativos Urbay'] },
      { id: 'banners-doble', label: 'Banners doble vista', projects: ["Ultrasonido — Banner doble vista (frente)", "Ultrasonido — Banner doble vista (reverso)"] },
      { id: 'banners-interior', label: 'Banners de interior', projects: ["EOS — Banners de interior", "Volkswagen — Banner de interior"] }
    ]
  },
  'impresion-profesional': {
    title: 'Impresión profesional',
    service: 'Impresión profesional',
    description: 'Soluciones de impresión para gran formato, rotulación y personalización de superficies y prendas.',
    subtopics: [
      { id: 'lonas', label: 'Lonas', projects: ["Lonas impresas — Busher Cocodrils","Lonas impresas — Plotter de gran formato","Lonas impresas — Ejemplo y acabados"] },
      { id: 'vinil', label: 'Vinil', projects: ["Plotter de impresión — Señalética", "Aparador Buen Fin — Vinil impreso", "ACDelco — Vinil impreso"] },
      { id: 'microperforado', label: 'Microperforado', projects: ["Vinil microperforado — Detalle del material", "Delmar Deportes — Microperforado exterior", "Delmar Brooklyn — Microperforado (vista 1)", "Delmar Brooklyn — Microperforado (vista 2)", "Jusi — Vinil microperforado"] },
      { id: 'backlight', label: 'Lona backlight', projects: ["Lona backlight translúcida","California — Lona backlight","Súper H — Lona backlight"] },
      { id: 'mesh', label: 'Lona mesh', projects: ["Lona mesh impresa — Detalle del material","Lona mesh impresa — Aplicación exterior"] },
      { id: 'canvas', label: 'Lona canvas', projects: ["Lona canvas — Acabado texturizado","Lona canvas — Cuadro decorativo","Lona canvas — Lienzos impresos"] },
      { id: 'dtf-uv', label: 'DTF UV', projects: ["DTF UV — Aplicaciones","DTF UV — Impresión de planillas"] },
      { id: 'dtf-textil', label: 'DTF textil', projects: ['Banderín escolar — Isabel Zendal', 'Banderín escolar — TEBAEV Independencia', 'Banderín de evento — Fitwoman', 'DTF textil — Impresión y estampado'] }
    ]
  }
};

function portfolioItemTitle(item) {
  return item.querySelector('h3')?.textContent.trim() || '';
}

// Un mismo criterio identifica qué trabajos pertenecen a cada subcategoría.
function matchesCatalogSubtopic(item, subtopic) {
  return !!subtopic && (
    (subtopic.id === 'logos' && item.dataset.portfolioSubtopic === 'logos')
    || subtopic.projects?.includes(portfolioItemTitle(item))
  );
}

function itemsForCatalog(category) {
  const config = catalogConfig[category];
  return portfolioItems.filter((item) => (
    item.dataset.portfolioCategory === category || config?.extraProjects?.includes(portfolioItemTitle(item))
  ));
}

function filterCatalog(subtopicId) {
  const config = catalogConfig[activeCatalogCategory];
  const subtopic = config?.subtopics.find((entry) => entry.id === subtopicId) || config?.subtopics[0];
  const catalogItems = itemsForCatalog(activeCatalogCategory);
  let visibleItems = 0;

  portfolioItems.forEach((item) => {
    const visible = catalogItems.includes(item) && matchesCatalogSubtopic(item, subtopic);
    item.hidden = !visible;
    if (visible) {
      visibleItems += 1;
      const number = item.querySelector('.portfolio-media > span');
      if (number) number.textContent = String(visibleItems).padStart(2, '0');
    }
  });

  catalogFilters?.querySelectorAll('button').forEach((button) => {
    const active = button.dataset.catalogSubtopic === subtopic?.id;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  if (portfolioStatus) {
    const itemLabel = activeCatalogCategory === 'papeleria' ? (visibleItems === 1 ? 'ejemplo' : 'ejemplos') : (visibleItems === 1 ? 'trabajo' : 'trabajos');
    portfolioStatus.textContent = `${visibleItems} ${itemLabel} en ${subtopic?.label || ''}`;
  }
  if (catalogEmpty) catalogEmpty.hidden = visibleItems > 0;
}

function renderCatalogFilters(category) {
  const config = catalogConfig[category];
  if (!catalogFilters || !config) return;
  catalogFilters.replaceChildren();

  config.subtopics.forEach((subtopic) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.catalogSubtopic = subtopic.id;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = subtopic.label;
    button.addEventListener('click', () => filterCatalog(subtopic.id));
    catalogFilters.append(button);
  });
}

function openCatalog(category) {
  const config = catalogConfig[category];
  if (!catalogDialog || !config) return;
  activeCatalogCategory = category;
  closeMenu();
  window.clearInterval(carouselTimer);
  if (catalogTitle) catalogTitle.textContent = config.title;
  if (catalogDescription) catalogDescription.textContent = config.description;
  catalogDialog.querySelectorAll('[data-open-assistant]').forEach((button) => {
    button.dataset.service = config.service;
  });
  renderCatalogFilters(category);
  // Iniciar en la primera subcategoría con trabajos para evitar filtros genéricos o vacíos.
  const categoryItems = itemsForCatalog(category);
  const initialSubtopic = config.subtopics.find((subtopic) =>
    categoryItems.some((item) => matchesCatalogSubtopic(item, subtopic))
  ) || config.subtopics[0];
  filterCatalog(initialSubtopic?.id);
  if (typeof catalogDialog.showModal === 'function') catalogDialog.showModal();
  else catalogDialog.setAttribute('open', '');
  window.setTimeout(() => catalogClose?.focus(), 80);
}

function closeCatalog() {
  if (!catalogDialog?.open) return;
  if (typeof catalogDialog.close === 'function') catalogDialog.close();
  else catalogDialog.removeAttribute('open');
}

portfolioItems.forEach((item) => { item.hidden = true; });
document.querySelectorAll('[data-open-catalog]').forEach((button) => {
  button.addEventListener('click', () => openCatalog(button.dataset.catalogCategory));
});
catalogClose?.addEventListener('click', closeCatalog);
catalogDialog?.addEventListener('click', (event) => {
  if (event.target === catalogDialog) closeCatalog();
});
catalogDialog?.addEventListener('close', () => {
  portfolioItems.forEach((item) => { item.hidden = true; });
  restartCarousel();
});

// Asistente y cotizador
const assistantDialog = document.querySelector('#assistant-dialog');
const assistantBody = document.querySelector('#assistant-body');
const assistantClose = document.querySelector('#assistant-close');
const assistantLauncher = document.querySelector('#assistant-launcher');
const assistantLauncherShell = document.querySelector('#assistant-launcher-shell');
const assistantPin = document.querySelector('#assistant-pin');
const quoteForm = document.querySelector('#chat-quote-form');
const quoteSummary = document.querySelector('#quote-summary');
const summaryTable = document.querySelector('#summary-table');
const assistantWhatsappLink = document.querySelector('#assistant-whatsapp-link');
const editQuote = document.querySelector('#edit-quote');

const assistantPositionStorageKey = 'urbay-assistant-position-v1';
let assistantPinned = true;
let assistantDragState = null;
let assistantWasDragged = false;

function clampAssistantPosition(left, top) {
  if (!assistantLauncherShell) return { left, top };
  const width = assistantLauncherShell.offsetWidth || 0;
  const height = assistantLauncherShell.offsetHeight || 0;
  const margin = 10;
  const toolsSpace = window.innerWidth <= 720 ? 42 : 48;
  const minTop = margin + toolsSpace;
  const maxLeft = Math.max(margin, window.innerWidth - width - margin);
  const maxTop = Math.max(minTop, window.innerHeight - height - margin);

  return {
    left: Math.min(Math.max(left, margin), maxLeft),
    top: Math.min(Math.max(top, minTop), maxTop)
  };
}

function saveAssistantPosition() {
  if (!assistantLauncherShell) return;
  const rect = assistantLauncherShell.getBoundingClientRect();
  try {
    localStorage.setItem(assistantPositionStorageKey, JSON.stringify({
      left: Math.round(rect.left),
      top: Math.round(rect.top),
      pinned: assistantPinned
    }));
  } catch (_) {
    // La posición sigue funcionando durante la visita aunque el navegador bloquee almacenamiento.
  }
}

function applyAssistantPosition(left, top, persist = false) {
  if (!assistantLauncherShell) return;
  const next = clampAssistantPosition(left, top);
  assistantLauncherShell.style.left = `${next.left}px`;
  assistantLauncherShell.style.top = `${next.top}px`;
  assistantLauncherShell.style.right = 'auto';
  assistantLauncherShell.style.bottom = 'auto';
  if (persist) saveAssistantPosition();
}

function updateAssistantPinUI() {
  if (!assistantLauncherShell || !assistantPin || !assistantLauncher) return;
  assistantLauncherShell.dataset.pinned = String(assistantPinned);
  assistantPin.setAttribute('aria-pressed', String(assistantPinned));
  assistantPin.setAttribute('aria-label', assistantPinned ? 'Desfijar asistente' : 'Fijar asistente');
  assistantPin.title = assistantPinned ? 'Desfijar para mover' : 'Fijar en esta posición';
  assistantLauncher.title = assistantPinned ? 'Abrir Asistente Urbay' : 'Arrastra para mover · clic para abrir';
}

function restoreAssistantPosition() {
  if (!assistantLauncherShell) return;
  try {
    const saved = JSON.parse(localStorage.getItem(assistantPositionStorageKey) || 'null');
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
      assistantPinned = saved.pinned !== false;
      applyAssistantPosition(saved.left, saved.top);
    }
  } catch (_) {
    assistantPinned = true;
  }
  updateAssistantPinUI();
}

function positionAssistantDialogNearLauncher() {
  if (!assistantDialog?.open) return;

  if (window.innerWidth <= 760 || !assistantLauncherShell) {
    assistantDialog.classList.remove('is-positioned');
    assistantDialog.style.removeProperty('--assistant-dialog-left');
    assistantDialog.style.removeProperty('--assistant-dialog-top');
    return;
  }

  window.requestAnimationFrame(() => {
    if (!assistantDialog.open) return;
    const launcherRect = assistantLauncherShell.getBoundingClientRect();
    const dialogRect = assistantDialog.getBoundingClientRect();
    const gap = 14;
    const margin = 16;
    const placeLeft = launcherRect.left > window.innerWidth / 2;

    let left = placeLeft
      ? launcherRect.left - dialogRect.width - gap
      : launcherRect.right + gap;
    let top = launcherRect.bottom - dialogRect.height;

    left = Math.min(Math.max(left, margin), window.innerWidth - dialogRect.width - margin);
    top = Math.min(Math.max(top, margin), window.innerHeight - dialogRect.height - margin);

    assistantDialog.style.setProperty('--assistant-dialog-left', `${Math.round(left)}px`);
    assistantDialog.style.setProperty('--assistant-dialog-top', `${Math.round(top)}px`);
    assistantDialog.classList.add('is-positioned');
  });
}

assistantPin?.addEventListener('click', () => {
  assistantPinned = !assistantPinned;
  updateAssistantPinUI();
  saveAssistantPosition();
});

assistantLauncher?.addEventListener('pointerdown', (event) => {
  if (assistantPinned || !assistantLauncherShell) return;

  const rect = assistantLauncherShell.getBoundingClientRect();
  assistantWasDragged = false;
  assistantDragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    left: rect.left,
    top: rect.top
  };

  assistantLauncher.setPointerCapture?.(event.pointerId);
});

assistantLauncher?.addEventListener('pointermove', (event) => {
  if (!assistantDragState || event.pointerId !== assistantDragState.pointerId) return;

  const deltaX = event.clientX - assistantDragState.startX;
  const deltaY = event.clientY - assistantDragState.startY;

  if (!assistantWasDragged && Math.hypot(deltaX, deltaY) > 5) {
    assistantWasDragged = true;
    assistantLauncherShell?.classList.add('is-dragging');
  }

  if (!assistantWasDragged) return;
  event.preventDefault();

  applyAssistantPosition(
    assistantDragState.left + deltaX,
    assistantDragState.top + deltaY
  );

  if (assistantDialog?.open) positionAssistantDialogNearLauncher();
});

function finishAssistantDrag(event) {
  if (!assistantDragState || event.pointerId !== assistantDragState.pointerId) return;
  assistantLauncherShell?.classList.remove('is-dragging');
  assistantLauncher?.releasePointerCapture?.(event.pointerId);
  assistantDragState = null;
  if (assistantWasDragged) saveAssistantPosition();
}

assistantLauncher?.addEventListener('pointerup', finishAssistantDrag);
assistantLauncher?.addEventListener('pointercancel', finishAssistantDrag);

assistantLauncher?.addEventListener('keydown', (event) => {
  if (assistantPinned || !assistantLauncherShell || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const rect = assistantLauncherShell.getBoundingClientRect();
  const step = event.shiftKey ? 25 : 10;
  const x = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
  const y = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
  applyAssistantPosition(rect.left + x, rect.top + y, true);
});

window.addEventListener('resize', () => {
  if (!assistantLauncherShell || !assistantLauncherShell.style.left) {
    if (assistantDialog?.open) positionAssistantDialogNearLauncher();
    return;
  }
  const rect = assistantLauncherShell.getBoundingClientRect();
  applyAssistantPosition(rect.left, rect.top, assistantPinned);
  if (assistantDialog?.open) positionAssistantDialogNearLauncher();
});

restoreAssistantPosition();

function scrollAssistantToBottom() {
  window.requestAnimationFrame(() => {
    if (assistantBody) assistantBody.scrollTo({ top: assistantBody.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

function showQuoteForm() {
  if (!quoteForm || !quoteSummary) return;
  quoteSummary.hidden = true;
  quoteForm.hidden = false;
  scrollAssistantToBottom();
  window.setTimeout(() => quoteForm.querySelector('input')?.focus(), 180);
}

function openAssistant(view = 'home') {
  if (!assistantDialog) return;
  closeMenu();
  if (catalogDialog?.open) closeCatalog();
  if (!assistantDialog.open) {
    if (typeof assistantDialog.showModal === 'function') assistantDialog.showModal();
    else assistantDialog.setAttribute('open', '');
  }
  positionAssistantDialogNearLauncher();
  if (view === 'quote') showQuoteForm();
  else scrollAssistantToBottom();
}

function closeAssistant() {
  if (!assistantDialog) return;
  if (typeof assistantDialog.close === 'function') assistantDialog.close();
  else assistantDialog.removeAttribute('open');
}

assistantLauncher?.addEventListener('click', (event) => {
  if (assistantWasDragged) {
    event.preventDefault();
    assistantWasDragged = false;
    return;
  }
  openAssistant('home');
});
document.querySelectorAll('[data-open-assistant]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.dataset.service && quoteForm) {
      const serviceSelect = quoteForm.querySelector('[name="servicio"]');
      if (serviceSelect) serviceSelect.value = button.dataset.service;
    }
    openAssistant(button.dataset.chatView || 'home');
  });
});
assistantClose?.addEventListener('click', closeAssistant);
assistantDialog?.addEventListener('click', (event) => {
  if (event.target === assistantDialog) closeAssistant();
});

function appendBotMessage(content) {
  if (!assistantBody) return;
  const message = document.createElement('div');
  message.className = 'chat-message bot-message';
  message.innerHTML = content;
  const actions = assistantBody.querySelector('.quick-actions');
  assistantBody.insertBefore(message, actions || quoteForm);
  scrollAssistantToBottom();
}

const chatAnswers = {
  location: `<p><strong>Estamos en Martínez de la Torre.</strong></p><p>Boulevard Alfinio Flores Beltran, esquina Guillermo Prieto, Col. Melchor Ocampo, C. P. 93600, Martínez de la Torre, Veracruz, México.</p><p><a href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Abrir ubicación exacta en Google Maps ↗</a></p>`,
  hours: '<p><strong>Horario de atención:</strong></p><p>Lunes a viernes, de 9:00 a. m. a 8:00 p. m. Para el horario de cierre del sábado, confírmalo por WhatsApp y te atendemos con gusto.</p>',
  delivery: '<p><strong>El tiempo de entrega depende del proyecto.</strong></p><p>Se calcula según el servicio, medidas, material, cantidad, diseño e instalación. Envíanos tu solicitud y te confirmaremos un plazo realista junto con la cotización.</p>',
  services: '<p><strong>Servicios disponibles:</strong></p><p>Diseño gráfico, anuncios luminosos, letras 3D, acrílicos y neón, señalética, lonas y toldos, papelería, recorte de vinil, souvenirs personalizados, productos corporativos e impresión profesional.</p>',
  whatsapp: `<p>WhatsApp es nuestro medio principal. <a href="${whatsappBase}" target="_blank" rel="noopener noreferrer">Escribir al 232 119 1660 ↗</a></p>`
};

document.querySelectorAll('[data-chat-action]').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.chatAction;
    if (action === 'quote') {
      showQuoteForm();
      return;
    }
    appendBotMessage(chatAnswers[action]);
  });
});

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[character]);
}

function formatDate(date) {
  if (!date) return 'Por definir';
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(`${date}T12:00:00`));
}

quoteForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;

  const formData = new FormData(quoteForm);
  const values = {
    nombre: formData.get('nombre'),
    telefono: formData.get('telefono'),
    correo: formData.get('correo'),
    servicio: formData.get('servicio'),
    descripcion: formData.get('descripcion'),
    medidas: formData.get('medidas') || 'Por definir',
    fecha: formatDate(formData.get('fecha')),
    archivo: formData.get('archivo')
  };

  const rows = [
    ['Nombre / Empresa', values.nombre],
    ['Teléfono / WhatsApp', values.telefono],
    ['Correo electrónico', values.correo],
    ['Servicio solicitado', values.servicio],
    ['Descripción', values.descripcion],
    ['Medidas / Cantidad', values.medidas],
    ['Fecha requerida', values.fecha],
    ['Diseño / Logotipo', values.archivo]
  ];

  summaryTable.innerHTML = `<table><tbody>${rows.map(([label, value]) => `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')}</tbody></table>`;

  const linea = '━━━━━━━━━━━━━━━';
  const whatsappMessage = [
    '📋 *SOLICITUD DE COTIZACIÓN*',
    '*Urbay Publicidad*',
    linea,
    '',
    '👤 *DATOS DEL CLIENTE*',
    `• *Nombre / Empresa:* ${values.nombre}`,
    `• *Teléfono:* ${values.telefono}`,
    `• *Correo:* ${values.correo}`,
    '',
    linea,
    '',
    '🛠️ *DETALLES DEL SERVICIO*',
    `• *Servicio:* ${values.servicio}`,
    `• *Medidas / Cantidad:* ${values.medidas}`,
    `• *Fecha requerida:* ${values.fecha}`,
    `• *Diseño / Logotipo:* ${values.archivo}`,
    '',
    linea,
    '',
    '📝 *DESCRIPCIÓN DEL TRABAJO*',
    values.descripcion,
    '',
    linea,
    'Solicito información sobre precio, materiales y tiempo de entrega.'
  ].join('\n');

  assistantWhatsappLink.href = `${whatsappBase}?text=${encodeURIComponent(whatsappMessage)}`;
  quoteForm.hidden = true;
  quoteSummary.hidden = false;
  scrollAssistantToBottom();
});

editQuote?.addEventListener('click', showQuoteForm);

// Reinicia el cotizador cada vez que se cierra el chat
function resetAssistant() {
  quoteForm?.reset();
  if (quoteForm) quoteForm.hidden = true;
  if (quoteSummary) quoteSummary.hidden = true;
  if (summaryTable) summaryTable.innerHTML = '';
  if (assistantWhatsappLink) assistantWhatsappLink.href = whatsappBase;

  // Quita las respuestas extra del bot y deja solo el saludo inicial
  assistantBody?.querySelectorAll('.bot-message:not(:first-of-type)').forEach((message) => message.remove());
}

assistantDialog?.addEventListener('close', resetAssistant);

// Al enviar la ficha por WhatsApp, cierra y reinicia el chat
assistantWhatsappLink?.addEventListener('click', () => {
  window.setTimeout(closeAssistant, 400);
});

// Visor ampliado del portafolio (lightbox)
const lightbox = document.querySelector('#lightbox');
const lightboxImg = document.querySelector('#lightbox-img');
const lightboxKicker = document.querySelector('#lightbox-kicker');
const lightboxTitle = document.querySelector('#lightbox-title');
const lightboxText = document.querySelector('#lightbox-text');
const lightboxCount = document.querySelector('#lightbox-count');
const lightboxQuote = document.querySelector('#lightbox-quote');
let lightboxList = [];
let lightboxIndex = 0;

function fillLightbox() {
  const item = lightboxList[lightboxIndex];
  if (!item) return;
  const img = item.querySelector('img');
  const title = item.querySelector('h3')?.textContent || '';

  lightboxImg.src = img?.dataset.full || img?.currentSrc || img?.src || '';
  lightboxImg.alt = img?.alt || `${title}, Urbay Publicidad`;
  lightboxKicker.textContent = item.querySelector('.portfolio-item-body > p')?.textContent || '';
  lightboxTitle.textContent = title;
  lightboxText.textContent = item.querySelector('.portfolio-item-body > span')?.textContent || '';
  lightboxCount.textContent = `${lightboxIndex + 1} / ${lightboxList.length}`;
  lightboxQuote.dataset.service = item.querySelector('.portfolio-quote')?.dataset.service || title;
}

function openLightbox(item) {
  if (!lightbox) return;
  lightboxList = portfolioItems.filter((entry) => !entry.hidden);
  lightboxIndex = Math.max(0, lightboxList.indexOf(item));
  fillLightbox();
  if (typeof lightbox.showModal === 'function') lightbox.showModal();
  else lightbox.setAttribute('open', '');
}

function stepLightbox(direction) {
  if (!lightboxList.length) return;
  lightboxIndex = (lightboxIndex + direction + lightboxList.length) % lightboxList.length;
  fillLightbox();
}

function closeLightbox() {
  if (typeof lightbox.close === 'function') lightbox.close();
  else lightbox.removeAttribute('open');
}

if (lightbox) {
  portfolioItems.forEach((item) => {
    const media = item.querySelector('.portfolio-media');
    if (!media) return;
    const title = item.querySelector('h3')?.textContent || 'servicio';
    media.tabIndex = 0;
    media.setAttribute('role', 'button');
    media.setAttribute('aria-label', `Ampliar imagen: ${title}`);
    media.addEventListener('click', () => openLightbox(item));
    media.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(item);
      }
    });
  });

  document.querySelector('#lightbox-close')?.addEventListener('click', closeLightbox);
  document.querySelector('#lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
  document.querySelector('#lightbox-next')?.addEventListener('click', () => stepLightbox(1));

  // Clic en el fondo oscuro cierra el visor
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  // Flechas del teclado
  document.addEventListener('keydown', (event) => {
    if (!lightbox.open) return;
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
  });

  // Deslizar con el dedo en celular
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 60) stepLightbox(distance > 0 ? -1 : 1);
  }, { passive: true });

  // Cotizar desde el visor: cierra la foto y abre el chat con el servicio elegido
  lightboxQuote?.addEventListener('click', () => {
    const serviceSelect = quoteForm?.querySelector('[name="servicio"]');
    if (serviceSelect && lightboxQuote.dataset.service) serviceSelect.value = lightboxQuote.dataset.service;
    closeLightbox();
    openAssistant('quote');
  });
}

// Botón Síguenos: se cierra al tocar fuera
const follow = document.querySelector('#follow');
document.addEventListener('click', (event) => {
  if (follow?.open && !follow.contains(event.target)) follow.open = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMenu();
    if (follow?.open) follow.open = false;
  }
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
