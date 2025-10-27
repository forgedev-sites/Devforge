/**
 * DevForge - Painel de Configurações
 * Controla o painel flutuante de configurações e preferências do usuário
 */

class ConfigPanel {
    constructor() {
        this.panel = document.getElementById('configPanel');
        this.toggleBtn = document.getElementById('configToggle');
        this.isOpen = false;
        this.preferences = {
            particles: true,
            codeEffects: true,
            animations: true,
            theme: 'light'
        };
        this.init();
    }

    init() {
        this.loadPreferences();
        this.setupEventListeners();
        this.applyPreferences();
        this.setupAccessibility();
    }

    loadPreferences() {
        const saved = localStorage.getItem('devforge-preferences');
        if (saved) {
            this.preferences = { ...this.preferences, ...JSON.parse(saved) };
        }

        // Atualiza os switches
        this.updateSwitches();
    }

    setupEventListeners() {
        // Toggle do painel
        if (this.toggleBtn) {
            this.toggleBtn.addEventListener('click', () => this.togglePanel());
        }

        // Switches de configuração
        const switches = [
            { id: 'toggleParticles', key: 'particles' },
            { id: 'toggleCodeEffects', key: 'codeEffects' },
            { id: 'toggleAnimations', key: 'animations' },
            { id: 'toggleTheme', key: 'theme' }
        ];

        switches.forEach(({ id, key }) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', (e) => {
                    this.handlePreferenceChange(key, e.target.checked);
                });
            }
        });

        // Fechar painel ao clicar fora
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.panel.contains(e.target) && e.target !== this.toggleBtn) {
                this.closePanel();
            }
        });

        // Tecla Escape para fechar
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closePanel();
            }
        });
    }

    setupAccessibility() {
        if (this.toggleBtn) {
            this.toggleBtn.setAttribute('aria-label', 'Abrir painel de configurações');
            this.toggleBtn.setAttribute('aria-expanded', 'false');
            this.toggleBtn.setAttribute('role', 'button');
        }

        this.panel.setAttribute('aria-hidden', 'true');
        this.panel.setAttribute('role', 'dialog');
        this.panel.setAttribute('aria-label', 'Painel de Configurações');
    }

    togglePanel() {
        if (this.isOpen) {
            this.closePanel();
        } else {
            this.openPanel();
        }
    }

    openPanel() {
        this.panel.classList.add('open');
        this.isOpen = true;
        
        // Atualiza atributos de acessibilidade
        this.toggleBtn.setAttribute('aria-expanded', 'true');
        this.panel.setAttribute('aria-hidden', 'false');
        
        // Foco no primeiro elemento interativo
        const firstSwitch = this.panel.querySelector('input[type="checkbox"]');
        if (firstSwitch) {
            setTimeout(() => firstSwitch.focus(), 100);
        }

        // Animação de entrada
        this.animateOpen();
    }

    closePanel() {
        this.panel.classList.remove('open');
        this.isOpen = false;
        
        // Atualiza atributos de acessibilidade
        this.toggleBtn.setAttribute('aria-expanded', 'false');
        this.panel.setAttribute('aria-hidden', 'true');
        
        // Devolve foco para o botão toggle
        this.toggleBtn.focus();

        // Animação de saída
        this.animateClose();
    }

    animateOpen() {
        this.panel.style.transform = 'translateX(0)';
        this.panel.style.opacity = '1';
    }

    animateClose() {
        this.panel.style.transform = 'translateX(100%)';
        this.panel.style.opacity = '0';
    }

    handlePreferenceChange(key, value) {
        // Tratamento especial para o tema
        if (key === 'theme') {
            this.handleThemeChange(value);
            return;
        }

        this.preferences[key] = value;
        this.savePreferences();
        this.applyPreference(key, value);
    }

    handleThemeChange(isDark) {
        if (window.themeManager) {
            window.themeManager.setTheme(isDark ? 'dark' : 'light');
        }
        this.preferences.theme = isDark ? 'dark' : 'light';
        this.savePreferences();
    }

    applyPreference(key, value) {
        switch (key) {
            case 'particles':
                this.toggleParticles(value);
                break;
            case 'codeEffects':
                this.toggleCodeEffects(value);
                break;
            case 'animations':
                this.toggleAnimations(value);
                break;
        }
    }

    toggleParticles(enabled) {
        if (window.particlesManager) {
            if (enabled) {
                window.particlesManager.enable();
            } else {
                window.particlesManager.disable();
            }
        }
    }

    toggleCodeEffects(enabled) {
        const codeElements = document.querySelectorAll('.code-line, .matrix-char');
        
        if (enabled) {
            document.body.classList.remove('code-effects-disabled');
            this.startCodeEffects();
        } else {
            document.body.classList.add('code-effects-disabled');
            this.stopCodeEffects();
        }

        // Dispara evento customizado
        window.dispatchEvent(new CustomEvent('codeEffectsChanged', {
            detail: { enabled }
        }));
    }

    toggleAnimations(enabled) {
        if (enabled) {
            document.body.classList.remove('animations-disabled');
            this.enableAnimations();
        } else {
            document.body.classList.add('animations-disabled');
            this.disableAnimations();
        }

        // Dispara evento customizado
        window.dispatchEvent(new CustomEvent('animationsChanged', {
            detail: { enabled }
        }));
    }

    startCodeEffects() {
        const codeBg = document.querySelector('.code-flying-bg');
        if (!codeBg) return;

        // Limpa código existente
        codeBg.innerHTML = '';

        // Cria linhas de código voando
        const codeLines = [
            'function developFuture() {',
            '  return innovation + creativity;',
            '}',
            'const devForge = new DigitalAgency();',
            'devForge.createAmazingWebsites();',
            '<!-- HTML5 Futurista -->',
            '@mixin gradient-text($colors)',
            'console.log("Hello Future!");',
            'def artificial_intelligence:',
            '    return machine_learning()',
            '// Blockchain Integration',
            'async function loadFuture() {',
            '  await technologies.ready();',
            '}'
        ];

        codeLines.forEach((line, index) => {
            const codeElement = document.createElement('div');
            codeElement.className = 'code-line';
            codeElement.textContent = line;
            codeElement.style.top = `${Math.random() * 100}%`;
            codeElement.style.animationDelay = `${Math.random() * 20}s`;
            codeBg.appendChild(codeElement);
        });
    }

    stopCodeEffects() {
        const codeBg = document.querySelector('.code-flying-bg');
        if (codeBg) {
            codeBg.innerHTML = '';
        }
    }

    enableAnimations() {
        // Remove a classe que desabilita animações
        document.body.classList.remove('reduced-motion');
        
        // Reativa animações CSS
        const style = document.createElement('style');
        style.id = 'animations-style';
        style.textContent = `
            * {
                animation-play-state: running !important;
                transition: all 0.3s ease !important;
            }
        `;
        document.head.appendChild(style);
    }

    disableAnimations() {
        // Adiciona classe para reduzir movimento
        document.body.classList.add('reduced-motion');
        
        // Remove estilo de animações se existir
        const existingStyle = document.getElementById('animations-style');
        if (existingStyle) {
            existingStyle.remove();
        }
    }

    applyPreferences() {
        Object.keys(this.preferences).forEach(key => {
            this.applyPreference(key, this.preferences[key]);
        });
    }

    updateSwitches() {
        const switches = {
            'toggleParticles': this.preferences.particles,
            'toggleCodeEffects': this.preferences.codeEffects,
            'toggleAnimations': this.preferences.animations,
            'toggleTheme': this.preferences.theme === 'dark'
        };

        Object.keys(switches).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.checked = switches[id];
            }
        });
    }

    savePreferences() {
        localStorage.setItem('devforge-preferences', JSON.stringify(this.preferences));
    }

    // Métodos públicos
    getPreference(key) {
        return this.preferences[key];
    }

    setPreference(key, value) {
        if (key in this.preferences) {
            this.preferences[key] = value;
            this.savePreferences();
            this.applyPreference(key, value);
            this.updateSwitches();
        }
    }

    resetPreferences() {
        this.preferences = {
            particles: true,
            codeEffects: true,
            animations: true,
            theme: 'light'
        };
        this.savePreferences();
        this.applyPreferences();
        this.updateSwitches();
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.configPanel = new ConfigPanel();

    // Adiciona estilos para estados desabilitados
    const style = document.createElement('style');
    style.textContent = `
        .code-effects-disabled .code-flying-bg {
            display: none !important;
        }
        
        .animations-disabled * {
            animation: none !important;
            transition: none !important;
        }
        
        .reduced-motion * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
        
        /* Melhoria de acessibilidade para foco */
        .config-toggle:focus {
            outline: 2px solid var(--primary-blue);
            outline-offset: 2px;
        }
        
        .config-content input:focus {
            box-shadow: 0 0 0 2px var(--primary-blue);
        }
    `;
    document.head.appendChild(style);
});

// Detecta prefers-reduced-motion do sistema
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('reduced-motion');
}

// Export para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConfigPanel;
}