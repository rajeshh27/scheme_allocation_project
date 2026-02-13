/**
 * Configuration File
 * Centralized configuration for the Scheme Allocation Platform
 */

const CONFIG = {
  // API Configuration
  API: {
    BASE_URL: 'http://127.0.0.1:8000',
    TIMEOUT: 30000, // 30 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000, // 1 second
  },

  // External APIs
  EXTERNAL_API: {
    MYSCHEME_URL: 'https://www.myscheme.gov.in/api/schemes',
    ENABLED: true,
    CACHE_DURATION: 3600000, // 1 hour in milliseconds
  },

  // Storage Keys
  STORAGE_KEYS: {
    USER_DATA: 'scheme_user_data',
    SELECTED_SCHEME: 'selected_scheme',
    AUTH_TOKEN: 'auth_token',
    CACHE_PREFIX: 'cache_',
  },

  // UI Configuration
  UI: {
    TOAST_DURATION: 3000, // 3 seconds
    LOADING_DELAY: 300, // Show loading after 300ms
    DEBOUNCE_DELAY: 500, // For search/filter
  },

  // Validation Rules
  VALIDATION: {
    MOBILE_REGEX: /^[6-9]\d{9}$/,
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PASSWORD_MIN_LENGTH: 8,
    NAME_MIN_LENGTH: 3,
  },

  // Feature Flags
  FEATURES: {
    ENABLE_EXTERNAL_SCHEMES: true,
    ENABLE_NOTIFICATIONS: true,
    ENABLE_ANALYTICS: false,
    ENABLE_PWA: false,
  },

  // Environment
  ENV: 'development', // 'development' | 'production'
  DEBUG: true,
};

// Freeze config to prevent modifications
Object.freeze(CONFIG);
