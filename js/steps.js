// The audit path: every section, step, command, expected answer, fix and video.
// Placeholders in commands: {gw} router, {gw2} second router, {net} subnet, {pub} public address.
// Step ids are used as storage keys, so keep them stable.
const SECTIONS = [
  {
    id: "router",
    title: "הנתב",
    heading: "הגדרות הנתב",
    steps: [
      {
        id: "login",
        title: "להיכנס לממשק הניהול",
        where: "Windows ודפדפן",
        do: [
          "ב־Windows הרץ ipconfig. הכתובת ליד Default Gateway היא הנתב.",
          "פתח דפדפן וגלוש לכתובת הנתב.",
          "שם המשתמש והסיסמה הראשוניים מופיעים לרוב על מדבקה בתחתית הנתב, או בהגדרות של אפליקציית היצרן.",
          "אם יש שני נתבים, חזור על כל החלק הזה בכל אחד."
        ],
        commands: [
          "ipconfig",
          "http://{gw}"
        ],
        expected: "נפתח מסך כניסה, ואחרי הכניסה אתה רואה דגם וגרסת קושחה. רשום את הדגם בהערות.",
        caution: "אזהרת תעודה בכתובת הפנימית של הנתב נפוצה, כי התעודה חתומה עצמית. אם הנתב שייך לספק, ייתכן שחלק מההגדרות נעולות ותצטרך לבקש מהתמיכה.",
        links: [],
        problem: {
          title: "אין גישה לממשק הנתב",
          severity: "medium",
          fix: [
            "נסה גם https במקום http.",
            "אם הסיסמה לא ידועה, חפש אותה באפליקציה של הספק או התקשר לתמיכה.",
            "איפוס בכפתור הפיזי הוא המוצא האחרון: הוא מוחק את כל ההגדרות, כולל חיבור האינטרנט."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "S_tcAbfL1Uk",
              title: "192.168.1.1 Admin Login Guide"
            }
          ],
          fix: [
            {
              id: "Y-8aWLtJQdA",
              title: "How To Check Router Admin Password"
            }
          ],
          howSearch: "router login 192.168.1.1",
          fixSearch: "router admin password reset"
        }
      },
      {
        id: "firmware",
        title: "קושחה מעודכנת ודגם שעדיין נתמך",
        where: "ממשק הנתב",
        do: [
          "חפש Firmware, System Update או Administration.",
          "לפני העדכון, שמור גיבוי של ההגדרות.",
          "חפש את הדגם באתר היצרן ובדוק מתי יצא העדכון האחרון.",
          "חפש את הדגם ברשימת החולשות המנוצלות של CISA.",
          "כדי לראות אילו גרסאות רצות בפועל, הרץ ב־Kali:"
        ],
        commands: [
          "sudo nmap -sV -p 21,22,23,53,80,139,443,445 {gw}"
        ],
        expected: "אין עדכון ממתין, עדכון אוטומטי פעיל אם יש, והיצרן עדיין מפרסם תיקוני אבטחה לדגם.",
        caution: "אל תנתק חשמל בזמן עדכון. הורד קושחה רק מאתר היצרן. אם הדגם הגיע לסוף התמיכה, שום הגדרה לא תפצה על כך וצריך להחליף אותו.",
        links: [
          {
            title: "חולשות מנוצלות (CISA KEV)",
            url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
          },
          {
            title: "חיפוש CVE לפי דגם",
            url: "https://nvd.nist.gov/vuln/search"
          },
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "קושחה ישנה או דגם שלא נתמך",
          severity: "medium",
          fix: [
            "התקן את העדכון מממשק הנתב.",
            "אם אין עדכון והנתב של הספק, בקש ממנו גרסה חדשה או החלפת נתב.",
            "עד אז, כבה כל שירות שאתה לא צריך: שיתוף קבצים, UPnP וניהול מרחוק."
          ],
          verify: "sudo nmap -sV -p 21,22,23,53,80,139,443,445 {gw}"
        },
        videos: {
          how: [
            {
              id: "A8dcvTcrlX4",
              title: "How to update Router Firmware"
            }
          ],
          fix: [
            {
              id: "cX51jLG3FGw",
              title: "How to Update Router Firmware Safely"
            }
          ],
          howSearch: "router firmware",
          fixSearch: "router firmware update failed fix"
        }
      },
      {
        id: "adminpw",
        title: "סיסמת ניהול ייחודית",
        where: "ממשק הנתב",
        do: [
          "חפש Administration או System ואז Password.",
          "קבע סיסמה ארוכה ושמור אותה במנהל סיסמאות. היא צריכה להיות שונה מסיסמת ה־Wi-Fi."
        ],
        commands: [],
        expected: "הסיסמה מהמדבקה כבר לא עובדת.",
        caution: "סיסמת הניהול וסיסמת ה־Wi-Fi הן שני דברים שונים. מי שיש לו את הראשונה יכול לשנות DNS ולהפנות את כל הבית לאתרים מזויפים.",
        links: [
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "סיסמת ניהול ברירת מחדל או חוזרת",
          severity: "medium",
          fix: [
            "קבע סיסמה חדשה וארוכה בממשק הנתב.",
            "שמור אותה במנהל סיסמאות.",
            "התנתק ונסה להיכנס עם הסיסמה הישנה. היא צריכה להידחות."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "sjrvvbnhNA8",
              title: "איך לשנות שם משתמש וסיסמא לראוטר שלכם"
            }
          ],
          fix: [
            {
              id: "moq7oCovtXc",
              title: "How to Change TP-Link Router Admin Password"
            }
          ],
          howSearch: "change router admin password",
          fixSearch: "change router admin password"
        }
      },
      {
        id: "wifi",
        title: "הצפנת Wi-Fi מסוג WPA3 או WPA2-AES",
        where: "ממשק הנתב ו־Windows",
        do: [
          "בנתב, חפש Wireless ואז Security, ובחר WPA3-Personal או WPA2/WPA3. אם אין, בחר WPA2-AES.",
          "ודא מה קיבלת בפועל: ב־Windows, פתח PowerShell והרץ:"
        ],
        commands: [
          "netsh wlan show interfaces"
        ],
        expected: "בשורה Authentication מופיע WPA3-Personal או WPA2-Personal, ובשורה Cipher מופיע CCMP (שהוא AES) או GCMP.",
        caution: "WEP, WPA בלי מספר, TKIP או Open הם ממצא לתיקון מיידי. החלפת סיסמת ה־Wi-Fi מנתקת את כל המכשירים, ומכשירים ישנים לא תמיד תומכים ב־WPA3.",
        links: [
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "הצפנת Wi-Fi חלשה",
          severity: "medium",
          fix: [
            "בחר WPA2-AES או WPA3 בהגדרות ה־Wireless.",
            "קבע סיסמת Wi-Fi חדשה וחבר מחדש את המכשירים."
          ],
          verify: "netsh wlan show interfaces"
        },
        videos: {
          how: [
            {
              id: "0lPZQeymZNA",
              title: "How To Check WI-FI Network Security Type in Windows 11 & 10"
            }
          ],
          fix: [
            {
              id: "GEXIqJTPmaY",
              title: "WPA2 vs WPA3: Check Your Devices Before Changing Wi-Fi Security"
            }
          ],
          howSearch: "check wifi security type windows 11",
          fixSearch: "change router wifi security to WPA3"
        }
      },
      {
        id: "wps",
        title: "WPS כבוי",
        where: "ממשק הנתב",
        do: [
          "חפש WPS תחת Wireless או Advanced וכבה אותו, גם ב־2.4GHz וגם ב־5GHz."
        ],
        commands: [],
        expected: "WPS מופיע כ־Disabled.",
        caution: "WPS עם קוד PIN עוקף סיסמת Wi-Fi חזקה, כי הקוד קצר וניתן לניחוש.",
        links: [
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "WPS פעיל",
          severity: "medium",
          fix: [
            "כבה WPS בשני התדרים.",
            "הפעל את הנתב מחדש ובדוק שההגדרה נשמרה."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "YmtRKzzIRjo",
              title: "Why You Should Disable The WPS Button On Your Router"
            }
          ],
          fix: [
            {
              id: "yrr6yr0Wu-s",
              title: "How to Disable WPS on Wi-Fi Router (2025)"
            }
          ],
          howSearch: "what is WPS router security",
          fixSearch: "disable WPS on router"
        }
      },
      {
        id: "upnp",
        title: "UPnP כבוי",
        where: "ממשק הנתב",
        do: [
          "חפש UPnP תחת Advanced, NAT או Firewall וכבה אותו.",
          "אמת ב־Kali:"
        ],
        commands: [
          "upnpc -l",
          "sudo nmap -sV -p 1900,5000,49152-49155 {gw}"
        ],
        expected: "UPnP מופיע כ־Disabled, upnpc כותב No IGD UPnP Device found, והפורטים closed.",
        caution: "UPnP מאפשר לכל תוכנה בבית, כולל נוזקה, לפתוח פורט לאינטרנט בלי אישור. כיבוי עלול לפגוע בקונסולות ובמשחקים. אם משהו הפסיק לעבוד, פתח לו פורט ידני אחד.",
        links: [
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "UPnP פעיל",
          severity: "medium",
          fix: [
            "כבה UPnP בנתב ושמור.",
            "הפעל את הנתב מחדש כדי למחוק הפניות ישנות.",
            "אם משחק או קונסולה הפסיקו לעבוד, הגדר להם הפניית פורט ידנית אחת."
          ],
          verify: "sudo nmap -sV -p 1900,5000,49152-49155 {gw}"
        },
        videos: {
          how: [
            {
              id: "KdX-F95bJWA",
              title: "How To Check if UPnP Is Enabled On Your Router"
            }
          ],
          fix: [
            {
              id: "9ZN1WlY20_Y",
              title: "Why You Should Disable UPnP"
            }
          ],
          howSearch: "check if UPnP is enabled on router",
          fixSearch: "disable UPnP on router"
        }
      },
      {
        id: "remote",
        title: "ניהול מרחוק כבוי",
        where: "ממשק הנתב",
        do: [
          "חפש Remote Management, Remote Access או WAN Access וכבה.",
          "אם אתה לא משתמש באפליקציית ענן של היצרן, כבה גם אותה.",
          "האימות נעשה מחוץ לבית, דרך נקודה חמה בטלפון:"
        ],
        commands: [
          "nmap -Pn -p 80,443,8080,8443,7547 {pub}"
        ],
        expected: "אפשר להיכנס לממשק רק מתוך הבית, ומבחוץ כל הפורטים filtered או closed.",
        caution: "בנתב של ספק ייתכן שיישאר ערוץ ניהול של הספק (TR-069). בדוק איתו לפני שאתה חוסם אותו.",
        links: [
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "ניהול הנתב פתוח מבחוץ",
          severity: "high",
          fix: [
            "כבה Remote Management ושמור.",
            "החלף את סיסמת הניהול, כי ייתכן שכבר ניסו אותה.",
            "אם ההגדרה נעולה, בקש מהספק לכבות."
          ],
          verify: "nmap -Pn -p 80,443,8080,8443,7547 {pub}"
        },
        videos: {
          how: [
            {
              id: "S3uI5cyGaNU",
              title: "Secure Your Home Router Step by Step (Full Tutorial)"
            }
          ],
          fix: [
            {
              id: "HFJhE3SLVYY",
              title: "How to Secure Your Home Wi-Fi Router: The Settings That Matter"
            }
          ],
          howSearch: "router remote management setting explained",
          fixSearch: "disable remote management on router"
        }
      },
      {
        id: "usb",
        title: "שיתוף הקבצים בנתב (Samba) כבוי",
        where: "ממשק הנתב ו־Kali",
        do: [
          "חפש USB, Storage, File Sharing או Samba וכבה.",
          "אמת ב־Kali:"
        ],
        commands: [
          "sudo nmap -sV -p 139,445 {gw}"
        ],
        expected: "שני הפורטים closed או filtered.",
        caution: "גרסת Samba בנתב לרוב ישנה מאוד. אם אתה באמת משתף דיסק דרך הנתב, העבר אותו למחשב או ל־NAS מעודכן לפני הכיבוי.",
        links: [],
        problem: {
          title: "שיתוף קבצים ישן פתוח בנתב",
          severity: "medium",
          fix: [
            "כבה Samba או File Sharing בהגדרות ה־USB.",
            "נתק את הדיסק מהנתב.",
            "אם אין אפשרות לכבות, בקש מהספק."
          ],
          verify: "sudo nmap -sV -p 139,445 {gw}"
        },
        videos: {
          how: [
            {
              id: "QcL2oOCfoRk",
              title: "D-Link Dual Band Router USB Storage Sharing settings and Security"
            }
          ],
          fix: [
            {
              id: "YuwhbZAvw1g",
              title: "How to share a USB Drive on TP Link Router"
            }
          ],
          howSearch: "router USB file sharing Samba settings",
          fixSearch: "turn off router USB file sharing Samba"
        }
      },
      {
        id: "forward",
        title: "אין הפניות פורטים מיותרות ואין DMZ",
        where: "ממשק הנתב",
        do: [
          "חפש Port Forwarding, Virtual Server ו־DMZ.",
          "לכל שורה, שאל מי יצר אותה ולאיזה מכשיר היא מפנה."
        ],
        commands: [],
        expected: "הרשימה ריקה, או שאתה יודע להסביר כל שורה. DMZ כבוי.",
        caution: "הפניה למצלמה, ל־NAS או לשולחן עבודה מרוחק (3389) חושפת את המכשיר לכל האינטרנט.",
        links: [],
        problem: {
          title: "הפניית פורט מיותרת",
          severity: "medium",
          fix: [
            "מחק כל שורה שאתה לא יכול להסביר וכבה DMZ.",
            "לגישה מרחוק למכשיר בבית, השתמש ב־VPN במקום בפורט פתוח."
          ],
          verify: "sudo nmap -Pn -sS --top-ports 1000 {pub}"
        },
        videos: {
          how: [
            {
              id: "6ExS1oRhhYQ",
              title: "Port Forwarding - A Basic Guide"
            }
          ],
          fix: [
            {
              id: "23plOr4LXME",
              title: "How to Open and Close Ports on a Router"
            }
          ],
          howSearch: "port forwarding explained",
          fixSearch: "remove port forwarding rule router"
        }
      },
      {
        id: "dns",
        title: "שרתי ה־DNS הם אלה שבחרת",
        where: "ממשק הנתב ו־Windows",
        do: [
          "בנתב, בדוק את שדות ה־DNS תחת Internet או WAN, וגם תחת DHCP.",
          "ב־Windows, הרץ את הפקודה והשווה.",
          "הרץ Standard test באתר הבדיקה וראה מי עונה בפועל."
        ],
        commands: [
          "ipconfig /all"
        ],
        expected: "מופיע הנתב, הספק שלך, או שירות שבחרת כמו 1.1.1.1 או 9.9.9.9.",
        caution: "כתובת שאתה לא מכיר היא סימן אזהרה: שינוי DNS הוא דרך נפוצה לנצל נתב פרוץ. VPN פעיל ישנה את התוצאה, אז כבה אותו לפני הבדיקה.",
        links: [
          {
            title: "בדיקת DNS",
            url: "https://www.dnsleaktest.com/"
          }
        ],
        problem: {
          title: "שרת DNS לא מוכר",
          severity: "medium",
          fix: [
            "החלף סיסמת ניהול בנתב לפני כל דבר אחר.",
            "הגדר DNS שבחרת, למשל 1.1.1.1 או 9.9.9.9.",
            "עדכן קושחה, ונתק וחבר מחדש את המחשב."
          ],
          verify: "ipconfig /all"
        },
        videos: {
          how: [
            {
              id: "gUTqemdhA28",
              title: "How to Check DNS Leak in Windows 11 or Windows 10"
            }
          ],
          fix: [
            {
              id: "n0ycJmkOiLA",
              title: "How to change DNS servers on Windows 11 and your router"
            }
          ],
          howSearch: "check DNS server windows ipconfig",
          fixSearch: "change DNS server on router"
        }
      },
      {
        id: "guest",
        title: "רשת אורחים למכשירי IoT ולאורחים",
        where: "ממשק הנתב",
        do: [
          "הפעל Guest Network עם סיסמה משלה ועם אותה הצפנה.",
          "כבה אפשרות כמו Allow guests to access local network.",
          "העבר אליה מצלמות, טלוויזיות ושקעים חכמים.",
          "ב־Windows, בדוק שהרשת משדרת ומוצפנת:"
        ],
        commands: [
          "netsh wlan show networks"
        ],
        expected: "הרשת פעילה ומבודדת. את הבידוד עצמו בודקים בחלק 5.",
        caution: "הזרמה לטלוויזיה והדפסה מהרשת הראשית עלולות להפסיק לעבוד, כי זו בדיוק המשמעות של בידוד.",
        links: [
          {
            title: "CISA: אבטחת Wi-Fi ביתי",
            url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"
          }
        ],
        problem: {
          title: "אין רשת אורחים מבודדת",
          severity: "medium",
          fix: [
            "הפעל Guest Network עם סיסמה נפרדת.",
            "אם הנתב לא תומך, השאר מכשירי IoT מעודכנים והסר כאלה שאינך צריך."
          ],
          verify: "netsh wlan show networks"
        },
        videos: {
          how: [
            {
              id: "4cMksoxTqVc",
              title: "Guest Wifi Network Setup & Why you NEED to Use Them!"
            }
          ],
          fix: [
            {
              id: "vntacaj7gy8",
              title: "Using A Second Router For IoT Devices"
            }
          ],
          howSearch: "guest network setup router IoT",
          fixSearch: "guest network router isolate IoT"
        }
      }
    ]
  },
  {
    id: "kali",
    title: "Kali",
    heading: "הקמת Kali",
    steps: [
      {
        id: "scope",
        title: "רשות והיקף",
        where: "לפני שמתחילים",
        do: [
          "סרוק רק ציוד שלך, ועדכן את מי שגר איתך או את בעל הנתב.",
          "השתמש במחשב האישי, לא במחשב של מקום עבודה."
        ],
        commands: [],
        expected: "אתה יודע לומר של מי כל מכשיר שתסרוק.",
        caution: "רשת של בניין, של שכן או של מקום עבודה היא מחוץ לתחום, גם אם יש לך את הסיסמה.",
        links: [
          {
            title: "Nmap: היבטים משפטיים",
            url: "https://nmap.org/book/legal-issues.html"
          }
        ],
        problem: {
          title: "אין אישור לסרוק",
          severity: "medium",
          fix: [
            "עצור, וקבל הסכמה מבעל הרשת לפני שממשיכים."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "1Iq_lVuTo58",
              title: "Port scanning - Is it legal? Should you do it? Is Nmap legal?"
            }
          ],
          fix: [],
          howSearch: "is nmap port scanning legal",
          fixSearch: ""
        }
      },
      {
        id: "download",
        title: "להוריד Kali ולאמת",
        where: "Windows",
        do: [
          "כבר יש לך Kali? סמן לא רלוונטי והמשך.",
          "התקן VirtualBox עבור Windows hosts.",
          "באתר Kali בחר Virtual Machines ואז VirtualBox, והורד את קובץ ה־7z.",
          "חשב את טביעת האצבע והשווה לערך SHA256 שבאתר. החלף את שם הקובץ בשם שהורדת."
        ],
        commands: [
          "Get-FileHash .\\kali-linux-2026.3-virtualbox-amd64.7z -Algorithm SHA256"
        ],
        expected: "שני הערכים זהים לגמרי.",
        caution: "הורד רק מהאתרים הרשמיים. ערך שונה פירושו קובץ פגום או מזויף: מחק והורד שוב.",
        links: [
          {
            title: "VirtualBox",
            url: "https://www.virtualbox.org/wiki/Downloads"
          },
          {
            title: "Kali: הורדה",
            url: "https://www.kali.org/get-kali/"
          },
          {
            title: "Kali: אימות הורדה",
            url: "https://www.kali.org/docs/introduction/download-images-securely"
          }
        ],
        problem: {
          title: "טביעת האצבע לא תואמת",
          severity: "medium",
          fix: [
            "מחק את הקובץ.",
            "הורד שוב מ־kali.org והשווה מחדש."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "kNqkRlGo_Q0",
              title: "How to Easily Verify SHA256 Checksum in Win11"
            }
          ],
          fix: [],
          howSearch: "verify kali linux sha256 windows",
          fixSearch: ""
        }
      },
      {
        id: "import",
        title: "להיכנס ולהחליף סיסמה",
        where: "Kali",
        do: [
          "אם Kali כבר מותקן, עבור ישר להחלפת הסיסמה.",
          "חלץ את הקובץ עם 7-Zip.",
          "ב־VirtualBox בחר Add ופתח את קובץ ה־vbox.",
          "הפעל והיכנס עם המשתמש kali והסיסמה kali.",
          "פתח Terminal והחלף סיסמה:"
        ],
        commands: [
          "passwd"
        ],
        expected: "נפתח שולחן העבודה, והכניסה הבאה עובדת עם הסיסמה החדשה.",
        caution: "אם ה־VM לא עולה, בדוק שהווירטואליזציה (VT-x או AMD-V) פעילה ב־BIOS. מכונה עם kali/kali במצב Bridged פתוחה לכל מי שברשת אם תפעיל בה SSH.",
        links: [
          {
            title: "Kali: ייבוא ל־VirtualBox",
            url: "https://www.kali.org/docs/virtualization/import-premade-virtualbox/"
          }
        ],
        problem: {
          title: "סיסמת ברירת מחדל ב־Kali",
          severity: "medium",
          fix: [
            "הרץ passwd וקבע סיסמה חדשה."
          ],
          verify: "passwd"
        },
        videos: {
          how: [
            {
              id: "w0DXWUFkCM0",
              title: "How to Install Kali Linux in VirtualBox (2026.2 Edition)"
            }
          ],
          fix: [
            {
              id: "0ERRh-kMJeU",
              title: "How to change password in kali linux"
            }
          ],
          howSearch: "install kali linux vmware prebuilt",
          fixSearch: "kali linux passwd change password"
        }
      },
      {
        id: "bridged",
        title: "להעביר את הרשת ל־Bridged",
        where: "VirtualBox או VMware",
        do: [
          "VirtualBox: כבה את ה־VM, ואז Settings, Network, Attached to: Bridged Adapter.",
          "VMware: פתח VM, Settings, Network Adapter ובחר Bridged.",
          "בחר את הכרטיס שמחובר לבית: Wi-Fi או Ethernet.",
          "הפעל את ה־VM ובדוק ב־Kali:"
        ],
        commands: [
          "ip -4 addr",
          "ip route"
        ],
        expected: "הכתובת של Kali באותו טווח כמו המחשב, והכתובת אחרי default via היא הנתב.",
        caution: "כתובת מחוץ לטווח של הבית, למשל 10.0.2 ב־VirtualBox, אומרת שנשארת ב־NAT. ב־Wi-Fi התמיכה ב־Bridged מוגבלת ותלויה בכרטיס. אם אין כתובת, חבר כבל רשת או עבור ל־Live USB.",
        links: [
          {
            title: "VirtualBox: Bridged",
            url: "https://docs.oracle.com/en/virtualization/virtualbox/6.0/user/network_bridged.html"
          }
        ],
        problem: {
          title: "Kali לא מחובר לרשת הבית",
          severity: "medium",
          fix: [
            "העבר את הכרטיס הווירטואלי ל־Bridged.",
            "בחר במפורש את כרטיס ה־Wi-Fi הפיזי, לא Hyper-V.",
            "רענן את הרשת ב־Kali."
          ],
          verify: "ip -4 addr"
        },
        videos: {
          how: [
            {
              id: "y9b5MpxplV0",
              title: "How to fix bridged networking on vmware"
            }
          ],
          fix: [
            {
              id: "btmvxzfRqBg",
              title: "How To Fix No Internet In Bridge Mode in VMware Workstation"
            }
          ],
          howSearch: "kali linux bridged network vmware",
          fixSearch: "vmware bridged network wifi fix"
        }
      },
      {
        id: "tools",
        title: "להתקין את הכלים",
        where: "Kali",
        do: [
          "התקנה אחת מכסה את כל הבדיקות:"
        ],
        commands: [
          "sudo apt update && sudo apt install -y nmap arp-scan miniupnpc traceroute",
          "nmap --version"
        ],
        expected: "מוצגת גרסת nmap ואין שגיאות.",
        caution: "אל תוסיף מאגרים של Kali למערכת לינוקס אחרת.",
        links: [
          {
            title: "nmap ב־Kali",
            url: "https://www.kali.org/tools/nmap"
          },
          {
            title: "arp-scan ב־Kali",
            url: "https://www.kali.org/tools/arp-scan"
          }
        ],
        problem: {
          title: "הכלים לא הותקנו",
          severity: "medium",
          fix: [
            "בדוק שיש אינטרנט ב־Kali עם ping -c 3 1.1.1.1.",
            "הרץ שוב את apt update וקרא את השגיאה האחרונה."
          ],
          verify: "nmap --version"
        },
        videos: {
          how: [
            {
              id: "k6isN-5-qdM",
              title: "Beginner Linux for Ethical Hackers - Installing and Updating Tools"
            }
          ],
          fix: [
            {
              id: "eSSdXoa2gs4",
              title: "Fix Kali Linux 2025 Update Error"
            }
          ],
          howSearch: "kali linux apt install tools",
          fixSearch: "kali linux apt update error fix"
        }
      }
    ]
  },
  {
    id: "inside",
    title: "מבפנים",
    heading: "סריקה מתוך הבית",
    steps: [
      {
        id: "hosts",
        title: "אתה מזהה כל מכשיר ברשת",
        where: "Kali",
        do: [
          "סרוק, והשווה לרשימת הלקוחות בממשק הנתב.",
          "אם arp-scan מחזיר מעט מדי, הרץ את הפקודה השנייה."
        ],
        commands: [
          "sudo arp-scan --localnet",
          "sudo nmap -sn {net}"
        ],
        expected: "מספר המכשירים תואם למה שיש בבית, ולכל אחד יש שם בהערות.",
        caution: "טלפונים משתמשים ב־MAC אקראי, ולכן היצרן יופיע כלא ידוע. טלפון ישן עלול לא להופיע. מכשיר שלא זיהית: נתק אותו בנתב וראה מה הפסיק לעבוד. אם לא מצאת, החלף את סיסמת ה־Wi-Fi.",
        links: [
          {
            title: "מדריך arp-scan",
            url: "https://manpages.debian.org/unstable/arp-scan/arp-scan.1.en.html"
          }
        ],
        problem: {
          title: "מכשיר לא מזוהה ברשת",
          severity: "medium",
          fix: [
            "השווה את הכתובת לפרטי ה־Wi-Fi בכל טלפון ולרשימה בממשק הנתב.",
            "חסום או נתק בנתב את מה שנשאר, וראה מה הפסיק לעבוד.",
            "אם לא מצאת של מי הוא, החלף את סיסמת ה־Wi-Fi."
          ],
          verify: "sudo arp-scan --localnet"
        },
        videos: {
          how: [
            {
              id: "Wh1DgG24SBM",
              title: "Who's Really on Your Network? (arp-scan)"
            }
          ],
          fix: [
            {
              id: "qPmx4NWCAA0",
              title: "Who's on My Wi-Fi? Identify an Unknown Device Before Blocking It"
            }
          ],
          howSearch: "arp-scan kali linux tutorial",
          fixSearch: "identify unknown device on wifi block router"
        }
      },
      {
        id: "tcp",
        title: "רק פורטים צפויים פתוחים בנתב",
        where: "Kali",
        do: [
          "הסריקה עוברת על כל 65,535 הפורטים, אז תן לה לסיים."
        ],
        commands: [
          "sudo nmap -sS -sV -p- {gw} -oN router.txt",
          "{gw2}sudo nmap -sS -sV -p- {gw2} -oN router2.txt"
        ],
        expected: "פתוחים 53 (DNS) ו־80 או 443 (ממשק הניהול). כל השאר closed או filtered. 139 ו־445 (Samba) או 49152 (UPnP) פתוחים הם ממצא.",
        caution: "סגור 21 (FTP) ו־23 (Telnet). ברר לגבי 22 (SSH), 8080 (ממשק נוסף) ו־7547 (ניהול של הספק). אם -sV מציג שם וגרסה, חפש אותם ב־NVD. אל תריץ --script vuln על נתב ביתי, כי הוא עלול להיתקע.",
        links: [
          {
            title: "מצבי פורטים ב־nmap",
            url: "https://nmap.org/book/man-port-scanning-basics.html"
          },
          {
            title: "חיפוש CVE",
            url: "https://nvd.nist.gov/vuln/search"
          }
        ],
        problem: {
          title: "פורט מיותר פתוח בנתב",
          severity: "medium",
          fix: [
            "זהה את השירות לפי העמודות SERVICE ו־VERSION.",
            "כבה אותו בממשק הנתב. אם ההגדרה נעולה, בקש מהספק."
          ],
          verify: "sudo nmap -sS -sV -p- {gw}"
        },
        videos: {
          how: [
            {
              id: "BHESuhyrGg4",
              title: "Nmap Basics: Port Scanning Tutorial"
            },
            {
              id: "yibMgL2aqms",
              title: "How to Interpret Nmap Scan Results Like a Pro"
            }
          ],
          fix: [
            {
              id: "23plOr4LXME",
              title: "How to Open and Close Ports on a Router"
            }
          ],
          howSearch: "nmap scan home router open ports",
          fixSearch: "close open ports on router"
        }
      },
      {
        id: "udp",
        title: "SNMP ו־UPnP לא עונים ב־UDP",
        where: "Kali",
        do: [
          "סורקים רק שלושה פורטים, כי סריקת UDP מלאה איטית מאוד."
        ],
        commands: [
          "sudo nmap -sU -sV -p 53,161,1900 {gw}"
        ],
        expected: "53 פתוח. 161 ו־1900 במצב closed או open|filtered.",
        caution: "open|filtered אינו ממצא: פירושו שלא הגיעה תשובה, ו־nmap לא יודע להבחין. רק open ב־161 (SNMP) או ב־1900 (UPnP) דורש כיבוי.",
        links: [
          {
            title: "UDP ב־nmap",
            url: "https://nmap.org/man/scan-methods-udp-scan.html"
          }
        ],
        problem: {
          title: "SNMP או UPnP עונים ב־UDP",
          severity: "medium",
          fix: [
            "כבה SNMP תחת Administration או Management.",
            "כבה UPnP."
          ],
          verify: "sudo nmap -sU -sV -p 53,161,1900 {gw}"
        },
        videos: {
          how: [
            {
              id: "fzl9g0ZgON8",
              title: "Scanning UDP with nmap"
            }
          ],
          fix: [
            {
              id: "9ZN1WlY20_Y",
              title: "Why You Should Disable UPnP"
            }
          ],
          howSearch: "nmap UDP scan open|filtered",
          fixSearch: "disable SNMP on router"
        }
      },
      {
        id: "upnpc",
        title: "אף אחד לא פותח פורטים דרך UPnP",
        where: "Kali",
        do: [
          "הפקודה מבקשת מהנתב את רשימת ההפניות שנוצרו אוטומטית."
        ],
        commands: [
          "upnpc -l"
        ],
        expected: "מופיע No IGD UPnP Device found, כלומר הנתב לא מציע UPnP.",
        caution: "אם מופיעה רשימה, רשום אילו מכשירים פתחו פורטים, כבה UPnP בנתב והרץ שוב. במצב NAT התשובה תמיד תיראה תקינה, אז ודא שאתה ב־Bridged.",
        links: [
          {
            title: "מדריך upnpc",
            url: "https://manpages.debian.org/unstable/miniupnpc/upnpc.1.en.html"
          }
        ],
        problem: {
          title: "פורטים נפתחו אוטומטית",
          severity: "medium",
          fix: [
            "רשום איזה מכשיר פתח כל פורט.",
            "כבה UPnP והפעל את הנתב מחדש."
          ],
          verify: "upnpc -l"
        },
        videos: {
          how: [
            {
              id: "pSXyUuN4GVo",
              title: "How to open public port using command line upnpc"
            }
          ],
          fix: [
            {
              id: "9ZN1WlY20_Y",
              title: "Why You Should Disable UPnP"
            }
          ],
          howSearch: "upnpc list port mappings linux",
          fixSearch: "disable UPnP on router"
        }
      },
      {
        id: "lan",
        title: "שאר המכשירים לא חושפים שירותים מיותרים",
        where: "Kali",
        do: [
          "סרוק את כל הרשת ועבור על הקובץ מכשיר אחרי מכשיר."
        ],
        commands: [
          "sudo nmap -sV --top-ports 1000 {net} -oN home-scan.txt"
        ],
        expected: "כל פורט פתוח שייך לשירות שאתה מכיר ומשתמש בו.",
        caution: "שים לב ל־23 (Telnet), 445 (שיתוף קבצים), 3389 (שולחן עבודה מרוחק), 554 (וידאו ממצלמה), 5900 (VNC) ו־9100 (מדפסת). פתח בדפדפן כל ממשק שמצאת וודא שהוא דורש סיסמה שאינה ברירת המחדל. מדפסות עלולות להדפיס דף ג׳יבריש בזמן סריקה.",
        links: [],
        problem: {
          title: "מכשיר חושף שירות מיותר",
          severity: "medium",
          fix: [
            "כבה את השירות במכשיר עצמו.",
            "אם צריך אותו, קבע סיסמה ייחודית ועדכן את המכשיר.",
            "העבר מצלמות ו־IoT לרשת האורחים."
          ],
          verify: "sudo nmap -sV --top-ports 1000 {net}"
        },
        videos: {
          how: [
            {
              id: "AKWUllE9MOg",
              title: "Nmap - OS And Service Version Scanning"
            }
          ],
          fix: [],
          howSearch: "nmap scan home network devices services",
          fixSearch: "secure IP camera change default password"
        }
      },
      {
        id: "nat",
        title: "אין שני נתבים זה מאחורי זה",
        where: "Kali או Windows",
        do: [
          "הרץ ב־Kali את הראשונה, או ב־Windows את השנייה.",
          "אם יש נתב שני, בדוק בממשק שלו את כתובת ה־WAN."
        ],
        commands: [
          "traceroute -n 8.8.8.8",
          "tracert -d 8.8.8.8"
        ],
        expected: "רק הקפיצה הראשונה היא כתובת פרטית של הבית.",
        caution: "שתי כתובות ביתיות ברצף (192.168, 10 או 172.16 עד 172.31) מרמזות על Double NAT. ספקים משתמשים לפעמים בכתובות כאלה אצלם, ולכן ההוכחה היא כתובת WAN פרטית בנתב השני. לרוב הפתרון הוא להעביר אותו למצב Access Point ולנהל חומת אש אחת.",
        links: [],
        problem: {
          title: "שני נתבים זה מאחורי זה",
          severity: "medium",
          fix: [
            "העבר את הנתב השני למצב Access Point.",
            "חבר אותו בכבל לנתב הראשי ובדוק שהמכשירים מקבלים כתובת מהראשי."
          ],
          verify: "traceroute -n 8.8.8.8"
        },
        videos: {
          how: [
            {
              id: "5_kCXiaxoX4",
              title: "Double NAT: How to Detect and Fix It (Bridge Mode Guide)"
            }
          ],
          fix: [
            {
              id: "5Oc0wICju6U",
              title: "Double Your WiFi: Use a Second Router as a WiFi Access Point"
            }
          ],
          howSearch: "double NAT detect traceroute",
          fixSearch: "second router access point mode"
        }
      }
    ]
  },
  {
    id: "outside",
    title: "מבחוץ",
    heading: "מה רואים מהאינטרנט",
    steps: [
      {
        id: "public",
        title: "לדעת איזו כתובת בודקים",
        where: "Kali, מהבית",
        do: [
          "כבה VPN, הרץ את הפקודה, והזן את התוצאה בשדה הכתובת הציבורית למעלה.",
          "השווה אותה לכתובת ה־WAN בממשק הנתב."
        ],
        commands: [
          "curl -4 ifconfig.me"
        ],
        expected: "שתי הכתובות זהות, ואפשר להמשיך לסריקה.",
        caution: "אם הן שונות, ובמיוחד אם ה־WAN בין 100.64 ל־100.127, אתה מאחורי CGNAT. הכתובת משותפת ושייכת לספק, אז אל תסרוק אותה. סמן את הבדיקה הבאה כלא רלוונטית: ב־CGNAT חיבורים נכנסים ב־IPv4 ממילא לא מגיעים אליך.",
        links: [
          {
            title: "Cloudflare: מה זה CGNAT",
            url: "https://blog.cloudflare.com/detecting-cgn-to-reduce-collateral-damage/"
          }
        ],
        problem: {
          title: "כתובת לא תואמת",
          severity: "medium",
          fix: [
            "ודא ש־VPN כבוי והרץ שוב.",
            "אם ההבדל נשאר, זה CGNAT. סמן את הסריקה מבחוץ כלא רלוונטית."
          ],
          verify: "curl -4 ifconfig.me"
        },
        videos: {
          how: [
            {
              id: "bIx0Yi0SvCg",
              title: "Windows guide: How to check if I have a public IP address at home?"
            }
          ],
          fix: [
            {
              id: "VBFQ11Owpac",
              title: "What Is CGNAT? Carrier-Grade NAT Explained"
            }
          ],
          howSearch: "check public IP vs router WAN IP CGNAT",
          fixSearch: "CGNAT explained"
        }
      },
      {
        id: "scan",
        title: "אף פורט לא פתוח לאינטרנט",
        where: "Kali, דרך נקודה חמה",
        do: [
          "בטלפון, כבה Wi-Fi ו־VPN והפעל נקודה חמה. חבר אליה את המחשב.",
          "הרץ את הפקודה הראשונה וודא שהכתובת שונה מזו של הבית.",
          "הרץ את השנייה כבדיקת ביקורת: בשרת התרגול של nmap פורט 80 אמור להיות open.",
          "עכשיו סרוק את הבית."
        ],
        commands: [
          "curl -4 ifconfig.me",
          "nmap -Pn -p 22,80 scanme.nmap.org",
          "sudo nmap -Pn -sS --top-ports 1000 {pub}"
        ],
        expected: "כל הפורטים filtered או closed.",
        caution: "כל open שלא פתחת בכוונה הוא הממצא הדחוף ביותר בדף. חזור ל־Port Forwarding, ל־UPnP ולניהול מרחוק. אם בדיקת הביקורת נכשלה, חברת הסלולר מסננת והתוצאה לא אמינה. אם הטלפון נשאר על Wi-Fi, ייתכן שאתה סורק מתוך הבית. כתובת ביתית יכולה להתחלף, אז סרוק מיד אחרי שרשמת אותה.",
        links: [
          {
            title: "nmap: שרת התרגול",
            url: "http://scanme.nmap.org/"
          },
          {
            title: "nmap: מצבי פורטים",
            url: "https://nmap.org/book/man-port-scanning-basics.html"
          }
        ],
        problem: {
          title: "פורט פתוח לאינטרנט",
          severity: "high",
          fix: [
            "מחק את ההפניה ב־Port Forwarding, וכבה UPnP וניהול מרחוק.",
            "הפעל את הנתב מחדש.",
            "החלף סיסמאות במכשיר שהיה חשוף ועדכן אותו.",
            "סרוק שוב מבחוץ."
          ],
          verify: "sudo nmap -Pn -sS --top-ports 1000 {pub}"
        },
        videos: {
          how: [
            {
              id: "5bWQoVgn3Ek",
              title: "Port Scanning Explained: Nmap SYN Scan, Open, Closed and Filtered Ports"
            }
          ],
          fix: [
            {
              id: "23plOr4LXME",
              title: "How to Open and Close Ports on a Router"
            }
          ],
          howSearch: "nmap scan public IP from outside network",
          fixSearch: "close open ports on router"
        }
      },
      {
        id: "grc",
        title: "בדיקת השוואה בלי Kali",
        where: "דפדפן, מהבית",
        do: [
          "פתח את ShieldsUP! מהרשת הביתית, לחץ Proceed ואז All Service Ports."
        ],
        commands: [],
        expected: "הפורטים מסומנים Stealth (לא עונה) או Closed.",
        caution: "Open דורש טיפול. Closed תקין לגמרי, גם אם האתר מעדיף Stealth. האתר בודק את 1,056 הפורטים הראשונים בלבד, ולכן הוא משלים את nmap ולא מחליף אותו.",
        links: [
          {
            title: "ShieldsUP!",
            url: "https://www.grc.com/shieldsup"
          }
        ],
        problem: {
          title: "ShieldsUP מצא פורט פתוח",
          severity: "medium",
          fix: [
            "השווה לתוצאת nmap מבחוץ.",
            "טפל בפורט כמו בשלב הסריקה מבחוץ."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "sB8qUVTgIhc",
              title: "How To Use Shields Up! to See If Your Firewall is Keeping You Safe"
            }
          ],
          fix: [
            {
              id: "23plOr4LXME",
              title: "How to Open and Close Ports on a Router"
            }
          ],
          howSearch: "GRC ShieldsUP test",
          fixSearch: "close open ports on router"
        }
      },
      {
        id: "ipv6",
        title: "IPv6 חסום לכניסה",
        where: "Kali וממשק הנתב",
        do: [
          "בדוק אם בכלל יש IPv6 בבית. אם הפקודה נכשלת, סמן לא רלוונטי.",
          "אם חזרה כתובת, ודא בנתב ש־IPv6 Firewall פעיל."
        ],
        commands: [
          "curl -6 ifconfig.me"
        ],
        expected: "אין IPv6, או שחומת האש של IPv6 פעילה וחוסמת חיבורים נכנסים.",
        caution: "ב־IPv6 לרוב אין NAT, ולכל מכשיר יש כתובת ציבורית משלו. רק חומת האש מגינה עליו, והסריקה הקודמת לא מכסה את זה.",
        links: [],
        problem: {
          title: "חומת האש של IPv6 כבויה",
          severity: "medium",
          fix: [
            "הפעל IPv6 Firewall בנתב.",
            "אם אין אפשרות כזו, כבה IPv6 בנתב."
          ],
          verify: "curl -6 ifconfig.me"
        },
        videos: {
          how: [],
          fix: [
            {
              id: "3FhBEI55__s",
              title: "How to turn off IPv6 in your router settings"
            }
          ],
          howSearch: "IPv6 firewall home router explained",
          fixSearch: "router IPv6 firewall enable"
        }
      }
    ]
  },
  {
    id: "iso",
    title: "בידוד",
    heading: "רשת האורחים",
    steps: [
      {
        id: "isolate",
        title: "מרשת האורחים אי אפשר להגיע לרשת הראשית",
        where: "Kali, ברשת האורחים",
        do: [
          "השאר מחשב או מדפסת ברשת הראשית ורשום את הכתובת. בחר מכשיר שבחלק 3 ראית בו פורט פתוח.",
          "חבר את Windows לרשת האורחים וחדש את הרשת ב־Kali בפקודה הראשונה.",
          "סרוק את הנתב, ואז את המכשיר: החלף את DEVICE_IP בכתובת שלו."
        ],
        commands: [
          "nmcli networking off && nmcli networking on",
          "nmap -Pn {gw}",
          "nmap -Pn DEVICE_IP"
        ],
        expected: "המכשיר מחזיר filtered בכל הפורטים, וממשק הניהול של הנתב (80, 443) לא נגיש. פורט 53 פתוח בנתב הוא תקין.",
        caution: "אם הפורט שראית קודם עדיין פתוח, אין בידוד אמיתי. בדוק גם את כתובת הנתב כפי שהיא מופיעה ברשת האורחים (ip route).",
        links: [],
        problem: {
          title: "רשת האורחים לא מבודדת",
          severity: "medium",
          fix: [
            "כבה Allow guests to access local network.",
            "הפעל AP Isolation או Client Isolation לרשת האורחים.",
            "אם זה לא עוזר, הנתב לא מבודד באמת. אל תחבר אליו מכשירים לא אמינים."
          ],
          verify: "nmap -Pn {gw}"
        },
        videos: {
          how: [
            {
              id: "LxdIlzGMz4w",
              title: "What Is Guest Wi-Fi Network Isolation?"
            }
          ],
          fix: [
            {
              id: "GVQgaJ1fmvo",
              title: "What Is Client Isolation On Guest Wi-Fi?"
            }
          ],
          howSearch: "test guest wifi isolation nmap",
          fixSearch: "enable AP isolation guest network"
        }
      }
    ]
  },
  {
    id: "phone",
    title: "הטלפון",
    heading: "הטלפון: בדיקה והקשחה",
    steps: [
      {
        id: "phdevices",
        title: "לראות מהטלפון מי מחובר",
        where: "WiFiman, אנדרואיד או iPhone",
        do: [
          "התקן WiFiman של Ubiquiti. הוא חינמי ובלי פרסומות.",
          "חבר את הטלפון ל־Wi-Fi של הרשת הנבדקת וכבה VPN.",
          "פתח את מסך גילוי המכשירים והמתן לסוף הסריקה.",
          "השווה לרשימת המכשירים בממשק הנתב ולסריקה מ־Kali, אם הרצת אותה."
        ],
        commands: [],
        expected: "כל מכשיר ברשימה מוכר לך, והרשימה דומה לזו שבנתב.",
        caution: "הטלפון רואה פחות מ־Kali, ומכשירים ישנים או מבודדים עלולים לחסור. לכן רשימה קצרה היא לא הוכחה שאין מכשיר זר. ב־iPhone האפליקציה צריכה iOS 18 ומעלה. Fing היא חלופה, אבל החינמית מוגבלת ל־3 סריקות ביום.",
        links: [
          {
            title: "Android: WiFiman",
            url: "https://play.google.com/store/apps/details?id=com.ubnt.usurvey"
          },
          {
            title: "iPhone: WiFiman",
            url: "https://apps.apple.com/app/id1385561119"
          },
          {
            title: "Fing: מה חינמי",
            url: "https://www.fing.com/pricing/"
          }
        ],
        problem: {
          title: "מכשיר לא מזוהה ברשת",
          severity: "medium",
          fix: [
            "רשום את הכתובת והיצרן של המכשיר.",
            "חפש אותו ברשימת המכשירים בנתב, ונתק או חסום אותו שם.",
            "אם לא מצאת של מי הוא, החלף את סיסמת ה־Wi-Fi."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "WiFiman app scan network devices",
          fixSearch: "block unknown device on router"
        }
      },
      {
        id: "phports",
        title: "לבדוק פורטים בנתב מהטלפון",
        where: "WiFiman או Termux, אנדרואיד",
        do: [
          "הדרך הקלה: ב־WiFiman, פתח את סורק הפורטים והזן את כתובת הנתב.",
          "הדרך ללימוד: התקן Termux מ־F-Droid והרץ את הפקודות. לא צריך root."
        ],
        commands: [
          "pkg update && pkg install nmap",
          "nmap -sV -p 21,22,23,53,80,139,443,445,5000,8080 {gw}"
        ],
        expected: "פתוחים רק 53, 80 ו־443, או חלק מהם. 139 ו־445 הם closed או filtered.",
        caution: "אל תתקין את Termux מ־Google Play: המפתחים כותבים שהגרסה שם ניסיונית וחסרה. אל תערבב התקנה מ־F-Droid עם התקנה מ־GitHub. סרוק רק רשת שלך או רשת שבעליה אישר.",
        links: [
          {
            title: "F-Droid: Termux",
            url: "https://f-droid.org/en/packages/com.termux/"
          },
          {
            title: "מקורות ההתקנה של Termux",
            url: "https://github.com/termux/termux-app"
          },
          {
            title: "WiFiman",
            url: "https://play.google.com/store/apps/details?id=com.ubnt.usurvey"
          }
        ],
        problem: {
          title: "פורט מיותר פתוח בנתב",
          severity: "medium",
          fix: [
            "זהה את השירות לפי העמודות SERVICE ו־VERSION.",
            "כבה אותו בממשק הנתב. אם ההגדרה נעולה, בקש מהספק."
          ],
          verify: "nmap -sV -p 21,22,23,53,80,139,443,445,5000,8080 {gw}"
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "Termux install nmap scan router",
          fixSearch: "close open ports on router"
        }
      },
      {
        id: "phwifi",
        title: "הצפנת ה־Wi-Fi ורשתות שמורות",
        where: "WiFi Analyzer והגדרות הטלפון",
        do: [
          "התקן WiFi Analyzer בקוד פתוח, ומצא את הרשת שלך ברשימה.",
          "בדוק את סוג האבטחה לפי סמל המנעול, או סנן לפי Security Type.",
          "עבור להגדרות: Network & internet ואז Internet, ופתח את הרשתות השמורות.",
          "לחיצה ארוכה על רשת ואז Forget, לכל רשת פתוחה או רשת שאתה כבר לא משתמש בה."
        ],
        commands: [],
        expected: "הרשת שלך היא WPA2 או WPA3, ואין רשתות פתוחות ישנות ברשימה השמורה.",
        caution: "מנעול פתוח או WEP הם ממצא לתיקון מיידי. טלפון שזוכר רשת פתוחה עלול להתחבר לרשת מתחזה עם אותו שם. שמות התפריטים משתנים בין יצרנים.",
        links: [
          {
            title: "WiFi Analyzer",
            url: "https://play.google.com/store/apps/details?id=com.vrem.wifianalyzer"
          },
          {
            title: "מה הסמלים אומרים",
            url: "https://vremsoftwaredevelopment.github.io/WiFiAnalyzer/USER_MANUAL.html"
          },
          {
            title: "Google: ניהול רשתות Wi-Fi",
            url: "https://support.google.com/android/answer/9075847"
          }
        ],
        problem: {
          title: "הצפנה חלשה או רשתות פתוחות שמורות",
          severity: "medium",
          fix: [
            "בחר WPA2-AES או WPA3 בהגדרות הנתב.",
            "מחק מהטלפון כל רשת פתוחה שאתה לא צריך."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "WiFi Analyzer open source android",
          fixSearch: "forget saved wifi networks android"
        }
      },
      {
        id: "phupdate",
        title: "עדכונים ו־Play Protect",
        where: "הגדרות הטלפון ו־Play Store",
        do: [
          "הגדרות, About phone ואז Android version: רשום את תאריך עדכון האבטחה.",
          "הגדרות, System ואז Software updates: התקן עדכון אם יש. ב־Samsung התפריט נקרא לרוב Software update.",
          "Play Store, תמונת הפרופיל, Play Protect ואז גלגל השיניים: ודא ש־Scan apps with Play Protect דולק.",
          "ב־iPhone: Settings, General ואז Software Update."
        ],
        commands: [],
        expected: "אין עדכון ממתין, ו־Play Protect דולק.",
        caution: "אם היצרן כבר לא שולח עדכוני אבטחה לדגם, שום אפליקציה לא תפצה על כך. אל תתקין אפליקציית \"אנטי־וירוס\" או \"ניקוי\" מפרסומת.",
        links: [
          {
            title: "Google: עדכון אנדרואיד",
            url: "https://support.google.com/android/answer/7680439"
          },
          {
            title: "Google: Play Protect",
            url: "https://support.google.com/android/answer/2812853"
          }
        ],
        problem: {
          title: "הטלפון לא מעודכן או לא מוגן",
          severity: "high",
          fix: [
            "גבה את הטלפון, חבר למטען ול־Wi-Fi והתקן את העדכון.",
            "הדלק את Play Protect.",
            "אם הדגם כבר לא נתמך, תכנן החלפה ואל תשתמש בו לבנק או לאימות דו־שלבי."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "android security update Play Protect settings",
          fixSearch: "android software update not installing fix"
        }
      },
      {
        id: "phperms",
        title: "הרשאות ואפליקציות מיותרות",
        where: "הגדרות הטלפון",
        do: [
          "הגדרות, Security & Privacy, Privacy ואז Permission manager.",
          "עבור על מיקום, מיקרופון, מצלמה, אנשי קשר ו־SMS, והסר הרשאה שאין לה סיבה.",
          "במיקום, העדף Allow only while using the app.",
          "מחק אפליקציות שאתה לא משתמש בהן.",
          "ב־iPhone עם iOS 16 ומעלה: Settings, Privacy & Security ואז Safety Check."
        ],
        commands: [],
        expected: "לכל אפליקציה עם הרשאה רגישה יש סיבה שאתה יודע להסביר.",
        caution: "בדוק במיוחד אפליקציה עם גישת נגישות (Accessibility). הרשאה כזו מאפשרת לקרוא את המסך וללחוץ במקומך, ונוזקות משתמשות בה.",
        links: [
          {
            title: "Google: הרשאות",
            url: "https://support.google.com/android/answer/9431959"
          },
          {
            title: "Apple: Safety Check",
            url: "https://support.apple.com/guide/personal-safety/ips2aad835e1"
          }
        ],
        problem: {
          title: "אפליקציה עם הרשאה מיותרת",
          severity: "medium",
          fix: [
            "בטל את ההרשאה, או מחק את האפליקציה.",
            "אם האפליקציה לא מוכרת, החלף סיסמאות לחשבונות החשובים ממכשיר אחר."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "android permission manager review",
          fixSearch: "remove suspicious app android"
        }
      },
      {
        id: "phdns",
        title: "חסימת פרסומות ומעקב עם Private DNS",
        where: "הגדרות אנדרואיד",
        do: [
          "הגדרות, Network & internet ואז Private DNS. בחלק מהמכשירים זה תחת Advanced.",
          "בחר Private DNS provider hostname והזן dns.adguard-dns.com.",
          "כדי לחסום גם תוכן למבוגרים, הזן במקום זה family.adguard-dns.com.",
          "שמור, ופתח כמה אתרים ואפליקציות כדי לוודא שהכול עובד."
        ],
        commands: [],
        expected: "השם נשמר, הגלישה עובדת, ויש פחות פרסומות באתרים.",
        caution: "שירות ה־DNS רואה אילו אתרים אתה פותח, אז בחר ספק שאתה סומך עליו. ההגדרה עוקפת AdGuard Home שרץ בבית. אם רשת Wi-Fi ציבורית לא נפתחת, החזר זמנית ל־Automatic. פרסומות בתוך YouTube לרוב לא נחסמות כך.",
        links: [
          {
            title: "AdGuard: שרתים והוראות",
            url: "https://adguard-dns.io/public-dns.html"
          }
        ],
        problem: {
          title: "ה־DNS לא עובד או לא חוסם",
          severity: "low",
          fix: [
            "בדוק שהשם הוקלד בלי https ובלי רווחים.",
            "אם אין גלישה בכלל, בחר Automatic ונסה שוב ברשת אחרת.",
            "כבה VPN, כי הוא יכול להחליף את ה־DNS."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "android private dns adguard setup",
          fixSearch: "android private dns cannot connect fix"
        }
      },
      {
        id: "phfirewall",
        title: "חומת אש לאפליקציות (לא חובה)",
        where: "Rethink, אנדרואיד",
        do: [
          "התקן Rethink: DNS + Firewall. הוא חינמי, בקוד פתוח ולא צריך root.",
          "הפעל אותו ועבור על יומן החיבורים: מי מתחבר, ומתי.",
          "חסום לאפליקציה שלא צריכה אינטרנט את הגישה לרשת."
        ],
        commands: [],
        expected: "ביומן רואים אילו אפליקציות מתחברות, ואפליקציה שחסמת לא נטענת מהרשת.",
        caution: "זה כלי מצוין ללמוד תעבורת רשת, אבל חסימה של שירותי Google או של אפליקציית הבנק תשבור אותם. חסום אפליקציה אחת בכל פעם. אנדרואיד מפעיל VPN אחד בלבד, ולכן כלי כזה לרוב לא יעבוד יחד עם VPN אחר.",
        links: [
          {
            title: "Google Play: Rethink",
            url: "https://play.google.com/store/apps/details?id=com.celzero.bravedns"
          },
          {
            title: "F-Droid: Rethink",
            url: "https://f-droid.org/packages/com.celzero.bravedns/"
          },
          {
            title: "תיעוד חומת האש",
            url: "https://docs.rethinkdns.com/firewall"
          }
        ],
        problem: {
          title: "אפליקציה מתחברת בלי סיבה",
          severity: "low",
          fix: [
            "חסום אותה ב־Rethink ובדוק אם משהו נשבר.",
            "אם אין בה צורך, מחק אותה."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "Rethink DNS firewall android tutorial",
          fixSearch: "Rethink DNS app not working fix"
        }
      },
      {
        id: "phtheft",
        title: "הגנה מגנבה ונעילה מרחוק",
        where: "הגדרות אנדרואיד",
        do: [
          "הגדר נעילת מסך: קוד של 6 ספרות לפחות, ולא תבנית.",
          "הגדרות, Google, All services ואז Theft protection.",
          "הדלק Theft Detection Lock, Offline Device Lock ו־Remote Lock.",
          "אם מופיע Identity Check, הדלק גם אותו.",
          "שמור את הכתובת android.com/lock. משם נועלים טלפון שנגנב."
        ],
        commands: [],
        expected: "כל האפשרויות שהטלפון תומך בהן דולקות.",
        caution: "אפשרות אפורה אומרת שהדגם לא תומך בה. Remote Lock צריך SIM פעיל, מספר מאומת ו־Find Hub דולק. אל תנסה את הנעילה סתם, כי היא מוגבלת לפעמיים ב־24 שעות. ב־iPhone ההגנה המקבילה היא Stolen Device Protection.",
        links: [
          {
            title: "Google: הגנה מגנבה",
            url: "https://support.google.com/android/answer/15146908"
          },
          {
            title: "נעילה מרחוק",
            url: "https://www.android.com/lock"
          }
        ],
        problem: {
          title: "הטלפון לא מוגן מגנבה",
          severity: "high",
          fix: [
            "הגדר נעילת מסך, ואז חזור למסך Theft protection.",
            "הדלק Find Hub ואמת את מספר הטלפון."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "android theft protection remote lock turn on",
          fixSearch: "android remote lock greyed out fix"
        }
      },
      {
        id: "phadvanced",
        title: "מצב הגנה מתקדמת (לא חובה)",
        where: "הגדרות, אנדרואיד חדש",
        do: [
          "הגדרות, Security & Privacy, Other settings ואז Advanced Protection.",
          "קרא מה יופעל, ואז הדלק Device protection ו־Turn on. ייתכן שיידרש אתחול."
        ],
        commands: [],
        expected: "Device protection דולק, או שהחלטת במודע לא להשתמש בו.",
        caution: "המצב חוסם התקנה ועדכון של אפליקציות ממקור לא מוכר, וזה כולל את Termux מ־F-Droid. הוא גם חוסם 2G, ולכן ייתכנו אזורים בלי קליטה. אם אתה לומד עם Termux, עדיף לחכות. אם האפשרות לא מופיעה, הטלפון לא תומך.",
        links: [
          {
            title: "Google: Advanced Protection",
            url: "https://support.google.com/android/answer/16339980"
          },
          {
            title: "EFF: האם להשתמש",
            url: "https://www.eff.org/deeplinks/2025/06/googles-advanced-protection-arrives-android-should-you-use-it"
          }
        ],
        problem: {
          title: "ההגנה המתקדמת לא נדלקת",
          severity: "low",
          fix: [
            "הגדר קודם נעילת מסך.",
            "אם הטלפון מנוהל על ידי מקום עבודה, פנה אליו."
          ],
          verify: ""
        },
        videos: {
          how: [],
          fix: [],
          howSearch: "android advanced protection mode turn on",
          fixSearch: ""
        }
      }
    ]
  },
  {
    id: "acc",
    title: "חשבונות",
    heading: "רשתות חברתיות וניטור",
    steps: [
      {
        id: "sessions",
        title: "אין מכשירים זרים בחשבונות",
        where: "טלפון",
        do: [
          "Google: פתח את החשבון, Security & sign-in, ואז Your devices.",
          "WhatsApp: הגדרות, מכשירים מקושרים.",
          "Instagram ו־Facebook: Accounts Center, Password and security, Where you're logged in."
        ],
        commands: [],
        expected: "אתה מזהה כל מכשיר וכל מיקום.",
        caution: "מיקום יכול להיות לא מדויק, אבל דגם זר הוא ממצא. נתק אותו ורק אז החלף סיסמה.",
        links: [
          {
            title: "Google: מכשירים מחוברים",
            url: "https://support.google.com/accounts/answer/3067630"
          },
          {
            title: "WhatsApp: מכשירים מקושרים",
            url: "https://faq.whatsapp.com/1428782138011916/"
          }
        ],
        problem: {
          title: "מכשיר זר מחובר לחשבון",
          severity: "medium",
          fix: [
            "נתק את המכשיר מהחשבון.",
            "החלף סיסמה והפעל גורם שני.",
            "בדוק שכתובת המייל והטלפון לשחזור הם שלך."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "LqMHT7JNEAM",
              title: "How To See Devices Connected To Google Account & Sign Out"
            },
            {
              id: "ibMVNks0B-o",
              title: "How To Check WhatsApp Linked Devices"
            },
            {
              id: "LOfGILLTRzw",
              title: "How to Check How Many Devices Your Instagram Account Is Logged In"
            }
          ],
          fix: [
            {
              id: "DpRK8AH7lwU",
              title: "How to Remove Unknown Devices from Google Account"
            }
          ],
          howSearch: "check logged in devices instagram facebook",
          fixSearch: "remove unknown device google account"
        }
      },
      {
        id: "mfa",
        title: "Passkey או אימות דו־שלבי בכל חשבון",
        where: "טלפון",
        do: [
          "התחל מחשבון המייל, כי דרכו מאפסים את כל השאר.",
          "העדף passkey, ואחריו אפליקציית אימות. SMS רק אם אין ברירה.",
          "ב־WhatsApp הפעל אימות דו־שלבי עם PIN וכתובת מייל.",
          "שמור קודי גיבוי במנהל סיסמאות."
        ],
        commands: [],
        expected: "בכל חשבון יש גורם שני וסיסמה שלא חוזרת במקום אחר.",
        caution: "אף שירות לא יבקש ממך קוד אימות בהודעה. מי שמבקש אותו מנסה להיכנס לחשבון.",
        links: [
          {
            title: "Meta: אבטחת החשבון",
            url: "https://www.meta.com/safety/topics/safety-basics/tools/security/"
          },
          {
            title: "WhatsApp: טיפים לאבטחה",
            url: "https://faq.whatsapp.com/1095301557782068/"
          }
        ],
        problem: {
          title: "חשבון בלי גורם שני",
          severity: "medium",
          fix: [
            "הוסף passkey או אפליקציית אימות.",
            "החלף סיסמה שחוזרת בחשבון אחר."
          ],
          verify: ""
        },
        videos: {
          how: [
            {
              id: "8Ma0uBQ5TYw",
              title: "How to Turn On Two-Factor Authentication on Gmail, Facebook and WhatsApp"
            }
          ],
          fix: [
            {
              id: "zoeLBF1dNRY",
              title: "How to Turn On 2FA on Instagram (Authenticator App Guide)"
            },
            {
              id: "UYBifaYT5uI",
              title: "How To Enable Two-Step Verification PIN For WhatsApp Account"
            }
          ],
          howSearch: "set up passkey google account",
          fixSearch: "set up authenticator app two factor"
        }
      },
      {
        id: "adguard",
        title: "ניטור וחסימה עם AdGuard Home (לא חובה)",
        where: "מחשב שדולק תמיד",
        do: [
          "התקן לפי המדריך על Raspberry Pi או על מחשב שדולק תמיד.",
          "תן לו כתובת קבועה, והגדר אותה כ־DNS ב־DHCP של הנתב.",
          "תחת Filters, Blocked services אפשר לחסום רשתות חברתיות ולקבוע שעות.",
          "ב־Windows, בדוק שהחסימה פעילה:"
        ],
        commands: [
          "nslookup doubleclick.net"
        ],
        expected: "ב־Query Log מופיעות שאילתות מכל המכשירים, ו־nslookup מחזיר 0.0.0.0.",
        caution: "אם המחשב הזה נכבה, לכל הבית אין DNS. אל תפתח את פורט 53 שלו לאינטרנט. VPN או DNS מוצפן במכשיר עוקפים את החסימה.",
        links: [
          {
            title: "AdGuard Home: האתר והתקנה",
            url: "https://github.com/AdguardTeam/AdGuardHome"
          }
        ],
        problem: {
          title: "החסימה לא פעילה",
          severity: "medium",
          fix: [
            "ודא שהנתב מחלק את כתובת AdGuard Home כ־DNS.",
            "נתק וחבר מחדש את המכשיר.",
            "כבה DNS מוצפן בדפדפן."
          ],
          verify: "nslookup doubleclick.net"
        },
        videos: {
          how: [
            {
              id: "1520xlONhyM",
              title: "Turn a Raspberry Pi into a Network Shield Ad Blocker: AdGuard Home (Full Setup)"
            }
          ],
          fix: [
            {
              id: "JuwuN6MS6XI",
              title: "AdGuard Home - Fixing Port 53 Conflict"
            }
          ],
          howSearch: "AdGuard Home setup windows",
          fixSearch: "AdGuard Home not blocking fix"
        }
      },
      {
        id: "repeat",
        title: "לקבוע בדיקה חוזרת",
        where: "Kali",
        do: [
          "שמור את תוצאת הסריקה כבסיס.",
          "אחרי שינוי בנתב, מכשיר חדש או כל כמה חודשים, סרוק שוב והשווה:"
        ],
        commands: [
          "sudo nmap -sV --top-ports 1000 {net} -oX base.xml",
          "sudo nmap -sV --top-ports 1000 {net} -oX now.xml",
          "ndiff base.xml now.xml"
        ],
        expected: "ndiff מציג רק שינויים שאתה יודע להסביר.",
        caution: "הקבצים מתארים את הרשת שלך. אל תעלה אותם ל־GitHub הציבורי. אם ndiff חסר, התקן אותו עם sudo apt install ndiff.",
        links: [],
        problem: {
          title: "שינוי לא מוסבר מאז הסריקה הקודמת",
          severity: "medium",
          fix: [
            "זהה את המכשיר או הפורט החדש.",
            "טפל בו כמו בשלב שבו הוא התגלה."
          ],
          verify: "ndiff base.xml now.xml"
        },
        videos: {
          how: [
            {
              id: "qmuQHB0tjl4",
              title: "Ndiff - Utility to Compare NMAP Results [Kali Linux]"
            },
            {
              id: "ulY6v6Sd3fc",
              title: "How to Compare Two Saved Nmap Scans [Step-by-Step]"
            }
          ],
          fix: [],
          howSearch: "ndiff compare nmap scans",
          fixSearch: ""
        }
      }
    ]
  }
];
