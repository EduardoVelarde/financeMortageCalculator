import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';

const origin = 'http://127.0.0.1:3199';
const issuer = `${origin}/auth/v1`;
const client = 'finance-test';
const secret = 'finance-test-secret';
const callback = 'http://127.0.0.1:3100/auth/callback';
const { privateKey, publicKey } = await generateKeyPair('ES256', { extractable: true });
const jwk = { ...await exportJWK(publicKey), kid: 'fixture', alg: 'ES256', use: 'sig' };
const pending = new Map();
const codes = new Map();
let allowed = true;
let mode = 'normal';

function json(response, value, status = 200) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

createServer(async (request, response) => {
  const url = new URL(request.url, origin);
  if (url.pathname === '/favicon.ico') {
    response.writeHead(204);
    return response.end();
  }
  if (url.pathname === '/health') return json(response, { ready: true });
  if (url.pathname === '/auth/v1/.well-known/openid-configuration') return json(response, {
    issuer,
    authorization_endpoint: `${origin}/authorize`,
    token_endpoint: `${origin}/token`,
    jwks_uri: `${origin}/jwks`,
    response_types_supported: ['code'],
    subject_types_supported: ['public'],
    id_token_signing_alg_values_supported: ['ES256'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['client_secret_post']
  });
  if (url.pathname === '/jwks') return json(response, { keys: [jwk] });
  if (url.pathname === '/authorize') {
    const params = url.searchParams;
    if (params.get('client_id') !== client || params.get('redirect_uri') !== callback || params.get('code_challenge_method') !== 'S256') {
      return json(response, { error: 'invalid_client' }, 400);
    }
    const attempt = randomUUID();
    pending.set(attempt, params);
    response.writeHead(200, { 'Content-Type': 'text/html' });
    return response.end(`<!doctype html><title>ProductHub QA</title><link rel="icon" href="data:,"><form action="/approve"><button name="attempt" value="${attempt}">Autorizar en el entorno de prueba</button></form>`);
  }
  if (url.pathname === '/approve') {
    const attempt = url.searchParams.get('attempt');
    const params = pending.get(attempt);
    pending.delete(attempt);
    if (!params) return json(response, { error: 'invalid_request' }, 400);
    const code = randomUUID();
    codes.set(code, params);
    const redirect = new URL(callback);
    redirect.searchParams.set('code', code);
    redirect.searchParams.set('state', params.get('state'));
    response.writeHead(302, { Location: redirect.href });
    return response.end();
  }
  if (url.pathname === '/token' && request.method === 'POST') {
    const body = [];
    for await (const chunk of request) body.push(chunk);
    const form = new URLSearchParams(Buffer.concat(body).toString());
    if (form.get('grant_type') === 'refresh_token') {
      if (mode === 'expired' || form.get('refresh_token') !== 'qa-refresh' ||
          form.get('client_id') !== client || form.get('client_secret') !== secret) {
        return json(response, { error: 'invalid_grant' }, 400);
      }
      return json(response, { access_token: 'qa-renewed', refresh_token: 'qa-rotated', token_type: 'Bearer', expires_in: 3600 });
    }
    const code = form.get('code');
    const params = codes.get(code);
    codes.delete(code);
    const challenge = createHash('sha256').update(form.get('code_verifier') ?? '').digest('base64url');
    if (!params || params.get('code_challenge') !== challenge || form.get('redirect_uri') !== callback
      || form.get('client_id') !== client || form.get('client_secret') !== secret) {
      return json(response, { error: 'invalid_grant' }, 400);
    }
    const idToken = await new SignJWT({ nonce: params.get('nonce') }).setProtectedHeader({ alg: 'ES256', kid: jwk.kid })
      .setIssuer(issuer).setAudience(client).setSubject('qa-person').setIssuedAt().setExpirationTime('1h').sign(privateKey);
    return json(response, { access_token: 'qa-access', refresh_token: 'qa-refresh', token_type: 'Bearer', expires_in: 3600, id_token: idToken });
  }
  if (url.pathname === '/api/v1/products/finance-mortgage/access') {
    if (mode === 'outage') return json(response, { allowed: false }, 503);
    if (mode === 'invalid' || !['Bearer qa-renewed', ...(mode === 'normal' ? ['Bearer qa-access'] : [])].includes(request.headers.authorization)) return json(response, { allowed: false }, 401);
    return json(response, { allowed }, allowed ? 200 : 403);
  }
  if (url.pathname === '/fixture/entitlement' && request.method === 'POST') {
    mode = url.searchParams.get('mode') ?? 'normal';
    allowed = url.searchParams.get('allowed') === 'true';
    return json(response, { allowed });
  }
  return json(response, { error: 'not_found' }, 404);
}).listen(3199, '127.0.0.1');
