// SVG filters in backdrop-filter (the refraction) render only in Chromium:
// Chrome, Edge, Arc, Brave, Opera. Safari and Firefox drop the whole
// declaration, so they get a blur-and-saturate fallback instead.
// Add ?fallback to the URL to preview the fallback in Chromium.
function detect() {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).has('fallback')) return false;
  return Boolean(navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium'));
}

export const supportsRefraction = detect();
