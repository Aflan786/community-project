import type {
  LearningModule,
  QuizQuestion,
  SimulatorScenario,
  ThreatAnalysisResult,
} from '../types/cyber';

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'phishing',
    title: 'Phishing Attacks',
    subtitle: 'Email, SMS (Smishing), Spoofed Login Portals & Deceptive Links',
    description:
      'Learn how attackers craft deceptive messages and lookalike domains to steal credentials, OTPs, and banking access.',
    imagePath: '/src/assets/images/module_phishing_art_1796802972082.jpg',
    lessons: [
      {
        id: 'phish_1',
        moduleId: 'phishing',
        title: 'Understanding Phishing & Social Engineering',
        durationMinutes: 6,
        summary:
          'Phishing exploits human trust, urgency, and routine habits rather than technical software flaws.',
        concepts: [
          {
            heading: 'What is Phishing?',
            body: 'Phishing is a social engineering attack in which criminals impersonate trusted organizations—such as banks, courier services, government portals, or employers—to trick targets into revealing passwords, OTPs, card details, or installing malware.',
          },
          {
            heading: 'How the Attack Lifecycle Works',
            body: '1) Reconnaissance & Baiting: Attackers select a credible pretext like KYC expiration or tax refund. 2) Delivery: Messages arrive via email, SMS, or messaging apps. 3) Credential Harvesting: A lookalike webpage captures login details and relays them in real time to bypass MFA.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: The Fake Payroll Portal Update',
          scenario:
            'An employee receives an email from "hr-support@company-benefits-portal.xyz" warning that tax forms will fail unless verified within 3 hours.',
          whyDangerous:
            'The sender uses an external lookalike domain (.xyz) and manufactures time pressure to bypass careful inspection.',
        },
        warningSigns: [
          'Generic greetings ("Dear Valued Customer") from an organization that knows your name.',
          'Artificial deadlines ("Account suspended in 2 hours") demanding immediate action.',
          'Sender email domain differs subtly from the official organization domain.',
        ],
        preventionSteps: [
          'Never click login links inside unexpected emails or messages; open bookmarks or official apps manually.',
          'Inspect the full sender email address rather than relying on the display name.',
          'Enable phishing-resistant 2FA (authenticator app or passkey) over SMS OTPs whenever possible.',
        ],
        keyTakeaways: [
          'Phishing attacks target human psychology first, technology second.',
          'Urgency and fear are the two strongest indicators of a phishing lure.',
        ],
        knowledgeCheck: {
          question: 'Which habit most reliably defeats a convincing email phishing attempt?',
          options: [
            'Checking whether the email includes the bank logo',
            'Opening your bank’s official website or app directly instead of clicking the email link',
            'Replying to the sender to ask if the message is genuine',
            'Verifying that the link starts with https://',
          ],
          correctIndex: 1,
          explanation:
            'Logos and HTTPS certificates are easy for attackers to copy. Navigating independently via your bookmark or official app avoids lookalike domains completely.',
        },
      },
      {
        id: 'phish_2',
        moduleId: 'phishing',
        title: 'Email Phishing vs. SMS Phishing (Smishing)',
        durationMinutes: 7,
        summary:
          'Compare desktop email lures with mobile SMS smishing tricks tailored for banking and courier alerts.',
        concepts: [
          {
            heading: 'Email Phishing Mechanics',
            body: 'Email phishing leverages HTML formatting to mask real link destinations behind innocent button text ("View Statement"). Attackers also spoof display names so mobile email clients hide the true sender address.',
          },
          {
            heading: 'SMS Phishing (Smishing)',
            body: 'Smishing hits mobile phones where URL inspection is cramped and users respond quickly. Common lures include electricity disconnection warnings, bank KYC updates, FASTag balance alerts, and undelivered parcels.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Electricity Disconnection SMS',
          scenario:
            'SMS: "Dear Consumer, your power will be disconnected tonight at 9:30 PM due to unpaid bill. Call officer immediately at +91-98XXXXXXX."',
          whyDangerous:
            'Calls lead to scammers asking victims to install remote-access apps or pay a nominal "update fee" via UPI to capture card/PIN details.',
        },
        warningSigns: [
          'Personal 10-digit mobile numbers listed as official utility or bank helplines.',
          'Shortened links (bit.ly, tinyurl) embedded in banking or government notices.',
          'Requests to call an unknown number to avoid immediate service cutoff.',
        ],
        preventionSteps: [
          'Verify utility bills and bank notices solely inside official provider apps.',
          'Never call phone numbers supplied inside suspicious SMS alerts.',
          'Use carrier spam filtering and report fraudulent SMS headers.',
        ],
        keyTakeaways: [
          'Mobile screens hide full URLs and sender headers, making smishing uniquely effective.',
          'Official utilities and banks never threaten same-night disconnection via a random 10-digit phone number.',
        ],
        knowledgeCheck: {
          question: 'Why are shortened URLs (like bit.ly) especially risky in an SMS message?',
          options: [
            'They automatically install viruses when displayed on screen',
            'They hide the true destination domain until after you tap the link',
            'They only work on rooted Android phones',
            'They bypass your phone’s Wi-Fi encryption',
          ],
          correctIndex: 1,
          explanation:
            'URL shorteners conceal the actual destination hostname, preventing you from spotting typosquatted or malicious domains before visiting.',
        },
      },
      {
        id: 'phish_3',
        moduleId: 'phishing',
        title: 'Fake Websites, Login Pages & Deceptive URLs',
        durationMinutes: 8,
        summary:
          'Dissect domain anatomy to catch typosquatting, misleading subdomains, and homograph tricks.',
        concepts: [
          {
            heading: 'Reading a URL from Right to Left',
            body: 'In "https://sbi-login.kyc-verify-portal.xyz/auth", the true controlling domain is the part immediately before the first single slash: "kyc-verify-portal.xyz". Everything before it ("sbi-login") is just a subdomain created by the attacker.',
          },
          {
            heading: 'HTTPS Does Not Mean Safe',
            body: 'The padlock icon only certifies that traffic between your browser and that server is encrypted—not that the website belongs to a legitimate company. Most modern phishing sites use HTTPS.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Typosquatted Login Clone',
          scenario:
            'A fake login page hosted at "hdfc-netbannking-verify.com" mirrors the real bank portal pixel-for-pixel and prompts for Customer ID, password, and OTP.',
          whyDangerous:
            'Once entered, attackers replay the credentials and OTP on the real banking site within seconds.',
        },
        warningSigns: [
          'Lookalike spellings ("paypa1.com", "rnicrosoft.com", "netbannking").',
          'Trusted brand names placed in the subdomain or URL path instead of the root domain.',
          'Raw IPv4 addresses (http://192.0.2.45/login) or "@" symbols inside links.',
        ],
        preventionSteps: [
          'Always identify the root domain immediately left of the first single "/" after "https://".',
          'Use a password manager—it will refuse to auto-fill passwords on lookalike phishing domains.',
          'Test suspicious URLs in CyberShield AI’s URL Detector before opening.',
        ],
        keyTakeaways: [
          'A browser padlock means encrypted connection, not verified trustworthiness.',
          'Password managers act as an automatic defense against typosquatted domains.',
        ],
        knowledgeCheck: {
          question: 'In "https://paypal.security-check.support-center.xyz/login", which organization actually owns the domain?',
          options: [
            'PayPal Official Security',
            'security-check.com',
            'support-center.xyz',
            'login.paypal.com',
          ],
          correctIndex: 2,
          explanation:
            'The registered root domain is the final two labels before the path ("support-center.xyz"). "paypal" and "security-check" are attacker-controlled subdomains.',
        },
      },
      {
        id: 'phish_4',
        moduleId: 'phishing',
        title: 'Safe Browsing Practices & Incident Prevention',
        durationMinutes: 5,
        summary:
          'Build everyday defensive habits that neutralize phishing even when links slip past spam filters.',
        concepts: [
          {
            heading: 'Defense-in-Depth for Everyday Users',
            body: 'No single filter catches 100% of phishing attempts. Combining browser safe-browsing protection, unique passwords per site, authenticator-based 2FA, and out-of-band verification closes nearly all common attack paths.',
          },
          {
            heading: 'Out-of-Band Verification',
            body: 'Whenever an email or message demands urgent financial action—even from a boss or relative—verify using a separate, known channel such as dialing their saved contact number.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: CEO Gift Card Request',
          scenario:
            'An employee receives an email displaying the director’s name asking them to buy digital gift cards urgently while in a meeting.',
          whyDangerous:
            'Attackers use display-name spoofing and social hierarchy to prevent employees from double-checking.',
        },
        warningSigns: [
          'Unusual requests asking you to bypass normal approval or payment workflows.',
          'Instructions insisting on secrecy or email-only communication.',
        ],
        preventionSteps: [
          'Keep browser Safe Browsing / Enhanced Protection turned on.',
          'Verify unusual money or data requests via a second independent channel.',
          'Never reuse banking or email passwords on third-party sites.',
        ],
        keyTakeaways: [
          'Slowing down for 30 seconds to verify out-of-band stops the vast majority of social engineering.',
          'Unique passwords ensure one leaked credential cannot compromise your banking email.',
        ],
        knowledgeCheck: {
          question: 'If your manager emails urgently asking you to buy gift cards and email the codes without calling, what is the safest response?',
          options: [
            'Purchase them quickly to avoid delaying the meeting',
            'Reply to the same email thread asking for confirmation',
            'Call your manager on their known saved phone number to verify independently',
            'Send half the codes first to test if it is real',
          ],
          correctIndex: 2,
          explanation:
            'Out-of-band verification via a known phone number immediately exposes compromised or spoofed email accounts.',
        },
      },
    ],
  },
  {
    id: 'digital-arrest',
    title: 'Digital Arrest Scams',
    subtitle: 'Fake Police Calls, Video-Call Intimidation & Coerced Transfers',
    description:
      'Recognize psychological coercion tactics where scammers impersonate police, CBI, ED, or TRAI to extort victims.',
    imagePath: '/src/assets/images/module_digital_arrest_art_1796802971953.jpg',
    lessons: [
      {
        id: 'da_1',
        moduleId: 'digital-arrest',
        title: 'What Is a Digital Arrest Scam?',
        durationMinutes: 6,
        summary:
          'Understand why "digital arrest" is completely illegal and fabricated—and how the scam operates.',
        concepts: [
          {
            heading: 'Zero Legal Basis',
            body: 'A "Digital Arrest" scam occurs when fraudsters impersonate law enforcement or regulatory authorities and claim the victim is under arrest via phone or video call, forbidding them from leaving camera view or contacting anyone.',
          },
          {
            heading: 'The Golden Rule',
            body: 'Indian law enforcement agencies (Police, CBI, ED, NCB, Customs, RBI, TRAI) NEVER arrest citizens over Skype/WhatsApp video calls and NEVER ask for money to prove innocence.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: The Phantom Customs Parcel',
          scenario:
            'An automated call claims a FedEx parcel linked to your Aadhaar containing illegal substances was seized at Mumbai Airport, transferring you to a "Cyber Crime Officer".',
          whyDangerous:
            'Layered handoffs from courier support to fake police create an illusion of official due process.',
        },
        warningSigns: [
          'Unsolicited IVR calls warning your mobile number will be disconnected in 2 hours.',
          'Claims that your Aadhaar or PAN was used in money laundering or narcotics trafficking.',
          'Threats of immediate arrest unless you join a video call.',
        ],
        preventionSteps: [
          'Remember: legitimate police issue physical summons or appear in person—never via Skype or WhatsApp video.',
          'Hang up immediately if an automated call claims a parcel or SIM violation requires "police verification".',
        ],
        keyTakeaways: [
          'There is no such legal procedure as "digital arrest".',
          'Fear and surprise are engineered to prevent logical fact-checking.',
        ],
        knowledgeCheck: {
          question: 'Which statement about "digital arrest" in India is accurate?',
          options: [
            'Police use WhatsApp video arrest for white-collar investigations',
            'Digital arrest does not exist in law; legitimate agencies never arrest or collect bail over video calls',
            'TRAI can legally detain citizens on Skype for SIM misuse',
            'Courts require an RBI verification deposit during video hearings',
          ],
          correctIndex: 1,
          explanation:
            'No Indian law permits arrest or financial settlement over video calls. Any caller threatening digital arrest is a scammer.',
        },
      },
      {
        id: 'da_2',
        moduleId: 'digital-arrest',
        title: 'Impersonation, Fake Police Studios & Forged Notices',
        durationMinutes: 7,
        summary:
          'See how scammers stage uniformed sets and forged Supreme Court or CBI PDFs to look authentic.',
        concepts: [
          {
            heading: 'Staged Video Environments',
            body: 'Organized scam syndicates dress actors in police uniforms and sit in front of printed backdrops mimicking police stations or government emblems during Skype or WhatsApp video calls.',
          },
          {
            heading: 'Forged Warrant & RBI PDFs',
            body: 'Scammers send doctored "Arrest Warrants", "CBI Confidentiality Agreements", or "RBI Escrow Letters" displaying your real name and Aadhaar/phone number leaked from unrelated data breaches.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Uniformed Video Interrogation',
          scenario:
            'A caller switches to video wearing a khaki uniform, shows a badge briefly, and sends a PDF bearing a government seal claiming an FIR has been filed.',
          whyDangerous:
            'Visual props and partial personal data convince victims the accusation must be real.',
        },
        warningSigns: [
          'Official agencies initiating legal proceedings via personal Skype or WhatsApp accounts.',
          'High-pressure threats coupled with forged PDFs sent over chat apps.',
          'Using publicly leaked name/phone/city data as "proof" of an active criminal file.',
        ],
        preventionSteps: [
          'Never treat a PDF sent on WhatsApp or Skype as a valid arrest warrant.',
          'Independently verify any legal notice with your local police station or a lawyer.',
        ],
        keyTakeaways: [
          'Uniforms on a webcam and PDF stamps are trivially staged.',
          'Knowing your name or Aadhaar digits does not prove a caller works for the government.',
        ],
        knowledgeCheck: {
          question: 'A caller on WhatsApp video wears a police uniform and sends a PDF "Arrest Warrant" with your name on it. What does this prove?',
          options: [
            'The case is genuine and must be settled immediately',
            'Nothing—uniforms and PDFs are easily faked using leaked basic personal info',
            'You must stay on camera until the court session ends',
            'You should verify by sending a small test transfer',
          ],
          correctIndex: 1,
          explanation:
            'Scammers routinely stage uniforms and forge PDF warrants. Real law enforcement never conducts arrests or delivers warrants over WhatsApp video.',
        },
      },
      {
        id: 'da_3',
        moduleId: 'digital-arrest',
        title: 'Psychological Intimidation, Isolation & Payment Demands',
        durationMinutes: 7,
        summary:
          'Learn the three coercion levers—secrecy, continuous monitoring, and fake "verification" transfers.',
        concepts: [
          {
            heading: 'Enforced Isolation & Secrecy',
            body: 'Scammers claim the case falls under a "National Secrecy Act" and threaten that telling family, friends, or bank staff will get relatives arrested as accomplices.',
          },
          {
            heading: 'The "Verification Account" Lie',
            body: 'Victims are instructed to transfer savings via RTGS/NEFT to an "RBI/Supreme Court verification account" with the false promise that clean money will be refunded in 24 hours.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: 14-Hour Continuous Video Surveillance',
          scenario:
            'The victim is ordered to stay on Skype overnight with camera on while liquidating fixed deposits to "prove" their funds are not laundered.',
          whyDangerous:
            'Sleep deprivation and isolation destroy judgment, resulting in devastating financial losses.',
        },
        warningSigns: [
          'Orders not to hang up, leave the room, or speak with family or bank managers.',
          'Requests to transfer money to "verify" innocence or clear an investigation.',
          'Demands to install screen-sharing apps or read out OTPs.',
        ],
        preventionSteps: [
          'Break isolation immediately: walk into another room and tell a family member or friend.',
          'Never transfer money to any "government verification" or "escrow" bank account.',
        ],
        keyTakeaways: [
          'The moment a caller demands secrecy from family or money to clear your name, it is 100% a scam.',
          'No government authority ever asks citizens to transfer funds for verification.',
        ],
        knowledgeCheck: {
          question: 'Why do Digital Arrest scammers forbid victims from telling their family or bank branch manager?',
          options: [
            'To protect national security records',
            'Because any outside person will immediately recognize the scam and stop the money transfer',
            'Because Indian law prohibits discussing FIRs with relatives',
            'To speed up the RBI refund process',
          ],
          correctIndex: 1,
          explanation:
            'Isolation is essential for the scam to work—the moment a victim speaks to family or a bank official, the deception collapses.',
        },
      },
      {
        id: 'da_4',
        moduleId: 'digital-arrest',
        title: 'How to Respond & Report If Targeted',
        durationMinutes: 5,
        summary:
          'Exact step-by-step actions to protect yourself and report digital arrest attempts safely.',
        concepts: [
          {
            heading: 'Immediate Action Plan',
            body: 'Disconnect the call immediately. Do not argue with the scammer or try to prove your innocence. Block the number, preserve screenshots or call logs if safe, and inform family members.',
          },
          {
            heading: 'Official Reporting Channels',
            body: 'If you have lost money or shared banking details, call the National Cybercrime Helpline 1930 immediately (every minute matters for freezing stolen funds) and file a complaint at cybercrime.gov.in.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Rapid 1930 Freeze Response',
          scenario:
            'A citizen disconnects mid-call after recognizing the "verification transfer" demand, warns elderly parents, and reports the scammer’s caller ID on Chakshu / cybercrime.gov.in.',
          whyDangerous:
            'Even if you spot the scam, warning vulnerable relatives prevents scammers from targeting them next.',
        },
        warningSigns: [
          'Follow-up intimidation messages on WhatsApp after you hang up.',
        ],
        preventionSteps: [
          'Hang up and block immediately—scammers cannot dispatch police.',
          'Call 1930 right away if any payment occurred, and notify your bank’s fraud desk.',
          'Educate parents and senior citizens at home about digital arrest scams.',
        ],
        keyTakeaways: [
          'Disconnecting is completely safe—scammers rely solely on fear.',
          'Calling 1930 quickly maximizes the chance of freezing transferred funds.',
        ],
        knowledgeCheck: {
          question: 'If someone you know transferred money during a Digital Arrest call 10 minutes ago, what is the most urgent first step?',
          options: [
            'Wait 24 hours to see if the "RBI refund" arrives',
            'Call 1930 immediately and contact the bank to freeze the transaction, plus file on cybercrime.gov.in',
            'Reply to the caller asking for a receipt',
            'Delete the WhatsApp chat history',
          ],
          correctIndex: 1,
          explanation:
            'The golden hour after fraudulent transfers is critical. Calling 1930 and alerting your bank immediately gives authorities the best chance to hold funds.',
        },
      },
    ],
  },
  {
    id: 'malware',
    title: 'Malicious Applications',
    subtitle: 'Android APK Risks, Dangerous Permissions, Spyware & Safe Installation',
    description:
      'Discover how malicious Android apps disguise themselves, abuse permissions, and how to inspect apps safely.',
    imagePath: '/src/assets/images/module_malware_apk_art_1796802972154.jpg',
    lessons: [
      {
        id: 'mal_1',
        moduleId: 'malware',
        title: 'Malware Types & Sideloaded Android APKs',
        durationMinutes: 6,
        summary:
          'Understand spyware, banking trojans, ransomware, and why sideloading APKs outside official stores is risky.',
        concepts: [
          {
            heading: 'What Are Malicious Applications?',
            body: 'An APK (Android Package) is the installation file format used by Android. Cybercriminals distribute malicious APKs directly over WhatsApp, Telegram, or SMS links disguised as wedding invitations, banking updates, e-challan receipts, or cracked premium apps.',
          },
          {
            heading: 'Trojans, Spyware & Ransomware',
            body: 'Banking Trojans overlay fake login screens and intercept OTP SMS messages. Spyware silently logs keystrokes, location, contacts, and microphone audio. Ransomware locks files or screens and demands payment.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: "RTO_Challan_Receipt.apk" on WhatsApp',
          scenario:
            'A user receives a WhatsApp file named "Traffic_Challan_Photo.apk" claiming to show a fine image and taps Install after enabling "Install unknown apps".',
          whyDangerous:
            'Instead of opening a photo, the trojan silently forwards incoming banking OTP SMS messages to an attacker server.',
        },
        warningSigns: [
          'Documents, wedding invites, or receipts arriving with a ".apk" extension instead of ".pdf" or ".jpg".',
          'Prompts urging you to turn on "Install from unknown sources" for your browser or WhatsApp.',
        ],
        preventionSteps: [
          'Never install APK files received over WhatsApp, Telegram, SMS, or random web popups.',
          'Keep "Install unknown apps" disabled for messaging apps and browsers.',
        ],
        keyTakeaways: [
          'Photos, receipts, and wedding cards are NEVER ".apk" files.',
          'Sideloaded APKs bypass Google Play Store security screening.',
        ],
        knowledgeCheck: {
          question: 'You receive a file named "Bank_KYC_Update.apk" on WhatsApp from an unknown number. What should you do?',
          options: [
            'Install it temporarily and uninstall it after checking',
            'Delete it immediately—banks never distribute updates as WhatsApp APK files',
            'Rename it to .pdf before opening',
            'Enable Developer Mode first',
          ],
          correctIndex: 1,
          explanation:
            'Banks never send APK installers via chat apps. Installing sideloaded APKs from strangers is the primary way Android banking trojans spread.',
        },
      },
      {
        id: 'mal_2',
        moduleId: 'malware',
        title: 'Understanding Dangerous Android Permissions',
        durationMinutes: 7,
        summary:
          'Spot permission mismatches—why a flashlight or PDF viewer should never request SMS, Contacts, or Accessibility access.',
        concepts: [
          {
            heading: 'High-Risk Permissions',
            body: 'Permissions such as READ_SMS, RECEIVE_SMS, READ_CONTACTS, SYSTEM_ALERT_WINDOW (draw over other apps), and Accessibility Service allow malicious apps to read bank OTPs, harvest contact lists for extortion, or simulate taps inside banking apps.',
          },
          {
            heading: 'The Principle of Least Privilege',
            body: 'Evaluate whether a requested permission makes sense for the app’s core purpose. A calculator has zero reason to read your SMS inbox or access your camera.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Predatory Loan App Permission Abuse',
          scenario:
            'An unverified instant loan APK demands access to Contacts, Photo Gallery, and Call Logs before displaying loan terms.',
          whyDangerous:
            'Even if the user declines the loan, attackers exfiltrate contacts and photos to blackmail the victim later.',
        },
        warningSigns: [
          'Utility apps requesting Accessibility Service, SMS reading, or Contacts access.',
          'App refuses to launch unless every unrelated permission is granted.',
        ],
        preventionSteps: [
          'Review app permissions in Settings → Apps and revoke unnecessary SMS, Location, and Contacts access.',
          'Be extremely strict with Accessibility Service—only grant it for genuine assistive tools.',
        ],
        keyTakeaways: [
          'READ_SMS + Accessibility Service is the classic combination used by Android banking trojans.',
          'Never grant Contacts or Gallery access to unverified financial apps.',
        ],
        knowledgeCheck: {
          question: 'Which Android permission combination is most dangerous in an unverified utility app?',
          options: [
            'VIBRATE and INTERNET',
            'READ_SMS combined with Accessibility Service',
            'WAKE_LOCK and SET_WALLPAPER',
            'ACCESS_NETWORK_STATE',
          ],
          correctIndex: 1,
          explanation:
            'READ_SMS lets malware intercept OTP codes, while Accessibility Service allows it to read screen contents and automate transfers inside banking apps.',
        },
      },
      {
        id: 'mal_3',
        moduleId: 'malware',
        title: 'Fake Apps, Clones & Repackaged Installers',
        durationMinutes: 6,
        summary:
          'Learn how attackers clone popular apps and how to verify developer identity before installing.',
        concepts: [
          {
            heading: 'App Clones & Typosquatting',
            body: 'Malicious actors copy the icon, screenshots, and name of popular banking, shopping, or AI apps while publishing under an unrelated developer name or distributing altered APKs on third-party websites.',
          },
          {
            heading: 'Repackaged Apps',
            body: 'Attackers decompile legitimate apps, inject spyware code, and re-sign the APK with a different certificate so it looks identical to the user while stealing data in the background.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Fake "Premium Unlocked" Mod APK',
          scenario:
            'A student downloads a cracked "Free Pro Video Editor.apk" from a third-party blog to skip subscription fees.',
          whyDangerous:
            'Modded APKs frequently bundle hidden info-stealers that siphon browser cookies, saved passwords, and session tokens.',
        },
        warningSigns: [
          'Developer name does not match the official company.',
          'Very low download count paired with suspiciously glowing generic reviews.',
          'Promises of free paid subscriptions or "unlocked mod" APKs.',
        ],
        preventionSteps: [
          'Check the official developer name and website link on the app store listing.',
          'Avoid "modded", "cracked", or "pro unlocked" APKs from unofficial portals.',
        ],
        keyTakeaways: [
          'Cracked software is one of the highest-probability sources of malware.',
          'Verify developer identity and official links before pressing Install.',
        ],
        knowledgeCheck: {
          question: 'What is a common hidden risk of downloading "cracked" or "modded" APK files from unofficial websites?',
          options: [
            'They always run slower on newer Android versions',
            'Attackers often inject spyware or credential stealers into the repackaged APK',
            'They automatically upgrade your Android OS version',
            'They cannot access Wi-Fi',
          ],
          correctIndex: 1,
          explanation:
            'Repackaging legitimate apps with hidden spyware is a widespread technique used to distribute malware via "free pro" APK sites.',
        },
      },
      {
        id: 'mal_4',
        moduleId: 'malware',
        title: 'App Installation Hygiene & Static Inspection',
        durationMinutes: 5,
        summary:
          'Adopt safe installation checks and understand how static analysis services inspect APKs without running them.',
        concepts: [
          {
            heading: 'Play Protect & OS Updates',
            body: 'Google Play Protect scans installed apps and Play Store downloads for known malware behavior. Timely Android security patches close privilege-escalation bugs.',
          },
          {
            heading: 'Static vs. Dynamic Analysis',
            body: 'Static analysis inspects an APK’s manifest, certificates, permissions, and code without ever executing it—making it safe for security analysts using tools like MobSF.',
          },
        ],
        realWorldExample: {
          title: 'Illustrative Case: Auditing Unknown Apps Safely',
          scenario:
            'Instead of tapping a suspicious APK on a primary phone, a user submits the file for static inspection and keeps Play Protect active.',
          whyDangerous:
            'Running an unknown APK "just to see what it does" gives malware immediate execution time before you can uninstall it.',
        },
        warningSigns: [
          'Apps asking you to disable Google Play Protect before installing.',
          'Apps whose icon disappears from the home screen right after installation.',
        ],
        preventionSteps: [
          'Never disable Google Play Protect at an app or website’s request.',
          'Uninstall unrecognized apps from Settings → Apps and revoke suspicious Device Admin / Accessibility rights.',
        ],
        keyTakeaways: [
          'Any instruction telling you to turn off Play Protect is a major red flag.',
          'Static analysis examines metadata and permissions without executing dangerous code.',
        ],
        knowledgeCheck: {
          question: 'If an installation guide tells you to "Turn off Google Play Protect so the app can install smoothly," what should you conclude?',
          options: [
            'Play Protect has a bug with new apps',
            'High risk—legitimate apps do not ask users to disable built-in malware protection',
            'It improves battery life',
            'It is required for all banking apps',
          ],
          correctIndex: 1,
          explanation:
            'Disabling Play Protect removes Google’s malware shield—a common instruction from trojan and spyware distributors.',
        },
      },
    ],
  },
];

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'sim_kyc_sms',
    title: 'Fake Bank KYC Update SMS',
    category: 'Phishing',
    difficulty: 'Beginner',
    channel: 'SMS',
    senderLabel: 'AX-BNKALRT (Unverified Sender)',
    messageContent:
      'URGENT: Dear Customer, your State Bank account KYC has expired today. Your netbanking and UPI will be blocked within 2 hours. Complete instant verification at http://sbi-kyc-update.verify-portal.xyz to avoid account freeze.',
    contextPrompt: 'You just received this SMS on your phone while commuting. What do you do?',
    redFlags: [
      'Urgent 2-hour freeze threat designed to trigger panic.',
      'Lookalike domain "verify-portal.xyz" with "sbi-kyc-update" as a subdomain.',
      'Generic "Dear Customer" greeting.',
    ],
    safestAction: 'Ignore the link, delete the SMS, and check your KYC status only inside your bank’s official mobile app or branch.',
    choices: [
      {
        id: 'c1',
        label: 'Tap the link quickly to check if my KYC really expired',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Risky — Phishing Portal Exposure',
        explanation: 'Tapping the link opens a fake banking site designed to steal your login ID, password, and OTP.',
      },
      {
        id: 'c2',
        label: 'Ignore the link and verify KYC status directly inside the official bank app',
        isSafest: true,
        points: 20,
        feedbackTitle: 'Safest Choice — Out-of-Band Verification',
        explanation: 'Checking directly in the official bank app or calling the number on the back of your debit card completely bypasses phishing links.',
      },
      {
        id: 'c3',
        label: 'Reply "STOP" or "KYC" to the SMS to ask for details',
        isSafest: false,
        points: 5,
        feedbackTitle: 'Not Recommended — Confirms Active Number',
        explanation: 'Replying signals to spammers that your mobile number is active and monitored, increasing follow-up scam calls.',
      },
      {
        id: 'c4',
        label: 'Forward the link to a friend to ask them to test opening it',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Risky — Exposes Others to Phishing',
        explanation: 'Sharing live phishing links puts your contacts at risk too. Use a safe URL inspection tool or delete it.',
      },
    ],
  },
  {
    id: 'sim_prize',
    title: 'Suspicious Prize-Winning Message',
    category: 'Phishing',
    difficulty: 'Beginner',
    channel: 'WhatsApp',
    senderLabel: '+91 81042 XXXXX (Unknown International/Virtual Contact)',
    messageContent:
      'CONGRATULATIONS! Your mobile number won Rs. 25,00,000 in the Mega Festival Lucky Draw! To release your prize fund today, pay a refundable Rs. 1,999 GST processing fee via UPI and submit your bank details here: https://claim-lucky-reward.top/win',
    contextPrompt: 'A WhatsApp message with celebratory emojis arrives claiming you won a massive cash prize. How do you respond?',
    redFlags: [
      'You never entered any contest or lottery.',
      'Asks for an upfront "processing/GST fee" to unlock a prize (advance-fee scam).',
      'Uses a suspicious .top domain and asks for bank details.',
    ],
    safestAction: 'Block and report the sender on WhatsApp without paying any fee or clicking the link.',
    choices: [
      {
        id: 'c1',
        label: 'Pay Rs. 1,999 since the prize is Rs. 25 lakh—worth the small risk',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Scam Trap — Advance-Fee Fraud',
        explanation: 'Once you pay the initial fee, scammers invent endless "tax", "clearance", and "transfer" fees while stealing your banking info.',
      },
      {
        id: 'c2',
        label: 'Click the link just to see who organized the draw',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Risky — Credential & Device Risk',
        explanation: 'Unverified .top prize domains frequently host credential harvesters or malicious APK downloads.',
      },
      {
        id: 'c3',
        label: 'Block and report the WhatsApp account without clicking or paying',
        isSafest: true,
        points: 20,
        feedbackTitle: 'Safest Choice — Zero Engagement',
        explanation: 'Legitimate prizes never require upfront UPI processing fees via unknown WhatsApp numbers. Blocking and reporting stops the scam cold.',
      },
      {
        id: 'c4',
        label: 'Send an empty secondary bank account number instead',
        isSafest: false,
        points: 5,
        feedbackTitle: 'Unsafe — Still Leaks Financial Identity',
        explanation: 'Sharing any real account details enables targeted social engineering or money-mule misuse.',
      },
    ],
  },
  {
    id: 'sim_courier',
    title: 'Fake Courier Delivery Link',
    category: 'Phishing',
    difficulty: 'Beginner',
    channel: 'SMS',
    senderLabel: 'IN-POST-DLV',
    messageContent:
      'IndiaPost Alert: Your package #IP894210 cannot be delivered due to incomplete address. Update your address within 12 hours and pay Rs. 15 redelivery charge at https://indiapost-track.club/addr or parcel returns.',
    contextPrompt: 'You ordered an item online earlier this week, and this SMS arrives. What is your next step?',
    redFlags: [
      'Uses ".club" domain instead of official "indiapost.gov.in".',
      'Demands a tiny Rs. 15 payment—a trick to harvest your debit/credit card number, CVV, and OTP.',
      'Creates a 12-hour deadline.',
    ],
    safestAction: 'Check tracking directly inside the e-commerce app where you placed the order or on indiapost.gov.in.',
    choices: [
      {
        id: 'c1',
        label: 'Enter my card details for the Rs. 15 fee since it is a tiny amount',
        isSafest: false,
        points: 0,
        feedbackTitle: 'High Risk — Card Harvesting Trap',
        explanation: 'The Rs. 15 charge is bait to capture your full card number, expiry, CVV, and trick you into approving a much larger OTP.',
      },
      {
        id: 'c2',
        label: 'Check my order tracking inside the shopping app or official indiapost.gov.in',
        isSafest: true,
        points: 20,
        feedbackTitle: 'Safest Choice — Independent Tracking Check',
        explanation: 'Checking inside your shopping app or typing indiapost.gov.in yourself ensures you never visit fake ".club" payment pages.',
      },
      {
        id: 'c3',
        label: 'Enter my home address on the link but skip the payment page',
        isSafest: false,
        points: 5,
        feedbackTitle: 'Risky — Leaks Personal Address Data',
        explanation: 'Submitting personal details on phishing forms exposes your identity for future targeted scams.',
      },
      {
        id: 'c4',
        label: 'Reply with my full address by SMS',
        isSafest: false,
        points: 5,
        feedbackTitle: 'Unsafe — Engages Fraudulent Sender',
        explanation: 'Legitimate postal carriers do not collect addresses via SMS replies to random alerts.',
      },
    ],
  },
  {
    id: 'sim_digital_arrest',
    title: 'Digital Arrest Video-Call Scenario',
    category: 'Digital Arrest',
    difficulty: 'Advanced',
    channel: 'Video Call',
    senderLabel: 'Skype: "Cyber_Crime_Officer_Mumbai_HQ"',
    messageContent:
      '"Your Aadhaar was used to ship 400g of illegal narcotics to Bangkok and launder Rs. 2.4 Crore. A non-bailable warrant is active. You are now under Digital Arrest—keep your camera on, lock your door, tell NOBODY, and transfer your savings to the RBI Escrow Account for 2-hour verification so we can clear your name."',
    contextPrompt: 'A uniformed figure on a video call shows a stamped PDF with your name and warns you not to hang up or call family. What should you do?',
    redFlags: [
      '"Digital Arrest" has zero basis in Indian law.',
      'Video call interrogation + uniform + forged PDF seal used for psychological shock.',
      'Demand to stay isolated ("tell nobody") and transfer savings to an "RBI Escrow Account".',
    ],
    safestAction: 'Disconnect the video call immediately, inform family members, and report the number to 1930 / cybercrime.gov.in.',
    choices: [
      {
        id: 'c1',
        label: 'Stay on camera and transfer part of my savings to prove my money is clean',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Critical Trap — Coerced Extortion',
        explanation: 'There is no "RBI verification account". Any money sent goes straight to criminal mule accounts and will not be refunded.',
      },
      {
        id: 'c2',
        label: 'Stay quiet and lock the door as ordered to cooperate with the "investigation"',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Dangerous — Isolation Enables Escalation',
        explanation: 'Staying isolated on camera allows scammers to escalate intimidation until you surrender funds or OTPs.',
      },
      {
        id: 'c3',
        label: 'Hang up immediately, talk to a family member, and report at cybercrime.gov.in or 1930',
        isSafest: true,
        points: 30,
        feedbackTitle: 'Safest Choice — Break Coercion Immediately',
        explanation: 'Police, CBI, ED, and RBI never conduct arrests over video calls or ask for money to verify innocence. Hanging up ends their power.',
      },
      {
        id: 'c4',
        label: 'Share my bank statement PDF on chat so they see I am innocent',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Unsafe — Exposes Financial Profile',
        explanation: 'Sending statements helps scammers calculate how much money they can extort from you.',
      },
    ],
  },
  {
    id: 'sim_job_offer',
    title: 'Fake Remote Job Offer Message',
    category: 'Social Engineering',
    difficulty: 'Intermediate',
    channel: 'WhatsApp',
    senderLabel: 'HR Talent Desk (Unknown Number)',
    messageContent:
      'Hello! Part-time remote work from home: Rate hotel listings & YouTube videos for 20 mins/day and earn Rs. 3,500–8,000 daily! No interview required. Pay a Rs. 500 refundable onboarding deposit to unlock Level 2 VIP tasks and receive your first payout.',
    contextPrompt: 'You are looking for side income and receive this unsolicited offer. After receiving Rs. 150 for liking 2 videos, they ask for a Rs. 500 "task deposit". What do you do?',
    redFlags: [
      'Unrealistic pay for trivial tasks ("like videos for Rs. 8,000/day").',
      'Small initial Rs. 150 payout used as trust bait ("pig-butchering / task scam").',
      'Demands upfront "refundable deposit" to unlock higher earnings.',
    ],
    safestAction: 'Stop immediately, never pay deposits for job tasks, and block/report the Telegram or WhatsApp recruiter.',
    choices: [
      {
        id: 'c1',
        label: 'Deposit Rs. 500 because they already paid me Rs. 150 earlier',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Task Scam Trap — Sunk Cost Hook',
        explanation: 'Task scammers always pay a tiny amount first to earn trust, then trap victims into escalating "prepaid task" deposits worth lakhs.',
      },
      {
        id: 'c2',
        label: 'Stop engaging, do not pay any deposit, and block/report the recruiter',
        isSafest: true,
        points: 25,
        feedbackTitle: 'Safest Choice — Legitimate Jobs Never Charge Workers',
        explanation: 'Genuine employers pay employees—they never ask workers to deposit money to unlock tasks or withdraw salary.',
      },
      {
        id: 'c3',
        label: 'Send my Aadhaar and PAN photo first to check if the company is registered',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Unsafe — Identity Theft Risk',
        explanation: 'Never send KYC identity documents to unverified recruiters on messaging apps.',
      },
      {
        id: 'c4',
        label: 'Recruit friends so we can split the deposit requirement',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Harmful — Pulls Friends Into Fraud',
        explanation: 'Task scams rely on referral momentum. Never invite others into prepaid task schemes.',
      },
    ],
  },
  {
    id: 'sim_apk_install',
    title: 'Malicious Application Installation Scenario',
    category: 'Malware',
    difficulty: 'Intermediate',
    channel: 'Mobile Install Prompt',
    senderLabel: 'WhatsApp Attachment: "Wedding_Invitation_Card.apk" (4.2 MB)',
    messageContent:
      'An unknown number sends "Shubham_Wedding_Invite.apk" saying: "Please open this digital card to see venue details! If your phone blocks it, go to Settings > Allow Install Unknown Apps."',
    contextPrompt: 'You tap the attachment and Android warns: "For your security, your phone currently isn’t allowed to install unknown apps from this source." What do you do?',
    redFlags: [
      'A wedding card should be a PDF, image, or webpage—never an Android ".apk" installer.',
      'Instructs you to bypass Android’s unknown-app security guardrails.',
      'Classic distribution method for SMS-stealing Android banking trojans.',
    ],
    safestAction: 'Cancel installation immediately, delete the APK file, and block the sender.',
    choices: [
      {
        id: 'c1',
        label: 'Enable "Allow from this source" just once to view the invitation',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Critical Malware Risk — Trojan Installation',
        explanation: 'Installing an untrusted APK grants malware a foothold to read OTP SMS messages and steal banking sessions.',
      },
      {
        id: 'c2',
        label: 'Cancel immediately, delete the .apk file, and keep Unknown Apps disabled',
        isSafest: true,
        points: 25,
        feedbackTitle: 'Safest Choice — Android Sandbox Protected',
        explanation: 'Android’s warning stopped a classic trojan lure. Legitimate invitations are never packaged as APK installers.',
      },
      {
        id: 'c3',
        label: 'Turn off Google Play Protect temporarily so it opens faster',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Extremely Dangerous — Disables Core Defense',
        explanation: 'Turning off Play Protect removes built-in malware detection specifically when you need it most.',
      },
      {
        id: 'c4',
        label: 'Install it and deny permissions afterward',
        isSafest: false,
        points: 5,
        feedbackTitle: 'Risky — Unnecessary Malware Exposure',
        explanation: 'Even before granting runtime permissions, malicious APKs can abuse exploits or trick you with fake system popups.',
      },
    ],
  },
  {
    id: 'sim_support_scam',
    title: 'Fake Customer Support & Screen-Share Scam',
    category: 'Social Engineering',
    difficulty: 'Advanced',
    channel: 'Phone & Support',
    senderLabel: 'Search Result Helpline: "QuickRefund Support"',
    messageContent:
      'You searched online for a travel booking refund number and called the top result. The agent says: "Sir, your Rs. 4,800 refund is ready! Just download AnyDesk / QuickSupport from Play Store, read me the 9-digit code, and enter Rs. 1 in your UPI PIN screen to receive the credit."',
    contextPrompt: 'The agent sounds polite and knowledgeable. You want your travel refund processed quickly. What is the right action?',
    redFlags: [
      'Support numbers found via unverified search ads are frequently planted by scammers.',
      'Asks you to install remote screen-sharing software (AnyDesk/TeamViewer/QuickSupport).',
      'Claims you must enter your UPI PIN to RECEIVE a refund—UPI PIN is ONLY for sending money.',
    ],
    safestAction: 'End the call immediately, never install remote-access apps or enter a UPI PIN to receive money, and contact support only via the official booking app.',
    choices: [
      {
        id: 'c1',
        label: 'Install AnyDesk so the support agent can guide me faster',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Critical Trap — Remote Device Takeover',
        explanation: 'Sharing a remote-control code lets scammers view your OTPs, open banking apps, and authorize transfers.',
      },
      {
        id: 'c2',
        label: 'Enter UPI PIN for Rs. 1 because Rs. 1 is harmless',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Dangerous — UPI PIN Always Sends Money',
        explanation: 'You NEVER enter a UPI PIN to receive funds. Attackers disguise collect requests or alter amounts while screen-sharing.',
      },
      {
        id: 'c3',
        label: 'Hang up immediately and use only the in-app support center inside the official booking app',
        isSafest: true,
        points: 30,
        feedbackTitle: 'Safest Choice — Zero Remote Access & Zero PIN Abuse',
        explanation: 'Genuine support agents never require remote screen control or a UPI PIN to issue a refund.',
      },
      {
        id: 'c4',
        label: 'Read out my debit card expiry date instead of using AnyDesk',
        isSafest: false,
        points: 0,
        feedbackTitle: 'Unsafe — Fake Helpline Verification',
        explanation: 'Because the phone number came from an unverified search listing rather than the official app, sharing any card data is unsafe.',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // PHISHING (8)
  {
    id: 'q_phish_1',
    category: 'Phishing',
    difficulty: 'Beginner',
    question: 'What is the primary goal of a typical credential phishing attack?',
    options: [
      'To improve a website’s search engine ranking',
      'To trick victims into entering passwords, OTPs, or banking details on a fake page',
      'To physically damage the smartphone battery',
      'To upgrade your Wi-Fi router firmware automatically',
    ],
    correctIndex: 1,
    explanation: 'Phishing impersonates trusted services to deceive victims into handing over credentials, OTPs, or financial details.',
  },
  {
    id: 'q_phish_2',
    category: 'Phishing',
    difficulty: 'Beginner',
    question: 'What is "Smishing"?',
    options: [
      'Phishing conducted via SMS text messages',
      'Encrypting smartphone backups',
      'Phishing carried out solely through printed postal letters',
      'A harmless software update notification',
    ],
    correctIndex: 0,
    explanation: 'Smishing (SMS + Phishing) uses text messages with deceptive links or fake helpline numbers to steal data or money.',
  },
  {
    id: 'q_phish_3',
    category: 'Phishing',
    difficulty: 'Intermediate',
    question: 'In "https://login.hdfcbank.account-verify-help.xyz/auth", which domain actually hosts the website?',
    options: ['hdfcbank.com', 'login.hdfcbank', 'account-verify-help.xyz', 'auth.xyz'],
    correctIndex: 2,
    explanation: 'The actual registered domain sits right before the first single "/" in the URL: "account-verify-help.xyz".',
  },
  {
    id: 'q_phish_4',
    category: 'Phishing',
    difficulty: 'Intermediate',
    question: 'Does seeing a padlock (HTTPS) in your browser address bar guarantee a website is legitimate and not a phishing site?',
    options: [
      'Yes, only verified banks can obtain HTTPS certificates',
      'No, HTTPS only means the connection is encrypted; scammers also use HTTPS on phishing domains',
      'Yes, HTTPS blocks all fake login forms automatically',
      'Only if the domain ends in .com',
    ],
    correctIndex: 1,
    explanation: 'HTTPS encrypts transit between your browser and the server, even if that server belongs to an attacker.',
  },
  {
    id: 'q_phish_5',
    category: 'Phishing',
    difficulty: 'Advanced',
    question: 'What is an IDN Homograph / Punycode attack (domains starting with "xn--")?',
    options: [
      'Using characters from different alphabets that look visually identical to Latin letters to spoof trusted domains',
      'Compressing email attachments using ZIP archives',
      'Blocking pop-up ads in a browser',
      'Rotating IP addresses every 60 seconds',
    ],
    correctIndex: 0,
    explanation: 'Homograph attacks substitute visually similar Unicode characters (such as Cyrillic "а") for Latin letters, encoded under "xn--".',
  },
  {
    id: 'q_phish_6',
    category: 'Phishing',
    difficulty: 'Intermediate',
    question: 'Why does a password manager help defend against lookalike phishing domains?',
    options: [
      'It blocks all incoming emails from unknown contacts',
      'It only auto-fills credentials on the exact saved legitimate domain, refusing to fill on typosquatted URLs',
      'It replaces your ISP DNS server automatically',
      'It deletes phishing SMS messages automatically',
    ],
    correctIndex: 1,
    explanation: 'Because password managers bind credentials to exact domain names, failing to auto-fill warns you that the site may be fake.',
  },
  {
    id: 'q_phish_7',
    category: 'Phishing',
    difficulty: 'Advanced',
    question: 'What happens if a URL uses an "@" symbol, such as "https://bank.com@evil-site.xyz/login"?',
    options: [
      'The browser always opens bank.com securely',
      'The browser treats the part before "@" as userinfo and actually connects to evil-site.xyz',
      'The connection automatically converts to offline mode',
      'The browser blocks JavaScript execution',
    ],
    correctIndex: 1,
    explanation: 'Everything before "@" in a URL authority is treated as username metadata, while the true host is the domain after "@".',
  },
  {
    id: 'q_phish_8',
    category: 'Phishing',
    difficulty: 'Beginner',
    question: 'Which email cue is a classic red flag in phishing messages?',
    options: [
      'Clear monthly billing dates matching your statement',
      'Urgent threats that your account will be permanently deleted in 2 hours unless you click a link',
      'Instructions telling you to open the official app yourself',
      'No links or attachments in the message',
    ],
    correctIndex: 1,
    explanation: 'Artificial urgency pressures victims to act before pausing to verify.',
  },

  // DIGITAL ARREST (7)
  {
    id: 'q_da_1',
    category: 'Digital Arrest',
    difficulty: 'Beginner',
    question: 'Is "Digital Arrest" a recognized legal procedure under Indian law?',
    options: [
      'Yes, for cybercrime cases under Rs. 1 lakh',
      'No—there is no provision for digital arrest in Indian law; it is strictly a scam tactic',
      'Yes, when conducted by TRAI over WhatsApp',
      'Only during weekends and bank holidays',
    ],
    correctIndex: 1,
    explanation: 'No police, CBI, ED, or court officer can arrest or detain anyone via phone or video call.',
  },
  {
    id: 'q_da_2',
    category: 'Digital Arrest',
    difficulty: 'Beginner',
    question: 'What should you do if an automated call claims your SIM will be disconnected in 2 hours and asks you to press 1 to speak to an officer?',
    options: [
      'Press 1 immediately and share your Aadhaar number',
      'Hang up immediately; TRAI and police do not handle criminal cases via automated threats',
      'Transfer a verification fee to keep your number active',
      'Join a Skype video call to record your statement',
    ],
    correctIndex: 1,
    explanation: 'Automated disconnection calls funnel victims directly into fake police or TRAI impersonation scams.',
  },
  {
    id: 'q_da_3',
    category: 'Digital Arrest',
    difficulty: 'Intermediate',
    question: 'Why do Digital Arrest scammers demand that victims transfer money to an "RBI Escrow" or "Verification Account"?',
    options: [
      'The RBI uses personal UPI transfers to audit bank balances',
      'It is a fabricated pretext to steal victims’ savings into criminal mule accounts',
      'Courts require a refundable 50% security deposit during calls',
      'It freezes scammers’ phone numbers automatically',
    ],
    correctIndex: 1,
    explanation: 'Government agencies never ask citizens to transfer money to prove innocence or verify bank accounts.',
  },
  {
    id: 'q_da_4',
    category: 'Digital Arrest',
    difficulty: 'Intermediate',
    question: 'During a Digital Arrest scam call, why do fraudsters forbid the victim from calling family or visiting a bank branch?',
    options: [
      'To comply with court privacy rules',
      'To maintain psychological isolation so nobody alerts the victim that it is a scam',
      'Because family phone calls interfere with Skype encryption',
      'To speed up parcel delivery',
    ],
    correctIndex: 1,
    explanation: 'Secrecy and isolation keep victims trapped in panic. Talking to anyone immediately breaks the illusion.',
  },
  {
    id: 'q_da_5',
    category: 'Digital Arrest',
    difficulty: 'Advanced',
    question: 'How do Digital Arrest scammers make their video calls look credible?',
    options: [
      'By sending verified Supreme Court blockchain tokens',
      'By staging fake police station backdrops, wearing uniforms, and citing leaked basic personal details like name or phone number',
      'By appearing inside official DigiLocker notifications',
      'By routing calls through 1930',
    ],
    correctIndex: 1,
    explanation: 'Props, uniforms, forged PDF warrants, and basic leaked data create artificial authority.',
  },
  {
    id: 'q_da_6',
    category: 'Digital Arrest',
    difficulty: 'Beginner',
    question: 'Which Indian helpline number should you call immediately if money is lost in a Digital Arrest or cyber scam?',
    options: ['1930', '108', '139', '1800-000'],
    correctIndex: 0,
    explanation: '1930 is India’s official National Cybercrime Helpline for rapid financial fraud reporting and fund-freezing.',
  },
  {
    id: 'q_da_7',
    category: 'Digital Arrest',
    difficulty: 'Advanced',
    question: 'A caller claims your Aadhaar was used to open a bank account involved in money laundering and sends a PDF "Non-Bailable Warrant" on WhatsApp. Which fact exposes this immediately?',
    options: [
      'Warrants are never valid if typed in English',
      'Real police/courts never serve arrest warrants via WhatsApp or interrogate suspects on Skype to settle cases for money',
      'Aadhaar numbers cannot be written in PDFs',
      'Money laundering cases are handled only by courier companies',
    ],
    correctIndex: 1,
    explanation: 'Official law enforcement agencies follow formal physical/legal procedures and never conduct "online custody" or demand transfers.',
  },

  // MALWARE (7)
  {
    id: 'q_mal_1',
    category: 'Malware',
    difficulty: 'Beginner',
    question: 'What is an APK file?',
    options: [
      'An encrypted PDF document',
      'An Android Package installer file used to install apps on Android devices',
      'A high-resolution image format for wedding cards',
      'A browser bookmark backup file',
    ],
    correctIndex: 1,
    explanation: 'APK stands for Android Package Kit. Opening a ".apk" file launches an app installation, not a document or photo.',
  },
  {
    id: 'q_mal_2',
    category: 'Malware',
    difficulty: 'Beginner',
    question: 'Why is a file named "Traffic_eChallan.apk" sent over WhatsApp suspicious?',
    options: [
      'Official challan notices or images are never delivered as executable .apk app installers',
      'WhatsApp does not allow files smaller than 10 MB',
      'e-Challan fines can only be viewed on laptops',
      'Traffic police only send ZIP passwords by post',
    ],
    correctIndex: 0,
    explanation: 'Scammers disguise banking trojans as challans, wedding invites, or courier slips with ".apk" extensions.',
  },
  {
    id: 'q_mal_3',
    category: 'Malware',
    difficulty: 'Intermediate',
    question: 'Why do malicious Android banking trojans frequently request the READ_SMS permission?',
    options: [
      'To improve phone signal strength',
      'To silently intercept one-time passwords (OTPs) and bank transaction alerts',
      'To compress camera photos',
      'To extend screen timeout',
    ],
    correctIndex: 1,
    explanation: 'Intercepting SMS OTPs allows attackers to authorize fraudulent banking or card transactions without the user noticing.',
  },
  {
    id: 'q_mal_4',
    category: 'Malware',
    difficulty: 'Intermediate',
    question: 'What danger does abusing Android’s "Accessibility Service" pose when granted to an untrusted app?',
    options: [
      'It only changes the system font size',
      'It lets the app read on-screen text (including PINs/balances) and perform automated taps inside other apps',
      'It permanently disables Bluetooth',
      'It deletes old wallpapers',
    ],
    correctIndex: 1,
    explanation: 'Accessibility Service was built for assistive features, but malware abuses it to automate unauthorized transfers and overlay screens.',
  },
  {
    id: 'q_mal_5',
    category: 'Malware',
    difficulty: 'Advanced',
    question: 'What is the difference between static APK analysis and dynamic execution?',
    options: [
      'Static analysis inspects the APK’s manifest, permissions, and code structure without running it; dynamic analysis runs it in a sandbox',
      'Static analysis deletes the file automatically without scanning',
      'Dynamic analysis only checks the filename',
      'There is no difference between them',
    ],
    correctIndex: 0,
    explanation: 'Static analysis (such as MobSF manifest inspection) safely extracts metadata and permissions without executing potentially harmful code.',
  },
  {
    id: 'q_mal_6',
    category: 'Malware',
    difficulty: 'Beginner',
    question: 'What should you think if an app website instructs you to disable Google Play Protect before installing?',
    options: [
      'It is a normal optimization tip for fast installs',
      'It is a strong malware warning sign—legitimate apps never ask you to disable built-in security',
      'It saves mobile data',
      'It enables 5G speeds',
    ],
    correctIndex: 1,
    explanation: 'Disabling Play Protect removes device-level malware scanning so malicious APKs can install undetected.',
  },
  {
    id: 'q_mal_7',
    category: 'Malware',
    difficulty: 'Advanced',
    question: 'What is a "Repackaged App" in mobile security?',
    options: [
      'An official app compressed for slower networks',
      'A legitimate app that an attacker decompiled, injected with malicious code, and re-signed with a rogue key',
      'An app updated automatically via Play Store',
      'An app that supports dark mode',
    ],
    correctIndex: 1,
    explanation: 'Repackaged apps look and behave like the original software on the surface while running spyware or adware secretly.',
  },

  // ONLINE SAFETY (7)
  {
    id: 'q_safe_1',
    category: 'Online Safety',
    difficulty: 'Beginner',
    question: 'When using UPI apps, when do you ever need to enter your UPI PIN?',
    options: [
      'Both when sending and receiving money',
      'ONLY when sending money or checking your own balance—never to receive a payment or refund',
      'Every time someone sends you a cashback link',
      'Whenever a courier calls for confirmation',
    ],
    correctIndex: 1,
    explanation: 'Entering a UPI PIN authorizes an outgoing debit or balance check. Receiving money never requires entering your PIN.',
  },
  {
    id: 'q_safe_2',
    category: 'Online Safety',
    difficulty: 'Beginner',
    question: 'Why is sharing a screen-mirroring code (e.g., AnyDesk or TeamViewer) with an unverified support agent dangerous?',
    options: [
      'It slows down your screen brightness',
      'The caller can see your OTPs, SMS alerts, and guide or hijack banking sessions remotely',
      'It permanently resets your SIM card',
      'It deletes your contacts automatically',
    ],
    correctIndex: 1,
    explanation: 'Remote access tools expose your entire screen and allow fraudsters to view OTPs or manipulate payment screens.',
  },
  {
    id: 'q_safe_3',
    category: 'Online Safety',
    difficulty: 'Intermediate',
    question: 'Which two-factor authentication (2FA) method is generally strongest against SIM-swap and phishing attacks?',
    options: [
      'Email confirmation codes using the same password',
      'Hardware security keys / Passkeys or an Authenticator app (TOTP)',
      'Security questions like "Mother’s maiden name"',
      'SMS text message codes alone',
    ],
    correctIndex: 1,
    explanation: 'Hardware keys and passkeys bind authentication to the cryptographic origin domain, thwarting both SIM swaps and phishing proxies.',
  },
  {
    id: 'q_safe_4',
    category: 'Online Safety',
    difficulty: 'Intermediate',
    question: 'What is the safest way to find customer care numbers for your bank or airline?',
    options: [
      'Click the very first sponsored link in a web search',
      'Use the official website bookmarked directly, the official mobile app, or the back of your bank card',
      'Ask in public social media comment sections',
      'Search inside WhatsApp groups',
    ],
    correctIndex: 1,
    explanation: 'Scammers frequently buy search ads or hijack map listings with fake helpline numbers.',
  },
  {
    id: 'q_safe_5',
    category: 'Online Safety',
    difficulty: 'Beginner',
    question: 'Why should you never reuse the same password across banking, email, and random shopping sites?',
    options: [
      'Browsers only store one password per user',
      'If one minor website suffers a data breach, attackers test that leaked password against your email and bank (credential stuffing)',
      'Reused passwords expire every 7 days',
      'It weakens your Wi-Fi password',
    ],
    correctIndex: 1,
    explanation: 'Credential stuffing automates testing breached email/password pairs across high-value banking and email accounts.',
  },
  {
    id: 'q_safe_6',
    category: 'Online Safety',
    difficulty: 'Advanced',
    question: 'What is the official Indian government portal for reporting cybercrime incidents?',
    options: [
      'https://cybercrime.gov.in/',
      'https://cyber-report-help.xyz/',
      'https://india-police-escrow.com/',
      'https://verify-aadhaar-refund.net/',
    ],
    correctIndex: 0,
    explanation: 'https://cybercrime.gov.in/ is the official National Cyber Crime Reporting Portal operated by the Ministry of Home Affairs.',
  },
  {
    id: 'q_safe_7',
    category: 'Online Safety',
    difficulty: 'Intermediate',
    question: 'If you accidentally clicked a phishing link and entered your password, what should you do first?',
    options: [
      'Clear your browser history and hope nothing happens',
      'Immediately change that password from a safe device, revoke active sessions, enable 2FA, and alert your bank if financial data was entered',
      'Reply to the phishing email asking them to delete your password',
      'Turn off your phone for 48 hours',
    ],
    correctIndex: 1,
    explanation: 'Speed matters: rotating the password, invalidating active sessions, and notifying your bank limits attacker access.',
  },

  // GENERAL CYBERSECURITY (6)
  {
    id: 'q_gen_1',
    category: 'General Cybersecurity',
    difficulty: 'Beginner',
    question: 'What does the "CIA Triad" stand for in cybersecurity?',
    options: [
      'Confidentiality, Integrity, and Availability',
      'Control, Internet, and Antivirus',
      'Credentials, Identity, and Authentication',
      'Cyber, Intelligence, and Analytics',
    ],
    correctIndex: 0,
    explanation: 'The CIA Triad—Confidentiality, Integrity, and Availability—is the foundational model of information security.',
  },
  {
    id: 'q_gen_2',
    category: 'General Cybersecurity',
    difficulty: 'Intermediate',
    question: 'What is "Social Engineering"?',
    options: [
      'Designing social media algorithms',
      'Manipulating people psychologically into breaking security procedures or disclosing confidential information',
      'Configuring enterprise firewall rules',
      'Updating mobile operating systems',
    ],
    correctIndex: 1,
    explanation: 'Social engineering targets human decision-making using fear, authority, urgency, or greed.',
  },
  {
    id: 'q_gen_3',
    category: 'General Cybersecurity',
    difficulty: 'Intermediate',
    question: 'What role does CERT-In play in India?',
    options: [
      'It sells commercial antivirus subscriptions',
      'It is the Indian Computer Emergency Response Team responsible for cybersecurity incident coordination, advisories, and vulnerability alerts',
      'It issues personal bank debit cards',
      'It manages residential electricity billing',
    ],
    correctIndex: 1,
    explanation: 'CERT-In (https://www.cert-in.org.in/) is India’s national nodal agency for responding to computer security incidents.',
  },
  {
    id: 'q_gen_4',
    category: 'General Cybersecurity',
    difficulty: 'Advanced',
    question: 'Why does CyberShield AI classify a "Failed" or "Service unavailable" scan separately instead of marking it "Low Risk"?',
    options: [
      'To display more colors in the table',
      'Because an incomplete or offline check cannot confirm safety—treating unverified targets as safe creates dangerous false confidence',
      'To save browser localStorage space',
      'Because HTTPS sites are always inconclusive',
    ],
    correctIndex: 1,
    explanation: 'Fail-safe security design never equates "unable to scan" with "safe".',
  },
  {
    id: 'q_gen_5',
    category: 'General Cybersecurity',
    difficulty: 'Beginner',
    question: 'What makes a strong password?',
    options: [
      'Your birth year followed by your first name',
      'Length (12–16+ characters), uniqueness per account, and unpredictable combinations or passphrases',
      'Changing one digit at the end of the same password everywhere',
      'Using "Admin@123"',
    ],
    correctIndex: 1,
    explanation: 'Length and uniqueness across accounts are the two strongest factors against cracking and credential stuffing.',
  },
  {
    id: 'q_gen_6',
    category: 'General Cybersecurity',
    difficulty: 'Advanced',
    question: 'What is "Zero Trust" security philosophy?',
    options: [
      'Disabling all internet access across an organization',
      'Never trusting any user, device, or link implicitly by default—always verifying explicitly before granting access',
      'Trusting every message sent on an internal network',
      'Deleting logs every 24 hours',
    ],
    correctIndex: 1,
    explanation: 'Zero Trust assumes threats can originate anywhere and requires continuous explicit verification.',
  },
];

export const INITIAL_DEMO_SCANS: ThreatAnalysisResult[] = [
  {
    id: 'demo_scan_1',
    type: 'url',
    targetPreview: 'https://sbi-kyc-verify.account-portal.xyz/login',
    status: 'Completed',
    riskLevel: 'Critical',
    riskScore: 88,
    confidenceLabel: 'Sample Demo Record',
    analysisSource: 'Local Heuristic Demo Mode',
    analyzedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    indicators: [
      {
        id: 'ind_1',
        label: 'Possible "SBI" brand impersonation',
        severity: 'high',
        detail: 'References SBI outside an authoritative domain (account-portal.xyz).',
      },
      {
        id: 'ind_2',
        label: 'High-abuse top-level domain (.xyz)',
        severity: 'medium',
        detail: 'Disposable .xyz domain paired with KYC login lure tokens.',
      },
    ],
    explanation: 'Sample record illustrating a classic banking KYC phishing domain.',
    recommendedActions: [
      'Do not open or enter credentials; access official banking portals directly.',
    ],
    isSampleData: true,
  },
  {
    id: 'demo_scan_2',
    type: 'digital-arrest',
    targetPreview: 'Caller claiming to be CBI officer threatening digital arrest over parcel unless RBI escrow payment made...',
    status: 'Completed',
    riskLevel: 'Critical',
    riskScore: 94,
    confidenceLabel: 'Sample Demo Record',
    analysisSource: 'Local Heuristic Demo Mode',
    analyzedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    indicators: [
      {
        id: 'ind_da_1',
        label: 'Law enforcement impersonation & fake digital arrest threat',
        severity: 'critical',
        detail: 'Authorities never conduct arrests via video call or demand verification transfers.',
      },
    ],
    explanation: 'Sample record demonstrating high-risk Digital Arrest coercion markers.',
    recommendedActions: [
      'Disconnect immediately and report at cybercrime.gov.in or helpline 1930.',
    ],
    isSampleData: true,
  },
  {
    id: 'demo_scan_3',
    type: 'message',
    targetPreview: 'IndiaPost: Your parcel cannot be delivered. Pay Rs. 15 redelivery fee at indiapost-track.club',
    status: 'Completed',
    riskLevel: 'High',
    riskScore: 72,
    confidenceLabel: 'Sample Demo Record',
    analysisSource: 'Local Heuristic Demo Mode',
    analyzedAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    indicators: [
      {
        id: 'ind_msg_1',
        label: 'Courier redelivery fee lure with unverified domain',
        severity: 'high',
        detail: 'Small fee demands capture debit/credit card numbers and OTPs.',
      },
    ],
    explanation: 'Sample record illustrating smishing courier fee fraud.',
    recommendedActions: ['Verify parcel tracking solely inside the shopping app or indiapost.gov.in.'],
    isSampleData: true,
  },
  {
    id: 'demo_scan_4',
    type: 'apk',
    targetPreview: 'E-Challan_Receipt_2026.apk (3.4 MB)',
    status: 'Service unavailable',
    riskLevel: 'Inconclusive',
    riskScore: null,
    confidenceLabel: 'Sample Demo Record · MobSF Engine Not Connected',
    analysisSource: 'Static File Inspection',
    analyzedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    indicators: [
      {
        id: 'ind_apk_1',
        label: 'Deep MobSF decompilation unavailable in local demo mode',
        severity: 'medium',
        detail: 'Unavailable APK scans are never marked safe.',
      },
    ],
    explanation: 'Sample record demonstrating transparent Service unavailable handling when MobSF is offline.',
    recommendedActions: [
      'Never install sideloaded .apk files received through messaging apps.',
    ],
    isSampleData: true,
  },
];

export const WEEKLY_LEARNING_SAMPLE = [
  { day: 'Mon', minutes: 22, lessons: 1, scans: 2 },
  { day: 'Tue', minutes: 35, lessons: 2, scans: 4 },
  { day: 'Wed', minutes: 18, lessons: 1, scans: 1 },
  { day: 'Thu', minutes: 42, lessons: 2, scans: 5 },
  { day: 'Fri', minutes: 28, lessons: 1, scans: 3 },
  { day: 'Sat', minutes: 48, lessons: 3, scans: 4 },
  { day: 'Sun', minutes: 30, lessons: 1, scans: 2 },
];

export const DAILY_CYBER_TIPS = [
  {
    title: 'UPI PIN Rule',
    tip: 'You ONLY enter your UPI PIN to send money or check your balance—never to receive a refund, prize, or cashback.',
  },
  {
    title: 'Zero Legal Basis for Digital Arrest',
    tip: 'Indian Police, CBI, ED, and RBI never conduct arrests over WhatsApp or Skype video calls, and never ask for money to verify innocence.',
  },
  {
    title: 'Inspect Before You Tap (.apk)',
    tip: 'Wedding invitations, traffic challans, and courier receipts are documents or images—never ".apk" app installers.',
  },
  {
    title: 'Read URLs Right-to-Left',
    tip: 'The true owner of a link sits immediately before the first single slash. Ignore trusted brand names placed earlier as subdomains.',
  },
];

export const SAMPLE_SUSPICIOUS_MESSAGES = [
  {
    label: 'Fake Bank KYC SMS',
    text: 'URGENT: Dear Customer, your SBI netbanking account will be blocked within 24 hours! Update your PAN card and verify KYC immediately by sharing OTP at http://sbi-kyc-portal.xyz/login',
  },
  {
    label: 'Courier Fee Smishing',
    text: 'IndiaPost Alert: Your parcel is held due to incomplete address. Pay Rs. 15 redelivery fee within 12 hours at https://bit.ly/3xCourierPay or item returns.',
  },
  {
    label: 'Prize Cashback Lure',
    text: 'Congratulations! You won a cashback reward of Rs. 45,000! Click to pay Rs. 499 processing fee via UPI ID reward-desk@upi to claim your reward today.',
  },
];

export const SAMPLE_DIGITAL_ARREST_TRANSCRIPTS = [
  {
    label: 'Parcel + CBI Video Call',
    text: 'Caller claimed to be a CBI officer from Mumbai Police on WhatsApp video, saying an illegal parcel with drugs was linked to my Aadhaar. They sent a fake arrest warrant PDF, ordered me to stay on Skype camera, do not tell anyone, and transfer Rs. 85,000 to an RBI verification escrow account to clear my name.',
  },
  {
    label: 'TRAI SIM Disconnection Call',
    text: 'Automated call said TRAI will disconnect my SIM in 2 hours due to money laundering FIR registered in Delhi Police. Officer on video call asked for my bank balance, Aadhaar number, and asked me to share screen and transfer a security deposit via RTGS.',
  },
];
