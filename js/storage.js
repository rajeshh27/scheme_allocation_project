/**
 * Storage Manager
 * Wrapper for localStorage and sessionStorage with type safety
 */

const Storage = {
    /**
     * Save user data to sessionStorage (cleared on tab close)
     */
    setUser(userData) {
        try {
            sessionStorage.setItem(CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
            Utils.log('User data saved to sessionStorage');
        } catch (error) {
            Utils.error('Failed to save user data:', error);
        }
    },

    /**
     * Get user data from sessionStorage
     */
    getUser() {
        try {
            const data = sessionStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            Utils.error('Failed to get user data:', error);
            return null;
        }
    },

    /**
     * Save selected scheme
     */
    setSelectedScheme(scheme) {
        try {
            sessionStorage.setItem(CONFIG.STORAGE_KEYS.SELECTED_SCHEME, JSON.stringify(scheme));
            Utils.log('Selected scheme saved');
        } catch (error) {
            Utils.error('Failed to save selected scheme:', error);
        }
    },

    /**
     * Get selected scheme
     */
    getSelectedScheme() {
        try {
            const data = sessionStorage.getItem(CONFIG.STORAGE_KEYS.SELECTED_SCHEME);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            Utils.error('Failed to get selected scheme:', error);
            return null;
        }
    },

    /**
     * Save auth token (for future authentication)
     */
    setAuthToken(token) {
        try {
            sessionStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
            Utils.log('Auth token saved');
        } catch (error) {
            Utils.error('Failed to save auth token:', error);
        }
    },

    /**
     * Get auth token
     */
    getAuthToken() {
        try {
            return sessionStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        } catch (error) {
            Utils.error('Failed to get auth token:', error);
            return null;
        }
    },

    /**
     * Cache data with expiration
     */
    setCache(key, data, duration = CONFIG.EXTERNAL_API.CACHE_DURATION) {
        try {
            const cacheData = {
                data,
                timestamp: Date.now(),
                duration,
            };
            localStorage.setItem(CONFIG.STORAGE_KEYS.CACHE_PREFIX + key, JSON.stringify(cacheData));
            Utils.log(`Cache set for key: ${key}`);
        } catch (error) {
            Utils.error('Failed to set cache:', error);
        }
    },

    /**
     * Get cached data if not expired
     */
    getCache(key) {
        try {
            const cached = localStorage.getItem(CONFIG.STORAGE_KEYS.CACHE_PREFIX + key);
            if (!cached) return null;

            const cacheData = JSON.parse(cached);
            const isExpired = Date.now() - cacheData.timestamp > cacheData.duration;

            if (isExpired) {
                this.removeCache(key);
                return null;
            }

            Utils.log(`Cache hit for key: ${key}`);
            return cacheData.data;
        } catch (error) {
            Utils.error('Failed to get cache:', error);
            return null;
        }
    },

    /**
     * Remove cached data
     */
    removeCache(key) {
        try {
            localStorage.removeItem(CONFIG.STORAGE_KEYS.CACHE_PREFIX + key);
        } catch (error) {
            Utils.error('Failed to remove cache:', error);
        }
    },

    /**
     * Clear all cached data
     */
    clearCache() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(CONFIG.STORAGE_KEYS.CACHE_PREFIX)) {
                    localStorage.removeItem(key);
                }
            });
            Utils.log('All cache cleared');
        } catch (error) {
            Utils.error('Failed to clear cache:', error);
        }
    },

    /**
     * Clear all user data (logout)
     */
    clearAll() {
        try {
            sessionStorage.clear();
            this.clearCache();
            Utils.log('All storage cleared');
        } catch (error) {
            Utils.error('Failed to clear storage:', error);
        }
    },

    /**
     * Save generic data to localStorage
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            Utils.error('Failed to save to localStorage:', error);
        }
    },

    /**
     * Get generic data from localStorage
     */
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            Utils.error('Failed to get from localStorage:', error);
            return null;
        }
    },

    /**
     * Remove item from localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            Utils.error('Failed to remove from localStorage:', error);
        }
    },
};
