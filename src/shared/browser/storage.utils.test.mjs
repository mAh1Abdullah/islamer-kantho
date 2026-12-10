import test from "node:test";
import assert from "node:assert/strict";
import {
  readStorageItem,
  writeStorageItem,
  readStorageJson,
  writeStorageJson,
  removeStorageItem,
} from "./storage.utils.js";

test("storage helpers fall back gracefully outside browser environment", () => {
  assert.equal(readStorageItem("ik_missing", "fallback"), "fallback");
  assert.deepEqual(readStorageJson("ik_missing_json", { ok: true }), { ok: true });
  assert.equal(writeStorageItem("ik_missing", "value"), false);
  assert.equal(writeStorageJson("ik_missing_json", { ok: true }), false);
  assert.equal(removeStorageItem("ik_missing"), false);
});

test("storage helpers round-trip strings and JSON when window.localStorage is present", () => {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
  };

  try {
    assert.equal(writeStorageItem("test_key", "dhaka"), true);
    assert.equal(readStorageItem("test_key", null), "dhaka");
    assert.equal(writeStorageJson("test_json", { items: [1, 2] }), true);
    assert.deepEqual(readStorageJson("test_json", {}), { items: [1, 2] });
    assert.equal(removeStorageItem("test_key"), true);
    assert.equal(readStorageItem("test_key", "none"), "none");

    // Corrupt JSON returns fallback safely
    store.set("corrupt", "{bad-json");
    assert.deepEqual(readStorageJson("corrupt", { safe: true }), { safe: true });
  } finally {
    delete globalThis.window;
  }
});
