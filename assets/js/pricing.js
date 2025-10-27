/**
 * DevForge - Sistema de Preços e Orçamentos
 * Controla a tabela de preços, conversão de moedas e cálculo de orçamentos
 */

class PricingManager {
    constructor() {
        this.currency = 'BRL';
        this.exchangeRates = {
            'BRL': 1,
            'USD': 0.20,
            'EUR': 0.18,
            'GBP': 0.16
        };
        this.plans = {
            'basic': {
                name: 'Básico',
                price: { min: 1500, max: 3000 },
                features: [
                    'Até 5 páginas',
                    'Design responsivo',
                    'SEO básico',
                    'Formulário de contato',
                    'Suporte por email',
                    'Entrega em 15 dias'
                ],
                missing: ['Blog integrado', 'E-commerce', 'SEO avançado', 'Suporte prioritário']
            },
            'intermediate': {
                name: 'Intermediário',
                price: { min: 3000, max: 7000 },
                features: [
                    'Até 10 páginas',
                    'Design responsivo',
                    'SEO básico',
                    'Blog integrado',
                    'Formulários avançados',
                    'Integração com redes sociais',
                    'Suporte por email e chat',
                    'Entrega em 30 dias'
                ],
                missing: ['E-commerce', 'SEO avançado', 'Suporte prioritário']
            },
            'advanced': {
                name: 'Avançado',
                price: { min: 7000, max: 15000 },
                features: [
                    'Páginas ilimitadas',
                    'Design responsivo premium',
                    'SEO avançado',
                    'Blog integrado',
                    'Sistema de e-commerce',
                    'Integração com APIs',
                    'Painel administrativo',
                    'Suporte prioritário 24/7',
                    'Entrega em 45 dias'
                ],
                missing: []
            }
        };
        this.customizationOptions = {
            'pages': { base: 500, multiplier: 100 },
            'ecommerce': 2000,
            'seo': 1000,
            'blog': 800,
            'admin': 1500,
            'support': 500
        };
        this.init();
    }

    init() {
        this.setupCurrencySelector();
        this.renderPricingTable();
        this.setupCustomizationCalculator();
        this.setupEventListeners();
        this.loadSavedPreferences();
    }

    setupCurrencySelector() {
        const currencySelector = document.getElementById('currencySelector');
        if (currencySelector) {
            currencySelector.innerHTML = `
                <option value="BRL">BRL (R$)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
            `;
            currencySelector.value = this.currency;
            currencySelector.addEventListener('change', (e) => {
                this.currency = e.target.value;
                this.renderPricingTable();
                this.updateCustomizationCalculator();
                this.savePreferences();
            });
        }
    }

