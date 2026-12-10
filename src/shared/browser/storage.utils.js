/**
 * @fileoverview Safe browser `localStorage` helpers preventing silent catch blocks
 * and handling SSR, private browsing, or quota exceptions gracefully.
 */

function logStorageWarning(action, key, error) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[storage] Failed to ${action} key "${key}":`, error);
  }
}

function getLocalStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage || null;
  } catch (error) {
    logStorageWarning("access", "localStorage", error);
    return null;
  }
}

/**
 * Reads a raw string value from localStorage.
 *
 * @param {string} key
 * @param {string|null} [fallback=null]
 * @returns {string|null}
 */
export function readStorageItem(key, fallback = null) {
  const storage = getLocalStorage();
  if (!storage) return fallback;
  try {
    const value = storage.getItem(key);
    return value !== null ? value : fallback;
  } catch (error) {
    logStorageWarning("read", key, error);
    return fallback;
  }
}

/**
 * Writes a raw string value to localStorage.
 *
 * @param {string} key
 * @param {string} value
 * @returns {boolean} True when persisted successfully.
 */
export function writeStorageItem(key, value) {
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch (error) {
    logStorageWarning("write", key, error);
    return false;
  }
}

/**
 * Removes a key from localStorage.
 *
 * @param {string} key
 * @returns {boolean}
 */
export function removeStorageItem(key) {
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch (error) {
    logStorageWarning("remove", key, error);
    return false;
  }
}

/**
 * Reads and parses a JSON value from localStorage.
 *
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {T}
 */
export function readStorageJson(key, fallback) {
  const raw = readStorageItem(key, null);
  if (raw === null) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (error) {
    logStorageWarning("parse JSON for", key, error);
    return fallback;
  }
}

/**
 * Serializes and writes a JSON value to localStorage.
 *
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
export function writeStorageJson(key, value) {
  try {
    return writeStorageItem(key, JSON.stringify(value));
  } catch (error) {
    logStorageWarning("serialize JSON for", key, error);
    return false;
  }
}
