'use client';
import { useCallback, useEffect, useState } from 'react';

/** Makes the page's task-list checkboxes tickable and remembers them on this device. */
export default function DocChecklist({ storageKey }) {
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(0);

  const boxes = useCallback(() => [...document.querySelectorAll('.doc input[type="checkbox"]')], []);

  useEffect(() => {
    const list = boxes();
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch {}
    list.forEach((b, i) => {
      b.checked = Boolean(saved[i]);
      b.setAttribute('aria-label', b.closest('li')?.textContent.trim().slice(0, 80) || `Check ${i + 1}`);
    });
    const update = () => {
      const state = list.map((b) => b.checked);
      try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
      setDone(state.filter(Boolean).length);
    };
    list.forEach((b) => b.addEventListener('change', update));
    setTotal(list.length);
    setDone(list.filter((b) => b.checked).length);
    return () => list.forEach((b) => b.removeEventListener('change', update));
  }, [boxes, storageKey]);

  const reset = () => {
    if (!window.confirm('Untick every box on this page?')) return;
    boxes().forEach((b) => { b.checked = false; });
    try { localStorage.removeItem(storageKey); } catch {}
    setDone(0);
  };

  if (!total) return null;
  return (
    <div className="checklist-bar mono" role="status">
      <span className="checklist-bar__meter" aria-hidden><i style={{ width: `${(done / total) * 100}%` }} /></span>
      <span>{done} / {total} checked</span>
      <button onClick={reset}>Reset</button>
    </div>
  );
}
