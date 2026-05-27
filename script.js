/* ═══════════════════════════════════════════════════════════════════
   Entre el canto y el silencio — Santiago Mera
   Script principal
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

// ─── Estado global ──────────────────────────────────────────────────
const estado = {
  audioActivado: false,
  volumen: 0.6,
  silenciado: false,
  audioActual: null,          // audio de fondo en reproducción
  reproductores: {},          // instancias de reproductores
  pausaCompletada: false,
  seccionActual: 'portada',
};

// ─── Audios de fondo (ambiente) ─────────────────────────────────────
const audiosFondo = {
  'entrada-silencio': null,
  'rio-ambiente':     null,
};

// ─── Referencias DOM ────────────────────────────────────────────────
const dom = {
  btnEntrar:        document.getElementById('btn-entrar'),
  portada:          document.getElementById('portada'),
  pausaBloque:      document.getElementById('pausa-bloque'),
  pausaInstruccion: document.getElementById('pausa-instruccion'),
  pausaRevelado:    document.getElementById('pausa-revelado'),
  controlGlobal:    document.getElementById('control-audio-global'),
  btnMute:          document.getElementById('btn-mute'),
  volumenSlider:    document.getElementById('volumen-slider'),
  btnVolverInicio:  document.getElementById('btn-volver-inicio'),
  btnCierreAudio:   document.getElementById('btn-cierre-audio'),
  audioCierre:      document.getElementById('audio-cierre'),
  textoRepeticion:  document.getElementById('texto-repeticion'),
  indicadores:      document.querySelectorAll('.indicador-punto'),
  revealBlocks:     document.querySelectorAll('.reveal-block'),
  palabrasFragmentos: document.querySelectorAll('.palabra-fragmento'),
  preguntaCentral:  document.querySelector('.pregunta-central'),
};

// ─── Textos para la repetición (sección 8) ──────────────────────────
const textosRepeticion = [
  'Entre un canto y otro, aparentemente no ocurre nada.',
  'La memoria no archiva. Sostiene.',
  'Algunas formas de memoria no buscan representar el dolor.',
  'El alabao vuelve. Insiste. Permanece.',
  'No todo debe ser mostrado para ser recordado.',
];

let indiceRepeticion = 0;

// ═══════════════════════════════════════════════════════════════════
// INICIALIZACIÓN
// ═══════════════════════════════════════════════════════════════════
function init() {
  inicializarPortada();
  inicializarReproductores();
  inicializarAudiosAmbiente();
  inicializarPausa();
  inicializarPalabrasFragmentadas();
  inicializarRepeticion();
  inicializarControlGlobal();
  inicializarScroll();
  inicializarBtnCierre();
  inicializarBtnVolverInicio();
  inicializarMarcoVacio();
  inicializarVideoArchivo();
  inicializarFrasesEco();
}

// ═══════════════════════════════════════════════════════════════════
// PORTADA — botón de entrada
// ═══════════════════════════════════════════════════════════════════
function inicializarPortada() {
  const portadaEl = dom.portada;
  if (portadaEl) portadaEl.classList.add('activa');

  if (!dom.btnEntrar) return;

  dom.btnEntrar.addEventListener('click', () => {
    estado.audioActivado = true;

    // Crear y reproducir audio de entrada
    const audioEntrada = crearAudio('assets/audio/entrada-silencio.mp3', 0.5);
    if (audioEntrada) {
      audiosFondo['entrada-silencio'] = audioEntrada;
      reproducirAudio(audioEntrada);
      estado.audioActual = audioEntrada;
    }

    // Mostrar control global
    if (dom.controlGlobal) {
      dom.controlGlobal.removeAttribute('hidden');
      requestAnimationFrame(() => {
        dom.controlGlobal.classList.add('visible');
      });
    }

    // Scroll suave a la siguiente sección
    const seccionEspera = document.getElementById('la-espera');
    if (seccionEspera) {
      setTimeout(() => {
        seccionEspera.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════
// REPRODUCTORES MINIMALISTAS
// ═══════════════════════════════════════════════════════════════════
function inicializarReproductores() {
  document.querySelectorAll('[data-reproductor]').forEach(btn => {
    const reproductorId = btn.dataset.reproductor;
    const contenedor = document.getElementById(reproductorId);
    if (!contenedor) return;

    const audioEl = contenedor.querySelector('audio');
    const barraProgreso = contenedor.querySelector('.reproductor__barra-progreso');
    const tiempoEl = contenedor.querySelector('.reproductor__tiempo');

    if (!audioEl) return;

    // Registrar
    estado.reproductores[reproductorId] = { audioEl, btn, barraProgreso, tiempoEl };

    // Evento click en botón de reproducción
    btn.addEventListener('click', () => {
      if (audioEl.paused) {
        // Pausar cualquier otro reproductor
        pausarTodosLosReproductores(reproductorId);
        audioEl.volume = estado.silenciado ? 0 : estado.volumen;
        audioEl.play().catch(() => {});
        btn.classList.add('reproduciendo');
        btn.setAttribute('aria-label', 'Pausar audio');
      } else {
        audioEl.pause();
        btn.classList.remove('reproduciendo');
        btn.setAttribute('aria-label', 'Reanudar audio');
      }
    });

    // Actualizar barra de progreso
    audioEl.addEventListener('timeupdate', () => {
      if (!audioEl.duration) return;
      const pct = (audioEl.currentTime / audioEl.duration) * 100;
      if (barraProgreso) barraProgreso.style.width = pct + '%';

      // Actualizar tiempo
      if (tiempoEl) {
        const restante = audioEl.duration - audioEl.currentTime;
        tiempoEl.textContent = formatearTiempo(restante);
      }

      // Actualizar aria
      const contenedorBarra = contenedor.querySelector('.reproductor__barra-contenedor');
      if (contenedorBarra) {
        contenedorBarra.setAttribute('aria-valuenow', Math.round(pct));
      }
    });

    // Al terminar
    audioEl.addEventListener('ended', () => {
      btn.classList.remove('reproduciendo');
      btn.setAttribute('aria-label', btn.dataset.reproduciendo === '2'
        ? 'Escuchar segundo fragmento de alabao'
        : 'Escuchar fragmento de alabao');
      if (barraProgreso) barraProgreso.style.width = '0%';
      if (tiempoEl) tiempoEl.textContent = '—';
    });

    // Clic en barra para saltar
    const barraCont = contenedor.querySelector('.reproductor__barra-contenedor');
    if (barraCont) {
      barraCont.addEventListener('click', (e) => {
        if (!audioEl.duration) return;
        const rect = barraCont.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, x / rect.width));
        audioEl.currentTime = pct * audioEl.duration;
      });
    }
  });
}

function pausarTodosLosReproductores(excluir) {
  Object.entries(estado.reproductores).forEach(([id, rep]) => {
    if (id !== excluir && !rep.audioEl.paused) {
      rep.audioEl.pause();
      rep.btn.classList.remove('reproduciendo');
    }
  });
}

function formatearTiempo(seg) {
  const m = Math.floor(seg / 60);
  const s = Math.floor(seg % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// ═══════════════════════════════════════════════════════════════════
// AUDIOS DE AMBIENTE
// ═══════════════════════════════════════════════════════════════════
function inicializarAudiosAmbiente() {
  document.querySelectorAll('[data-audio]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!estado.audioActivado) {
        // Activar audio si aún no estaba activado
        estado.audioActivado = true;
        if (dom.controlGlobal) {
          dom.controlGlobal.removeAttribute('hidden');
          requestAnimationFrame(() => dom.controlGlobal.classList.add('visible'));
        }
      }

      const nombreAudio = btn.dataset.audio;
      const rutaAudio = `assets/audio/${nombreAudio}.mp3`;

      // Si el botón de cierre tiene un audio propio, usar audio especial
      if (btn.id === 'btn-cierre-audio') return;

      // Alternar audio
      const audioExistente = audiosFondo[nombreAudio];
      if (audioExistente && !audioExistente.paused) {
        audioExistente.pause();
        btn.classList.remove('activo');
        return;
      }

      // Pausar audio de fondo previo
      if (estado.audioActual && !estado.audioActual.paused) {
        fadeAudio(estado.audioActual, 0, 800, () => estado.audioActual.pause());
      }

      // Crear y reproducir nuevo audio
      let audio = audiosFondo[nombreAudio];
      if (!audio) {
        audio = crearAudio(rutaAudio, estado.silenciado ? 0 : estado.volumen);
        audiosFondo[nombreAudio] = audio;
      }

      if (audio) {
        audio.volume = 0;
        reproducirAudio(audio);
        fadeAudio(audio, estado.silenciado ? 0 : estado.volumen, 1200);
        estado.audioActual = audio;
        btn.classList.add('activo');

        audio.addEventListener('ended', () => {
          btn.classList.remove('activo');
        }, { once: true });
      }
    });
  });
}

// ─── Botón de cierre de audio (sección 9) ───────────────────────────
function inicializarBtnCierre() {
  if (!dom.btnCierreAudio || !dom.audioCierre) return;

  dom.btnCierreAudio.addEventListener('click', () => {
    if (dom.audioCierre.paused) {
      dom.audioCierre.volume = estado.silenciado ? 0 : estado.volumen * 0.7;
      dom.audioCierre.play().catch(() => {});
      dom.btnCierreAudio.classList.add('activo');
    } else {
      dom.audioCierre.pause();
      dom.btnCierreAudio.classList.remove('activo');
    }
  });

  dom.audioCierre.addEventListener('ended', () => {
    dom.btnCierreAudio.classList.remove('activo');
  });
}

// ═══════════════════════════════════════════════════════════════════
// PAUSA OBLIGADA (sección 3)
// ═══════════════════════════════════════════════════════════════════
function inicializarPausa() {
  // La pausa se activa cuando el bloque entra en vista
  // Se espera 4 segundos de permanencia para revelar el texto
}

function activarPausa() {
  if (estado.pausaCompletada) return;

  let timerPausa = null;
  const DURACION_PAUSA = 4000; // 4 segundos

  // Iniciar cuenta regresiva al entrar en vista
  timerPausa = setTimeout(() => {
    revelarTextoPausa();
  }, DURACION_PAUSA);

  // Cancelar si el usuario sale de la sección
  const observerPausa = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        clearTimeout(timerPausa);
      }
    });
  }, { threshold: 0.3 });

  if (dom.pausaBloque) observerPausa.observe(dom.pausaBloque);
}

function revelarTextoPausa() {
  if (estado.pausaCompletada) return;
  estado.pausaCompletada = true;

  if (dom.pausaInstruccion) {
    dom.pausaInstruccion.style.transition = 'opacity 1.2s ease';
    dom.pausaInstruccion.style.opacity = '0';
    setTimeout(() => {
      dom.pausaInstruccion.style.display = 'none';
    }, 1200);
  }

  if (dom.pausaRevelado) {
    dom.pausaRevelado.removeAttribute('aria-hidden');
    dom.pausaRevelado.classList.add('visible');
  }
}

// ═══════════════════════════════════════════════════════════════════
// PALABRAS FRAGMENTADAS (sección 5)
// ═══════════════════════════════════════════════════════════════════
function inicializarPalabrasFragmentadas() {
  // Las palabras aparecen con retardo escalonado cuando la sección es visible
  // Se activa desde el IntersectionObserver del scroll
}

function animarPalabras() {
  dom.palabrasFragmentos.forEach((palabra, i) => {
    setTimeout(() => {
      palabra.classList.add('visible');
    }, i * 380);
  });

  // La pregunta aparece después de todas las palabras
  if (dom.preguntaCentral) {
    setTimeout(() => {
      dom.preguntaCentral.classList.add('visible');
    }, dom.palabrasFragmentos.length * 380 + 600);
  }
}

// ═══════════════════════════════════════════════════════════════════
// REPETICIÓN POÉTICA (sección 8)
// ═══════════════════════════════════════════════════════════════════
function inicializarRepeticion() {
  // Mostrar primer texto de repetición
  if (dom.textoRepeticion) {
    dom.textoRepeticion.textContent = textosRepeticion[0];
  }

  // Botones de volver a escuchar
  document.querySelectorAll('.repeticion__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const nombreAudio = btn.dataset.audio;
      if (!nombreAudio) return;

      // Rotar texto de repetición
      indiceRepeticion = (indiceRepeticion + 1) % textosRepeticion.length;
      if (dom.textoRepeticion) {
        dom.textoRepeticion.style.opacity = '0';
        setTimeout(() => {
          dom.textoRepeticion.textContent = textosRepeticion[indiceRepeticion];
          dom.textoRepeticion.style.opacity = '1';
        }, 600);
      }

      // Reproducir audio correspondiente
      const audioId = nombreAudio === 'alabao-fragmento-1' ? 'audio-alabao-1' : 'audio-alabao-2';
      const audioEl = document.getElementById(audioId);
      if (audioEl) {
        pausarTodosLosReproductores(null);
        audioEl.currentTime = 0;
        audioEl.volume = estado.silenciado ? 0 : estado.volumen;
        audioEl.play().catch(() => {});

        // Actualizar estado de botón del reproductor correspondiente
        const btnReproductor = document.querySelector(
          `[data-reproductor="${nombreAudio === 'alabao-fragmento-1' ? 'reproductor-1' : 'reproductor-2'}"]`
        );
        if (btnReproductor) {
          btnReproductor.classList.add('reproduciendo');
          audioEl.addEventListener('ended', () => {
            btnReproductor.classList.remove('reproduciendo');
          }, { once: true });
        }
      }
    });
  });
}

// ═══════════════════════════════════════════════════════════════════
// CONTROL GLOBAL DE AUDIO
// ═══════════════════════════════════════════════════════════════════
function inicializarControlGlobal() {
  if (dom.btnMute) {
    dom.btnMute.addEventListener('click', () => {
      estado.silenciado = !estado.silenciado;
      dom.btnMute.setAttribute('aria-pressed', estado.silenciado);
      dom.btnMute.querySelector('.control-global__icono').textContent =
        estado.silenciado ? '◑' : '◐';
      aplicarVolumenGlobal(estado.silenciado ? 0 : estado.volumen);
    });
  }

  if (dom.volumenSlider) {
    dom.volumenSlider.addEventListener('input', (e) => {
      estado.volumen = parseFloat(e.target.value);
      if (!estado.silenciado) {
        aplicarVolumenGlobal(estado.volumen);
      }
    });
  }
}

function aplicarVolumenGlobal(vol) {
  // Audios de fondo
  Object.values(audiosFondo).forEach(audio => {
    if (audio) audio.volume = vol;
  });

  // Reproductores
  Object.values(estado.reproductores).forEach(rep => {
    if (rep.audioEl) rep.audioEl.volume = vol;
  });

  // Audio de cierre
  if (dom.audioCierre) dom.audioCierre.volume = vol * 0.7;
}

// ═══════════════════════════════════════════════════════════════════
// SCROLL E INTERSECTIONOBSERVER
// ═══════════════════════════════════════════════════════════════════
function inicializarScroll() {
  // Observer para reveals generales
  const observerReveal = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bloque = entry.target;
        const retardo = parseInt(bloque.dataset.delay || '0', 10);
        setTimeout(() => {
          bloque.classList.add('visible');
        }, retardo);
        observerReveal.unobserve(bloque);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px',
  });

  dom.revealBlocks.forEach(bloque => observerReveal.observe(bloque));

  // Observer para secciones (indicador de posición y lógicas específicas)
  const secciones = document.querySelectorAll('.section');
  const observerSeccion = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        actualizarIndicador(id);
        gestionarAudioPorSeccion(id);
        gestionarLogicaEspecial(id, entry.target);
      }
    });
  }, {
    threshold: 0.4,
  });

  secciones.forEach(sec => observerSeccion.observe(sec));
}

function actualizarIndicador(id) {
  estado.seccionActual = id;
  let indiceActivo = -1;

  // Primera pasada: encontrar índice activo
  dom.indicadores.forEach((punto, i) => {
    if (punto.dataset.seccion === id) indiceActivo = i;
  });

  // Segunda pasada: marcar activo / pasado / futuro
  dom.indicadores.forEach((punto, i) => {
    const esActivo = i === indiceActivo;
    const esPasado = i < indiceActivo;
    punto.classList.toggle('activo', esActivo);
    punto.classList.toggle('pasado', esPasado && !esActivo);
  });

  // Actualizar línea de progreso del río
  const rioProgreso = document.getElementById('rio-progreso');
  if (rioProgreso && dom.indicadores.length > 1 && indiceActivo >= 0) {
    const pct = (indiceActivo / (dom.indicadores.length - 1)) * 100;
    rioProgreso.style.height = pct + '%';
  }
}

// Cambios de audio al cambiar de sección
function gestionarAudioPorSeccion(id) {
  if (!estado.audioActivado) return;

  const mapaAudio = {
    'portada':               null,
    'la-espera':             'entrada-silencio',
    'lo-que-no-se-cierra':   null, // manual
    'memoria-cantada':       null, // manual
    'archivo-incompleto':    null,
    'contra-el-contenido':   null,
    'interfaz-umbral':       null,
    'ausencia':              null,
    'volver':                'rio-ambiente',
    'cierre':                null,
  };

  const audioDeseado = mapaAudio[id];

  // Fade out audio actual si no es el deseado
  if (estado.audioActual && audioDeseado === null) {
    // No cambiar, dejar que el usuario controle
    return;
  }

  if (audioDeseado && audiosFondo[audioDeseado]) {
    const audio = audiosFondo[audioDeseado];
    if (audio.paused) {
      audio.volume = 0;
      reproducirAudio(audio);
      fadeAudio(audio, estado.silenciado ? 0 : estado.volumen * 0.5, 1500);
    }
  }
}

function gestionarLogicaEspecial(id, el) {
  // Sección pausa obligada
  if (id === 'lo-que-no-se-cierra' && !estado.pausaCompletada) {
    activarPausa();
  }

  // Palabras fragmentadas
  if (id === 'contra-el-contenido') {
    setTimeout(animarPalabras, 800);
  }

  // Archivo incompleto — arrancar video si existe
  if (id === 'archivo-incompleto') {
    const video = document.getElementById('video-alabao');
    if (video && !video.error) {
      video.play().catch(() => {});
    }
  }

  // Frases-eco: activar la frase correspondiente a la sección
  activarFraseEco(id);
}

// ═══════════════════════════════════════════════════════════════════
// VOLVER AL INICIO
// ═══════════════════════════════════════════════════════════════════
function inicializarBtnVolverInicio() {
  if (!dom.btnVolverInicio) return;

  dom.btnVolverInicio.addEventListener('click', () => {
    // Parar todos los audios
    Object.values(audiosFondo).forEach(audio => {
      if (audio && !audio.paused) {
        fadeAudio(audio, 0, 1000, () => audio.pause());
      }
    });
    Object.values(estado.reproductores).forEach(rep => {
      if (rep.audioEl && !rep.audioEl.paused) rep.audioEl.pause();
    });
    if (dom.audioCierre && !dom.audioCierre.paused) dom.audioCierre.pause();

    // Volver al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ═══════════════════════════════════════════════════════════════════
// UTILIDADES DE AUDIO
// ═══════════════════════════════════════════════════════════════════
function crearAudio(ruta, volumen = 0.6) {
  try {
    const audio = new Audio();
    audio.src = ruta;
    audio.preload = 'none';
    audio.volume = volumen;
    return audio;
  } catch (e) {
    console.warn('Audio no disponible:', ruta);
    return null;
  }
}

function reproducirAudio(audio) {
  if (!audio) return;
  audio.play().catch((e) => {
    // Silenciado por política del navegador hasta interacción del usuario
    console.warn('Reproducción requiere interacción del usuario.');
  });
}

function fadeAudio(audio, volDestino, duracion, callback) {
  if (!audio) return;
  const volInicio = audio.volume;
  const pasos = 40;
  const intervalo = duracion / pasos;
  const delta = (volDestino - volInicio) / pasos;
  let paso = 0;

  const timer = setInterval(() => {
    paso++;
    audio.volume = Math.max(0, Math.min(1, volInicio + delta * paso));
    if (paso >= pasos) {
      clearInterval(timer);
      audio.volume = volDestino;
      if (callback) callback();
    }
  }, intervalo);
}

// ═══════════════════════════════════════════════════════════════════
// MARCO VACÍO (sección Ausencia)
// ═══════════════════════════════════════════════════════════════════
function inicializarMarcoVacio() {
  const marcoVacio = document.getElementById('marco-vacio');
  const texto2     = document.getElementById('marco-vacio-texto-2');
  if (!marcoVacio || !texto2) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Revelar segundo texto con demora
        setTimeout(() => {
          texto2.removeAttribute('aria-hidden');
          texto2.classList.add('visible');
        }, 3200);
        observer.unobserve(marcoVacio);
      }
    });
  }, { threshold: 0.4 });

  observer.observe(marcoVacio);
}

// ═══════════════════════════════════════════════════════════════════
// VIDEO ARCHIVO (opcional — no rompe si no existe)
// ═══════════════════════════════════════════════════════════════════
function inicializarVideoArchivo() {
  const video  = document.getElementById('video-alabao');
  const bloque = document.getElementById('archivo-video-bloque');
  if (!video || !bloque) return;

  // Mostrar el bloque solo si el video carga correctamente
  video.addEventListener('canplay', () => {
    bloque.removeAttribute('hidden');
  }, { once: true });

  video.addEventListener('error', () => {
    bloque.setAttribute('hidden', '');
  }, { once: true });

  // Intentar cargar — si el archivo no existe, dispara 'error' silenciosamente
  video.load();
}

// ═══════════════════════════════════════════════════════════════════
// FRASES ECO EN MÁRGENES
// ═══════════════════════════════════════════════════════════════════
function inicializarFrasesEco() {
  // Las frases se activan/desactivan desde gestionarLogicaEspecial
  // No necesita IntersectionObserver propio
}

function activarFraseEco(seccionId) {
  const frases = document.querySelectorAll('.frase-eco');
  if (!frases.length) return;

  // Ocultar todas con pequeña demora para suavizar transición
  frases.forEach(f => f.classList.remove('activa'));

  // Activar la frase correspondiente a esta sección
  const frase = document.querySelector(`.frase-eco[data-trigger="${seccionId}"]`);
  if (frase) {
    // Pequeña demora para que primero desaparezca la anterior
    setTimeout(() => frase.classList.add('activa'), 400);
  }
}

// ═══════════════════════════════════════════════════════════════════
// ARRANQUE
// ═══════════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', init);
