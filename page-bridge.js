(() => {
  const messageType = 'x-video-link:variants';
  const sent = new Set();

  function inspect(value, depth = 0, parentTweetId = '') {
    if (!value || typeof value !== 'object' || depth > 30) return;

    // Media entities also have numeric id_str values. Only a Tweet object has
    // a legacy payload, so keep its ID as the context for nested video_info.
    const tweetId = value.legacy && /^\d+$/.test(String(value.rest_id || value.id_str || ''))
      ? String(value.rest_id || value.id_str)
      : parentTweetId;
    const variants = value.video_info?.variants;
    if (Array.isArray(variants)) {
      const mp4 = variants
        .filter((variant) => variant?.content_type === 'video/mp4' && typeof variant.url === 'string')
        .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
      const id = tweetId;
      if (id && mp4.length) {
        const key = `${id}:${mp4[0].url}`;
        if (!sent.has(key)) {
          sent.add(key);
          window.postMessage({
            type: messageType,
            tweetId: id,
            url: mp4[0].url,
          }, location.origin);
        }
      }
    }

    for (const child of Object.values(value)) inspect(child, depth + 1, tweetId);
  }

  function inspectResponse(response) {
    try {
      inspect(response);
    } catch {
      // Ignore response shapes that are not JSON objects.
    }
  }

  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const response = await originalFetch.apply(this, args);
    if (String(args[0]?.url || args[0] || '').includes('/graphql/')) {
      response.clone().json().then(inspectResponse).catch(() => {});
    }
    return response;
  };

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__xVideoRequestUrl = String(url);
    return originalOpen.call(this, method, url, ...rest);
  };

  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    if (this.__xVideoRequestUrl?.includes('/graphql/')) {
      this.addEventListener('load', () => {
        try {
          inspect(this.responseType === 'json' ? this.response : JSON.parse(this.responseText));
        } catch {
          // Ignore non-JSON responses.
        }
      }, { once: true });
    }
    return originalSend.apply(this, args);
  };
})();
