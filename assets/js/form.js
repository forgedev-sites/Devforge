/**
 * DevForge - Sistema de Formulários
 * Controla validação, envio e interações dos formulários de contato
 */

class FormManager {
    constructor() {
        this.forms = new Map();
        this.isSubmitting = false;
        this.init();
    }

    init() {
        this.setupContactForm();
        this.setupNewsletterForm();
        this.setupQuoteForm();
        this.loadFormDataFromURL();
    }

    setupContactForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;

        this.forms.set('contact', {
            element: contactForm,
            validator: new ContactFormValidator(contactForm),
            handler: new ContactFormHandler(contactForm)
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleFormSubmit('contact');
        });

        // Validação em tempo real
        this.setupRealTimeValidation(contactForm);
    }

    setupNewsletterForm() {
        const newsletterForm = document.getElementById('newsletterForm');
        if (!newsletterForm) return;

        this.forms.set('newsletter', {
            element: newsletterForm,
            validator: new NewsletterFormValidator(newsletterForm),
            handler: new NewsletterFormHandler(newsletterForm)
        });

        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleFormSubmit('newsletter');
        });
    }

    setupQuoteForm() {
        const quoteForm = document.getElementById('quoteForm');
        if (!quoteForm) return;

        this.forms.set('quote', {
            element: quoteForm,
            validator: new QuoteFormValidator(quoteForm),
            handler: new QuoteFormHandler(quoteForm)
        });

        quoteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleFormSubmit('quote');
        });
    }

    setupRealTimeValidation(form) {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });

            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    }

    async handleFormSubmit(formName) {
        if (this.isSubmitting) return;

        const formData = this.forms.get(formName);
        if (!formData) return;

        const { element, validator, handler } = formData;

        // Validação completa do formulário
        if (!validator.validate()) {
            this.showFormError(element, 'Por favor, corrija os erros destacados antes de enviar.');
            return;
        }

        this.isSubmitting = true;
        this.setFormState(element, 'loading');

        try {
            const formData = new FormData(element);
            const result = await handler.submit(formData);

            if (result.success) {
                this.setFormState(element, 'success');
                this.showSuccessMessage(element, result.message);
                element.reset();
                
                // Limpa erros
                this.clearAllErrors(element);
            } else {
                throw new Error(result.message || 'Erro ao enviar formulário');
            }
        } catch (error) {
            console.error('Erro no envio do formulário:', error);
            this.setFormState(element, 'error');
            this.showFormError(element, error.message);
        } finally {
            this.isSubmitting = false;
            setTimeout(() => {
                this.setFormState(element, 'idle');
            }, 3000);
        }
    }

    validateField(field) {
        const form = field.closest('form');
        const formName = this.getFormName(form);
        const formData = this.forms.get(formName);
        
        if (!formData) return;

        const error = formData.validator.validateField(field);
        
        if (error) {
            this.showFieldError(field, error);
        } else {
            this.clearFieldError(field);
        }
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        
        field.classList.add('is-invalid');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
        
        // Adiciona aria-invalid para acessibilidade
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', `${field.id}-error`);
        errorDiv.id = `${field.id}-error`;
    }

    clearFieldError(field) {
        field.classList.remove('is-invalid');
        
        const existingError = field.parentNode.querySelector('.invalid-feedback');
        if (existingError) {
            existingError.remove();
        }
        
        // Remove aria-invalid
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
    }

    clearAllErrors(form) {
        const fields = form.querySelectorAll('.is-invalid');
        fields.forEach(field => this.clearFieldError(field));
        
        const formErrors = form.querySelector('.form-error-message');
        if (formErrors) {
            formErrors.remove();
        }
    }

    showFormError(form, message) {
        this.clearFormError(form);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-error mt-3 form-error-message';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle me-2"></i>
            ${message}
        `;
        
        form.appendChild(errorDiv);
        
        // Scroll para o erro
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    showSuccessMessage(form, message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'alert alert-success mt-3 form-success-message';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle me-2"></i>
            ${message}
        `;
        
        form.appendChild(successDiv);
        
        // Scroll para a mensagem de sucesso
        successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Remove após 5 segundos
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }

    clearFormError(form) {
        const existingError = form.querySelector('.form-error-message');
        if (existingError) {
            existingError.remove();
        }
    }

    setFormState(form, state) {
        const submitButton = form.querySelector('button[type="submit"]');
        if (!submitButton) return;

        // Remove estados anteriores
        submitButton.classList.remove('btn-loading', 'btn-success', 'btn-error');
        submitButton.disabled = false;

        switch (state) {
            case 'loading':
                submitButton.classList.add('btn-loading');
                submitButton.disabled = true;
                submitButton.innerHTML = `
                    <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                    Enviando...
                `;
                break;
                
            case 'success':
                submitButton.classList.add('btn-success');
                submitButton.innerHTML = `
                    <i class="fas fa-check me-2"></i>
                    Enviado com Sucesso!
                `;
                break;
                
            case 'error':
                submitButton.classList.add('btn-error');
                submitButton.innerHTML = `
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Erro ao Enviar
                `;
                break;
                
            case 'idle':
                submitButton.innerHTML = `
                    <i class="fas fa-paper-plane me-2"></i>
                    Enviar Mensagem
                `;
                break;
        }
    }

    getFormName(form) {
        if (form.id.includes('contact')) return 'contact';
        if (form.id.includes('newsletter')) return 'newsletter';
        if (form.id.includes('quote')) return 'quote';
        return 'contact';
    }

    loadFormDataFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const plan = urlParams.get('plan');
        const pages = urlParams.get('pages');
        const features = urlParams.get('features');
        const budget = urlParams.get('estimatedBudget');

        if (plan) {
            const planField = document.getElementById('projectType');
            if (planField) planField.value = plan;
        }

        if (pages) {
            const pagesField = document.getElementById('projectPages');
            if (pagesField) pagesField.value = pages;
        }

        if (features) {
            const featuresField = document.getElementById('projectFeatures');
            if (featuresField) featuresField.value = features.split(',').join(', ');
        }

        if (budget) {
            const budgetField = document.getElementById('projectBudget');
            if (budgetField) budgetField.value = budget;
        }
    }

    // Métodos públicos
    validateForm(formName) {
        const formData = this.forms.get(formName);
        return formData ? formData.validator.validate() : false;
    }

    getFormData(formName) {
        const formData = this.forms.get(formName);
        if (!formData) return null;

        const data = {};
        const formElements = formData.element.elements;
        
        for (let element of formElements) {
            if (element.name) {
                if (element.type === 'checkbox') {
                    data[element.name] = element.checked;
                } else if (element.type === 'radio') {
                    if (element.checked) {
                        data[element.name] = element.value;
                    }
                } else {
                    data[element.name] = element.value;
                }
            }
        }
        
        return data;
    }

    resetForm(formName) {
        const formData = this.forms.get(formName);
        if (formData) {
            formData.element.reset();
            this.clearAllErrors(formData.element);
            this.setFormState(formData.element, 'idle');
        }
    }
}

