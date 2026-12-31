// Address helpers, and hiding of identifiers before text is saved or copied out of the page.
const isIp = v => /^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split('.').every(n => +n < 256);
const isCidr = v => {
  const [ip, bits, extra] = String(v).split('/');
  // Nothing wider than /16: a typo such as /1 must not turn into a scan of half the internet.
  return extra === undefined && isIp(ip) && /^\d{1,2}$/.test(bits || '') && +bits >= 16 && +bits <= 32 && isPrivate(ip);
};
const isPrivate = ip => {
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
};
const isLocalOrShared = ip => {
  const [a, b] = ip.split('.').map(Number);
  return isPrivate(ip) || a === 0 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127);
};
const WELL_KNOWN = new Set(['1.1.1.1', '1.0.0.1', '8.8.8.8', '8.8.4.4', '9.9.9.9', '149.112.112.112', '45.33.32.156']);

// The same identifier always becomes the same label, so repeats stay visible in the output.
function redact(text, publicIp = '', keepIps = false) {
  const seen = { mac: {}, ip4: {}, ip6: {} };
  const label = (kind, value) => (seen[kind][value] ??= Object.keys(seen[kind]).length + 1);
  return String(text)
    .replace(/\b([0-9a-f]{2}[:-][0-9a-f]{2}[:-][0-9a-f]{2})([:-][0-9a-f]{2}){3}\b/gi,
      (mac, vendor) => `${vendor}:device-${label('mac', mac.toLowerCase().replace(/-/g, ':'))}`)
    .replace(/^(\s*(?:SSID(?: \d+)?|Profile|Key Content)\s*:).*$/gim, '$1 [hidden]')
    .replace(/\b[23][0-9a-f]{3}:[0-9a-f:]{4,}/gi, ip => `[public-ipv6-${label('ip6', ip)}]`)
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, ip => {
      if (publicIp && ip === publicIp) return '[my-public-ip]';
      if (keepIps || !isIp(ip) || isLocalOrShared(ip) || WELL_KNOWN.has(ip)) return ip;
      return `[public-ip-${label('ip4', ip)}]`;
    });
}
