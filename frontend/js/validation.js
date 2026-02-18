/**
 * Form Validation
 * Validation rules and real-time validation utilities
 */

const Validation = {
    /**
     * Validation rules
     */
    rules: {
        required(value, fieldName = 'This field') {
            if (!value || value.trim() === '') {
                return `${fieldName} is required`;
            }
            return null;
        },

        email(value) {
            if (!value) return null;
            if (!CONFIG.VALIDATION.EMAIL_REGEX.test(value)) {
                return 'Please enter a valid email address';
            }
            return null;
        },

        mobile(value) {
            if (!value) return null;
            if (!CONFIG.VALIDATION.MOBILE_REGEX.test(value)) {
                return 'Please enter a valid 10-digit mobile number';
            }
            return null;
        },

        password(value) {
            if (!value) return null;
            if (value.length < CONFIG.VALIDATION.PASSWORD_MIN_LENGTH) {
                return `Password must be at least ${CONFIG.VALIDATION.PASSWORD_MIN_LENGTH} characters`;
            }
            return null;
        },

        minLength(value, length, fieldName = 'This field') {
            if (!value) return null;
            if (value.length < length) {
                return `${fieldName} must be at least ${length} characters`;
            }
            return null;
        },

        maxLength(value, length, fieldName = 'This field') {
            if (!value) return null;
            if (value.length > length) {
                return `${fieldName} must not exceed ${length} characters`;
            }
            return null;
        },

        match(value, matchValue, fieldName = 'Passwords') {
            if (value !== matchValue) {
                return `${fieldName} do not match`;
            }
            return null;
        },

        number(value) {
            if (!value) return null;
            if (isNaN(value)) {
                return 'Please enter a valid number';
            }
            return null;
        },

        url(value) {
            if (!value) return null;
            try {
                new URL(value);
                return null;
            } catch {
                return 'Please enter a valid URL';
            }
        },
    },

    /**
     * Validate a single field
     */
    validateField(fieldId, validationRules) {
        const field = document.getElementById(fieldId);
        if (!field) return true;

        const value = field.value;

        for (const rule of validationRules) {
            const error = rule(value);
            if (error) {
                UI.form.showError(fieldId, error);
                return false;
            }
        }

        UI.form.clearError(fieldId);
        UI.form.showSuccess(fieldId);
        return true;
    },

    /**
     * Validate entire form
     */
    validateForm(formId, fieldValidations) {
        let isValid = true;

        for (const [fieldId, rules] of Object.entries(fieldValidations)) {
            if (!this.validateField(fieldId, rules)) {
                isValid = false;
            }
        }

        return isValid;
    },

    /**
     * Setup real-time validation for a field
     */
    setupRealTimeValidation(fieldId, validationRules) {
        const field = document.getElementById(fieldId);
        if (!field) return;

        // Validate on blur
        field.addEventListener('blur', () => {
            this.validateField(fieldId, validationRules);
        });

        // Clear error on input
        field.addEventListener('input', () => {
            UI.form.clearError(fieldId);
            field.classList.remove('success');
        });
    },

    /**
     * Password strength checker
     */
    checkPasswordStrength(password) {
        if (!password) return { strength: 0, text: '', color: '' };

        let strength = 0;

        // Length check
        if (password.length >= 8) strength += 1;
        if (password.length >= 12) strength += 1;

        // Character variety
        if (/[a-z]/.test(password)) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 1;

        const levels = [
            { max: 2, text: 'Weak', color: '#EF4444' },
            { max: 4, text: 'Medium', color: '#F59E0B' },
            { max: 6, text: 'Strong', color: '#10B981' },
        ];

        const level = levels.find(l => strength <= l.max) || levels[levels.length - 1];

        return {
            strength: Math.min(strength, 6),
            text: level.text,
            color: level.color,
            percentage: (strength / 6) * 100,
        };
    },

    /**
     * Show password strength indicator
     */
    showPasswordStrength(passwordFieldId, indicatorId) {
        const passwordField = document.getElementById(passwordFieldId);
        const indicator = document.getElementById(indicatorId);

        if (!passwordField || !indicator) return;

        passwordField.addEventListener('input', () => {
            const password = passwordField.value;
            const result = this.checkPasswordStrength(password);

            if (!password) {
                indicator.style.display = 'none';
                return;
            }

            indicator.style.display = 'block';
            indicator.innerHTML = `
        <div class="password-strength-bar">
          <div class="password-strength-fill" style="width: ${result.percentage}%; background: ${result.color}"></div>
        </div>
        <span class="password-strength-text" style="color: ${result.color}">${result.text}</span>
      `;
        });
    },

    /**
     * Sanitize input to prevent XSS
     */
    sanitize(value) {
        return Utils.sanitizeHTML(value);
    },
};