// Validadores Específicos
class ContactFormValidator {
    constructor(form) {
        this.form = form;
        this.rules = {
            name: { required: true, minLength: 2, maxLength: 100 },
            email: { required: true, email: true },
            phone: { required: false, phone: true },
            company: { required: false, maxLength: 200 },
            subject: { required: true, minLength: 5, maxLength: 200 },
            message: { required: true, minLength: 10, maxLength: 2000 },
            budget: { required: false, numeric: true }
        };
    }

    validate() {
        let isValid = true;
        const fields = this.form.elements;

        for (let field of fields) {
            if (field.name && this.rules[field.name]) {
                const error = this.validateField(field);
                if (error) {
                    isValid = false;
                }
            }
        }

        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        const rules = this.rules[field.name];
        
        if (!rules) return null;

        // Validação de campo obrigatório
        if (rules.required && !value) {
            return 'Este campo é obrigatório.';
        }

        if (!value && !rules.required) {
            return null; // Campo não obrigatório e vazio
        }

        // Validação de comprimento mínimo
        if (rules.minLength && value.length < rules.minLength) {
            return `Mínimo de ${rules.minLength} caracteres necessários.`;
        }

        // Validação de comprimento máximo
        if (rules.maxLength && value.length > rules.maxLength) {
            return `Máximo de ${rules.maxLength} caracteres permitidos.`;
        }

        // Validação de email
        if (rules.email && !this.isValidEmail(value)) {
            return 'Por favor, insira um email válido.';
        }

        // Validação de telefone
        if (rules.phone && value && !this.isValidPhone(value)) {
            return 'Por favor, insira um telefone válido.';
        }

        // Validação numérica
        if (rules.numeric && value && !this.isValidNumber(value)) {
            return 'Por favor, insira um valor numérico válido.';
        }

        return null;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    isValidNumber(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    }
}

class NewsletterFormValidator extends ContactFormValidator {
    constructor(form) {
        super(form);
        this.rules = {
            email: { required: true, email: true }
        };
    }
}

class QuoteFormValidator extends ContactFormValidator {
    constructor(form) {
        super(form);
        this.rules = {
            ...this.rules,
            projectType: { required: true },
            projectDeadline: { required: true },
            projectDescription: { required: true, minLength: 20, maxLength: 1000 }
        };
    }
}

// Handlers de Envio
class ContactFormHandler {
    constructor(form) {
        this.form = form;
        this.endpoint = '/api/contact'; // Endpoint simulado
    }

