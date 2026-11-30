export function isInstalled(win = window) {
  const standalone = win.matchMedia?.('(display-mode: standalone)')?.matches;
  return Boolean(standalone || win.navigator?.standalone);
}

export function isIos(win = window) {
  return /iPad|iPhone|iPod/.test(win.navigator?.userAgent || '');
}
