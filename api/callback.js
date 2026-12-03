// Admin login, step 2: GitHub sends the browser back here with a code.
// We swap it for a token and hand that to the /admin window that opened the login popup.
module.exports = async (req, res) => {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const origin = `https://${host}`;
  const url = new URL(req.url, origin);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const saved = ((req.headers.cookie || '').match(/(?:^|;\s*)oauth_state=([a-f0-9]+)/) || [])[1];

  let status = 'error';
  let content = { message: 'Login check failed. Close this window and try again.' };

  if (code && state && saved && state === saved) {
    try {
      const r = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code
        })
      });
      const data = await r.json();
      if (data.access_token) {
        status = 'success';
        content = { token: data.access_token, provider: 'github' };
      } else {
        content = { message: data.error_description || 'GitHub did not return a login token.' };
      }
    } catch (e) {
      content = { message: 'Could not reach GitHub. Try again.' };
    }
  }

  const safe = v => JSON.stringify(v).replace(/</g, '\\u003c');
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;

  res.setHeader('Set-Cookie', 'oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(`<!doctype html><meta charset="utf-8"><title>Signing in…</title>
<p style="font-family:sans-serif;padding:24px">Signing you in… this window will close by itself.</p>
<script>
(function () {
  var origin = ${safe(origin)}, message = ${safe(message)};
  if (!window.opener) { document.body.textContent = 'Please open the admin page and log in from there.'; return; }
  function receive(e) {
    if (e.origin !== origin) return;
    window.removeEventListener('message', receive);
    window.opener.postMessage(message, origin);
  }
  window.addEventListener('message', receive);
  window.opener.postMessage('authorizing:github', origin);
})();
</script>`);
};
