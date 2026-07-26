// ============ AOS INIT ============
AOS.init({
  duration: 700,
  once: true,
  offset: 60
});

// ============ AÑO EN FOOTER ============
document.getElementById('year').textContent = new Date().getFullYear();

// ============ MENÚ MÓVIL ============
const navBurger = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');
navBurger.addEventListener('click', () => {
  navBurger.classList.toggle('is-open');
  navLinks.classList.toggle('is-open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navBurger.classList.remove('is-open');
    navLinks.classList.remove('is-open');
  });
});

// ============ CONTADORES (plates) ============
const counters = document.querySelectorAll('[data-count]');
const animateCounter = (el) => {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const duration = 1400;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = decimals ? value.toFixed(decimals) : Math.round(value);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });

counters.forEach(el => counterObserver.observe(el));

// ============ LIGHTBOX GALERÍA ============
const lightbox = document.getElementById('lightbox');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');

document.querySelectorAll('.galeria__item').forEach(item => {
  item.addEventListener('click', () => {
    lightboxCaption.textContent = item.dataset.caption;
    lightbox.classList.add('is-open');
  });
});
lightboxClose.addEventListener('click', () => lightbox.classList.remove('is-open'));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.classList.remove('is-open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') lightbox.classList.remove('is-open');
});

// ============ FAQ ACORDEÓN ============
document.querySelectorAll('.faq__item').forEach(item => {
  const question = item.querySelector('.faq__question');
  question.addEventListener('click', () => {
    const isOpen = item.classList.contains('is-open');
    document.querySelectorAll('.faq__item').forEach(i => i.classList.remove('is-open'));
    if (!isOpen) item.classList.add('is-open');
  });
});

// ============ SWIPER TESTIMONIOS ============
new Swiper('.testimoniosSwiper', {
  slidesPerView: 1,
  spaceBetween: 24,
  loop: true,
  autoplay: { delay: 4500, disableOnInteraction: false },
  pagination: { el: '.swiper-pagination', clickable: true },
  breakpoints: {
    768: { slidesPerView: 2 },
    1100: { slidesPerView: 3 }
  }
});

// ============ FORMULARIO DE CONTACTO ============
// Nota: este formulario es solo de front-end. Para recibir los mensajes,
// conéctalo a un servicio como Formspree, EmailJS, WhatsApp Business API
// o un backend propio.
const contactForm = document.getElementById('contactForm');
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(contactForm);
  const nombre = data.get('nombre');
  const telefono = data.get('telefono');
  const interes = data.get('interes');
  const mensaje = data.get('mensaje');

  const texto = `Hola HITOS FITNESS, soy ${nombre}. Mi teléfono es ${telefono}. Me interesa: ${interes}. ${mensaje ? 'Mensaje: ' + mensaje : ''}`;
  const url = `https://wa.me/573005006996?text=${encodeURIComponent(texto)}`;
  window.open(url, '_blank');
  contactForm.reset();
});

// ============ NAV: fondo al hacer scroll ============
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.style.boxShadow = window.scrollY > 20 ? '0 6px 20px rgba(0,0,0,.25)' : 'none';
});

