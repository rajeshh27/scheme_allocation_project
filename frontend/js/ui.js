/**
 * UI Utilities
 * Toast notifications, loading states, modals, and other UI helpers
 */

const UI = {
    /**
     * Toast Notification System
     */
    toast: {
        container: null,

        init() {
            if (!this.container) {
                this.container = document.createElement('div');
                this.container.id = 'toast-container';
                this.container.className = 'toast-container';
                document.body.appendChild(this.container);
            }
        },

        show(message, type = 'info', duration = CONFIG.UI.TOAST_DURATION) {
            this.init();

            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;

            const icon = this.getIcon(type);
            toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span class="toast-message">${Utils.sanitizeHTML(message)}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
      `;

            this.container.appendChild(toast);

            // Trigger animation
            setTimeout(() => toast.classList.add('show'), 10);

            // Auto remove
            if (duration > 0) {
                setTimeout(() => {
                    toast.classList.remove('show');
                    setTimeout(() => toast.remove(), 300);
                }, duration);
            }

            return toast;
        },

        getIcon(type) {
            const icons = {
                success: 'fa-check-circle',
                error: 'fa-exclamation-circle',
                warning: 'fa-exclamation-triangle',
                info: 'fa-info-circle',
            };
            return icons[type] || icons.info;
        },

        success(message, duration) {
            return this.show(message, 'success', duration);
        },

        error(message, duration) {
            return this.show(message, 'error', duration);
        },

        warning(message, duration) {
            return this.show(message, 'warning', duration);
        },

        info(message, duration) {
            return this.show(message, 'info', duration);
        },
    },

    /**
     * Loading Spinner
     */
    loading: {
        overlay: null,

        show(message = 'Loading...') {
            if (!this.overlay) {
                this.overlay = document.createElement('div');
                this.overlay.id = 'loading-overlay';
                this.overlay.className = 'loading-overlay';
                this.overlay.innerHTML = `
          <div class="loading-spinner">
            <div class="spinner"></div>
            <p class="loading-text">${Utils.sanitizeHTML(message)}</p>
          </div>
        `;
                document.body.appendChild(this.overlay);
            }
            this.overlay.style.display = 'flex';
        },

        hide() {
            if (this.overlay) {
                this.overlay.style.display = 'none';
            }
        },

        setMessage(message) {
            if (this.overlay) {
                const textEl = this.overlay.querySelector('.loading-text');
                if (textEl) {
                    textEl.textContent = message;
                }
            }
        },
    },

    /**
     * Button Loading State
     */
    buttonLoading: {
        start(button, loadingText = 'Loading...') {
            if (!button) return;
            button.dataset.originalText = button.innerHTML;
            button.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${loadingText}`;
            button.disabled = true;
            button.classList.add('loading');
        },

        stop(button) {
            if (!button) return;
            button.innerHTML = button.dataset.originalText || button.innerHTML;
            button.disabled = false;
            button.classList.remove('loading');
            delete button.dataset.originalText;
        },
    },

    /**
     * Modal Utilities
     */
    modal: {
        open(modalId) {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        },

        close(modalId) {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        },

        confirm(title, message, onConfirm, onCancel) {
            const modalId = 'confirm-modal-' + Utils.generateId();
            const modal = document.createElement('div');
            modal.id = modalId;
            modal.className = 'modal active';
            modal.innerHTML = `
        <div class="modal-content">
          <div class="modal-header">
            <h3>${Utils.sanitizeHTML(title)}</h3>
          </div>
          <div class="modal-body">
            <p>${Utils.sanitizeHTML(message)}</p>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" id="${modalId}-cancel">Cancel</button>
            <button class="btn-primary" id="${modalId}-confirm">Confirm</button>
          </div>
        </div>
      `;
            document.body.appendChild(modal);
            document.body.style.overflow = 'hidden';

            document.getElementById(`${modalId}-confirm`).onclick = () => {
                if (onConfirm) onConfirm();
                modal.remove();
                document.body.style.overflow = '';
            };

            document.getElementById(`${modalId}-cancel`).onclick = () => {
                if (onCancel) onCancel();
                modal.remove();
                document.body.style.overflow = '';
            };

            // Close on backdrop click
            modal.onclick = (e) => {
                if (e.target === modal) {
                    if (onCancel) onCancel();
                    modal.remove();
                    document.body.style.overflow = '';
                }
            };
        },
    },

    /**
     * Form Utilities
     */
    form: {
        showError(fieldId, message) {
            const field = document.getElementById(fieldId);
            if (!field) return;

            field.classList.add('error');

            const errorId = `${fieldId}-error`;
            let errorEl = document.getElementById(errorId);

            if (!errorEl) {
                errorEl = document.createElement('div');
                errorEl.id = errorId;
                errorEl.className = 'error-message';
                field.parentElement.appendChild(errorEl);
            }

            errorEl.textContent = message;
            errorEl.style.display = 'block';
        },

        clearError(fieldId) {
            const field = document.getElementById(fieldId);
            if (!field) return;

            field.classList.remove('error');

            const errorId = `${fieldId}-error`;
            const errorEl = document.getElementById(errorId);
            if (errorEl) {
                errorEl.style.display = 'none';
            }
        },

        clearAllErrors(formId) {
            const form = document.getElementById(formId);
            if (!form) return;

            const errorMessages = form.querySelectorAll('.error-message');
            errorMessages.forEach(el => el.style.display = 'none');

            const errorFields = form.querySelectorAll('.error');
            errorFields.forEach(el => el.classList.remove('error'));
        },

        showSuccess(fieldId) {
            const field = document.getElementById(fieldId);
            if (!field) return;

            field.classList.remove('error');
            field.classList.add('success');
        },

        getData(formId) {
            const form = document.getElementById(formId);
            if (!form) return {};

            const formData = new FormData(form);
            const data = {};

            for (const [key, value] of formData.entries()) {
                data[key] = value;
            }

            return data;
        },

        reset(formId) {
            const form = document.getElementById(formId);
            if (form) {
                form.reset();
                this.clearAllErrors(formId);
            }
        },
    },

    /**
     * Skeleton Loading
     */
    skeleton: {
        createSchemeCard() {
            return `
        <div class="scheme-card skeleton">
          <div class="skeleton-image"></div>
          <div class="scheme-content">
            <div class="skeleton-text"></div>
            <div class="skeleton-text short"></div>
            <div class="skeleton-text"></div>
          </div>
        </div>
      `;
        },

        showSchemeCards(containerId, count = 6) {
            const container = document.getElementById(containerId);
            if (!container) return;

            container.innerHTML = '';
            for (let i = 0; i < count; i++) {
                container.innerHTML += this.createSchemeCard();
            }
        },
    },

    /**
     * Progress Indicator
     */
    progress: {
        create(steps, currentStep) {
            const progressHTML = steps.map((step, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber <= currentStep;
                const isCurrent = stepNumber === currentStep;

                return `
          <div class="progress-step ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}">
            <div class="step-number">${stepNumber}</div>
            <div class="step-label">${step}</div>
          </div>
          ${stepNumber < steps.length ? '<div class="progress-line"></div>' : ''}
        `;
            }).join('');

            return `<div class="progress-bar">${progressHTML}</div>`;
        },

        update(currentStep) {
            const steps = document.querySelectorAll('.progress-step');
            steps.forEach((step, index) => {
                const stepNumber = index + 1;
                if (stepNumber <= currentStep) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }

                if (stepNumber === currentStep) {
                    step.classList.add('current');
                } else {
                    step.classList.remove('current');
                }
            });
        },
    },

    /**
     * Empty State
     */
    emptyState: {
        create(icon, title, message, actionButton = null) {
            const buttonHTML = actionButton
                ? `<button class="btn-primary" onclick="${actionButton.onClick}">${actionButton.text}</button>`
                : '';

            return `
        <div class="empty-state">
          <i class="fas ${icon} empty-state-icon"></i>
          <h3 class="empty-state-title">${Utils.sanitizeHTML(title)}</h3>
          <p class="empty-state-message">${Utils.sanitizeHTML(message)}</p>
          ${buttonHTML}
        </div>
      `;
        },
    },
};
