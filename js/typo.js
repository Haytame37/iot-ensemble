/* Typographie française : colle « ? ! : ; » et les unités au mot d'avant, pour qu'ils ne passent
   jamais seuls à la ligne. Ne touche ni au code, ni au texte saisi, ni au bilan à copier. */
(function () {
  'use strict';
  const NB = '\u00a0', PAS = 'code,pre,textarea,script,style,svg,.ser,#tx';
  const colle = (s) => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NB).replace(/ (?=[?!:;»%])/g, NB).replace(/« /g, '«' + NB)
    .replace(/(\d) (?=(?:V|mV|A|mA|°C|ms|µs|s|min|h|m|cm|km|Hz|kHz|MHz|Ω|kΩ|W|bits?|octets?|Go|Mo|ko|€|DH)(?![\wÀ-ÿ]))/g, '$1' + NB);
  const passe = (n) => {
    if (n.nodeType === 3) { if (n.parentElement && !n.parentElement.closest(PAS)) { const t = colle(n.data); if (t !== n.data) n.data = t; } return; }
    if (n.nodeType !== 1 || n.closest(PAS)) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); const l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach(passe);
  };
  passe(document.body);
  new MutationObserver((m) => m.forEach((x) => { if (!x.target.closest('svg')) x.addedNodes.forEach(passe); })).observe(document.body, { childList: true, subtree: true });
})();
