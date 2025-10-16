export function makeClientScript(needle: string, replacement: string): string {
  return `(() => {
  const NEEDLE = ${JSON.stringify(needle)};
  const REPLACEMENT = ${JSON.stringify(replacement)};
  const SELECTOR = 'p';

  function replaceIn(root) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(SELECTOR).forEach((el) => {
      const t = el.textContent || '';
      if (t.includes(NEEDLE)) {
        el.textContent = t.split(NEEDLE).join(REPLACEMENT);
      }
    });
  }

  function run() { replaceIn(document); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }

  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'childList') {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1) replaceIn(n);
          else if (n.nodeType === 3 && n.parentElement) replaceIn(n.parentElement);
        }
      } else if (m.type === 'characterData' && m.target && m.target.parentElement) {
        replaceIn(m.target.parentElement);
      }
    }
  });
  mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
})();`;
}
