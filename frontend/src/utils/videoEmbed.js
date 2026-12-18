import { safeHttpUrl } from './security';

export function normalizeExternalUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getVideoEmbedInfo(rawUrl) {
  const normalized = safeHttpUrl(normalizeExternalUrl(rawUrl));
  if (!normalized) return null;

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    // YouTube: watch?v=, youtu.be/, /embed/, /shorts/
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'iframe',
          platform: 'YouTube',
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
          originalUrl: normalized,
        };
      }
    }

    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = /\/(?:video\/)?(\d+)/.exec(parsed.pathname);
      if (match) {
        return {
          kind: 'iframe',
          platform: 'Vimeo',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
          originalUrl: normalized,
        };
      }
    }

    // Google Drive
    if (host === 'drive.google.com') {
      const match = /\/file\/d\/([a-zA-Z0-9_-]+)/.exec(parsed.pathname);
      if (match) {
        return {
          kind: 'iframe',
          platform: 'Google Drive',
          embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
          originalUrl: normalized,
        };
      }
    }

    // Direct HTML5 video URL
    if (/\.(mp4|webm|ogg)(\?|$)/i.test(parsed.pathname + parsed.search)) {
      return {
        kind: 'video',
        platform: 'MP4 / WebM',
        src: normalized,
        originalUrl: normalized,
      };
    }

    return {
      kind: 'link',
      platform: 'External Link',
      href: normalized,
      originalUrl: normalized,
    };
  } catch {
    return null;
  }
}

export function isVideoFileName(fileName) {
  return typeof fileName === 'string' && /\.(mp4|webm|ogg)$/i.test(fileName.trim());
}