    renderPricingTable() {
        const pricingContainer = document.getElementById('pricingTable');
        if (!pricingContainer) return;

        pricingContainer.innerHTML = Object.keys(this.plans).map(planKey => {
            const plan = this.plans[planKey];
            const isFeatured = planKey === 'intermediate';
            const price = this.convertPrice(plan.price);
            
            return `
                <div class="col-lg-4 col-md-6 mb-4">
                    <div class="pricing-card ${isFeatured ? 'featured' : ''}">
                        <div class="pricing-header">
                            <h3 class="pricing-title">${plan.name}</h3>
                            <div class="pricing-price">
                                ${this.formatCurrency(price.min)} - ${this.formatCurrency(price.max)}
                            </div>
                            <div class="pricing-period">/ projeto único</div>
                        </div>
                        <ul class="pricing-features">
                            ${plan.features.map(feature => `
                                <li>
                                    <i class="fas fa-check text-success"></i>
                                    ${feature}
                                </li>
                            `).join('')}
                            ${plan.missing.map(feature => `
                                <li class="disabled">
                                    <i class="fas fa-times text-muted"></i>
                                    <span class="text-muted">${feature}</span>
                                </li>
                            `).join('')}
                        </ul>
                        <div class="text-center">
                            <button class="btn btn-primary btn-glow w-100" 
                                    onclick="pricingManager.selectPlan('${planKey}')">
                                Selecionar Plano
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    setupCustomizationCalculator() {
        const calculator = document.getElementById('customizationCalculator');
        if (!calculator) return;

        calculator.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h4 class="mb-0">Personalize seu Orçamento</h4>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">Número de Páginas</label>
                                <input type="range" class="form-range" id="pagesRange" 
                                       min="1" max="20" value="5">
                                <div class="d-flex justify-content-between">
                                    <small>1 página</small>
                                    <small id="pagesValue">5 páginas</small>
                                    <small>20+ páginas</small>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">Funcionalidades Adicionais</label>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="ecommerceCheck">
                                    <label class="form-check-label" for="ecommerceCheck">
                                        E-commerce (+${this.formatCurrency(this.convertPrice(this.customizationOptions.ecommerce))})
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="seoCheck">
                                    <label class="form-check-label" for="seoCheck">
                                        SEO Avançado (+${this.formatCurrency(this.convertPrice(this.customizationOptions.seo))})
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="blogCheck">
                                    <label class="form-check-label" for="blogCheck">
                                        Blog (+${this.formatCurrency(this.convertPrice(this.customizationOptions.blog))})
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="adminCheck">
                                    <label class="form-check-label" for="adminCheck">
                                        Painel Admin (+${this.formatCurrency(this.convertPrice(this.customizationOptions.admin))})
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="supportCheck">
                                    <label class="form-check-label" for="supportCheck">
                                        Suporte Premium (+${this.formatCurrency(this.convertPrice(this.customizationOptions.support))})
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="row mt-4">
                        <div class="col-12">
                            <div class="budget-summary card bg-light">
                                <div class="card-body">
                                    <h5 class="card-title">Resumo do Orçamento</h5>
                                    <div class="row">
                                        <div class="col-md-6">
                                            <p class="mb-1"><strong>Plano Base:</strong> <span id="basePlan">Intermediário</span></p>
                                            <p class="mb-1"><strong>Páginas:</strong> <span id="pagesCost">5</span></p>
                                            <p class="mb-1"><strong>Funcionalidades:</strong> <span id="featuresCost">0</span></p>
                                        </div>
                                        <div class="col-md-6 text-end">
                                            <h3 class="text-primary" id="totalBudget">${this.formatCurrency(this.convertPrice(3000))}</h3>
                                            <p class="text-muted">Valor estimado</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-center mt-4">
                        <button class="btn btn-primary btn-lg" onclick="pricingManager.requestCustomQuote()">
                            Solicitar Orçamento Personalizado
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.setupCalculatorEvents();
    }

    setupCalculatorEvents() {
        const pagesRange = document.getElementById('pagesRange');
        const pagesValue = document.getElementById('pagesValue');
        
        if (pagesRange && pagesValue) {
            pagesRange.addEventListener('input', (e) => {
                const value = e.target.value;
                pagesValue.textContent = `${value} página${value > 1 ? 's' : ''}`;
                this.updateCustomizationCalculator();
            });
        }

        const checkboxes = document.querySelectorAll('#customizationCalculator input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateCustomizationCalculator();
            });
        });
    }

    updateCustomizationCalculator() {
        const pages = parseInt(document.getElementById('pagesRange').value) || 5;
        const basePrice = this.plans.intermediate.price.min;
        
        // Calcula custo das páginas (primeira página inclusa, demais adicionais)
        const pagesCost = Math.max(0, pages - 1) * this.customizationOptions.pages.multiplier;
        
        // Calcula custo das funcionalidades adicionais
        let featuresCost = 0;
        const features = [
            { id: 'ecommerceCheck', cost: this.customizationOptions.ecommerce },
            { id: 'seoCheck', cost: this.customizationOptions.seo },
            { id: 'blogCheck', cost: this.customizationOptions.blog },
            { id: 'adminCheck', cost: this.customizationOptions.admin },
            { id: 'supportCheck', cost: this.customizationOptions.support }
        ];

        features.forEach(feature => {
            const checkbox = document.getElementById(feature.id);
            if (checkbox && checkbox.checked) {
                featuresCost += feature.cost;
            }
        });

        // Total estimado
        const total = basePrice + pagesCost + featuresCost;
        const convertedTotal = this.convertPrice(total);

        // Atualiza a interface
        const basePlanElement = document.getElementById('basePlan');
        const pagesCostElement = document.getElementById('pagesCost');
        const featuresCostElement = document.getElementById('featuresCost');
        const totalBudgetElement = document.getElementById('totalBudget');

        if (basePlanElement) basePlanElement.textContent = 'Intermediário';
        if (pagesCostElement) pagesCostElement.textContent = `${pages} páginas`;
        if (featuresCostElement) {
            const featureCount = features.filter(f => document.getElementById(f.id)?.checked).length;
            featuresCostElement.textContent = `${featureCount} funcionalidade${featureCount !== 1 ? 's' : ''}`;
        }
        if (totalBudgetElement) {
            totalBudgetElement.textContent = this.formatCurrency(convertedTotal);
        }
    }

    convertPrice(price) {
        if (typeof price === 'number') {
            return price * this.exchangeRates[this.currency];
        } else if (typeof price === 'object') {
            return {
                min: price.min * this.exchangeRates[this.currency],
                max: price.max * this.exchangeRates[this.currency]
            };
        }
        return price;
    }

    formatCurrency(amount) {
        const symbols = {
            'BRL': 'R$',
            'USD': '$',
            'EUR': '€',
            'GBP': '£'
        };

        const symbol = symbols[this.currency] || '';
        
        if (typeof amount === 'object') {
            return `${symbol}${amount.min.toLocaleString()} - ${symbol}${amount.max.toLocaleString()}`;
        }
        
        return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    selectPlan(planKey) {
        const plan = this.plans[planKey];
        const price = this.convertPrice(plan.price);
        
        // Animação de seleção
        const planElement = document.querySelector(`[onclick="pricingManager.selectPlan('${planKey}')"]`).closest('.pricing-card');
        planElement.classList.add('plan-selected');
        
        setTimeout(() => {
            planElement.classList.remove('plan-selected');
        }, 1000);

        // Mostra modal de confirmação
        this.showPlanModal(plan, price);
    }

    showPlanModal(plan, price) {
        const modalHTML = `
            <div class="modal fade" id="planModal" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Selecionar ${plan.name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="text-center mb-4">
                                <h4 class="text-primary">${this.formatCurrency(price)}</h4>
                                <p class="text-muted">Valor estimado para o projeto</p>
                            </div>
                            
                            <h6>Inclui:</h6>
                            <ul class="list-unstyled">
                                ${plan.features.map(feature => `
                                    <li class="mb-2">
                                        <i class="fas fa-check text-success me-2"></i>
                                        ${feature}
                                    </li>
                                `).join('')}
                            </ul>
                            
                            ${plan.missing.length > 0 ? `
                                <h6 class="mt-3">Não inclui:</h6>
                                <ul class="list-unstyled">
                                    ${plan.missing.map(feature => `
                                        <li class="mb-2">
                                            <i class="fas fa-times text-muted me-2"></i>
                                            <span class="text-muted">${feature}</span>
                                        </li>
                                    `).join('')}
                                </ul>
                            ` : ''}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <a href="contact.html?plan=${plan.name.toLowerCase()}" class="btn btn-primary">
                                Continuar com ${plan.name}
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove modal existente
        const existingModal = document.getElementById('planModal');
        if (existingModal) existingModal.remove();

        // Adiciona novo modal
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Mostra o modal
        const modal = new bootstrap.Modal(document.getElementById('planModal'));
        modal.show();
    }

    requestCustomQuote() {
        const pages = parseInt(document.getElementById('pagesRange').value) || 5;
        const selectedFeatures = [];
        const features = [
            { id: 'ecommerceCheck', name: 'E-commerce' },
            { id: 'seoCheck', name: 'SEO Avançado' },
            { id: 'blogCheck', name: 'Blog' },
            { id: 'adminCheck', name: 'Painel Administrativo' },
            { id: 'supportCheck', name: 'Suporte Premium' }
        ];

        features.forEach(feature => {
            const checkbox = document.getElementById(feature.id);
            if (checkbox && checkbox.checked) {
                selectedFeatures.push(feature.name);
            }
        });

        // Prepara dados para o formulário de contato
        const quoteData = {
            plan: 'Personalizado',
            pages: pages,
            features: selectedFeatures,
            estimatedBudget: document.getElementById('totalBudget').textContent
        };

        // Redireciona para a página de contato com os dados
        const queryString = new URLSearchParams(quoteData).toString();
        window.location.href = `contact.html?${queryString}`;
    }

    setupEventListeners() {
        // Atualiza orçamento quando a moeda muda
        document.addEventListener('currencyChanged', () => {
            this.renderPricingTable();
            this.updateCustomizationCalculator();
        });
    }

    loadSavedPreferences() {
        const savedCurrency = localStorage.getItem('devforge-currency');
        if (savedCurrency && this.exchangeRates[savedCurrency]) {
            this.currency = savedCurrency;
            const selector = document.getElementById('currencySelector');
            if (selector) selector.value = savedCurrency;
        }
    }

    savePreferences() {
        localStorage.setItem('devforge-currency', this.currency);
    }

    // Métodos públicos para atualização de preços
    updatePlanPrice(planKey, minPrice, maxPrice) {
        if (this.plans[planKey]) {
            this.plans[planKey].price = { min: minPrice, max: maxPrice };
            this.renderPricingTable();
        }
    }

    updateExchangeRate(currency, rate) {
        if (this.exchangeRates[currency] !== undefined) {
            this.exchangeRates[currency] = rate;
            this.renderPricingTable();
            this.updateCustomizationCalculator();
        }
    }

    getCurrentPrices() {
        return Object.keys(this.plans).reduce((acc, key) => {
            acc[key] = {
                ...this.plans[key],
                convertedPrice: this.convertPrice(this.plans[key].price)
            };
            return acc;
        }, {});
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.pricingManager = new PricingManager();
    
    // Adiciona estilos para animações de preços
    const style = document.createElement('style');
    style.textContent = `
        .plan-selected {
            animation: planSelectPulse 0.6s ease-in-out;
        }
        
        @keyframes planSelectPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        .budget-summary {
            border-left: 4px solid var(--primary-blue);
        }
        
        .form-range::-webkit-slider-thumb {
            background: var(--gradient-primary);
        }
        
        .form-range::-moz-range-thumb {
            background: var(--gradient-primary);
        }
    `;
    document.head.appendChild(style);
});

// Export para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PricingManager;
}