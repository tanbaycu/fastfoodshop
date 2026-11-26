// Phosphor Icons Duotone initializer (keeps backwards-compatible hook)
document.addEventListener('DOMContentLoaded', function () {
  if (window.MNE_ICONS && typeof window.MNE_ICONS.render === 'function') {
    window.MNE_ICONS.render(document);
  } else if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
    lucide.createIcons();
  }
});
