import { sanitizeContent, toPlainText } from './sanitize.js';

describe('sanitizeContent', () => {
  it('preserves safe formatting tags', () => {
    const html = '<h2>Title</h2><p>Hello <strong>world</strong> <em>!</em></p><ul><li>One</li></ul><pre><code>const x = 1;</code></pre>';
    expect(sanitizeContent(html)).toBe(html);
  });

  it('strips script tags, event handlers, and dangerous URL schemes', () => {
    const dirty =
      '<p onclick="alert(1)">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a><img src="data:text/html,x" onerror="alert(2)" />';
    const clean = sanitizeContent(dirty);

    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('data:');
  });

  it('adds rel="noopener noreferrer" and target="_blank" to anchor tags', () => {
    const clean = sanitizeContent('<a href="https://example.com" title="Ex">Link</a>');

    expect(clean).toContain('href="https://example.com"');
    expect(clean).toContain('target="_blank"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });

  it('keeps https and mailto links and https img src', () => {
    const clean = sanitizeContent('<a href="mailto:test@example.com">mail</a><img src="https://cdn.example.com/a.png" alt="pic" />');

    expect(clean).toContain('href="mailto:test@example.com"');
    expect(clean).toContain('src="https://cdn.example.com/a.png"');
    expect(clean).toContain('alt="pic"');
  });
});

describe('toPlainText', () => {
  it('strips all HTML tags and trims whitespace', () => {
    expect(toPlainText('  <p>Hello <strong>world</strong></p>  ')).toBe('Hello world');
    expect(toPlainText('<p><br /></p>   ')).toBe('');
  });
});
