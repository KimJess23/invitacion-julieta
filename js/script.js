// ============================================================
// 1. ANIMACIÓN DEL SOBRE + AUTO-PLAY DE MÚSICA
// ============================================================
const intro = document.getElementById('intro');
const sobre = document.getElementById('sobre');
const btnAbrir = document.getElementById('abrir');
const invitacion = document.getElementById('invitacion');
const audio = document.getElementById('musicaFondo');
let isOpen = false;
let musicaReproduciendo = false;

function iniciarMusica() {
    if (musicaReproduciendo) return;
    musicaReproduciendo = true;
    
    audio.volume = 0.5;
    audio.play().catch(function(error) {
        console.log('Auto-play bloqueado, esperando interacción del usuario');
        mostrarBotonMusica();
    });
}

function mostrarBotonMusica() {
    if (document.querySelector('.btn-musica')) return;
    
    const btn = document.createElement('button');
    btn.className = 'btn-musica';
    btn.innerHTML = '🔊 Activar música';
    btn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 999;
        background: #b8865a;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 60px;
        font-family: 'Poppins', sans-serif;
        font-size: 0.85rem;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transition: all 0.3s ease;
    `;
    btn.addEventListener('click', function() {
        audio.play();
        this.style.display = 'none';
    });
    document.body.appendChild(btn);
}

function abrirInvitacion() {
    if (isOpen) return;
    isOpen = true;

    iniciarMusica();
    sobre.classList.add('abierto');

    setTimeout(() => {
        intro.classList.add('oculto');
        invitacion.classList.add('visible');
        iniciarContador();
        iniciarCarrusel();
        
        // Inicializar todo cuando la invitación es visible
        setTimeout(() => {
            inicializarVideosMosaico();
            inicializarReel();
            aplicarRotacionCollage();
            generarFondoPreguntas();
            animarCollageCita();
        }, 500);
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
// 2. CONTROL DE MÚSICA
// ============================================================
const btnMusica = document.getElementById('btnMusica');

if (btnMusica) {
    btnMusica.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (!isOpen) {
            abrirInvitacion();
            return;
        }
        
        if (musicaReproduciendo) {
            audio.pause();
            musicaReproduciendo = false;
            this.classList.remove('reproduciendo');
            this.innerHTML = '🎵 Reanudar canción';
        } else {
            audio.play();
            musicaReproduciendo = true;
            this.classList.add('reproduciendo');
            this.innerHTML = '🎵 Reproduciendo...';
        }
    });
}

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
const dotsContainer = document.getElementById('carruselDots');

if (track) {
    const slides = track.querySelectorAll('.carrusel-slide');
    let totalSlides = slides.length;

    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('span');
        dot.dataset.index = i;
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => irASlide(i));
        if (dotsContainer) dotsContainer.appendChild(dot);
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
        if (container) {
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
    }

    function iniciarIntervaloCarrusel() {
        if (carruselInterval) clearInterval(carruselInterval);
        carruselInterval = setInterval(siguienteSlide, 4000);
    }

    function reiniciarIntervaloCarrusel() {
        clearInterval(carruselInterval);
        iniciarIntervaloCarrusel();
    }
}

// ============================================================
// 5. COLLAGE - ROTACIÓN DINÁMICA
// ============================================================
function aplicarRotacionCollage() {
    const collage = document.querySelector('.collage-padre');
    if (!collage) return;
    
    const items = collage.querySelectorAll('.collage-item');
    items.forEach((item) => {
        const rotacion = (Math.random() * 10) - 5;
        item.style.transform = `rotate(${rotacion}deg)`;
        item.style.transition = 'transform 0.3s ease';
        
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

// ============================================================
// 6. VIDEOS DEL MOSAICO - REPRODUCCIÓN AUTOMÁTICA AL SCROLL
// ============================================================
function inicializarVideosMosaico() {
    const videos = document.querySelectorAll('.mosaico-video .mosaico-video-elemento');
    if (videos.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            if (entry.isIntersecting) {
                video.play().catch(() => {
                    video.muted = true;
                    video.play().catch(() => {});
                });
            } else {
                video.pause();
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '0px 0px -50px 0px'
    });
    
    videos.forEach(video => observer.observe(video));
}


// ============================================================
// 7. REEL - VERSIÓN SIMPLIFICADA Y FUNCIONAL
// ============================================================
function inicializarReel() {
    console.log('🎬 Iniciando Reel...');
    
    const reelVideo = document.getElementById('reelVideo');
    if (!reelVideo) {
        console.error('❌ No se encontró #reelVideo');
        return;
    }

    // Elementos del Reel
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

    // ===== FUNCIÓN PARA MOSTRAR/OCULTAR OVERLAY =====
    function mostrarOverlay(mostrar) {
        if (reelPlayOverlay) {
            if (mostrar) {
                reelPlayOverlay.classList.remove('oculto');
            } else {
                reelPlayOverlay.classList.add('oculto');
            }
        }
    }

    // ===== PLAY/PAUSE =====
    function togglePlay() {
        if (reelVideo.paused) {
            reelVideo.play().catch(() => {
                console.log('Error al reproducir');
            });
        } else {
            reelVideo.pause();
        }
    }

    // ===== EVENTO: Click en el botón de play =====
    if (reelBtnPlay) {
        reelBtnPlay.addEventListener('click', function(e) {
            e.stopPropagation();
            togglePlay();
        });
    }

    // ===== EVENTO: Click en el video =====
    reelVideo.addEventListener('click', function() {
        togglePlay();
    });

    // ===== EVENTO: Cuando el video se reproduce =====
    reelVideo.addEventListener('play', function() {
        mostrarOverlay(false);
        console.log('▶️ Reel: reproduciendo');
    });

    // ===== EVENTO: Cuando el video se pausa =====
    reelVideo.addEventListener('pause', function() {
        // Solo mostrar overlay si NO está al final
        if (reelVideo.currentTime < reelVideo.duration - 0.5) {
            mostrarOverlay(true);
        }
        console.log('⏸️ Reel: pausado');
    });

    // ===== EVENTO: Cuando el video termina (CORREGIDO) =====
    reelVideo.addEventListener('ended', function() {
        console.log('⏹️ Reel: video terminado');
        // Reiniciar el video al principio
        this.currentTime = 0;
        // Mostrar el overlay con el botón de play
        mostrarOverlay(true);
        // Asegurar que el botón de play muestre ▶
        if (reelBtnPlay) {
            reelBtnPlay.innerHTML = '<span>▶</span>';
        }
        // Actualizar barra de progreso
        if (reelProgressFill) {
            reelProgressFill.style.width = '0%';
        }
        // Actualizar tiempo
        if (reelTiempo) {
            actualizarTiempo();
        }
    });

    // ===== BARRA DE PROGRESO =====
    reelVideo.addEventListener('timeupdate', function() {
        if (this.duration) {
            const progress = (this.currentTime / this.duration) * 100;
            if (reelProgressFill) {
                reelProgressFill.style.width = `${progress}%`;
            }
            actualizarTiempo();
        }
    });

    if (reelProgressTrack) {
        reelProgressTrack.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const width = rect.width;
            const percent = clickX / width;
            reelVideo.currentTime = percent * reelVideo.duration;
        });
    }

    // ===== TIEMPO =====
    function actualizarTiempo() {
        if (!reelVideo.duration || !reelTiempo) return;
        const current = formatTime(reelVideo.currentTime);
        const total = formatTime(reelVideo.duration);
        reelTiempo.textContent = `${current} / ${total}`;
    }

    function formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // ===== VOLUMEN =====
    if (reelBtnVolumen) {
        reelBtnVolumen.addEventListener('click', function() {
            reelVideo.muted = !reelVideo.muted;
            this.textContent = reelVideo.muted ? '🔇' : '🔊';
        });
    }

    // ===== ❤️ LIKE =====
    if (reelBtnLike && reelLikeCount) {
        reelBtnLike.addEventListener('click', function() {
            isLiked = !isLiked;
            if (isLiked) {
                likeCount++;
                this.classList.add('liked');
                const icon = this.querySelector('.reel-icon-like');
                if (icon) icon.textContent = '❤️';
                setTimeout(() => {
                    this.classList.remove('liked');
                }, 600);
            } else {
                likeCount--;
                const icon = this.querySelector('.reel-icon-like');
                if (icon) icon.textContent = '🤍';
            }
            reelLikeCount.textContent = likeCount;
        });
    }

    // ===== FULLSCREEN =====
    if (reelBtnFullscreen) {
        reelBtnFullscreen.addEventListener('click', function() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(() => {});
            } else {
                document.exitFullscreen().catch(() => {});
            }
        });
    }

    // ===== CONTROLES AL HOVER =====
    const reelWrapper = document.querySelector('.reel-wrapper');
    if (reelWrapper) {
        const controls = document.querySelector('.reel-controls');
        reelWrapper.addEventListener('mouseenter', function() {
            if (controls) controls.style.opacity = '1';
        });
        reelWrapper.addEventListener('mouseleave', function() {
            if (controls) controls.style.opacity = '0';
        });
    }

    // ===== INICIALIZAR TIEMPO =====
    reelVideo.addEventListener('loadedmetadata', function() {
        actualizarTiempo();
        console.log('✅ Reel: video cargado, duración:', this.duration);
    });

    if (reelVideo.readyState >= 1) {
        actualizarTiempo();
    }

    // ===== REPRODUCCIÓN AUTOMÁTICA DESACTIVADA =====
    // El video espera que el usuario le dé clic al botón de play
    console.log('⏸️ Reel: esperando interacción del usuario');
    mostrarOverlay(true); // Asegurar que el overlay esté visible
}

// ============================================================
// EJECUTAR EL REEL
// ============================================================
// Cuando la invitación se vuelve visible
const observerReelSimple = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
        if (mutation.target.classList.contains('visible')) {
            setTimeout(inicializarReel, 800);
        }
    });
});

if (invitacion) {
    observerReelSimple.observe(invitacion, { attributes: true, attributeFilter: ['class'] });
}

// Al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    if (invitacion && invitacion.classList.contains('visible')) {
        setTimeout(inicializarReel, 800);
    }
});

// ============================================================
// 8. COLLAGE CITA BÍBLICA - ANIMACIÓN AL SCROLL
// ============================================================
function animarCollageCita() {
    const collage = document.querySelector('.cita-collage');
    if (!collage) return;
    
    const items = collage.querySelectorAll('.cita-collage-item');
    items.forEach(item => {
        item.style.animation = 'none';
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px) scale(0.95)';
    });
    
    void collage.offsetHeight;
    
    items.forEach((item, index) => {
        const delay = 0.2 + (index * 0.2);
        item.style.animation = `citaCollageEntrada 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}s forwards`;
    });
}

// ============================================================
// 9. FONDO DE PREGUNTAS
// ============================================================
function generarFondoPreguntas() {
    const fondo = document.querySelector('.fondo-preguntas');
    if (!fondo) return;
    
    fondo.innerHTML = '';
    
    const textosQue = [
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?'
    ];
    
    const textosSignos = [
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ?'
    ];
    
    textosQue.forEach((texto) => {
        const capa = document.createElement('div');
        capa.className = 'capa-que';
        capa.textContent = texto;
        fondo.appendChild(capa);
    });
    
    textosSignos.forEach((texto) => {
        const capa = document.createElement('div');
        capa.className = 'capa-signos';
        capa.textContent = texto;
        fondo.appendChild(capa);
    });
}

// ============================================================
// 10. INICIALIZAR TODO AL CARGAR LA PÁGINA
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Invitación lista');
    
    if (invitacion && invitacion.classList.contains('visible')) {
        setTimeout(() => {
            inicializarVideosMosaico();
            inicializarReel();
            aplicarRotacionCollage();
            generarFondoPreguntas();
            animarCollageCita();
        }, 500);
    }
});


// ============================================================
// 8. COLLAGE CITA BÍBLICA - ANIMACIÓN AL SCROLL
// ============================================================
function animarCollageCita() {
    const collage = document.querySelector('.cita-collage');
    if (!collage) return;
    
    const items = collage.querySelectorAll('.cita-collage-item');
    items.forEach(item => {
        item.style.animation = 'none';
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px) scale(0.95)';
    });
    
    void collage.offsetHeight;
    
    items.forEach((item, index) => {
        const delay = 0.2 + (index * 0.2);
        item.style.animation = `citaCollageEntrada 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}s forwards`;
    });
}

// ============================================================
// 9. FONDO DE PREGUNTAS
// ============================================================
function generarFondoPreguntas() {
    const fondo = document.querySelector('.fondo-preguntas');
    if (!fondo) return;
    
    fondo.innerHTML = '';
    
    const textosQue = [
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?'
    ];
    
    const textosSignos = [
        '¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué? ¿Qué?',
        '¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ? ¿ ?'
    ];
    
    textosQue.forEach((texto) => {
        const capa = document.createElement('div');
        capa.className = 'capa-que';
        capa.textContent = texto;
        fondo.appendChild(capa);
    });
    
    textosSignos.forEach((texto) => {
        const capa = document.createElement('div');
        capa.className = 'capa-signos';
        capa.textContent = texto;
        fondo.appendChild(capa);
    });
}

// ============================================================
// 10. INICIALIZAR TODO AL CARGAR LA PÁGINA
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Invitación lista');
    
    // Si la invitación ya está visible, inicializar todo
    if (invitacion && invitacion.classList.contains('visible')) {
        setTimeout(() => {
            inicializarVideosMosaico();
            inicializarReel();
            aplicarRotacionCollage();
            generarFondoPreguntas();
            animarCollageCita();
        }, 500);
    }
});
