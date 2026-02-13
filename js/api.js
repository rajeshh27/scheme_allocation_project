/**
 * API Client
 * Centralized API client with error handling, retry logic, and loading states
 */

const API = {
    /**
     * Base request method with error handling
     */
    async request(endpoint, options = {}) {
        const url = `${CONFIG.API.BASE_URL}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options,
        };

        // Add auth token if available
        const token = Storage.getAuthToken();
        if (token) {
            defaultOptions.headers['Authorization'] = `Bearer ${token}`;
        }

        Utils.log(`API Request: ${options.method || 'GET'} ${url}`);

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), CONFIG.API.TIMEOUT);

            const response = await fetch(url, {
                ...defaultOptions,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            Utils.log(`API Response:`, data);
            return { success: true, data };

        } catch (error) {
            Utils.error(`API Error:`, error);

            // Handle specific errors
            if (error.name === 'AbortError') {
                return {
                    success: false,
                    error: 'Request timeout. Please try again.',
                    code: 'TIMEOUT',
                };
            }

            if (error.message.includes('Failed to fetch')) {
                return {
                    success: false,
                    error: 'Unable to connect to server. Please check your internet connection.',
                    code: 'NETWORK_ERROR',
                };
            }

            return {
                success: false,
                error: error.message || 'An unexpected error occurred',
                code: 'UNKNOWN_ERROR',
            };
        }
    },

    /**
     * Request with retry logic
     */
    async requestWithRetry(endpoint, options = {}, retries = CONFIG.API.RETRY_ATTEMPTS) {
        for (let i = 0; i < retries; i++) {
            const result = await this.request(endpoint, options);

            if (result.success) {
                return result;
            }

            // Don't retry on certain errors
            if (result.code === 'TIMEOUT' || i === retries - 1) {
                return result;
            }

            // Wait before retrying
            await Utils.sleep(CONFIG.API.RETRY_DELAY * (i + 1));
            Utils.log(`Retrying request (${i + 1}/${retries})...`);
        }
    },

    /**
     * Schemes API
     */
    schemes: {
        /**
         * Get all schemes
         */
        async getAll() {
            return await API.request('/api/schemes');
        },

        /**
         * Get matched schemes based on user eligibility
         */
        async getMatched(userData) {
            return await API.request('/api/schemes/matched', {
                method: 'POST',
                body: JSON.stringify(userData),
            });
        },

        /**
         * Get default schemes (fallback)
         */
        async getDefault() {
            return await API.request('/api/schemes/default');
        },

        /**
         * Get schemes from external API (MyScheme)
         */
        async getExternal() {
            // Check cache first
            const cached = Storage.getCache('external_schemes');
            if (cached) {
                Utils.log('Using cached external schemes');
                return { success: true, data: cached };
            }

            const result = await API.request('/api/schemes/external');

            if (result.success) {
                // Cache the results
                Storage.setCache('external_schemes', result.data);
            }

            return result;
        },

        /**
         * Get scheme by ID
         */
        async getById(id) {
            return await API.request(`/api/schemes/${id}`);
        },
    },

    /**
     * Applications API
     */
    applications: {
        /**
         * Submit application
         */
        async submit(applicationData) {
            return await API.request('/api/apply', {
                method: 'POST',
                body: JSON.stringify(applicationData),
            });
        },

        /**
         * Get user applications
         */
        async getUserApplications(userMobile) {
            return await API.request(`/api/applications/${userMobile}`);
        },

        /**
         * Get application by ID
         */
        async getById(id) {
            return await API.request(`/api/applications/${id}`);
        },
    },

    /**
     * Family Members API
     */
    family: {
        /**
         * Add family member
         */
        async add(memberData) {
            return await API.request('/api/family', {
                method: 'POST',
                body: JSON.stringify(memberData),
            });
        },

        /**
         * Get family members
         */
        async getMembers(userMobile) {
            return await API.request(`/api/family/${userMobile}`);
        },
    },

    /**
     * Helper method to handle API calls with UI feedback
     */
    async callWithUI(apiMethod, options = {}) {
        const {
            loadingMessage = 'Loading...',
            successMessage = null,
            errorMessage = null,
            showLoading = true,
            showToast = true,
            buttonId = null,
        } = options;

        try {
            // Show loading
            if (showLoading) {
                UI.loading.show(loadingMessage);
            }
            if (buttonId) {
                const button = document.getElementById(buttonId);
                UI.buttonLoading.start(button, loadingMessage);
            }

            // Make API call
            const result = await apiMethod();

            // Hide loading
            if (showLoading) {
                UI.loading.hide();
            }
            if (buttonId) {
                const button = document.getElementById(buttonId);
                UI.buttonLoading.stop(button);
            }

            // Show feedback
            if (result.success) {
                if (successMessage && showToast) {
                    UI.toast.success(successMessage);
                }
                return result;
            } else {
                const message = errorMessage || result.error || 'An error occurred';
                if (showToast) {
                    UI.toast.error(message);
                }
                return result;
            }

        } catch (error) {
            // Hide loading
            if (showLoading) {
                UI.loading.hide();
            }
            if (buttonId) {
                const button = document.getElementById(buttonId);
                UI.buttonLoading.stop(button);
            }

            Utils.error('API call failed:', error);
            const message = errorMessage || 'An unexpected error occurred';
            if (showToast) {
                UI.toast.error(message);
            }

            return {
                success: false,
                error: message,
            };
        }
    },
};
