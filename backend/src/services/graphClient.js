/**
 * Microsoft Graph API client — authenticated with Azure AD client credentials.
 * The backend authenticates as the app itself (no user login needed).
 */

const { ClientSecretCredential } = require('@azure/identity');

const TENANT_ID     = process.env.AZURE_TENANT_ID;
const CLIENT_ID     = process.env.AZURE_CLIENT_ID;
const CLIENT_SECRET = process.env.AZURE_CLIENT_SECRET;

// Token cache
let _tokenCache = { token: null, expiresAt: 0 };

/**
 * Get a valid access token for Microsoft Graph API.
 * Refreshes automatically when expired.
 */
async function getAccessToken() {
  const now = Date.now();
  if (_tokenCache.token && now < _tokenCache.expiresAt - 60_000) {
    return _tokenCache.token;
  }

  if (!TENANT_ID || !CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Missing Azure credentials. Set AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET in .env');
  }

  const credential = new ClientSecretCredential(TENANT_ID, CLIENT_ID, CLIENT_SECRET);
  const tokenResponse = await credential.getToken('https://graph.microsoft.com/.default');

  _tokenCache = {
    token:     tokenResponse.token,
    expiresAt: tokenResponse.expiresOnTimestamp,
  };

  return _tokenCache.token;
}

/**
 * Make an authenticated Graph API request.
 * @param {string} method  - HTTP method
 * @param {string} path    - Graph path (e.g. '/sites/{id}/drives')
 * @param {object} [body]  - JSON body for POST/PATCH
 */
async function graphRequest(method, path, body) {
  const token = await getAccessToken();
  const url = path.startsWith('http') ? path : `https://graph.microsoft.com/v1.0${path}`;

  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(url, opts);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Graph API ${method} ${path} → ${res.status}: ${text}`);
  }
  // 204 No Content → no body
  if (res.status === 204) return null;
  return res.json();
}

module.exports = { graphRequest, getAccessToken };
