// Offline reading of command output. Every rule needs direct evidence in the text:
// when the evidence is missing the verdict is "unclear", never "ok".
const PORTS = {
  21: ['FTP', 'high', 'FTP מעביר סיסמאות בלי הצפנה.'],
  22: ['SSH', 'low', 'SSH הוא מוצפן, אבל בנתב ביתי לרוב אין בו צורך.'],
  23: ['Telnet', 'high', 'Telnet מעביר הכול, כולל סיסמה, בלי הצפנה.'],
  139: ['NetBIOS / SMB', 'high', 'שיתוף קבצים. בנתבים רצה לרוב גרסת Samba ישנה.'],
  445: ['SMB', 'high', 'שיתוף קבצים. בנתבים רצה לרוב גרסת Samba ישנה.'],
  161: ['SNMP', 'medium', 'SNMP יכול לחשוף את הגדרות המכשיר למי שמנחש את מילת הגישה.'],
  554: ['RTSP', 'medium', 'שידור וידאו, לרוב מצלמה. ודא שהוא דורש סיסמה.'],
  1900: ['UPnP / SSDP', 'medium', 'UPnP מאפשר לכל תוכנה ברשת לבקש פתיחת פורט לאינטרנט.'],
  3389: ['Remote Desktop', 'medium', 'שולחן עבודה מרוחק. כבה אותו אם אינך משתמש בו.'],
  5000: ['UPnP או ממשק ניהול', 'medium', 'בנתב זה לרוב UPnP, וב־NAS זה לרוב ממשק הניהול.'],
  5900: ['VNC', 'high', 'שליטה מרחוק, לעיתים בלי הצפנה או סיסמה.'],
  7547: ['TR-069', 'medium', 'ערוץ ניהול של הספק. שאל אותו לפני שאתה חוסם.'],
  49152: ['UPnP', 'medium', 'פורט נפוץ של שירות UPnP בנתבים.'],
  49153: ['UPnP', 'medium', 'פורט נפוץ של שירות UPnP בנתבים.'],
};
const ROUTER_EXPECTED = new Set(['tcp/53', 'udp/53', 'tcp/80', 'tcp/443']);
const ROUTER_STEPS = new Set(['firmware', 'upnp', 'usb', 'tcp', 'udp', 'phports']);
const OUTSIDE_STEPS = new Set(['remote', 'forward', 'scan']);

