// Nur für die Vorschau der Varianten, wird nie übernommen.
export const VARIANT =
  typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('variante');

if (VARIANT) {
  const back = document.createElement('a');
  back.href = './varianten/';
  back.textContent = `${VARIANT.toUpperCase()} · andere`;
  back.style.cssText =
    'position:fixed;right:6px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:9;padding:8px 12px;border-radius:16px;background:#17181cdd;color:#fff;font:600 13px system-ui;text-decoration:none';
  document.body.append(back);
}

if (VARIANT) {
  // Nur auf dem Startbildschirm, sonst läge der Link über den Bestellzetteln.
  const html = document.documentElement;
  const link = document.body.lastElementChild as HTMLElement;
  const update = () => (link.style.display = html.dataset.scene === 'start' ? '' : 'none');
  new MutationObserver(update).observe(html, { attributeFilter: ['data-scene'] });
}