// =====================================================
// RETO HITOS — Racha, puntos y niveles (estilo Duolingo)
// -----------------------------------------------------
// Todo se guarda en localStorage, por navegador/dispositivo.
// Para una tabla de posiciones real entre todos los socios,
// esto necesitaría conectarse a una base de datos (Firebase,
// Supabase, etc.) en vez de localStorage.
// =====================================================
(function () {
  const CURRENT_USER_KEY = 'hitos_usuario_actual';

  // Puntos fijos por tipo de clase (todo lo que no sea "pesas")
  const PUNTOS_CLASE = {
    spinning: 15,
    zumba: 12,
    step: 12,
    taebo: 15,
    cardiobox: 18,
    cardioabs: 12,
    personalizado: 20
  };

  // Niveles tipo Duolingo, según puntos totales acumulados
  const NIVELES = [
    { nombre: 'Bronce HITOS', min: 0 },
    { nombre: 'Plata HITOS', min: 100 },
    { nombre: 'Oro HITOS', min: 300 },
    { nombre: 'Platino HITOS', min: 700 },
    { nombre: 'Diamante HITOS', min: 1500 }
  ];

  // Insignias y su condición de desbloqueo
  const INSIGNIAS = [
    { id: 'primero', icono: '🥇', nombre: 'Primer golpe', check: (d) => d.history.length >= 1 },
    { id: 'racha3', icono: '🔥', nombre: 'Racha de 3', check: (d) => d.longestStreak >= 3 },
    { id: 'racha7', icono: '⚔️', nombre: 'Guerrero semanal', check: (d) => d.longestStreak >= 7 },
    { id: 'racha30', icono: '👑', nombre: 'Leyenda HITOS', check: (d) => d.longestStreak >= 30 },
    { id: 'media_tonelada', icono: '🏋️', nombre: 'Media tonelada', check: (d) => d.totalKg >= 500 },
    { id: 'tonelada', icono: '💪', nombre: 'Tonelada HITOS', check: (d) => d.totalKg >= 1000 }
  ];

  const retoLogin = document.getElementById('retoLogin');
  const retoPanel = document.getElementById('retoPanel');
  const retoNombreInput = document.getElementById('retoNombre');
  const retoEntrarBtn = document.getElementById('retoEntrar');
  const retoCambiarUsuarioBtn = document.getElementById('retoCambiarUsuario');
  const retoForm = document.getElementById('retoForm');
  const retoTipo = document.getElementById('retoTipo');
  const retoKgLabel = document.getElementById('retoKgLabel');
  const retoKg = document.getElementById('retoKg');
  const retoMsg = document.getElementById('retoMsg');

  if (!retoLogin) return; // la sección no existe en esta página

  const hoyISO = () => new Date().toISOString().slice(0, 10);

  const diasEntre = (a, b) => {
    const da = new Date(a + 'T00:00:00');
    const db = new Date(b + 'T00:00:00');
    return Math.round((db - da) / 86400000);
  };

  function claveDatos(nombre) {
    return 'hitos_progreso_' + nombre.trim().toLowerCase().replace(/\s+/g, '_');
  }

  function datosPorDefecto() {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastDate: null,
      totalPoints: 0,
      totalKg: 0,
      history: [],       // [{ date, tipo, detalle, puntos }]
      badges: []         // ids de insignias ya notificadas
    };
  }

  function cargarDatos(nombre) {
    const raw = localStorage.getItem(claveDatos(nombre));
    return raw ? JSON.parse(raw) : datosPorDefecto();
  }

  function guardarDatos(nombre, datos) {
    localStorage.setItem(claveDatos(nombre), JSON.stringify(datos));
  }

  function nivelActual(puntos) {
    let actual = NIVELES[0];
    let siguiente = null;
    for (let i = 0; i < NIVELES.length; i++) {
      if (puntos >= NIVELES[i].min) actual = NIVELES[i];
      else { siguiente = NIVELES[i]; break; }
    }
    return { actual, siguiente };
  }

  let usuarioActivo = null;

  function iniciarSesion(nombre) {
    usuarioActivo = nombre;
    localStorage.setItem(CURRENT_USER_KEY, nombre);
    retoLogin.hidden = true;
    retoPanel.hidden = false;
    pintarPanel();
  }

  function cerrarSesion() {
    usuarioActivo = null;
    localStorage.removeItem(CURRENT_USER_KEY);
    retoNombreInput.value = '';
    retoPanel.hidden = true;
    retoLogin.hidden = false;
  }

  function pintarPanel() {
    const datos = cargarDatos(usuarioActivo);

    // Racha
    document.getElementById('retoRachaNum').textContent = datos.currentStreak;

    // Nivel y barra de progreso
    const { actual, siguiente } = nivelActual(datos.totalPoints);
    document.getElementById('retoNivelNombre').textContent = actual.nombre;
    document.getElementById('retoPuntos').textContent = datos.totalPoints + ' pts';

    const fill = document.getElementById('retoNivelFill');
    const nota = document.getElementById('retoNivelSiguiente');
    if (siguiente) {
      const rango = siguiente.min - actual.min;
      const avance = datos.totalPoints - actual.min;
      fill.style.width = Math.min(100, Math.round((avance / rango) * 100)) + '%';
      nota.textContent = `Te faltan ${siguiente.min - datos.totalPoints} pts para ${siguiente.nombre}`;
    } else {
      fill.style.width = '100%';
      nota.textContent = 'Nivel máximo alcanzado. ¡Eres una leyenda HITOS!';
    }

    // Tira de últimos 7 días
    const strip = document.getElementById('retoSemana');
    strip.innerHTML = '';
    const diasEntrenados = new Set(datos.history.map(h => h.date));
    const hoy = hoyISO();
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      const iso = fecha.toISOString().slice(0, 10);
      const letra = fecha.toLocaleDateString('es-CO', { weekday: 'narrow' }).toUpperCase();
      const div = document.createElement('div');
      div.className = 'dia-strip__day' + (diasEntrenados.has(iso) ? ' is-done' : '') + (iso === hoy ? ' is-today' : '');
      div.textContent = letra;
      div.title = iso;
      strip.appendChild(div);
    }

    // Insignias
    const badgeGrid = document.getElementById('retoBadges');
    badgeGrid.innerHTML = '';
    INSIGNIAS.forEach(ins => {
      const desbloqueada = ins.check(datos);
      const el = document.createElement('div');
      el.className = 'badge' + (desbloqueada ? ' is-unlocked' : '');
      el.innerHTML = `<span class="badge__icon">${ins.icono}</span><span class="badge__name">${ins.nombre}</span>`;
      badgeGrid.appendChild(el);
    });
  }

  function registrarEntrenamiento(tipo, kg) {
    const datos = cargarDatos(usuarioActivo);
    const hoy = hoyISO();

    // Actualizar racha
    if (datos.lastDate === hoy) {
      // ya entrenó hoy, no rompe ni suma racha de nuevo
    } else if (datos.lastDate && diasEntre(datos.lastDate, hoy) === 1) {
      datos.currentStreak += 1;
    } else {
      datos.currentStreak = 1;
    }
    datos.longestStreak = Math.max(datos.longestStreak, datos.currentStreak);
    datos.lastDate = hoy;

    // Calcular puntos
    let puntos = 0;
    let detalle = '';
    if (tipo === 'pesas') {
      const kgNum = Math.max(0, Number(kg) || 0);
      datos.totalKg += kgNum;
      puntos = Math.max(5, Math.round(kgNum / 10));
      detalle = kgNum + ' kg movidos';
    } else {
      puntos = PUNTOS_CLASE[tipo] || 15;
      detalle = 'Clase de ' + tipo;
    }

    // Bono por racha (máx. +10 pts extra)
    const bono = Math.min(datos.currentStreak, 10);
    puntos += bono;

    datos.totalPoints += puntos;
    datos.history.push({ date: hoy, tipo, detalle, puntos });

    guardarDatos(usuarioActivo, datos);
    return { puntos, bono };
  }

  // Mostrar u ocultar el campo de kg según el tipo elegido
  retoTipo.addEventListener('change', () => {
    retoKgLabel.style.display = retoTipo.value === 'pesas' ? 'flex' : 'none';
  });

  retoEntrarBtn.addEventListener('click', () => {
    const nombre = retoNombreInput.value.trim();
    if (!nombre) {
      retoNombreInput.focus();
      return;
    }
    iniciarSesion(nombre);
  });

  retoCambiarUsuarioBtn.addEventListener('click', cerrarSesion);

  retoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tipo = retoTipo.value;
    const kg = retoKg.value;

    if (tipo === 'pesas' && (!kg || Number(kg) <= 0)) {
      retoMsg.textContent = 'Ingresa cuántos kg moviste hoy.';
      return;
    }

    const { puntos, bono } = registrarEntrenamiento(tipo, kg);
    retoMsg.textContent = `¡Sumaste ${puntos} pts! (incluye +${bono} de bono por racha)`;
    retoKg.value = '';
    pintarPanel();
  });

  // Retomar sesión si ya había un usuario activo en este navegador
  const usuarioGuardado = localStorage.getItem(CURRENT_USER_KEY);
  if (usuarioGuardado) {
    iniciarSesion(usuarioGuardado);
  }
  retoTipo.dispatchEvent(new Event('change'));
})();
