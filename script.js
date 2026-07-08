/**
 * ═══════════════════════════════════════════════
 *  INVITACIÓN ROMÁNTICA — SCRIPT.JS
 *  Lógica de pantallas, animaciones y calendario
 * ═══════════════════════════════════════════════
 *
 *  ► Para editar los textos, busca la sección
 *    "CONFIGURACIÓN EDITABLE" más abajo.
 */

/* ══════════════════════════════════════
   CONFIGURACIÓN EDITABLE
   ── Cambia aquí los datos de la cita ──
══════════════════════════════════════ */
const CONFIG = {
  /** Nombre de la persona invitada */
  nombre: 'Sofía',

  /** Título del evento en el .ics (calendario) */
  tituloEvento: 'Nuestra cita especial 🌹',

  /** Descripción del evento en el .ics */
  descripcionEvento: '¡Nos vemos! Esta cita la acordamos en nuestra invitación especial.',
};


/* ══════════════════════════════════════
   ESTADO DE LA APLICACIÓN
══════════════════════════════════════ */
const estado = {
  escenaActual: 'envelope',
  fechaElegida: null,   // string YYYY-MM-DD
  horaElegida:  null,   // string HH:MM
  noPresionado:  0,     // contador de clicks en "No"
};


/* ══════════════════════════════════════
   REFERENCIAS AL DOM
══════════════════════════════════════ */
const scenes = {
  envelope: document.getElementById('scene-envelope'),
  invite:   document.getElementById('scene-invite'),
  no:       document.getElementById('scene-no'),
  datetime: document.getElementById('scene-datetime'),
  close:    document.getElementById('scene-close'),
};

const envelope     = document.getElementById('envelope');
const envelopeHint = document.getElementById('envelope-hint');

const btnYes1      = document.getElementById('btn-yes-1');
const btnNo1       = document.getElementById('btn-no-1');
const btnYes2      = document.getElementById('btn-yes-2');
const btnContinue  = document.getElementById('btn-continue');
const btnCalendar  = document.getElementById('btn-calendar');

const inputDate    = document.getElementById('input-date');
const inputTime    = document.getElementById('input-time');
const confirmedDt  = document.getElementById('confirmed-datetime');


/* ══════════════════════════════════════
   UTILIDADES
══════════════════════════════════════ */

/**
 * Transición entre escenas con fade + slide.
 * @param {string} destino - ID de la escena destino (sin "scene-")
 */
function irA(destino) {
  const sceneOrigen  = scenes[estado.escenaActual];
  const sceneDestino = scenes[destino];

  if (!sceneDestino) return;

  // Ocultar escena actual
  sceneOrigen.classList.remove('active');

  // Pequeño delay para que el fade-out ocurra primero
  setTimeout(() => {
    // Preparar destino en posición inferior (slide-in)
    sceneDestino.style.transform = 'translateY(32px)';
    sceneDestino.style.opacity   = '0';
    sceneDestino.style.pointerEvents = 'none';

    // Forzar reflow para que la transición se active
    void sceneDestino.offsetHeight;

    // Mostrar destino con animación
    sceneDestino.classList.add('active');
    sceneDestino.style.transform = '';
    sceneDestino.style.opacity   = '';
    sceneDestino.style.pointerEvents = '';

    estado.escenaActual = destino;
  }, 380);
}

/**
 * Formatea la fecha elegida en español legible.
 * @param {string} fecha - YYYY-MM-DD
 * @param {string} hora  - HH:MM
 * @returns {string}
 */
function formatearFechaHora(fecha, hora) {
  if (!fecha && !hora) return '';

  let partes = [];

  if (fecha) {
    // Parsear sin problemas de zona horaria
    const [y, m, d] = fecha.split('-').map(Number);
    const fechaObj = new Date(y, m - 1, d);
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    partes.push(fechaObj.toLocaleDateString('es-MX', opciones));
  }

  if (hora) {
    // Convertir HH:MM a 12h con am/pm
    const [h, min] = hora.split(':').map(Number);
    const ampm = h >= 12 ? 'p.m.' : 'a.m.';
    const h12  = h % 12 || 12;
    partes.push(`a las ${h12}:${String(min).padStart(2, '0')} ${ampm}`);
  }

  return partes.join(' ');
}

/**
 * Genera y descarga un archivo .ics para agregar al calendario.
 * @param {string} fecha - YYYY-MM-DD
 * @param {string} hora  - HH:MM
 */
