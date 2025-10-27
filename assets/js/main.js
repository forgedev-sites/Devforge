/**
 * DevForge - JavaScript Principal
 * Controla animações, interações e funcionalidades gerais do site
 */

class DevForgeApp {
    constructor() {
        this.isInitialized = false;
        this.scrollPosition = 0;
        this.animationElements = new Set();
        this.init();
    }

    init() {
        // Aguarda o DOM estar completamente carregado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }

    initialize() {
        if (this.isInitialized) return;
        
        this.setupScrollAnimations();
        this.setupNavigation();
        this.setupInteractiveElements();
        this.setupPerformanceOptimizations();
        this.setupErrorHandling();
        
        this.isInitialized = true;
        console.log('DevForge App inicializado com sucesso');
    }

    setupScrollAnimations() {
        // Configura observador de interseção para animações on scroll
        this.setupIntersectionObserver();
        
        // Animação de parallax
        this.setupParallaxEffects();
        
        // Header transparente no scroll
        this.setupHeaderScroll();
        
        // Atualiza indicador de progresso
        this.setupScrollProgress();
    }

    setupIntersectionObserver() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        this.intersectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.handleElementInViewport(entry.target);
                }
            });
        }, observerOptions);

        // Observa elementos com classe de animação
        const animatableElements = document.querySelectorAll(
            '.service-card, .feature-item, .testimonial-card, .pricing-card, .team-card, .scroll-reveal'
        );

        animatableElements.forEach(element => {
            this.intersectionObserver.observe(element);
            this.animationElements.add(element);
        });
    }

    handleElementInViewport(element) {
        element.classList.add('revealed');
        
        // Adiciona delay progressivo para elementos em sequência
        if (element.parentElement) {
            const siblings = Array.from(element.parentElement.children);
            const index = siblings.indexOf(element);
            element.style.animationDelay = `${index * 0.1}s`;
        }

        // Para de observar após a animação
        setTimeout(() => {
            this.intersectionObserver.unobserve(element);
        }, 1000);
    }

    setupParallaxEffects() {
        // Efeito parallax simples para elementos com data-parallax
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        if (parallaxElements.length > 0) {
            window.addEventListener('scroll', () => {
                const scrolled = window.pageYOffset;
                const rate = scrolled * -0.5;
                
                parallaxElements.forEach(element => {
                    const depth = element.dataset.parallaxDepth || 0.5;
                    const movement = rate * depth;
                    element.style.transform = `translateY(${movement}px)`;
                });
            });
        }
    }

    setupHeaderScroll() {
        const header = document.querySelector('.navbar');
        let lastScrollY = window.scrollY;
        
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            
            // Esconde/mostra header baseado na direção do scroll
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                header.classList.add('navbar-hidden');
            } else {
                header.classList.remove('navbar-hidden');
            }
            
            // Adiciona background quando scrolado
            if (currentScrollY > 50) {
                header.classList.add('navbar-scrolled');
            } else {
                header.classList.remove('navbar-scrolled');
            }
            
            lastScrollY = currentScrollY;
        });
    }

    setupScrollProgress() {
        // Cria indicador de progresso se não existir
        if (!document.querySelector('.scroll-progress')) {
            const progressBar = document.createElement('div');
            progressBar.className = 'scroll-progress';
            progressBar.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 0%;
                height: 3px;
                background: var(--gradient-primary);
                z-index: 10000;
                transition: width 0.1s ease;
            `;
            document.body.appendChild(progressBar);
        }

        window.addEventListener('scroll', () => {
            const winHeight = window.innerHeight;
            const docHeight = document.documentElement.scrollHeight;
            const scrollTop = window.pageYOffset;
            const progress = (scrollTop / (docHeight - winHeight)) * 100;
            
            const progressBar = document.querySelector('.scroll-progress');
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
        });
    }

    setupNavigation() {
        // Smooth scroll para links âncora
        this.setupSmoothScroll();
        
        // Menu mobile
        this.setupMobileMenu();
        
        // Links ativos baseado na seção visível
        this.setupActiveNavigation();
    }

    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const headerHeight = document.querySelector('.navbar').offsetHeight;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupMobileMenu() {
        const navbarToggler = document.querySelector('.navbar-toggler');
        const navbarCollapse = document.querySelector('.navbar-collapse');
        
        if (navbarToggler && navbarCollapse) {
            navbarToggler.addEventListener('click', () => {
                const isExpanded = navbarToggler.getAttribute('aria-expanded') === 'true';
                navbarToggler.setAttribute('aria-expanded', !isExpanded);
                navbarCollapse.classList.toggle('show');
            });

            // Fecha menu ao clicar em um link
            document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    if (navbarCollapse.classList.contains('show')) {
                        navbarToggler.click();
                    }
                });
            });
        }
    }

    setupActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
        
        const observerOptions = {
            root: null,
            rootMargin: '-20% 0px -80% 0px',
            threshold: 0
        };

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const currentId = entry.target.getAttribute('id');
                    
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${currentId}` || 
                            link.getAttribute('href').includes(currentId)) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, observerOptions);

        sections.forEach(section => sectionObserver.observe(section));
    }

    setupInteractiveElements() {
        // Efeitos hover em cards
        this.setupCardInteractions();
        
        // Tooltips customizados
        this.setupTooltips();
        
        // Contadores animados
        this.setupCounters();
        
        // Modal de vídeo
        this.setupVideoModal();
    }

    setupCardInteractions() {
        document.addEventListener('mousemove', (e) => {
            const cards = document.querySelectorAll('.service-card, .feature-item, .pricing-card');
            
            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                if (x > 0 && x < rect.width && y > 0 && y < rect.height) {
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    const angleY = (x - centerX) / 25;
                    const angleX = (centerY - y) / 25;
                    
                    card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg)`;
                }
            });
        });

        // Reseta transformação quando o mouse sai
        document.addEventListener('mouseleave', () => {
            const cards = document.querySelectorAll('.service-card, .feature-item, .pricing-card');
            cards.forEach(card => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
            });
        });
    }

    setupTooltips() {
        const tooltipElements = document.querySelectorAll('[data-bs-toggle="tooltip"]');
        
        if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
            tooltipElements.forEach(element => {
                new bootstrap.Tooltip(element);
            });
        } else {
            // Fallback para tooltips básicos
            tooltipElements.forEach(element => {
                element.addEventListener('mouseenter', this.showCustomTooltip);
                element.addEventListener('mouseleave', this.hideCustomTooltip);
            });
        }
    }

    showCustomTooltip(e) {
        const tooltipText = this.getAttribute('title') || this.dataset.originalTitle;
        if (!tooltipText) return;
        
        const tooltip = document.createElement('div');
        tooltip.className = 'custom-tooltip';
        tooltip.textContent = tooltipText;
        tooltip.style.cssText = `
            position: fixed;
            background: var(--card-bg);
            color: var(--text-primary);
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 14px;
            box-shadow: var(--shadow);
            border: 1px solid var(--border-color);
            z-index: 9999;
            max-width: 200px;
            word-wrap: break-word;
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = this.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
        tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
        
        this.currentTooltip = tooltip;
        this.removeAttribute('title');
    }

    hideCustomTooltip() {
        if (this.currentTooltip) {
            this.currentTooltip.remove();
            this.currentTooltip = null;
        }
    }

    setupCounters() {
        const counterElements = document.querySelectorAll('[data-counter]');
        
        if (counterElements.length > 0) {
            const counterObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            counterElements.forEach(element => counterObserver.observe(element));
        }
    }

    animateCounter(element) {
        const target = parseInt(element.dataset.counter);
        const duration = parseInt(element.dataset.duration) || 2000;
        const step = target / (duration / 16); // 60fps
        let current = 0;
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current).toLocaleString();
        }, 16);
    }

    setupVideoModal() {
        const videoButtons = document.querySelectorAll('[data-video]');
        
        videoButtons.forEach(button => {
            button.addEventListener('click', () => {
                const videoUrl = button.dataset.video;
                this.openVideoModal(videoUrl);
            });
        });
    }

    openVideoModal(videoUrl) {
        const modal = document.createElement('div');
        modal.className = 'video-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;
        
        const video = document.createElement('iframe');
        video.src = videoUrl;
        video.style.cssText = `
            width: 80%;
            height: 80%;
            border: none;
            border-radius: 12px;
        `;
        video.allow = 'autoplay; encrypted-media';
        video.allowFullscreen = true;
        
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '&times;';
        closeBtn.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            background: none;
            border: none;
            color: white;
            font-size: 30px;
            cursor: pointer;
            z-index: 10001;
        `;
        closeBtn.addEventListener('click', () => modal.remove());
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
        
        modal.appendChild(video);
        modal.appendChild(closeBtn);
        document.body.appendChild(modal);
    }

    setupPerformanceOptimizations() {
        // Lazy loading para imagens
        this.setupLazyLoading();
        
        // Debounce para eventos de resize
        this.setupResizeHandler();
        
        // Prefetch para links importantes
        this.setupPrefetch();
    }

    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        } else {
            // Fallback para browsers antigos
            document.querySelectorAll('img[data-src]').forEach(img => {
                img.src = img.dataset.src;
            });
        }
    }

    setupResizeHandler() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                window.dispatchEvent(new CustomEvent('optimizedResize'));
            }, 250);
        });
    }

    setupPrefetch() {
        const importantLinks = document.querySelectorAll('a[href^="/"], a[href^="./"]');
        importantLinks.forEach(link => {
            link.addEventListener('mouseenter', () => {
                const link = document.createElement('link');
                link.rel = 'prefetch';
                link.href = this.href;
                document.head.appendChild(link);
            }, { once: true });
        });
    }

    setupErrorHandling() {
        // Captura erros não tratados
        window.addEventListener('error', (e) => {
            console.error('Erro capturado:', e.error);
            // Aqui você poderia enviar para um serviço de tracking
        });

        // Captura promises rejeitadas
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Promise rejeitada:', e.reason);
            e.preventDefault();
        });
    }

    // Métodos públicos
    refreshAnimations() {
        this.animationElements.forEach(element => {
            element.classList.remove('revealed');
            this.intersectionObserver.observe(element);
        });
    }

    destroy() {
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
        }
        
        // Remove event listeners
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('resize', this.handleResize);
        
        this.isInitialized = false;
    }
}

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', () => {
    window.devForgeApp = new DevForgeApp();
    
    // Adiciona estilos para funcionalidades JS
    const styles = `
        .navbar-hidden {
            transform: translateY(-100%);
        }
        
        .navbar-scrolled {
            background: rgba(15, 23, 42, 0.95) !important;
            backdrop-filter: blur(20px);
        }
        
        .scroll-reveal {
            opacity: 0;
            transform: translateY(30px);
            transition: all 0.6s ease-out;
        }
        
        .scroll-reveal.revealed {
            opacity: 1;
            transform: translateY(0);
        }
        
        .lazy {
            opacity: 0;
            transition: opacity 0.3s;
        }
        
        .lazy-loaded {
            opacity: 1;
        }
        
        @media (prefers-reduced-motion: reduce) {
            .scroll-reveal {
                transition: none;
                opacity: 1;
                transform: none;
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
});

// Polyfills para funcionalidades modernas
if (!Element.prototype.closest) {
    Element.prototype.closest = function(s) {
        var el = this;
        do {
            if (el.matches(s)) return el;
            el = el.parentElement || el.parentNode;
        } while (el !== null && el.nodeType === 1);
        return null;
    };
}

if (!Element.prototype.matches) {
    Element.prototype.matches = 
        Element.prototype.matchesSelector || 
        Element.prototype.mozMatchesSelector ||
        Element.prototype.msMatchesSelector || 
        Element.prototype.oMatchesSelector || 
        Element.prototype.webkitMatchesSelector ||
        function(s) {
            var matches = (this.document || this.ownerDocument).querySelectorAll(s),
                i = matches.length;
            while (--i >= 0 && matches.item(i) !== this) {}
            return i > -1;
        };
}

// Export para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DevForgeApp;
}