    async submit(formData) {
        // Simula delay de rede
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulação de envio bem-sucedido (90% de chance)
        const isSuccess = Math.random() > 0.1;
        
        if (isSuccess) {
            return {
                success: true,
                message: 'Mensagem enviada com sucesso! Entraremos em contato em breve.'
            };
        } else {
            throw new Error('Erro temporário no servidor. Tente novamente em alguns instantes.');
        }
    }
}

class NewsletterFormHandler {
    constructor(form) {
        this.form = form;
        this.endpoint = '/api/newsletter';
    }

    async submit(formData) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const isSuccess = Math.random() > 0.1;
        
        if (isSuccess) {
            return {
                success: true,
                message: 'Inscrição realizada com sucesso! Verifique seu email para confirmar.'
            };
        } else {
            throw new Error('Erro ao processar inscrição. Tente novamente.');
        }
    }
}

class QuoteFormHandler {
    constructor(form) {
        this.form = form;
        this.endpoint = '/api/quote';
    }

    async submit(formData) {
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        const isSuccess = Math.random() > 0.1;
        
        if (isSuccess) {
            return {
                success: true,
                message: 'Solicitação de orçamento enviada! Nossa equipe analisará seus requisitos e retornará em até 24h.'
            };
        } else {
            throw new Error('Erro ao enviar solicitação. Por favor, tente novamente ou entre em contato diretamente.');
        }
    }
}

// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.formManager = new FormManager();
    
    // Adiciona estilos para estados do formulário
    const style = document.createElement('style');
    style.textContent = `
        .btn-loading {
            position: relative;
            color: transparent !important;
        }
        
        .btn-loading::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 20px;
            height: 20px;
            margin: -10px 0 0 -10px;
            border: 2px solid transparent;
            border-top: 2px solid currentColor;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        .btn-success {
            background-color: var(--success) !important;
            border-color: var(--success) !important;
        }
        
        .btn-error {
            background-color: var(--error) !important;
            border-color: var(--error) !important;
        }
        
        .is-invalid {
            border-color: var(--error) !important;
        }
        
        .invalid-feedback {
            display: block;
            color: var(--error);
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        /* Melhorias de acessibilidade */
        .is-invalid:focus {
            box-shadow: 0 0 0 0.2rem rgba(239, 68, 68, 0.25);
        }
    `;
    document.head.appendChild(style);
});

// Export para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FormManager, ContactFormValidator, ContactFormHandler };
}