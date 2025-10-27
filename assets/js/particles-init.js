/**
 * DevForge - Configuração de Partículas
 * Inicializa e controla efeitos de partículas usando particles.js
 * Inclui fallback CSS quando JavaScript está desabilitado
 */

class ParticlesManager {
    constructor() {
        this.particlesEnabled = true;
        this.particlesInstance = null;
        this.toggleElement = document.getElementById('toggleParticles');
        this.init();
    }

    init() {
        this.loadPreferences();
        this.setupEventListeners();
        
        if (this.particlesEnabled && typeof particlesJS !== 'undefined') {
            this.initParticles();
        } else {
            this.initFallback();
        }
    }

    loadPreferences() {
        const saved = localStorage.getItem('devforge-particles');
        this.particlesEnabled = saved !== null ? JSON.parse(saved) : true;
        
        if (this.toggleElement) {
            this.toggleElement.checked = this.particlesEnabled;
        }
    }

    setupEventListeners() {
        // Switch do painel de configurações
        if (this.toggleElement) {
            this.toggleElement.addEventListener('change', (e) => {
                this.particlesEnabled = e.target.checked;
                this.toggleParticles();
                this.savePreferences();
            });
        }

        // Reinicia partículas quando o tema muda
        window.addEventListener('themeChanged', () => {
            if (this.particlesEnabled) {
                setTimeout(() => this.updateParticlesColors(), 100);
            }
        });

        // Otimização de performance - pausa partículas quando não visíveis
        this.setupVisibilityHandler();
    }

    setupVisibilityHandler() {
        let hidden, visibilityChange;
        
        if (typeof document.hidden !== "undefined") {
            hidden = "hidden";
            visibilityChange = "visibilitychange";
        } else if (typeof document.msHidden !== "undefined") {
            hidden = "msHidden";
            visibilityChange = "msvisibilitychange";
        } else if (typeof document.webkitHidden !== "undefined") {
            hidden = "webkitHidden";
            visibilityChange = "webkitvisibilitychange";
        }

        if (typeof document.addEventListener !== "undefined" && hidden) {
            document.addEventListener(visibilityChange, () => {
                if (document[hidden]) {
                    this.pauseParticles();
                } else {
                    this.resumeParticles();
                }
            }, false);
        }
    }

