/**
 * DevForge - Toggle de Tema Claro/Escuro
 * Controla a alternância entre temas e persiste preferências no localStorage
 */

class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.themeToggle = document.getElementById('themeToggle');
        this.toggleSwitch = document.getElementById('toggleTheme');
        this.init();
    }

    init() {
        // Carrega tema salvo ou detecta preferência do sistema
        this.loadTheme();
        this.setupEventListeners();
        this.applyTheme();
    }

    loadTheme() {
        // Tenta carregar do localStorage
        const savedTheme = localStorage.getItem('devforge-theme');
        
        if (savedTheme) {
            this.currentTheme = savedTheme;
        } else {
            // Detecta preferência do sistema
            this.currentTheme = this.detectSystemTheme();
        }

        // Atualiza o switch do painel de configurações
        if (this.toggleSwitch) {
            this.toggleSwitch.checked = this.currentTheme === 'dark';
        }
    }

    detectSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    setupEventListeners() {
        // Botão de toggle na navbar
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Switch no painel de configurações
        if (this.toggleSwitch) {
            this.toggleSwitch.addEventListener('change', (e) => {
                this.currentTheme = e.target.checked ? 'dark' : 'light';
                this.applyTheme();
                this.saveTheme();
            });
        }

        // Escuta mudanças no tema do sistema
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                // Só aplica se não houver tema salvo
                if (!localStorage.getItem('devforge-theme')) {
                    this.currentTheme = e.matches ? 'dark' : 'light';
                    this.applyTheme();
                }
            });
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveTheme();
        this.updateToggleButton();

        // Atualiza o switch do painel se existir
        if (this.toggleSwitch) {
            this.toggleSwitch.checked = this.currentTheme === 'dark';
        }
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        // Adiciona transição suave
        document.documentElement.style.transition = 'all 0.3s ease';
        
        // Atualiza meta tag para theme-color
        this.updateThemeMeta();
        
        // Dispara evento customizado
        window.dispatchEvent(new CustomEvent('themeChanged', {
            detail: { theme: this.currentTheme }
        }));
    }

    updateThemeMeta() {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        const color = this.currentTheme === 'dark' ? '#0f172a' : '#ffffff';
        
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        
        metaThemeColor.content = color;
    }

    updateToggleButton() {
        if (this.themeToggle) {
            const icon = this.themeToggle.querySelector('i');
            if (icon) {
                icon.className = this.currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
            
            // Efeito visual no botão
            this.themeToggle.classList.add('theme-changing');
            setTimeout(() => {
                this.themeToggle.classList.remove('theme-changing');
            }, 300);
        }
    }

    saveTheme() {
        localStorage.setItem('devforge-theme', this.currentTheme);
    }

    getCurrentTheme() {
        return this.currentTheme;
    }

    setTheme(theme) {
        if (['light', 'dark'].includes(theme)) {
            this.currentTheme = theme;
            this.applyTheme();
            this.saveTheme();
            this.updateToggleButton();
        }
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
    
    // Adiciona estilos para a transição de tema
    const style = document.createElement('style');
    style.textContent = `
        .theme-changing {
            animation: themeChangePulse 0.3s ease-in-out;
        }
        
        @keyframes themeChangePulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        /* Transição suave para elementos específicos */
        .navbar,
        .service-card,
        .feature-item,
        .testimonial-card,
        .pricing-card,
        .team-card,
        .form-control,
        .btn {
            transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease;
        }
    `;
    document.head.appendChild(style);
});

// Export para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}