// Run with: node --test
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const code = ['steps', 'redact', 'rules', 'store'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const saved = {};
const t = vm.runInNewContext(`${code}\n;({ SECTIONS, STEPS, analyse, provesFixed, redact, isCidr, cleanAudit, newAudit, applyAnalysis, issuesOf, resetAudit, undoReset, setStatus, loadStore, saveStore })`,
  { localStorage: { getItem: k => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } } });
const net = { gw: '10.20.0.1', gw2: '' };
const scan = (ip, rows, extra = '') => `Starting Nmap 7.95\nNmap scan report for ${ip}\nHost is up (0.002s latency).\n${extra}PORT STATE SERVICE VERSION\n${rows.join('\n')}\n\nNmap done: 1 IP address (1 host up) scanned in 3 seconds`;

test('an open risky port on the router is a problem', () => {
  const r = t.analyse('usb', scan('10.20.0.1', ['139/tcp open netbios-ssn', '445/tcp open microsoft-ds ExampleSMB 1.0']), net);
  assert.equal(r.verdict, 'bad'); assert.equal(r.problems.length, 2);
});
test('closed ports pass only when the step was fully covered', () => {
  assert.equal(t.analyse('usb', scan('10.20.0.1', ['139/tcp closed netbios-ssn', '445/tcp filtered microsoft-ds']), net).verdict, 'ok');
  assert.equal(t.analyse('usb', scan('10.20.0.1', ['445/tcp closed microsoft-ds']), net).verdict, 'unclear');
  assert.equal(t.analyse('tcp', scan('10.20.0.1', ['80/tcp open http']), net).verdict, 'unclear');
  assert.equal(t.analyse('tcp', scan('10.20.0.1', ['53/tcp open domain', '80/tcp open http'], 'Not shown: 65533 closed tcp ports (reset)\n'), net).verdict, 'ok');
});
test('a router scan from the phone is read like one from Kali', () => {
  assert.equal(t.analyse('phports', scan('10.20.0.1', ['53/tcp open domain', '139/tcp closed x', '445/tcp closed x']), net).verdict, 'ok');
  assert.equal(t.analyse('phports', scan('10.20.0.1', ['23/tcp open telnet', '139/tcp closed x', '445/tcp closed x']), net).verdict, 'bad');
  assert.equal(t.analyse('phports', scan('10.20.0.1', ['80/tcp open http']), net).verdict, 'unclear');
});
test('missing evidence is never a pass', () => {
  for (const s of t.STEPS) for (const text of ['', 'command not found', 'Starting Nmap 7.95\nNote: Host seems down.\nNmap done: 1 IP address (0 hosts up) scanned in 2 seconds']) assert.equal(t.analyse(s.id, text, net).verdict, 'unclear', s.id);
  assert.equal(t.analyse('usb', scan('10.20.0.1', ['139/tcp closed x', '445/tcp closed x']).replace(/Nmap done.*/, ''), net).verdict, 'unclear');
});
test('a scan of the wrong host proves nothing', () => {
  assert.equal(t.analyse('usb', scan('10.20.0.9', ['139/tcp closed x', '445/tcp closed x']), net).verdict, 'unclear');
  assert.equal(t.analyse('scan', scan('10.20.0.1', [], 'All 1000 scanned ports on 10.20.0.1 are in ignored states.\n'), net).verdict, 'unclear');
  assert.equal(t.analyse('scan', scan('203.0.113.7', [], 'All 1000 scanned ports on 203.0.113.7 are in ignored states.\n'), net).verdict, 'ok');
});
test('open|filtered is not a finding', () => {
  const r = t.analyse('udp', scan('10.20.0.1', ['53/udp open domain', '161/udp open|filtered snmp', '1900/udp closed upnp']), net);
  assert.equal(r.verdict, 'unclear'); assert.equal(r.problems.length, 0);
});
test('UPnP, Wi-Fi, bridged and route output', () => {
  assert.equal(t.analyse('upnpc', 'No IGD UPnP Device found on the network !', net).verdict, 'ok');
  assert.equal(t.analyse('upnpc', 'Found valid IGD : http://10.20.0.1:5000/ctl\n 0 TCP 25565->10.20.0.7:25565 \'x\' \'\' 0', net).verdict, 'bad');
  assert.equal(t.analyse('wifi', '    Authentication         : WPA2-Personal\n    Cipher                 : CCMP', net).verdict, 'ok');
  assert.equal(t.analyse('wifi', '    Authentication         : WPA2-Personal\n    Cipher                 : TKIP', net).verdict, 'bad');
  assert.equal(t.analyse('bridged', 'default via 10.20.0.1 dev eth0', net).verdict, 'ok');
  assert.equal(t.analyse('bridged', 'default via 10.0.2.2 dev eth0', net).verdict, 'bad');
  assert.equal(t.analyse('nat', 'traceroute to 8.8.8.8 (8.8.8.8), 30 hops max\n 1  10.20.0.1  1 ms\n 2  100.64.0.1  5 ms', net).verdict, 'ok');
  assert.equal(t.analyse('nat', 'traceroute to 8.8.8.8 (8.8.8.8), 30 hops max\n 1  10.20.0.1  1 ms\n 2  192.168.0.1  5 ms', net).verdict, 'unclear');
});
test('an issue closes only on a closed row for the same port and host', () => {
  const a = Object.assign(t.newAudit('x'), net);
  t.applyAnalysis(a, 'usb', scan('10.20.0.1', ['139/tcp closed x', '445/tcp open x']), '');
  assert.equal(a.checks.usb.status, 'bad');
  const issue = a.issues['usb-port-tcp-445'];
  assert.equal(t.provesFixed(issue, scan('10.20.0.1', ['80/tcp closed http']), a), false);
  assert.equal(t.provesFixed(issue, scan('10.20.0.9', ['445/tcp closed x']), a), false);
  assert.equal(t.provesFixed(issue, scan('10.20.0.1', ['445/tcp closed x']), a), true);
  t.applyAnalysis(a, 'usb', scan('10.20.0.1', ['139/tcp closed x', '445/tcp closed x']), '');
  assert.equal(a.checks.usb.status, 'ok'); assert.equal(issue.status, 'closed');
});
test('identifiers are hidden, private addresses stay', () => {
  const out = t.redact('00:11:22:33:44:55 00:11:22:33:44:55 10.0.0.5 203.0.113.7 198.51.100.2 8.8.8.8\n    SSID : secret-name\n2001:db8::1', '203.0.113.7');
  for (const s of ['33:44:55', '203.0.113.7', '198.51.100.2', 'secret-name', '2001:db8']) assert.ok(!out.includes(s), s);
  for (const s of ['10.0.0.5', '8.8.8.8', '[my-public-ip]', '00:11:22:device-1 00:11:22:device-1']) assert.ok(out.includes(s), s);
});
test('only private ranges of /16 or smaller are accepted', () => {
  for (const s of ['10.0.0.0/22', '192.168.1.0/24']) assert.equal(t.isCidr(s), true, s);
  for (const s of ['10.0.0.0/8', '8.8.8.0/24', '10.0.0.0', '10.0.0.0/24; rm -rf ~', '10.0.0.0/24/1']) assert.equal(t.isCidr(s), false, s);
});
test('imported data is cleaned', () => {
  const a = t.cleanAudit({ name: 'n', gw: '1.1.1.1;id', checks: { usb: { status: '<img>', note: 5 }, constructor: { status: 'ok' } }, issues: { '"><x': { step: 'usb' }, good: { step: 'usb', severity: 'x"', title: 't' }, bad: { step: 'nope' } } });
  assert.equal(a.gw, ''); assert.equal(a.checks.usb.status, ''); assert.deepEqual(Object.keys(a.checks), ['usb']); assert.deepEqual(Object.keys(a.issues), ['good']); assert.equal(a.issues.good.severity, 'medium');
});
test('reset can be undone after a reload', () => {
  const a = t.newAudit('x'); t.setStatus(a, 'wps', 'bad'); t.setStatus(a, 'dns', 'ok');
  t.resetAudit(a, 'wps'); assert.equal(a.checks.wps, undefined); assert.equal(a.checks.dns.status, 'ok');
  t.saveStore({ current: 'abc', audits: { abc: a } });
  const b = t.loadStore().audits.abc; t.undoReset(b);
  assert.equal(b.checks.wps.status, 'bad'); assert.equal(t.issuesOf(b, 'wps', 'open').length, 1);
});
test('step data is complete', () => {
  assert.equal(new Set(t.STEPS.map(s => s.id)).size, t.STEPS.length);
  for (const s of t.STEPS) { assert.ok(s.title && s.expected && s.problem.fix.length, s.id); for (const l of s.links) assert.match(l.url, /^https?:\/\//); for (const v of [...s.videos.how, ...s.videos.fix]) assert.match(v.id, /^[\w-]{11}$/); }
});