    initParticles() {
        if (typeof particlesJS === 'undefined') {
            console.warn('particles.js não carregado. Usando fallback CSS.');
            this.initFallback();
            return;
        }

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        
        particlesJS('particles-js', {
            particles: {
                number: {
                    value: 80,
                    density: {
                        enable: true,
                        value_area: 800
                    }
                },
                color: {
                    value: isDark ? '#0ea5ff' : '#7c3aed'
                },
                shape: {
                    type: 'circle',
                    stroke: {
                        width: 0,
                        color: '#000000'
                    },
                    polygon: {
                        nb_sides: 5
                    }
                },
                opacity: {
                    value: 0.5,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 1,
                        opacity_min: 0.1,
                        sync: false
                    }
                },
                size: {
                    value: 3,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 2,
                        size_min: 0.1,
                        sync: false
                    }
                },
                line_linked: {
                    enable: true,
                    distance: 150,
                    color: isDark ? '#0ea5ff' : '#7c3aed',
                    opacity: 0.4,
                    width: 1
                },
                move: {
                    enable: true,
                    speed: 2,
                    direction: 'none',
                    random: true,
                    straight: false,
                    out_mode: 'out',
                    bounce: false,
                    attract: {
                        enable: false,
                        rotateX: 600,
                        rotateY: 1200
                    }
                }
            },
            interactivity: {
                detect_on: 'canvas',
                events: {
                    onhover: {
                        enable: true,
                        mode: 'grab'
                    },
                    onclick: {
                        enable: true,
                        mode: 'push'
                    },
                    resize: true
                },
                modes: {
                    grab: {
                        distance: 200,
                        line_linked: {
                            opacity: 1
                        }
                    },
                    push: {
                        particles_nb: 4
                    }
                }
            },
            retina_detect: true
        });

        // Guarda a referência da instância
        this.particlesInstance = window.pJSDom && window.pJSDom[0] && window.pJSDom[0].pJS;
    }

    initFallback() {
        const particlesContainer = document.getElementById('particles-js');
        if (!particlesContainer) return;

        // Remove canvas existente
        const canvas = particlesContainer.querySelector('canvas');
        if (canvas) canvas.remove();

        // Adiciona partículas CSS como fallback
        particlesContainer.classList.add('css-particles');
        
        // Cria partículas CSS
        this.createCssParticles(particlesContainer);
    }

    createCssParticles(container) {
        // Limpa partículas existentes
        const existingParticles = container.querySelectorAll('.css-particle');
        existingParticles.forEach(particle => particle.remove());

        // Cria novas partículas
        const particleCount = 30;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'css-particle';
            
            // Posição e tamanho aleatórios
            const size = Math.random() * 4 + 1;
            const left = Math.random() * 100;
            const top = Math.random() * 100;
            const delay = Math.random() * 20;
            
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${left}vw`;
            particle.style.top = `${top}vh`;
            particle.style.animationDelay = `${delay}s`;
            
            container.appendChild(particle);
        }
    }

    toggleParticles() {
        const particlesContainer = document.getElementById('particles-js');
        if (!particlesContainer) return;

        if (this.particlesEnabled) {
            particlesContainer.style.display = 'block';
            if (typeof particlesJS !== 'undefined') {
                this.initParticles();
            } else {
                this.initFallback();
            }
        } else {
            particlesContainer.style.display = 'none';
            // Limpa partículas
            if (this.particlesInstance) {
                this.particlesInstance.fn.vendors.destroypJS();
                this.particlesInstance = null;
            }
            // Remove partículas CSS
            const cssParticles = particlesContainer.querySelectorAll('.css-particle');
            cssParticles.forEach(particle => particle.remove());
            particlesContainer.classList.remove('css-particles');
        }
    }

    updateParticlesColors() {
        if (!this.particlesInstance || !this.particlesEnabled) return;

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const newColor = isDark ? '#0ea5ff' : '#7c3aed';

        // Atualiza cores das partículas
        this.particlesInstance.particles.color.value = newColor;
        this.particlesInstance.particles.line_linked.color = newColor;
        
        // Refresh das partículas
        this.particlesInstance.fn.particlesRefresh();
    }

    pauseParticles() {
        if (this.particlesInstance && this.particlesEnabled) {
            this.particlesInstance.fn.particlesPause();
        }
    }

    resumeParticles() {
        if (this.particlesInstance && this.particlesEnabled) {
            this.particlesInstance.fn.particlesPlay();
        }
    }

    savePreferences() {
        localStorage.setItem('devforge-particles', JSON.stringify(this.particlesEnabled));
    }

    // Métodos públicos
    enable() {
        this.particlesEnabled = true;
        this.toggleParticles();
        this.savePreferences();
    }

    disable() {
        this.particlesEnabled = false;
        this.toggleParticles();
        this.savePreferences();
    }

    isEnabled() {
        return this.particlesEnabled;
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Aguarda o carregamento do particles.js se estiver disponível
    if (typeof particlesJS !== 'undefined') {
        window.particlesManager = new ParticlesManager();
    } else {
        // Tenta carregar particles.js dinamicamente
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/particles.js@2.0.0/particles.min.js';
        script.onload = () => {
            window.particlesManager = new ParticlesManager();
        };
        script.onerror = () => {
            console.warn('Falha ao carregar particles.js. Usando fallback CSS.');
            window.particlesManager = new ParticlesManager();
        };
        document.head.appendChild(script);
    }
});

// Fallback imediato se particles.js não carregar em 3 segundos
setTimeout(() => {
    if (!window.particlesManager && document.getElementById('particles-js')) {
        console.warn('particles.js não carregou a tempo. Iniciando fallback CSS.');
        const manager = new ParticlesManager();
        manager.initFallback();
        window.particlesManager = manager;
    }
}, 3000);

// Export para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParticlesManager;
}