function descargarICS(fecha, hora) {
  // Si no hay fecha, usar el día de hoy
  const fechaBase = fecha || new Date().toISOString().slice(0, 10);

  const [y, m, d] = fechaBase.split('-').map(Number);
  let horaInicio, horaFin;

  if (hora) {
    const [hh, mm] = hora.split(':').map(Number);
    horaInicio = `${y}${String(m).padStart(2,'0')}${String(d).padStart(2,'0')}T${String(hh).padStart(2,'0')}${String(mm).padStart(2,'0')}00`;
    // Evento de 2 horas
    const hhFin = (hh + 2) % 24;
    horaFin    = `${y}${String(m).padStart(2,'0')}${String(d).padStart(2,'0')}T${String(hhFin).padStart(2,'0')}${String(mm).padStart(2,'0')}00`;
  } else {
    // Todo el día
    horaInicio = `${y}${String(m).padStart(2,'0')}${String(d).padStart(2,'0')}`;
    horaFin    = horaInicio;
  }

  const uid = `${Date.now()}@invitacion-especial`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InvitaciónEspecial//ES',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART${hora ? '' : ';VALUE=DATE'}:${horaInicio}`,
    `DTEND${hora ? '' : ';VALUE=DATE'}:${horaFin}`,
    `SUMMARY:${CONFIG.tituloEvento}`,
    `DESCRIPTION:${CONFIG.descripcionEvento}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'nuestra-cita.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Lanza corazones flotantes desde la posición del elemento fuente.
 * @param {HTMLElement} origen
 */
function lanzarCorazones(origen) {
  const rect   = origen.getBoundingClientRect();
  const cx     = rect.left + rect.width  / 2;
  const cy     = rect.top  + rect.height / 2;
  const emojis = ['❤️', '🌹', '💕', '✨', '💫'];

  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      const el = document.createElement('span');
      el.className = 'floating-heart';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = `${cx + (Math.random() - 0.5) * 80}px`;
      el.style.top  = `${cy}px`;
      el.style.fontSize = `${1 + Math.random() * 0.8}rem`;
      document.body.appendChild(el);
      // Eliminar después de la animación
      el.addEventListener('animationend', () => el.remove());
    }, i * 120);
  }
}

/**
 * Hace que el botón "No" esquive el cursor/dedo ligeramente.
 * @param {MouseEvent|TouchEvent} e
 */
function esquivarBotonNo(e) {
  const btn  = btnNo1;
  const rect = btn.getBoundingClientRect();

  // Posición del puntero
  const cx = e.clientX ?? e.touches?.[0]?.clientX ?? rect.left + rect.width / 2;
  const cy = e.clientY ?? e.touches?.[0]?.clientY ?? rect.top  + rect.height / 2;

  // Centro del botón
  const bx = rect.left + rect.width  / 2;
  const by = rect.top  + rect.height / 2;

  // Vector de huida: opuesto al cursor
  const dx = bx - cx;
  const dy = by - cy;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;

  const magnitud = 40; // px que huye
  const nx = (dx / dist) * magnitud;
  const ny = (dy / dist) * magnitud;

  // Calcular nueva posición y mantener dentro de la pantalla
  const nuevoX = Math.max(rect.width / 2, Math.min(window.innerWidth  - rect.width  / 2, bx + nx));
  const nuevoY = Math.max(rect.height / 2, Math.min(window.innerHeight - rect.height / 2, by + ny));

  btn.style.position  = 'fixed';
  btn.style.left      = `${nuevoX - rect.width  / 2}px`;
  btn.style.top       = `${nuevoY - rect.height / 2}px`;
  btn.style.transform = 'none';
  btn.style.zIndex    = '200';
  btn.style.transition = 'left 0.3s ease, top 0.3s ease';
}


/* ══════════════════════════════════════
   LÓGICA DE PANTALLA 0 — SOBRE
══════════════════════════════════════ */

// Abre el sobre y pasa a la invitación
function abrirSobre() {
  if (envelope.classList.contains('opening')) return; // evita doble click

  // Ocultar pista
  envelopeHint.style.opacity = '0';
  envelopeHint.style.transition = 'opacity 0.4s ease';

  // Animar apertura
  envelope.classList.add('opening');

  // Esperar animación y pasar a pantalla 1
  setTimeout(() => irA('invite'), 900);
}

// Interacción: click / tap
envelope.addEventListener('click', abrirSobre);

// Interacción: teclado (accesibilidad)
envelope.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    abrirSobre();
  }
});

// Auto-apertura tras 3.5 segundos sin interacción
const autoAbrirTimer = setTimeout(abrirSobre, 3500);

// Si el usuario toca primero, cancela el timer automático
envelope.addEventListener('click', () => clearTimeout(autoAbrirTimer), { once: true });


/* ══════════════════════════════════════
   LÓGICA DE PANTALLA 1 — INVITACIÓN
══════════════════════════════════════ */

// Botón Sí
btnYes1.addEventListener('click', (e) => {
  lanzarCorazones(btnYes1);
  setTimeout(() => irA('datetime'), 600);
});

// Botón No — primera vez: ir a pantalla 2
// Intentos siguientes: esquivar
btnNo1.addEventListener('click', () => {
  estado.noPresionado++;

  if (estado.noPresionado === 1) {
    // Primera vez: ir a pantalla "¿Por qué no?"
    irA('no');
  }
  // Los clicks siguientes quedan sin efecto porque la escena cambia
});

// Esquivar en hover (desktop) — solo después del primer click en No
btnNo1.addEventListener('mouseenter', (e) => {
  if (estado.noPresionado >= 1) esquivarBotonNo(e);
});

// Esquivar en touchstart (móvil)
btnNo1.addEventListener('touchstart', (e) => {
  if (estado.noPresionado >= 1) {
    e.preventDefault();
    esquivarBotonNo(e);
  }
}, { passive: false });


/* ══════════════════════════════════════
   LÓGICA DE PANTALLA 2 — ¿POR QUÉ NO?
══════════════════════════════════════ */

btnYes2.addEventListener('click', (e) => {
  lanzarCorazones(btnYes2);
  setTimeout(() => irA('datetime'), 600);
});


/* ══════════════════════════════════════
   LÓGICA DE PANTALLA 3 — FECHA Y HORA
══════════════════════════════════════ */

// Prerellenar con una fecha por defecto (el próximo sábado)
(function prerellenarFecha() {
  const hoy = new Date();
  const diasHastaSabado = (6 - hoy.getDay() + 7) % 7 || 7;
  const proximo = new Date(hoy);
  proximo.setDate(hoy.getDate() + diasHastaSabado);

  const yyyy = proximo.getFullYear();
  const mm   = String(proximo.getMonth() + 1).padStart(2, '0');
  const dd   = String(proximo.getDate()).padStart(2, '0');
  inputDate.value = `${yyyy}-${mm}-${dd}`;
  inputDate.min   = new Date().toISOString().slice(0, 10); // no fechas pasadas

  // Hora por defecto: 7:00 PM
  inputTime.value = '19:00';
})();

// Continuar a pantalla 4
btnContinue.addEventListener('click', () => {
  const fecha = inputDate.value;
  const hora  = inputTime.value;

  if (!fecha || !hora) {
    // Shake suave de los campos vacíos
    [inputDate, inputTime].forEach(inp => {
      if (!inp.value) {
        inp.style.borderColor = 'var(--color-burdo)';
        inp.style.boxShadow   = '0 0 0 3px rgba(139,38,53,0.2)';
        setTimeout(() => {
          inp.style.borderColor = '';
          inp.style.boxShadow   = '';
        }, 1500);
      }
    });
    return;
  }

  // Guardar en estado
  estado.fechaElegida = fecha;
  estado.horaElegida  = hora;

  // Mostrar en pantalla 4
  confirmedDt.textContent = formatearFechaHora(fecha, hora);

  irA('close');
});


/* ══════════════════════════════════════
   LÓGICA DE PANTALLA 4 — CIERRE
══════════════════════════════════════ */

// Mostrar corazones al entrar a la pantalla de cierre
// (se llama cuando la escena se vuelve activa, con un pequeño delay)
const observerCierre = new MutationObserver((mutaciones) => {
  for (const m of mutaciones) {
    if (m.target.classList.contains('active') && estado.escenaActual === 'close') {
      setTimeout(() => {
        lanzarCorazones(scenes.close);
        lanzarCorazones(scenes.close);
      }, 500);
      break;
    }
  }
});
observerCierre.observe(scenes.close, { attributes: true, attributeFilter: ['class'] });

// Botón de agregar al calendario
btnCalendar.addEventListener('click', () => {
  descargarICS(estado.fechaElegida, estado.horaElegida);
});


/* ══════════════════════════════════════
   INICIALIZACIÓN
══════════════════════════════════════ */

/**
 * Al cargar la página, inyectar el nombre configurado
 * en los textos del HTML.
 */
(function inicializar() {
  // Reemplazar el nombre en el saludo de pantalla 1
  const saludo = document.querySelector('#scene-invite .subtitle-text em');
  if (saludo) saludo.textContent = CONFIG.nombre;

  // Asegurarse de que solo la pantalla del sobre sea visible al inicio
  Object.values(scenes).forEach(s => s.classList.remove('active'));
  scenes.envelope.classList.add('active');
})();