function parseScan(text) {
  const hosts = [];
  for (const line of text.split(/\r?\n/)) {
    const report = line.match(/^Nmap scan report for (.+)$/);
    if (report) {
      const ip = report[1].match(/(?:\d{1,3}\.){3}\d{1,3}/);
      hosts.push({ ip: ip ? ip[0] : '', ports: [] });
      continue;
    }
    const port = line.match(/^(\d{1,5})\/(tcp|udp)\s+(open\|filtered|closed\|filtered|open|closed|filtered|unfiltered)\s+(\S+)\s*(.*)$/);
    if (port && hosts.length) {
      hosts.at(-1).ports.push({ port: +port[1], proto: port[2], state: port[3], service: port[4], version: port[5].trim(), line: line.trim() });
    }
  }
  return { hosts, finished: /^Nmap done:/m.test(text) || /^# Nmap done/m.test(text), down: /\(0 hosts up\)|Host seems down/.test(text) };
}

// How much a scan covered: listed rows plus the ports nmap only counted.
const coverage = (scan, text) => scan.hosts.reduce((n, h) => n + h.ports.length, 0)
  + [...text.matchAll(/^(?:Not shown: |All )(\d+) /gm)].reduce((n, m) => n + +m[1], 0);
// The least evidence that lets a step pass. A scan of one port must not clear a full-scan step.
const coversSmb = scan => [139, 445].every(p => scan.hosts.every(h => h.ports.some(r => r.port === p && r.proto === 'tcp')));
const COVERS = {
  usb: coversSmb,
  phports: coversSmb,
  udp: scan => scan.hosts.every(h => h.ports.some(r => r.port === 161 && r.proto === 'udp')),
  tcp: (scan, text) => coverage(scan, text) >= 65535 * scan.hosts.length,
  scan: (scan, text) => coverage(scan, text) >= 1000,
  forward: (scan, text) => coverage(scan, text) >= 1000,
  remote: (scan, text) => coverage(scan, text) >= 5,
};

const result = (verdict, summary, extra = {}) => ({ verdict, summary, learned: [], problems: [], next: '', ...extra });

function readScan(stepId, text, net) {
  const scan = parseScan(text);
  if (scan.down || !scan.hosts.length) {
    return result('unclear', 'אין בפלט תוצאה של סריקה.', { next: scan.down ? 'ודא שהכתובת נכונה ושאתה מחובר לרשת, והרץ שוב.' : 'הדבק את כל הפלט, מהשורה Nmap scan report ועד Nmap done.' });
  }
  if (!scan.finished) return result('unclear', 'הסריקה לא הסתיימה או שהפלט נחתך.', { next: 'חכה לשורה Nmap done והדבק את כל הפלט.' });
  const outside = OUTSIDE_STEPS.has(stepId), router = ROUTER_STEPS.has(stepId);
  if (outside && scan.hosts.some(h => !h.ip || isLocalOrShared(h.ip))) {
    return result('unclear', 'נסרקה כתובת פנימית, והשלב הזה בודק מבחוץ.', { next: 'סרוק את הכתובת הציבורית מחיבור אחר, למשל נקודה חמה בטלפון.' });
  }
  const targets = [net.gw, net.gw2].filter(Boolean);
  if (router && !targets.length) return result('unclear', 'לא הוזנה כתובת נתב, ולכן אי אפשר לדעת אם נסרק הנתב.', { next: 'הזן את כתובת הנתב למעלה ונתח שוב.' });
  if (router && scan.hosts.some(h => !targets.includes(h.ip))) {
    return result('unclear', 'נסרקה כתובת שהיא לא הנתב שהזנת.', { next: `סרוק את ${net.gw}, או תקן את הכתובת למעלה.` });
  }

  const learned = [], found = {};
  for (const h of scan.hosts) for (const p of h.ports) {
    const known = PORTS[p.port];
    if (p.state === 'open') {
      const expected = router && ROUTER_EXPECTED.has(`${p.proto}/${p.port}`);
      learned.push({ line: `${h.ip} ${p.line}`, meaning: known ? known[2] : expected ? 'שירות רגיל בנתב: DNS או ממשק הניהול.' : 'שירות פתוח שהכללים לא מכירים. בדוק מה הוא ומי צריך אותו.' });
      // Inside a LAN an unknown service on a computer is common, so only known risky ports count there.
      if (expected || (!known && !router && !outside)) continue;
      const key = `port-${p.proto}-${p.port}`;
      (found[key] ??= { key, p, known, hosts: [] }).hosts.push(h.ip);
    } else if (p.state === 'open|filtered') {
      learned.push({ line: `${h.ip} ${p.line}`, meaning: 'לא התקבלה תשובה, ולכן אי אפשר לדעת אם הפורט פתוח. זה לא ממצא.' });
    }
  }
  const problems = Object.values(found).map(({ key, p, known, hosts }) => ({
    key,
    title: `${known ? known[0] : p.service} פתוח${outside ? ' לאינטרנט' : router ? ' בנתב' : ''} (${p.port}/${p.proto})`,
    severity: outside ? 'high' : known ? known[1] : 'low',
    why: `${known ? known[2] : 'שירות פתוח שהכללים לא מכירים.'} נמצא ב־${outside ? 'כתובת הציבורית' : [...new Set(hosts)].join(', ')}.${p.version ? ' הגרסה שהתגלתה: ' + p.version + '. מספר גרסה הוא חשד, לא הוכחה לחולשה.' : ''}`,
    verify: `${p.proto === 'udp' ? 'sudo nmap -sU -sV' : 'sudo nmap -sV'}${outside ? ' -Pn' : ''} -p ${p.port} ${outside ? '{pub}' : [...new Set(hosts)].join(' ')}`,
  }));
  if (problems.length) return result('bad', problems.length === 1 ? 'נמצא שירות פתוח אחד שצריך לטפל בו.' : `נמצאו ${problems.length} שירותים פתוחים שצריך לטפל בהם.`, { learned, problems, next: 'עבור ללשונית "בעיות" והתחל מהדחוף ביותר.' });
  if (learned.some(l => l.line.includes('open|filtered'))) return result('unclear', 'אין פורט שאושר כפתוח, אבל חלק לא ענו.', { learned, next: 'אם השירות כבוי בממשק הנתב, אפשר לסמן את השלב תקין.' });
  if (stepId === 'lan') return result('unclear', 'לא נמצאו שירותים מסוכנים מהרשימה המוכרת. עבור על השירותים הפתוחים וודא שכולם מוכרים לך.', { learned, next: 'אם אתה מכיר את כולם, סמן תקין.' });
  if (stepId === 'firmware') return result('unclear', 'לא נמצא שירות מסוכן, אבל סריקה לא מוכיחה שהקושחה מעודכנת.', { learned, next: 'השווה את הגרסה בממשק הנתב לאתר היצרן, ואז סמן.' });
  if (stepId === 'upnp') return result('unclear', 'הפורטים הנפוצים של UPnP סגורים, אבל הוא יכול להאזין גם בפורט אחר.', { learned, next: 'הרץ גם upnpc -l והדבק את הפלט.' });
  if (COVERS[stepId] && !COVERS[stepId](scan, text)) return result('unclear', 'לא נמצאה בעיה, אבל הסריקה לא כיסתה את כל הפורטים של השלב הזה.', { learned, next: 'הרץ את הפקודה המלאה של השלב והדבק את כל הפלט.' });
  return result('ok', outside ? 'לא נמצא פורט פתוח מבין אלה שנסרקו.' : 'לא נמצא שירות מיותר פתוח מבין הפורטים שנסרקו.', { learned, next: outside ? 'ודא שהסריקה באמת רצה מחיבור אחר, והמשך לשלב הבא.' : 'המשך לשלב הבא.' });
}

function readUpnp(text) {
  const maps = [...text.matchAll(/^\s*\d+\s+(TCP|UDP)\s+(\d+)->(\S+).*$/gm)];
  if (/Found valid IGD|Found a \(not connected\?\) IGD|Local LAN ip address/i.test(text) || maps.length) {
    return result('bad', 'UPnP פעיל והנתב עונה לבקשות.', {
      learned: maps.map(m => ({ line: m[0].trim(), meaning: `פורט ${m[2]} הופנה אוטומטית למכשיר ${m[3]}.` })),
      problems: [{ key: 'upnp', title: 'UPnP פעיל', severity: 'medium', why: 'כל תוכנה ברשת, גם נוזקה, יכולה לבקש מהנתב לפתוח פורט לאינטרנט.', verify: 'upnpc -l' }],
      next: 'כבה UPnP בנתב, הפעל אותו מחדש והרץ שוב upnpc -l.',
    });
  }
  if (/No IGD UPnP Device found/i.test(text)) return result('ok', 'אף נתב לא ענה ל־UPnP.', { learned: [{ line: 'No IGD UPnP Device found', meaning: 'לא נמצא מכשיר שמוכן לפתוח פורטים לפי בקשה.' }], next: 'המשך לשלב הבא.' });
  return null;
}

function readWifi(text) {
  // Match values, not labels: the labels are translated on a non-English Windows.
  const auth = text.match(/:\s*(WPA3[\w -]*|WPA2[\w -]*|WPA[\w -]*|WEP|Open)\s*$/im), cipher = text.match(/:\s*(CCMP|GCMP(?:-256)?|TKIP|WEP|None)\s*$/im);
  if (!auth || !cipher) return null;
  const learned = [{ line: auth[0].trim(), meaning: 'שיטת האימות של הרשת.' }, { line: cipher[0].trim(), meaning: 'CCMP הוא AES. GCMP חזק גם הוא. TKIP ו־WEP מיושנים.' }];
  if (/^WPA[23]/i.test(auth[1]) && /^(CCMP|GCMP)/i.test(cipher[1])) return result('ok', `ההצפנה טובה: ${auth[1].trim()} עם ${cipher[1]}.`, { learned, next: 'המשך לשלב הבא.' });
  return result('bad', `ההצפנה חלשה: ${auth[1].trim()} עם ${cipher[1]}.`, { learned, problems: [{ key: 'wifi', title: 'הצפנת Wi-Fi חלשה', severity: 'high', why: 'מי שנמצא בטווח קליטה עלול לקרוא תעבורה או להיכנס לרשת.', verify: 'netsh wlan show interfaces' }], next: 'בחר WPA2-AES או WPA3 בהגדרות הנתב.' });
}

function readHosts(text) {
  const rows = [...text.matchAll(/^((?:\d{1,3}\.){3}\d{1,3})\s+((?:[0-9a-f]{2}:){5}[0-9a-f]{2})\s*(.*)$/gim)];
  if (!rows.length) return null;
  return result('unclear', `נמצאו ${new Set(rows.map(r => r[1])).size} מכשירים. רק אתה יכול לומר אם כולם מוכרים.`, {
    learned: rows.slice(0, 40).map(([, ip, mac, vendor]) => ({
      line: `${ip} ${vendor}`.trim(),
      // The second-lowest bit of the first byte marks a locally administered address.
      meaning: parseInt(mac.slice(0, 2), 16) & 2 ? 'כתובת MAC פרטית, רגיל בטלפונים ובמחשבים חדשים. זהה לפי הכתובת בהגדרות המכשיר.' : 'היצרן נקבע לפי תחילת כתובת ה־MAC.',
    })),
    next: 'זהה כל שורה. אם נשאר מכשיר לא מוכר, סמן "יש בעיה". אם כולם מוכרים, סמן "תקין".',
  });
}

function readBridged(text, net) {
  const ips = [...text.matchAll(/\binet ((?:\d{1,3}\.){3}\d{1,3})\/\d+/g)].map(m => m[1]).filter(ip => !ip.startsWith('127.'));
  const via = text.match(/default via ((?:\d{1,3}\.){3}\d{1,3})/);
  if (via && net.gw) {
    const learned = [{ line: via[0], meaning: 'זה הנתב ש־Kali משתמש בו.' }];
    if (via[1] === net.gw) return result('ok', 'Kali מחובר ישירות לרשת שאתה בודק.', { learned, next: 'המשך לשלב הבא.' });
    return result('bad', 'Kali יוצא דרך נתב אחר מזה שהזנת.', { learned, problems: [{ key: 'bridged', title: 'Kali לא מחובר לרשת הנבדקת', severity: 'medium', why: 'במצב NAT הסריקה תראה את הרשת הווירטואלית ולא את הרשת האמיתית.', verify: 'ip route' }], next: 'העבר את כרטיס הרשת ל־Bridged והרץ שוב ip route.' });
  }
  if (ips.length) return result('unclear', `הכתובת של Kali היא ${ips.join(', ')}.`, { next: net.gw ? 'הדבק גם את הפלט של ip route.' : 'הזן את כתובת הנתב למעלה, והדבק את הפלט של ip route.' });
  return null;
}

function readRoute(text) {
  const hops = [...text.matchAll(/^\s*(\d+)\s+.*?((?:\d{1,3}\.){3}\d{1,3})/gm)].filter(m => !/^\s*traceroute/i.test(m[0])).map(m => ({ n: +m[1], ip: m[2], line: m[0].trim() }));
  const first = hops.find(h => h.n === 1), second = hops.find(h => h.n === 2);
  if (!first || !second) return null;
  const learned = [{ line: first.line, meaning: 'הקפיצה הראשונה היא הנתב שלך.' }, { line: second.line, meaning: isPrivate(second.ip) ? 'גם הקפיצה השנייה פרטית.' : 'הקפיצה השנייה כבר מחוץ לרשת שלך.' }];
  if (isPrivate(first.ip) && isPrivate(second.ip)) return result('unclear', 'שתי כתובות פרטיות ברצף. ייתכן שיש שני נתבים זה מאחורי זה, וייתכן שזו הרשת של הספק.', { learned, next: 'בדוק את כתובת ה־WAN בנתב. אם היא פרטית ושייכת לנתב אחר שלך, סמן "יש בעיה".' });
  return result('ok', 'נראה שיש נתב אחד בלבד.', { learned, next: 'המשך לשלב הבא.' });
}

function analyse(stepId, text, net) {
  const isNmap = /Nmap scan report|Starting Nmap|Nmap done/.test(text);
  if (stepId === 'upnpc' || stepId === 'upnp') {
    const upnp = readUpnp(text), scan = stepId === 'upnp' && isNmap ? readScan(stepId, text, net) : null;
    // Two tools can disagree. The worse answer wins.
    const both = [upnp, scan].filter(Boolean).sort((a, b) => 'bad unclear ok'.indexOf(a.verdict) - 'bad unclear ok'.indexOf(b.verdict));
    if (both.length) return { ...both[0], learned: both.flatMap(r => r.learned), problems: both.flatMap(r => r.problems) };
  }
  if (isNmap && (ROUTER_STEPS.has(stepId) || OUTSIDE_STEPS.has(stepId) || stepId === 'lan')) return readScan(stepId, text, net);
  const reader = { wifi: readWifi, hosts: readHosts, bridged: readBridged, nat: readRoute }[stepId];
  return (reader && reader(text, net)) || result('unclear', 'אין כלל אוטומטי שמזהה את הטקסט הזה.', { next: 'השווה לתשובה הצפויה למעלה וסמן בעצמך, או העתק את השאלה לעוזר AI שאתה סומך עליו.' });
}

// Is one recorded problem proven fixed by this output? A port must appear as closed or filtered on every host it was found on.
function provesFixed(issue, text, net) {
  const port = issue.key.match(/^port-(tcp|udp)-(\d+)$/);
  if (!port) { const r = analyse(issue.step, text, net); return r.verdict === 'ok'; }
  const scan = parseScan(text), affected = (issue.verify.match(/(?:\d{1,3}\.){3}\d{1,3}/g) || []);
  if (!scan.finished || !scan.hosts.length) return false;
  if (OUTSIDE_STEPS.has(issue.step) && scan.hosts.some(h => !h.ip || isLocalOrShared(h.ip))) return false;
  const rows = scan.hosts.flatMap(h => h.ports.filter(p => p.proto === port[1] && p.port === +port[2]).map(p => ({ ip: h.ip, state: p.state })));
  const safe = rows.filter(r => r.state === 'closed' || r.state === 'filtered');
  return rows.length > 0 && safe.length === rows.length && affected.every(ip => safe.some(r => r.ip === ip));
}
