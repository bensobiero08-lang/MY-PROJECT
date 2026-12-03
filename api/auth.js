// Admin login, step 1: send the browser to GitHub to sign in.
// Needs GITHUB_CLIENT_ID (and GITHUB_CLIENT_SECRET for step 2) set in Vercel → Settings → Environment Variables.
const crypto = require('crypto');

module.exports = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Admin login is not set up yet: add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Vercel.');
    return;
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const state = crypto.randomBytes(16).toString('hex');
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `https://${host}/api/callback`,
    scope: 'public_repo,read:user',
    state
  });
  res.setHeader('Set-Cookie', `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = 302;
  res.setHeader('Location', 'https://github.com/login/oauth/authorize?' + params);
  res.end();
};
