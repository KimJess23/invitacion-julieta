// ============================================================
// 1. ANIMACIÓN DEL SOBRE + AUTO-PLAY DE MÚSICA
// ============================================================
const intro = document.getElementById('intro');
const sobre = document.getElementById('sobre');
const btnAbrir = document.getElementById('abrir');
const invitacion = document.getElementById('invitacion');
const iframe = document.getElementById('youtubeIframe');
let isOpen = false;
let musicaReproduciendo = false;

function abrirInvitacion() {
    if (isOpen) return;
    isOpen = true;

    // Abrir el sobre
    sobre.classList.add('abierto');

    // ===== REPRODUCIR MÚSICA AUTOMÁTICAMENTE =====
    // Forzar la reproducción del iframe de YouTube
    if (iframe) {
        // Recargar el iframe con autoplay activado
        const videoId = 'ZT0aOrjIcVE';
        iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&loop=1&playlist=${videoId}&enablejsapi=1`;
        musicaReproduciendo = true;
        
        // Cambiar el botón a "Reproduciendo..."
        const btnMusica = document.getElementById('btnMusica');
        if (btnMusica) {
            btnMusica.classList.add('reproduciendo');
            btnMusica.innerHTML = '🎵 Reproduciendo...';
        }
    }

    setTimeout(() => {
        intro.classList.add('oculto');
        invitacion.classList.add('visible');
        iniciarContador();
        iniciarCarrusel();
    }, 1200);
}

sobre.addEventListener('click', abrirInvitacion);
btnAbrir.addEventListener('click', abrirInvitacion);

sobre.addEventListener('touchstart', function(e) {
    if (!isOpen) {
        abrirInvitacion();
    }
}, { passive: true });

// ============================================================
// 2. CONTROL DE MÚSICA (Pausa / Reanudar)
// ============================================================
const btnMusica = document.getElementById('btnMusica');

btnMusica.addEventListener('click', function(e) {
    e.preventDefault();
    
    if (!isOpen) {
        // Si no se ha abierto la invitación, abrirla y reproducir
        abrirInvitacion();
        return;
    }
    
    // Alternar reproducción
    if (musicaReproduciendo) {
        // Pausar: cambiar el iframe a un estado sin autoplay
        const videoId = 'ZT0aOrjIcVE';
        iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&loop=1&playlist=${videoId}&enablejsapi=1`;
        musicaReproduciendo = false;
        this.classList.remove('reproduciendo');
        this.innerHTML = '🎵 Reanudar canción';
    } else {
        // Reanudar: recargar con autoplay
        const videoId = 'ZT0aOrjIcVE';
        iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&loop=1&playlist=${videoId}&enablejsapi=1`;
        musicaReproduciendo = true;
        this.classList.add('reproduciendo');
        this.innerHTML = '🎵 Reproduciendo...';
    }
});

// ============================================================
// 3. CONTADOR REGRESIVO
// ============================================================
let intervaloContador = null;

function iniciarContador() {
    const fechaObjetivo = new Date('July 30, 2026 19:00:00 GMT-0600').getTime();

    function actualizarContador() {
        const ahora = new Date().getTime();
        const distancia = fechaObjetivo - ahora;

        if (distancia < 0) {
            document.getElementById('countdownDisplay').innerHTML = `
                <div style="width:100%; text-align:center; padding:10px; background:#f3e7de; border-radius:40px;">
                    <span style="font-size:1.3rem; font-weight:700; color:#6b3f2b;">🎉 ¡Es hoy! 🎉</span>
                </div>
            `;
            return;
        }

        const dias = Math.floor(distancia / (1000 * 60 * 60 * 24));
        const horas = Math.floor((distancia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutos = Math.floor((distancia % (1000 * 60 * 60)) / (1000 * 60));
        const segundos = Math.floor((distancia % (1000 * 60)) / 1000);

        document.getElementById('days').textContent = String(dias).padStart(2, '0');
        document.getElementById('hours').textContent = String(horas).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutos).padStart(2, '0');
        document.getElementById('seconds').textContent = String(segundos).padStart(2, '0');
    }

    actualizarContador();
    if (intervaloContador) clearInterval(intervaloContador);
    intervaloContador = setInterval(actualizarContador, 1000);
}

// ============================================================
// 4. CARRUSEL
// ============================================================
let slideActual = 0;
let carruselInterval = null;
const track = document.getElementById('carruselTrack');
const slides = track.querySelectorAll('.carrusel-slide');
const dotsContainer = document.getElementById('carruselDots');
let totalSlides = slides.length;

for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('span');
    dot.dataset.index = i;
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => irASlide(i));
    dotsContainer.appendChild(dot);
}

function irASlide(index) {
    slideActual = index;
    if (slideActual >= totalSlides) slideActual = 0;
    if (slideActual < 0) slideActual = totalSlides - 1;

    track.style.transform = `translateX(-${slideActual * 100}%)`;

    document.querySelectorAll('.carrusel-dots span').forEach((dot, i) => {
        dot.classList.toggle('active', i === slideActual);
    });

    slides.forEach((slide, i) => {
        const video = slide.querySelector('video');
        if (video) {
            if (i === slideActual) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        }
    });
}

function siguienteSlide() {
    irASlide(slideActual + 1);
}

function anteriorSlide() {
    irASlide(slideActual - 1);
}

function iniciarCarrusel() {
    document.getElementById('carruselNext').addEventListener('click', () => {
        siguienteSlide();
        reiniciarIntervaloCarrusel();
    });

    document.getElementById('carruselPrev').addEventListener('click', () => {
        anteriorSlide();
        reiniciarIntervaloCarrusel();
    });

    iniciarIntervaloCarrusel();

    const container = document.querySelector('.carrusel-container');
    container.addEventListener('mouseenter', () => {
        clearInterval(carruselInterval);
    });
    container.addEventListener('mouseleave', () => {
        iniciarIntervaloCarrusel();
    });

    let startX = 0;
    container.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].screenX;
    }, { passive: true });
    container.addEventListener('touchend', (e) => {
        const endX = e.changedTouches[0].screenX;
        const diff = startX - endX;
        if (Math.abs(diff) > 40) {
            if (diff > 0) {
                siguienteSlide();
            } else {
                anteriorSlide();
            }
            reiniciarIntervaloCarrusel();
        }
    }, { passive: true });
}

function iniciarIntervaloCarrusel() {
    if (carruselInterval) clearInterval(carruselInterval);
    carruselInterval = setInterval(siguienteSlide, 4000);
}

function reiniciarIntervaloCarrusel() {
    clearInterval(carruselInterval);
    iniciarIntervaloCarrusel();
}

// ============================================================
// 5. BOTÓN WHATSAPP
// ============================================================
const whatsappBtn = document.getElementById('whatsappBtn');
if (whatsappBtn) {
    whatsappBtn.addEventListener('click', function(e) {
        e.preventDefault();
        const telefono = '521234567890';
        const mensaje = '¡Hola! Confirmo mi asistencia a la Misa de Acción de Gracias de Julieta. 🕊️';
        const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
        window.open(url, '_blank');
    });
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('Invitación lista');
});

// ============================================================
// 6. COLLAGE - ROTACIÓN DINÁMICA
// ============================================================
function aplicarRotacionCollage() {
    const collage = document.querySelector('.collage-padre');
    if (!collage) return;
    
    const items = collage.querySelectorAll('.collage-item');
    items.forEach((item, index) => {
        // Rotación aleatoria entre -5 y 5 grados
        const rotacion = (Math.random() * 10) - 5;
        item.style.transform = `rotate(${rotacion}deg)`;
        item.style.transition = 'transform 0.3s ease';
        
        // Al hacer hover, vuelve a 0 grados y escala
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05) rotate(0deg)';
            this.style.zIndex = '3';
        });
        item.addEventListener('mouseleave', function() {
            this.style.transform = `rotate(${rotacion}deg)`;
            this.style.zIndex = '1';
        });
    });
}

// Ejecutar cuando la invitación sea visible
const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
        if (mutation.target.classList.contains('visible')) {
            setTimeout(aplicarRotacionCollage, 500);
        }
    });
});

observer.observe(invitacion, { attributes: true, attributeFilter: ['class'] });

// También ejecutar al cargar por si ya está visible
document.addEventListener('DOMContentLoaded', function() {
    if (invitacion.classList.contains('visible')) {
        setTimeout(aplicarRotacionCollage, 500);
    }
});

// ============================================================
// 7. CONTROL DEL VIDEO - HISTORIA DE VIDA
// ============================================================
// const video = document.querySelector('.video-historia-tia');
// const btnPlay = document.getElementById('btnPlayVideo');

// if (video && btnPlay) {
//     // Ocultar botón de play cuando el video se reproduce
//     video.addEventListener('play', function() {
//         btnPlay.classList.add('oculto');
//     });
    
//     video.addEventListener('pause', function() {
//         // Mostrar botón solo si el video no está al final
//         if (video.currentTime < video.duration - 0.5) {
//             btnPlay.classList.remove('oculto');
//         }
//     });
    
//     video.addEventListener('ended', function() {
//         btnPlay.classList.remove('oculto');
//         // Reiniciar el video para que se pueda volver a reproducir
//         video.currentTime = 0;
//     });
    
//     // Click en el botón de play
//     btnPlay.addEventListener('click', function() {
//         if (video.paused) {
//             video.play().catch(function(error) {
//                 console.log('Error al reproducir:', error);
//             });
//         } else {
//             video.pause();
//         }
//     });
    
//     // Click en el video para pausar/reproducir
//     video.addEventListener('click', function() {
//         if (this.paused) {
//             this.play().catch(() => {});
//         } else {
//             this.pause();
//         }
//     });
    
//     // Mostrar el botón si el video está pausado al inicio
//     // (el botón ya es visible por defecto)
// }

// ============================================================
// 7. REEL - CONTROL DEL VIDEO (estilo Instagram)
// ============================================================
const reelVideo = document.getElementById('reelVideo');
const reelPlayOverlay = document.getElementById('reelPlayOverlay');
const reelBtnPlay = document.getElementById('reelBtnPlay');
const reelProgressFill = document.getElementById('reelProgressFill');
const reelProgressTrack = document.getElementById('reelProgressTrack');
const reelTiempo = document.getElementById('reelTiempo');
const reelBtnVolumen = document.getElementById('reelBtnVolumen');
const reelBtnLike = document.getElementById('reelBtnLike');
const reelLikeCount = document.getElementById('reelLikeCount');
const reelBtnFullscreen = document.getElementById('reelBtnFullscreen');

let likeCount = 124;
let isLiked = false;

if (reelVideo) {
    // ===== PLAY/PAUSE =====
    function togglePlay() {
        if (reelVideo.paused) {
            reelVideo.play().catch(() => {});
        } else {
            reelVideo.pause();
        }
    }

    reelBtnPlay.addEventListener('click', function(e) {
        e.stopPropagation();
        togglePlay();
    });

    reelVideo.addEventListener('click', function() {
        togglePlay();
    });

    // Ocultar overlay al reproducir
    reelVideo.addEventListener('play', function() {
        reelPlayOverlay.classList.add('oculto');
    });

    reelVideo.addEventListener('pause', function() {
        // Mostrar overlay solo si no está al final
        if (reelVideo.currentTime < reelVideo.duration - 0.5) {
            reelPlayOverlay.classList.remove('oculto');
        }
    });

    reelVideo.addEventListener('ended', function() {
        reelPlayOverlay.classList.remove('oculto');
        reelVideo.currentTime = 0;
    });

    // ===== BARRA DE PROGRESO =====
    reelVideo.addEventListener('timeupdate', function() {
        const progress = (this.currentTime / this.duration) * 100;
        reelProgressFill.style.width = `${progress}%`;
        actualizarTiempo();
    });

    // Click en la barra de progreso
    reelProgressTrack.addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const percent = clickX / width;
        reelVideo.currentTime = percent * reelVideo.duration;
    });

    // ===== TIEMPO =====
    function actualizarTiempo() {
        if (!reelVideo.duration) return;
        const current = formatTime(reelVideo.currentTime);
        const total = formatTime(reelVideo.duration);
        reelTiempo.textContent = `${current} / ${total}`;
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // ===== VOLUMEN (toggle mute) =====
    reelBtnVolumen.addEventListener('click', function() {
        reelVideo.muted = !reelVideo.muted;
        this.textContent = reelVideo.muted ? '🔇' : '🔊';
    });

    // ===== LIKE (con animación) =====
    reelBtnLike.addEventListener('click', function() {
        isLiked = !isLiked;
        if (isLiked) {
            likeCount++;
            this.classList.add('liked');
            this.querySelector('.reel-icon-like').textContent = '❤️';
            // Animación de corazón
            setTimeout(() => {
                this.classList.remove('liked');
            }, 600);
        } else {
            likeCount--;
            this.querySelector('.reel-icon-like').textContent = '🤍';
        }
        reelLikeCount.textContent = likeCount;
    });

    // ===== FULLSCREEN =====
    reelBtnFullscreen.addEventListener('click', function() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    });

    // ===== TECLA ESPACIO PARA PLAY/PAUSE =====
    document.addEventListener('keydown', function(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.code === 'Space') {
            e.preventDefault();
            togglePlay();
        }
    });

    // ===== MOSTRAR CONTROLES AL HOVER =====
    const reelWrapper = document.querySelector('.reel-wrapper');
    reelWrapper.addEventListener('mouseenter', function() {
        document.querySelector('.reel-controls').style.opacity = '1';
    });
    reelWrapper.addEventListener('mouseleave', function() {
        document.querySelector('.reel-controls').style.opacity = '0';
    });

    // ===== INICIALIZAR TIEMPO =====
    reelVideo.addEventListener('loadedmetadata', function() {
        actualizarTiempo();
    });
}

// ============================================================
// 8. COLLAGE CITA BÍBLICA - ANIMACIÓN AL SCROLL
// ============================================================
function animarCollageCita() {
    const collage = document.querySelector('.cita-collage');
    if (!collage) return;
    
    // Reiniciar animación si ya se ha mostrado
    const items = collage.querySelectorAll('.cita-collage-item');
    items.forEach(item => {
        item.style.animation = 'none';
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px) scale(0.95)';
    });
    
    // Forzar reflow
    void collage.offsetHeight;
    
    items.forEach((item, index) => {
        const delay = 0.2 + (index * 0.2);
        item.style.animation = `citaCollageEntrada 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}s forwards`;
    });
}

// Intersection Observer para detectar cuando el collage entra en vista
const citaObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Esperar un poco para que se vea mejor el efecto
            setTimeout(animarCollageCita, 300);
            // Desconectar después de la primera vez
            citaObserver.disconnect();
        }
    });
}, { threshold: 0.3 });

// Observar el contenedor de la cita bíblica
const citaContainer = document.querySelector('.cita-biblica-container');
if (citaContainer) {
    citaObserver.observe(citaContainer);
}

// ============================================================
// 9. FONDO DE PREGUNTAS - GENERACIÓN DINÁMICA
// ============================================================
function generarFondoPreguntas() {
    const fondo = document.querySelector('.fondo-preguntas');
    if (!fondo) return;
    
    // Limpiar fondo existente
    fondo.innerHTML = '';
    
    // Textos para las capas
    const textosQue = [
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?'
    ];
    
    const textosSignos = [
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ?'
    ];
    
    // Crear capas de "¿Qué?"
    textosQue.forEach((texto, index) => {
        const capa = document.createElement('div');
        capa.className = 'capa-que';
        capa.textContent = texto;
        fondo.appendChild(capa);
    });
    
    // Crear capas de signos
    textosSignos.forEach((texto) => {
        const capa = document.createElement('div');
        capa.className = 'capa-signos';
        capa.textContent = texto;
        fondo.appendChild(capa);
    });
}

// Ejecutar cuando la invitación sea visible
const observerPreguntas = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
        if (mutation.target.classList.contains('visible')) {
            setTimeout(generarFondoPreguntas, 300);
        }
    });
});

observerPreguntas.observe(invitacion, { attributes: true, attributeFilter: ['class'] });

// También ejecutar al cargar
document.addEventListener('DOMContentLoaded', function() {
    if (invitacion.classList.contains('visible')) {
        setTimeout(generarFondoPreguntas, 300);
    }
});

// ============================================================
// 10. REPRODUCCIÓN AUTOMÁTICA DE VIDEOS EN EL MOSAICO
// ============================================================
function inicializarVideosMosaico() {
    const videos = document.querySelectorAll('.mosaico-video .mosaico-video-elemento');
    
    // Si no hay videos, salir
    if (videos.length === 0) return;
    
    // Crear un observer para cada video
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            
            if (entry.isIntersecting) {
                // El video está visible → reproducir
                video.play().catch(() => {
                    // Si falla, intentar de nuevo con muted
                    video.muted = true;
                    video.play().catch(() => {});
                });
            } else {
                // El video no está visible → pausar
                video.pause();
            }
        });
    }, {
        threshold: 0.3, // 30% visible para activar
        rootMargin: '0px 0px -50px 0px' // Pequeño margen
    });
    
    // Observar cada video
    videos.forEach(video => {
        observer.observe(video);
    });
}

// ============================================================
// 11. INICIALIZAR CUANDO LA INVITACIÓN SEA VISIBLE
// ============================================================
const observerMosaico = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
        if (mutation.target.classList.contains('visible')) {
            setTimeout(inicializarVideosMosaico, 600);
        }
    });
});

observerMosaico.observe(invitacion, { attributes: true, attributeFilter: ['class'] });

// También ejecutar al cargar
document.addEventListener('DOMContentLoaded', function() {
    if (invitacion.classList.contains('visible')) {
        setTimeout(inicializarVideosMosaico, 600);
    }
});