import { BlockList, isIP, isIPv4 } from 'node:net';

// Addresses that must never be reached by a request whose target an admin typed (SSRF), and the ranges
// Cloudflare calls us from (https://www.cloudflare.com/ips/).
const list = (v4, v6) => {
  const b = new BlockList();
  for (const [net, bits] of v4) b.addSubnet(net, bits, 'ipv4');
  for (const [net, bits] of v6) b.addSubnet(net, bits, 'ipv6');
  return b;
};
const cidr = (s) => s.split(/\s+/).map((c) => { const [net, bits] = c.split('/'); return [net, Number(bits)]; });

const PRIVATE = list(
  cidr('0.0.0.0/8 10.0.0.0/8 100.64.0.0/10 127.0.0.0/8 169.254.0.0/16 172.16.0.0/12 192.0.0.0/24 192.0.2.0/24 192.88.99.0/24 192.168.0.0/16 198.18.0.0/15 198.51.100.0/24 203.0.113.0/24 224.0.0.0/4 240.0.0.0/4'),
  cidr('::/128 ::1/128 64:ff9b::/96 64:ff9b:1::/48 100::/64 2001::/32 2001:db8::/32 2002::/16 fc00::/7 fe80::/10 fec0::/10 ff00::/8'),
);
const CLOUDFLARE = list(
  cidr('173.245.48.0/20 103.21.244.0/22 103.22.200.0/22 103.31.4.0/22 141.101.64.0/18 108.162.192.0/18 190.93.240.0/20 188.114.96.0/20 197.234.240.0/22 198.41.128.0/17 162.158.0.0/15 104.16.0.0/13 104.24.0.0/14 172.64.0.0/13 131.0.72.0/22'),
  cidr('2400:cb00::/32 2606:4700::/32 2803:f800::/32 2405:b500::/32 2405:8100::/32 2a06:98c0::/29 2c0f:f248::/32'),
);

const inList = (b, ip) => !!isIP(ip) && b.check(ip, isIPv4(ip) ? 'ipv4' : 'ipv6');
// "::ffff:10.0.0.1" and "::ffff:a00:1" are the same address as 10.0.0.1.
const unmap = (ip) => {
  const m = /^::ffff:(?:(\d+\.\d+\.\d+\.\d+)|([0-9a-f]{1,4}):([0-9a-f]{1,4}))$/i.exec(ip);
  if (!m) return ip;
  if (m[1]) return m[1];
  const [hi, lo] = [parseInt(m[2], 16), parseInt(m[3], 16)];
  return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
};

export const isPrivateIp = (ip) => !isIP(unmap(ip)) || inList(PRIVATE, unmap(ip));

// The visitor's address for rate limits. `req.ip` is the caller of our own reverse proxy (only loopback is
// trusted). When that caller is Cloudflare, the header it always overwrites holds the visitor. Anyone else
// sending the header is ignored, so nobody can pick their own address to escape a limit.
export function clientIp(req) {
  const ip = unmap(req.ip ?? '');
  const cf = req.headers['cf-connecting-ip'];
  return inList(CLOUDFLARE, ip) && typeof cf === 'string' && isIP(cf) ? cf : ip;
}
