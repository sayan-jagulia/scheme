const store = new Map();

function get(key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return undefined;
  }
  return entry.value;
}

function set(key, value, ttlMs = 60 * 1000) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

function clear(prefix = '') {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}

async function remember(key, ttlMs, loader) {
  const cached = get(key);
  if (cached !== undefined) return cached;
  const value = await loader();
  set(key, value, ttlMs);
  return value;
}

module.exports = { get, set, clear, remember };
