(() => {
  const linksByTweet = new Map();
  const menuItemClass = 'x-video-link-menu-item';
  const toastClass = 'x-video-link-toast';
  let pendingTweetId = null;
  let pendingArticle = null;
  let toastTimer;

  function tweetId(article) {
    for (const link of article.querySelectorAll('a[href*="/status/"]')) {
      const match = link.href.match(/\/status\/(\d+)/);
      if (match) return match[1];
    }
    return null;
  }

  function videoUrlFromPost(article) {
    const mediaUrls = [...article.querySelectorAll('video, video source')]
      .flatMap((element) => [element.currentSrc, element.src])
      .filter((url) => url?.startsWith('https://video.twimg.com/'));
    if (mediaUrls.length) return mediaUrls[0];

    const poster = article.querySelector('video[poster]')?.poster || '';
    const mediaId = poster.match(/(?:amplify_video(?:_thumb)?|ext_tw_video(?:_thumb)?|tweet_video_thumb)\/(\d{10,})/i)?.[1];
    if (!mediaId) return null;

    const resources = performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((url) => url.startsWith('https://video.twimg.com/') && url.includes(mediaId));
    return resources.find((url) => /\.mp4(?:\?|$)/i.test(url))
      || resources.find((url) => /\.m3u8(?:\?|$)/i.test(url))
      || null;
  }

  function closeShareMenu(item, article) {
    const menu = item.closest('[role="menu"]');
    const shareButton = article.querySelector('[data-testid="share"], [aria-label*="Share"], [aria-label*="Compartir"]');
    if (!menu || !shareButton) return;

    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    window.setTimeout(() => {
      const menuIsVisible = item.isConnected && menu.isConnected && menu.getClientRects().length > 0;
      const isAlreadyClosed = shareButton.getAttribute('aria-expanded') === 'false';
      if (menuIsVisible && !isAlreadyClosed) shareButton.click();
    }, 50);
  }

  async function copyVideoLink(id, article, item) {
    const url = linksByTweet.get(id) || videoUrlFromPost(article);
    if (!url) {
      showToast('No se encontró el enlace. Reproduce el video e inténtalo de nuevo.', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast('¡Enlace copiado!', 'success');
      closeShareMenu(item, article);
    } catch {
      window.prompt('Copia el enlace directo del video:', url);
      showToast('El enlace está listo para copiar.', 'info');
      closeShareMenu(item, article);
    }
  }

  function showToast(message, state) {
    let toast = document.querySelector(`.${toastClass}`);
    if (!toast) {
      toast = document.createElement('div');
      toast.className = toastClass;
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML = '<span class="x-video-link-toast-icon" aria-hidden="true"></span><span class="x-video-link-toast-message"></span>';
      document.body.append(toast);
    }

    toast.classList.remove('is-visible', 'is-success', 'is-error', 'is-info');
    toast.classList.add(`is-${state}`);
    toast.querySelector('.x-video-link-toast-message').textContent = message;
    toast.querySelector('.x-video-link-toast-icon').innerHTML = state === 'success'
      ? '<svg viewBox="0 0 20 20" width="18" height="18" fill="none"><path d="m4.5 10.2 3.4 3.4 7.6-7.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 20 20" width="18" height="18" fill="none"><path d="M10 4.5v6m0 3v.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function makeMenuItem(id, article) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = menuItemClass;
    item.setAttribute('role', 'menuitem');
    item.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none"><rect x="3" y="5.5" width="13.5" height="13" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="m9 9 5 3-5 3V9Z" fill="currentColor"/><path d="m18 9 3-2v10l-3-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-label>Obtener enlace del video</span>';
    Object.assign(item.style, {
      alignItems: 'center',
      background: 'transparent',
      border: '0',
      color: 'inherit',
      cursor: 'pointer',
      display: 'flex',
      font: 'inherit',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      fontSize: '15px',
      fontWeight: '600',
      gap: '14px',
      letterSpacing: '0',
      lineHeight: '20px',
      minHeight: '54px',
      appearance: 'none',
      padding: '0 16px',
      textAlign: 'left',
      width: '100%',
    });
    item.addEventListener('mouseenter', () => { item.style.background = 'rgba(128, 128, 128, .12)'; });
    item.addEventListener('mouseleave', () => { item.style.background = 'transparent'; });
    item.addEventListener('click', (event) => {
      event.preventDefault();
      copyVideoLink(id, article, item);
    });
    return item;
  }

  function addShareMenuItem() {
    if (!pendingTweetId) return;
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      if (menu.querySelector(`.${menuItemClass}`)) continue;
      menu.append(makeMenuItem(pendingTweetId, pendingArticle));
    }
  }

  function onShareClick(event) {
    if (!(event.target instanceof Element)) return;
    const clickedTrigger = event.target.closest('[data-testid="share"], [aria-label*="Share"], [aria-label*="Compartir"]');
    if (!clickedTrigger) return;
    const article = clickedTrigger.closest('article');
    const id = article && tweetId(article);
    if (!id) return;
    pendingTweetId = id;
    pendingArticle = article;
    window.setTimeout(addShareMenuItem, 0);
  }

  window.addEventListener('click', onShareClick, true);

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    const data = event.data;
    if (data?.type !== 'x-video-link:variants' || !/^\d+$/.test(data.tweetId) || !data.url?.startsWith('https://video.twimg.com/')) return;
    linksByTweet.set(data.tweetId, data.url);
  });

  const observer = new MutationObserver(() => addShareMenuItem());

  function start() {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });

  const style = document.createElement('style');
  style.textContent = `
    .${menuItemClass}:focus-visible { outline: 2px solid #1d9bf0; outline-offset: -2px; }
    .${toastClass} {
      align-items: center; background: #16181c; border: 1px solid #333639; border-radius: 999px;
      box-shadow: 0 8px 28px rgba(0,0,0,.28); color: #f7f9f9; display: flex; gap: 11px;
      left: 50%; max-width: calc(100vw - 32px); opacity: 0; padding: 12px 18px 12px 13px;
      pointer-events: none; position: fixed; top: auto; bottom: 28px; transform: translate(-50%, 12px) scale(.98);
      transition: opacity 180ms ease, transform 220ms cubic-bezier(.2,.8,.2,1); z-index: 2147483647;
      font: 600 14px/20px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .${toastClass}.is-visible { opacity: 1; transform: translate(-50%, 0) scale(1); }
    .${toastClass}-icon { align-items: center; background: #1d9bf0; border-radius: 50%; color: white; display: inline-flex; flex: 0 0 28px; height: 28px; justify-content: center; }
    .${toastClass}.is-error .${toastClass}-icon { background: #f4212e; }
    .${toastClass}.is-info .${toastClass}-icon { background: #536471; }
    .${toastClass}-message { overflow-wrap: anywhere; }
    @media (prefers-reduced-motion: reduce) { .${toastClass} { transition: none; } }
  `;
  (document.head || document.documentElement).append(style);
})();
