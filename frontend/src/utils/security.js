import DOMPurify from 'dompurify';

// Backend password rule: >= 8 chars, lowercase, uppercase, digit, special char
export const validatePasswordComplexity = (password) => {
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const hasMinLen = Boolean(password && password.length >= 8);
  return {
    valid: hasLower && hasUpper && hasDigit && hasSpecial && hasMinLen,
    hasLower,
    hasUpper,
    hasDigit,
    hasSpecial,
    hasMinLen
  };
};

const SAFE_HTML_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
    'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li',
    'blockquote', 'code', 'pre', 'a', 'img',
  ],
  ALLOWED_ATTR: ['href', 'title', 'target', 'rel', 'src', 'alt'],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|\/(?!\/))/i,
};

// Sanitize rich HTML before rendering with dangerouslySetInnerHTML
export const sanitizeHtml = (html) => {
  if (typeof html !== 'string') return '';
  return DOMPurify.sanitize(html, SAFE_HTML_CONFIG);
};

// Plain-text input sanitizer using DOMPurify (strips all HTML tags)
export const sanitizeInput = (value) => {
  if (typeof value !== 'string') return { clean: value, flagged: false };
  const clean = DOMPurify.sanitize(value, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
  return { clean, flagged: clean !== value };
};

// Allow only http(s) URLs for external links/media; return null for unsafe schemes (javascript:, data:, etc.)
export const safeHttpUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
};

export const generateToken = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let token = '';
  for (let i = 0; i < 43; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};
