const { createIssue } = require('./utils');

module.exports = ({ page }) => {
  const setCookieHeaders = page.headers['set-cookie'];

  if (!setCookieHeaders) {
    return [];
  }

  // Normalize to array — may be a single string or array depending on the HTTP client.
  const cookies = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];

  const insecureCookies = cookies.filter((cookie) => {
    const lower = cookie.toLowerCase();
    const missingSecure = !lower.includes('secure');
    const missingHttpOnly = !lower.includes('httponly');
    return missingSecure || missingHttpOnly;
  });

  if (insecureCookies.length === 0) {
    return [];
  }

  return [
    createIssue({
      id: 'security.insecure-cookie-flags',
      category: 'Security',
      severity: 'high',
      message: `${insecureCookies.length} cookie(s) are missing Secure or HttpOnly flags.`,
      impact: 'Cookies without Secure can be transmitted over HTTP. Without HttpOnly, they are accessible to JavaScript, increasing XSS risk.',
      recommendation: 'Set the Secure and HttpOnly flags on all session and authentication cookies. Consider also adding SameSite=Strict or SameSite=Lax.',
      url: page.url,
    }),
  ];
};
