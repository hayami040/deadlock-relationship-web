// 一个小状态仓库：谁被指着、谁被选中、筛了哪些关系
export function createStore(init) {
  const s = { ...init }, subs = new Set();
  return {
    get: k => s[k], all: s,
    set(patch) { let ch = false; const prev = { ...s }; for (const k in patch) if (s[k] !== patch[k]) { s[k] = patch[k]; ch = true; } if (ch) for (const f of subs) f(s, prev); },
    on(f) { subs.add(f); return () => subs.delete(f); },
  };
}
