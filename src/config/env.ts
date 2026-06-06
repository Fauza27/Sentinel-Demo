/**
 * Environment Configuration Module
 *
 * This module provides centralized access to environment-specific configuration.
 * It supports both build-time injected constants (__API_URL__, __DEV__) and
 * runtime environment variables (VITE_API_URL, NODE_ENV).
 */

// Declare global constants that may be injected at build time
declare const __API_URL__: string | undefined;
declare const __DEV__: boolean | undefined;

// Default fallback URL
const DEFAULT_API_URL = 'https://predictive-maintenance-api-165078165032.us-central1.run.app';

/**
 * Get the API base URL from various sources with fallback chain:
 * 1. Build-time injected __API_URL__
 * 2. Vite environment variable VITE_API_URL
 * 3. Default fallback URL
 */
function getApiBaseUrl(): string {
  // Check for build-time injected constant
  if (typeof __API_URL__ !== 'undefined' && __API_URL__) {
    return __API_URL__;
  }

  // Check for Vite environment variable
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  // Check for process.env (Node.js environment, e.g., tests)
  if (typeof process !== 'undefined' && process.env) {
    if (process.env.VITE_API_URL) {
      return process.env.VITE_API_URL;
    }

    // Environment-specific URLs
    const nodeEnv = process.env.NODE_ENV;
    if (nodeEnv === 'development' && process.env.DEV_BACKEND_API_URL) {
      return process.env.DEV_BACKEND_API_URL;
    }
    if (nodeEnv === 'production' && process.env.PROD_BACKEND_API_URL) {
      return process.env.PROD_BACKEND_API_URL;
    }
  }

  return DEFAULT_API_URL;
}

/**
 * Determine if we're in development mode
 */
function getIsDevelopment(): boolean {
  // Check for build-time injected constant
  if (typeof __DEV__ !== 'undefined') {
    return __DEV__;
  }

  // Check for Vite environment
  if (typeof import.meta !== 'undefined' && import.meta.env?.DEV !== undefined) {
    return import.meta.env.DEV;
  }

  // Check for process.env (Node.js environment)
  if (typeof process !== 'undefined' && process.env?.NODE_ENV) {
    return process.env.NODE_ENV === 'development';
  }

  return false;
}

/**
 * Configuration object with environment-specific values
 */
export const config = {
  apiBaseUrl: getApiBaseUrl(),
  isDevelopment: getIsDevelopment(),
  isProduction: !getIsDevelopment(),
} as const;

export default config;
