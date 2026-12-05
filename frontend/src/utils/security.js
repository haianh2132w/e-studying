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

// Client-side XSS pattern indicator (Backend also enforces sanitize-html whitelist)
export const sanitizeInput = (value) => {
  if (typeof value !== 'string') return { clean: value, flagged: false };
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /<\/?script[^>]*>/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /eval\s*\(/gi,
    /expression\s*\(/gi,
    /on(load|error|click|mouseover|focus|submit)\s*=/gi,
    /<(iframe|object|embed)[^>]*>/gi
  ];
  let flagged = false;
  let clean = value;
  xssPatterns.forEach((pattern) => {
    if (pattern.test(clean)) {
      flagged = true;
      clean = clean.replace(pattern, '[XSS-BLOCKED]');
    }
  });
  return { clean, flagged };
};

export const generateToken = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let token = '';
  for (let i = 0; i < 43; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};
