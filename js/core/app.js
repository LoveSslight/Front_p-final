const App = {
    config: {
        name:    'Restaurante XYZ',
        version: '1.0.0',

        sonidoLogo: {
            activo:  true,    // false = sin sonido
            volumen: 0.15, 
            archivo: '../resources/audio/miaw.mp3',  
        },
    },

    _audioCtx:      null,
    _ultimoSonido:  0,

    init() {
        this._initToastContainer();
        this._initGlobalErrorHandler();
        this._initSonidoLogo();
        this._initCarruselFondo();
    },

    _initToastContainer() {
        if (!document.getElementById('toast-container')) {
            const container = document.createElement('div');
            container.id        = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
    },

    _initGlobalErrorHandler() {
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Error no manejado:', e.reason);
        });
    },


    _initSonidoLogo() {
        if (!this.config.sonidoLogo.activo) return;

        // Se escucha en todo el documento: sirve aunque el logo se cree después
        document.addEventListener('mouseover', (e) => {
            const logo = e.target.closest && e.target.closest('.sidebar-logo-img');
            // relatedTarget evita repetir el sonido al mover el cursor dentro del mismo logo
            if (logo && !logo.contains(e.relatedTarget)) this._sonarLogo();
        });

        // Los navegadores bloquean el audio hasta que la persona interactúa con la página;
        // con el primer clic o tecla se "desbloquea".
        const desbloquear = () => this._obtenerAudio()?.resume().catch(() => {});
        ['pointerdown', 'keydown'].forEach((ev) =>
            document.addEventListener(ev, desbloquear, { once: true })
        );
    },

    _obtenerAudio() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!this._audioCtx) this._audioCtx = new Ctx();
        return this._audioCtx;
    },

    _sonarLogo() {
        const ahora = performance.now();
        if (ahora - this._ultimoSonido < 600) return;   // no se repite si se pasa el cursor muy rápido
        this._ultimoSonido = ahora;

        const { volumen, archivo } = this.config.sonidoLogo;

        // Opción A: propio archivo de audio
        if (archivo) {
            const audio  = new Audio(archivo);
            audio.volume = volumen;
            audio.play().catch(() => {});
            return;
        }

        // Opción B: campanita generada con código (no necesita archivo)
        const ctx = this._obtenerAudio();
        if (!ctx) return;

        const tocar = () => {
            if (performance.now() - ahora > 300) return;   // si el navegador se demoró, no suena tarde
            const t0 = ctx.currentTime;
            [[880, 0], [1318.5, 0.09]].forEach(([frecuencia, retraso]) => {
                const osc  = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type            = 'sine';
                osc.frequency.value = frecuencia;
                gain.gain.setValueAtTime(0.0001, t0 + retraso);
                gain.gain.exponentialRampToValueAtTime(volumen, t0 + retraso + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.0001, t0 + retraso + 0.45);
                osc.connect(gain).connect(ctx.destination);
                osc.start(t0 + retraso);
                osc.stop(t0 + retraso + 0.5);
            });
        };

        if (ctx.state === 'running') tocar();
        else ctx.resume().then(tocar).catch(() => {});
    },

    _initCarruselFondo() {
        const base = window.location.pathname.includes('/pages/') ? '../resources/' : 'resources/';
        const imagenes = [
            `${base}taro.jpg`,
            `${base}cheese.jpg`,
            `${base}bun-bun.jpg`,
            `${base}hot-dog.jpg`,
            `${base}toast.jpg`,
            `${base}cheesecake.jpg`
        ];

        if (!imagenes.length) return;

        const contenedor = document.createElement('div');
        contenedor.className = 'bg-carrusel';

        const slides = imagenes.map((src, index) => {
            const slide = document.createElement('div');
            slide.className = 'bg-carrusel-slide' + (index === 0 ? ' activo' : '');
            slide.style.backgroundImage = `url('${src}')`;
            contenedor.appendChild(slide);
            return slide;
        });

        document.body.prepend(contenedor);

        let indiceActual = 0;
        setInterval(() => {
            slides[indiceActual].classList.remove('activo');
            indiceActual = (indiceActual + 1) % slides.length;
            slides[indiceActual].classList.add('activo');
        }, 5000);
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
