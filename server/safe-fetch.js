import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { isIP } from 'node:net';
import { config } from './config.js';
import { isPrivateIp } from './net.js';

// The only way modules should call the internet. The target can come from a setting an admin typed, so:
// only http(s), never a private, loopback or link-local address (checked on the address the socket really
// connects to, so a name that changes its answer cannot slip through), no redirects, short timeout, size cap.

const LOCAL_NAME = /(^|\.)(localhost|local|internal|lan|home\.arpa)\.?$/i;
// Exceptions the person who runs the machine wrote in .env (LOCAL_HOSTS). The admin panel cannot change them.
const mine = (host) => config.LOCAL_HOSTS.includes(host.toLowerCase());
const fail = (code, message) => Object.assign(new Error(message ?? code), { code });

export function checkUrl(input) {
  let url;
  try { url = new URL(String(input).trim()); } catch { throw fail('bad_url', 'This address is not valid.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw fail('bad_url', 'This address is not valid.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (!mine(host) && (LOCAL_NAME.test(host) || (isIP(host) && isPrivateIp(host)))) throw fail('private_address', 'Private and local addresses are not allowed.');
  return url;
}

function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (err, found) => {
    if (err) return callback(err);
    const ok = mine(hostname) ? found : found.filter((a) => !isPrivateIp(a.address));
    if (!ok.length) return callback(fail('private_address', 'Private and local addresses are not allowed.'));
    return options.all ? callback(null, ok) : callback(null, ok[0].address, ok[0].family);
  });
}

export function request(input, { method = 'GET', headers = {}, body, timeout = 10_000, maxBytes = 2 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const url = checkUrl(input);
    const form = body instanceof URLSearchParams;
    const payload = body === undefined ? undefined : typeof body === 'string' || Buffer.isBuffer(body) ? body : form ? body.toString() : JSON.stringify(body);
    const type = payload === undefined ? {} : { 'content-type': form ? 'application/x-www-form-urlencoded' : 'application/json', 'content-length': Buffer.byteLength(payload) };
    const req = (url.protocol === 'https:' ? https : http).request(url, {
      method, lookup: safeLookup, headers: { accept: 'application/json', 'user-agent': 'GuildOP', ...type, ...headers },
    }, (res) => {
      const chunks = [];
      let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size > maxBytes) return req.destroy(fail('too_large', 'The answer is too large.'));
        chunks.push(c);
      });
      res.on('error', reject);
      res.on('end', () => { clearTimeout(timer); resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, headers: res.headers, text: Buffer.concat(chunks).toString('utf8') }); });
    });
    // One deadline for the whole exchange, so a server that sends one byte a second cannot hold a socket.
    const timer = setTimeout(() => req.destroy(fail('timeout', 'The server did not answer in time.')), timeout);
    req.on('error', (e) => { clearTimeout(timer); reject(e); });
    req.end(payload);
  });
}

export async function json(url, options) {
  const res = await request(url, options);
  if (!res.ok) throw Object.assign(fail('http', `HTTP ${res.status}`), { status: res.status });
  try { return JSON.parse(res.text); } catch { throw fail('bad_json', 'The server did not send JSON.'); }
}
