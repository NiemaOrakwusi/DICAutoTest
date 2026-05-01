/**
 * Resolved base URLs by logical environment label.
 * Override with APP_ENV (dev | stage | prod). Defaults to prod.
 */

const presets = {
  dev: process.env.BASE_URL_DEV || 'https://dynamgenix.com',
  stage: process.env.BASE_URL_STAGE || 'https://dynamgenix.com',
  prod: process.env.BASE_URL_PROD || 'https://dynamgenix.com',
};

/**
 * Active environment key from APP_ENV / TEST_ENV (first wins when set).
 */
export function resolveEnvironmentKey() {
  const raw =
    process.env.APP_ENV ||
    process.env.TEST_ENV ||
    process.env.NODE_ENV ||
    'prod';
  const key = String(raw).toLowerCase();
  if (key in presets) return key;
  return 'prod';
}

/**
 * Base URL used by Playwright and page objects at runtime.
 */
export function resolveBaseUrl() {
  if (process.env.BASE_URL?.trim()) {
    return process.env.BASE_URL.trim().replace(/\/$/, '');
  }
  const key = resolveEnvironmentKey();
  return presets[key].replace(/\/$/, '');
}

export default presets;
