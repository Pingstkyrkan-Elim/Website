// Turn any common YouTube/Vimeo link into an embeddable player URL.
//
// Editors usually paste the link from the browser address bar
// (youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/…), which YouTube
// refuses to show inside an <iframe>. Returns '' for anything we cannot embed.

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

const youTubeId = (url: URL): string | null => {
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  const parts = url.pathname.split('/').filter(Boolean);

  let id: string | null = null;
  if (host === 'youtu.be') {
    id = parts[0] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parts[0] === 'watch') id = url.searchParams.get('v');
    else if (['embed', 'shorts', 'live', 'v'].includes(parts[0]))
      id = parts[1] ?? null;
  }
  return id && YOUTUBE_ID.test(id) ? id : null;
};

const vimeoId = (url: URL): string | null => {
  const host = url.hostname.replace(/^www\./, '');
  if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return null;
  const id = url.pathname.split('/').filter(Boolean).pop() ?? '';
  return /^\d+$/.test(id) ? id : null;
};

export const toEmbedUrl = (raw: string | null | undefined): string => {
  if (!raw?.trim()) return '';
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return '';
  }

  const yt = youTubeId(url);
  if (yt) {
    // Privacy-enhanced mode: no YouTube cookies until the visitor presses play
    return `https://www.youtube-nocookie.com/embed/${yt}?rel=0`;
  }

  const vimeo = vimeoId(url);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo}`;

  return '';
};
