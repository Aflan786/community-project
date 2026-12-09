import type {
  ApkInspectionMetadata,
  KeywordHighlight,
  QuizAttempt,
  QuizCategory,
  QuizQuestion,
  RiskLevel,
  ThreatAnalysisResult,
  ThreatIndicator,
  UserProfile,
} from '../types/cyber';

/**
 * Central API service layer designed for seamless integration with a Python Flask + PostgreSQL backend.
 * Reads NEXT_PUBLIC_API_BASE_URL (or VITE_API_BASE_URL in Vite builds).
 * When no backend URL is configured or reachable, operates transparently in Local Heuristic Demo Mode.
 */
const getApiBaseUrl = (): string => {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  return (env.VITE_API_BASE_URL || env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/+$/, '');
};

export const isBackendConfigured = (): boolean => Boolean(getApiBaseUrl());

export const getBackendStatusInfo = () => {
  const baseUrl = getApiBaseUrl();
  return {
    configured: Boolean(baseUrl),
    baseUrl: baseUrl || 'Not configured (Local Heuristic Demo Mode)',
    envVarName: 'NEXT_PUBLIC_API_BASE_URL / VITE_API_BASE_URL',
  };
};

async function postToBackend<T>(endpoint: string, body: unknown): Promise<T | null> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return null;

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function getFromBackend<T>(endpoint: string): Promise<T | null> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return null;

  try {
    const response = await fetch(`${baseUrl}${endpoint}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

const scoreToRiskLevel = (score: number): RiskLevel => {
  if (score >= 75) return 'Critical';
  if (score >= 50) return 'High';
  if (score >= 25) return 'Medium';
  return 'Low';
};

const makeId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// -----------------------------------------------------------------------------
// 1. URL / LINK DETECTOR
// -----------------------------------------------------------------------------
const SUSPICIOUS_TLDS = ['.xyz', '.top', '.club', '.tk', '.ml', '.ga', '.cf', '.gq', '.click', '.loan', '.work', '.zip', '.mov'];
const URL_SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'rb.gy', 'cutt.ly'];
const BRAND_KEYWORDS = ['sbi', 'hdfc', 'icici', 'axis', 'paytm', 'phonepe', 'gpay', 'upi', 'amazon', 'flipkart', 'fedex', 'bluedart', 'dhl', 'rbi', 'aadhaar', 'uidai', 'epfo', 'incometax', 'apple', 'microsoft', 'paypal', 'netflix'];
const PHISHING_PATH_TOKENS = ['kyc', 'verify', 'verification', 'login', 'signin', 'suspend', 'blocked', 'urgent', 'reward', 'claim', 'refund', 'update-account', 'otp', 'secure-check', 'wallet'];

export async function analyzeUrl(rawUrl: string): Promise<ThreatAnalysisResult> {
  const trimmed = rawUrl.trim();
  const remote = await postToBackend<ThreatAnalysisResult>('/api/analyze/url', { url: trimmed });
  if (remote) return { ...remote, analysisSource: 'Flask API Backend' };

  await new Promise((r) => setTimeout(r, 650));

  let parsed: URL;
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    parsed = new URL(normalized);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      throw new Error('Invalid hostname');
    }
  } catch {
    return {
      id: makeId('scan_url'),
      type: 'url',
      targetPreview: trimmed || '(empty input)',
      status: 'Failed',
      riskLevel: 'Inconclusive',
      riskScore: null,
      confidenceLabel: 'Input validation failed',
      analysisSource: 'Local Heuristic Demo Mode',
      analyzedAt: new Date().toISOString(),
      indicators: [
        {
          id: 'invalid_url',
          label: 'Malformed URL syntax',
          severity: 'high',
          detail: 'The submitted string could not be parsed as a valid web address with a domain name.',
        },
      ],
      explanation: 'Analysis could not complete because the URL format is invalid. Failed scans are never treated as safe.',
      recommendedActions: [
        'Verify the full web address starting with https:// before checking again.',
        'Do not copy or open fragmented links from unknown SMS or WhatsApp threads.',
      ],
    };
  }

  const host = parsed.hostname.toLowerCase();
  const full = parsed.href.toLowerCase();
  const indicators: ThreatIndicator[] = [];
  let score = 8;

  if (parsed.protocol !== 'https:') {
    score += 22;
    indicators.push({
      id: 'no_https',
      label: 'Unencrypted HTTP protocol',
      severity: 'medium',
      detail: 'Connection does not use HTTPS transport encryption, leaving data exposed to interception.',
    });
  } else {
    indicators.push({
      id: 'has_https',
      label: 'HTTPS scheme present',
      severity: 'info',
      detail: 'HTTPS encrypts transit, but phishing sites frequently obtain free TLS certificates too.',
    });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    score += 36;
    indicators.push({
      id: 'ip_host',
      label: 'Raw IPv4 address used as domain',
      severity: 'critical',
      detail: 'Legitimate banking, government, and commerce services use verified domain names rather than raw IP addresses.',
    });
  }

  if (host.includes('xn--')) {
    score += 34;
    indicators.push({
      id: 'punycode',
      label: 'Punycode / IDN homograph encoding detected',
      severity: 'critical',
      detail: 'The xn-- prefix can disguise lookalike non-ASCII characters to mimic trusted brand names.',
    });
  }

  if (trimmed.includes('@')) {
    score += 28;
    indicators.push({
      id: 'at_symbol',
      label: 'Embedded "@" credential-obfuscation pattern',
      severity: 'high',
      detail: 'Browsers treat text before "@" as userinfo and route to the domain after "@", hiding the true destination.',
    });
  }

  const matchedTld = SUSPICIOUS_TLDS.find((tld) => host.endsWith(tld));
  if (matchedTld) {
    score += 22;
    indicators.push({
      id: 'risky_tld',
      label: `High-abuse top-level domain (${matchedTld})`,
      severity: 'medium',
      detail: `Domains ending in ${matchedTld} are heavily used in disposable phishing campaigns.`,
    });
  }

  if (URL_SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) {
    score += 24;
    indicators.push({
      id: 'shortener',
      label: 'URL shortener masks destination',
      severity: 'medium',
      detail: 'Shortened links obscure the final domain until clicked, making verification harder.',
    });
  }

  const subParts = host.split('.');
  if (subParts.length >= 4) {
    score += 18;
    indicators.push({
      id: 'deep_subdomains',
      label: `Excessive subdomain depth (${subParts.length} labels)`,
      severity: 'medium',
      detail: 'Attackers prepend trusted brand names as subdomains (e.g., bank-login.verify.example.xyz).',
    });
  }

  const matchedBrand = BRAND_KEYWORDS.find((b) => full.includes(b));
  const isOfficialBrandDomain =
    matchedBrand &&
    (host === `${matchedBrand}.com` ||
      host === `www.${matchedBrand}.com` ||
      host.endsWith(`.${matchedBrand}.co.in`) ||
      host.endsWith(`.${matchedBrand}.in`) ||
      host.endsWith('.gov.in'));

  if (matchedBrand && !isOfficialBrandDomain) {
    score += 26;
    indicators.push({
      id: 'brand_impersonation',
      label: `Possible "${matchedBrand.toUpperCase()}" brand impersonation`,
      severity: 'high',
      detail: `The URL references "${matchedBrand}" outside an authoritative root domain (${host}).`,
    });
  }

  const matchedPathTokens = PHISHING_PATH_TOKENS.filter((t) => full.includes(t));
  if (matchedPathTokens.length > 0) {
    score += Math.min(24, matchedPathTokens.length * 10);
    indicators.push({
      id: 'lure_tokens',
      label: `High-risk lure keywords in URL (${matchedPathTokens.slice(0, 4).join(', ')})`,
      severity: matchedPathTokens.length >= 2 ? 'high' : 'medium',
      detail: 'Path or subdomain contains credential-harvesting or urgency terminology.',
    });
  }

  if (host.includes('--') || (host.match(/-/g)?.length ?? 0) >= 3) {
    score += 12;
    indicators.push({
      id: 'hyphen_heavy',
      label: 'Multiple hyphens in hostname',
      severity: 'low',
      detail: 'Lookalike domains often chain hyphens (e.g., secure-kyc-update-bank.com).',
    });
  }

  const clampedScore = Math.min(98, Math.max(4, score));
  const riskLevel = scoreToRiskLevel(clampedScore);

  return {
    id: makeId('scan_url'),
    type: 'url',
    targetPreview: parsed.href,
    status: 'Completed',
    riskLevel,
    riskScore: clampedScore,
    confidenceLabel: 'Local Heuristic Pattern Check (Demo Mode)',
    analysisSource: 'Local Heuristic Demo Mode',
    analyzedAt: new Date().toISOString(),
    indicators,
    explanation:
      clampedScore >= 50
        ? `This URL exhibits ${indicators.filter((i) => i.severity !== 'info').length} high-risk structural or impersonation patterns commonly associated with credential phishing.`
        : clampedScore >= 25
          ? 'This URL shows moderate warning signals such as missing HTTPS, URL shortening, or unfamiliar domain structure. Verify the source independently.'
          : 'No obvious phishing heuristics matched in local demo rules. Always verify domain ownership before entering passwords or OTPs.',
    recommendedActions:
      clampedScore >= 50
        ? [
            'Do not open this link or enter banking, UPI, or login credentials.',
            'Navigate directly to the organization’s official website or mobile app instead.',
            'Block and report the sender if received via SMS, WhatsApp, or email.',
          ]
        : [
            'Confirm the exact root domain matches the official service before logging in.',
            'Never share OTPs or PINs on pages reached via unsolicited links.',
          ],
  };
}

// -----------------------------------------------------------------------------
// 2. PHISHING EMAIL & SMS DETECTOR
// -----------------------------------------------------------------------------
export async function analyzeMessage(rawText: string): Promise<ThreatAnalysisResult> {
  const trimmed = rawText.trim();
  const remote = await postToBackend<ThreatAnalysisResult>('/api/analyze/message', { text: trimmed });
  if (remote) return { ...remote, analysisSource: 'Flask API Backend' };

  await new Promise((r) => setTimeout(r, 650));

  if (trimmed.length < 15) {
    return {
      id: makeId('scan_msg'),
      type: 'message',
      targetPreview: trimmed || '(short input)',
      status: 'Inconclusive',
      riskLevel: 'Inconclusive',
      riskScore: null,
      confidenceLabel: 'Insufficient message context',
      analysisSource: 'Local Heuristic Demo Mode',
      analyzedAt: new Date().toISOString(),
      indicators: [
        {
          id: 'short_text',
          label: 'Message too brief for reliable pattern analysis',
          severity: 'medium',
          detail: 'Provide at least one complete sentence or message snippet (15+ characters).',
        },
      ],
      explanation: 'The text is too short to evaluate phishing intent reliably. Inconclusive results should not be assumed safe.',
      recommendedActions: [
        'Paste the complete email or SMS body including any sender claim or embedded link.',
      ],
    };
  }

  const lower = trimmed.toLowerCase();
  const highlights: KeywordHighlight[] = [];
  const indicators: ThreatIndicator[] = [];
  let score = 6;

  const patternGroups: {
    category: KeywordHighlight['category'];
    label: string;
    severity: ThreatIndicator['severity'];
    weight: number;
    phrases: string[];
    reason: string;
  }[] = [
    {
      category: 'urgency',
      label: 'Artificial urgency / account suspension threat',
      severity: 'high',
      weight: 22,
      phrases: ['within 24 hours', 'within 2 hours', 'immediately', 'account will be blocked', 'suspended', 'deactivated', 'last warning', 'expires today', 'urgent action'],
      reason: 'Pressures the victim to act quickly before verifying with the real institution.',
    },
    {
      category: 'credentials',
      label: 'OTP, PIN, or credential harvesting language',
      severity: 'critical',
      weight: 28,
      phrases: ['share otp', 'enter otp', 'verify kyc', 'update kyc', 'pan card', 'aadhaar', 'cvv', 'pin', 'password', 'netbanking'],
      reason: 'Legitimate banks never ask you to verify KYC or share OTPs through unsolicited message links.',
    },
    {
      category: 'reward',
      label: 'Fake lottery, cashback, or prize lure',
      severity: 'high',
      weight: 22,
      phrases: ['congratulations', 'won a prize', 'lottery', 'cashback', 'claim your reward', 'unclaimed refund', 'free gift'],
      reason: 'Unexpected financial windfalls are classic bait for advance-fee or credential scams.',
    },
    {
      category: 'payment',
      label: 'Suspicious payment or processing fee demand',
      severity: 'high',
      weight: 20,
      phrases: ['pay rs', 'processing fee', 'customs fee', 'redelivery fee', 'upi id', 'scan qr', 'click to pay'],
      reason: 'Small "verification" or "redelivery" fees capture card details or authorize UPI collect requests.',
    },
    {
      category: 'impersonation',
      label: 'Institutional or courier impersonation cues',
      severity: 'medium',
      weight: 16,
      phrases: ['dear customer', 'rbi', 'sbi', 'hdfc', 'india post', 'fedex', 'electricity board', 'income tax', 'trai'],
      reason: 'Generic greetings paired with trusted institutional names signal mass phishing templates.',
    },
  ];

  for (const group of patternGroups) {
    const matched = group.phrases.filter((p) => lower.includes(p));
    if (matched.length > 0) {
      score += group.weight + Math.min(8, (matched.length - 1) * 4);
      indicators.push({
        id: `ind_${group.category}`,
        label: group.label,
        severity: group.severity,
        detail: `Matched phrases: ${matched.join(', ')}. ${group.reason}`,
      });
      for (const phrase of matched) {
        highlights.push({
          phrase,
          category: group.category,
          reason: group.reason,
        });
      }
    }
  }

  const hasEmbeddedLink = /(https?:\/\/[^\s]+|bit\.ly\/[^\s]+|tinyurl\.com\/[^\s]+)/i.test(trimmed);
  if (hasEmbeddedLink) {
    score += 18;
    indicators.push({
      id: 'embedded_link',
      label: 'Embedded external link inside message',
      severity: 'medium',
      detail: 'Inspect any link in the URL Detector before clicking.',
    });
  }

  const clampedScore = Math.min(97, Math.max(5, score));
  const riskLevel = scoreToRiskLevel(clampedScore);

  return {
    id: makeId('scan_msg'),
    type: 'message',
    targetPreview: trimmed.slice(0, 96) + (trimmed.length > 96 ? '...' : ''),
    status: 'Completed',
    riskLevel,
    riskScore: clampedScore,
    confidenceLabel: 'Local Heuristic Keyword & Intent Match (Demo Mode)',
    analysisSource: 'Local Heuristic Demo Mode',
    analyzedAt: new Date().toISOString(),
    indicators:
      indicators.length > 0
        ? indicators
        : [
            {
              id: 'no_major_lure',
              label: 'No common phishing trigger phrases matched',
              severity: 'info',
              detail: 'Always confirm sender identity out-of-band if the message requests money or data.',
            },
          ],
    highlights,
    explanation:
      clampedScore >= 50
        ? 'This message combines classic social-engineering triggers such as urgency, impersonation, or credential/payment requests.'
        : 'Limited phishing indicators found in local demo rules, though novel scams can omit obvious keywords.',
    recommendedActions: [
      'Never click unverified links or download attachments from unsolicited messages.',
      'Verify account alerts by opening your bank or service provider’s official app directly.',
      'Do not share OTPs, UPI PINs, or CVV codes with anyone.',
    ],
  };
}

// -----------------------------------------------------------------------------
// 3. DIGITAL ARREST SCAM DETECTOR
// -----------------------------------------------------------------------------
export async function analyzeDigitalArrest(rawText: string): Promise<ThreatAnalysisResult> {
  const trimmed = rawText.trim();
  const remote = await postToBackend<ThreatAnalysisResult>('/api/analyze/digital-arrest', { text: trimmed });
  if (remote) return { ...remote, analysisSource: 'Flask API Backend' };

  await new Promise((r) => setTimeout(r, 650));

  if (trimmed.length < 20) {
    return {
      id: makeId('scan_da'),
      type: 'digital-arrest',
      targetPreview: trimmed || '(short input)',
      status: 'Inconclusive',
      riskLevel: 'Inconclusive',
      riskScore: null,
      confidenceLabel: 'Insufficient conversation transcript',
      analysisSource: 'Local Heuristic Demo Mode',
      analyzedAt: new Date().toISOString(),
      indicators: [
        {
          id: 'da_short',
          label: 'Transcript too brief to evaluate coercion patterns',
          severity: 'medium',
          detail: 'Enter a fuller description of what the caller or message claimed (20+ characters).',
        },
      ],
      explanation: 'Unable to determine Digital Arrest scam indicators from very short text.',
      recommendedActions: [
        'Describe the caller’s claims, platform (Skype/WhatsApp video), and whether money or secrecy was demanded.',
      ],
    };
  }

  const lower = trimmed.toLowerCase();
  const highlights: KeywordHighlight[] = [];
  const indicators: ThreatIndicator[] = [];
  let score = 6;

  const daRules: {
    id: string;
    category: KeywordHighlight['category'];
    label: string;
    severity: ThreatIndicator['severity'];
    weight: number;
    phrases: string[];
    reason: string;
  }[] = [
    {
      id: 'authority_impersonation',
      category: 'impersonation',
      label: 'Law enforcement / agency impersonation',
      severity: 'critical',
      weight: 28,
      phrases: ['cbi', 'enforcement directorate', 'ed officer', 'ncb', 'narcotics', 'cyber crime police', 'mumbai police', 'delhi police', 'trai', 'customs', 'supreme court', 'rbi official'],
      reason: 'Scammers pretend to be senior police, CBI, ED, TRAI, or customs officials to paralyze victims with fear.',
    },
    {
      id: 'fake_arrest',
      category: 'coercion',
      label: 'Fake arrest warrant or "digital arrest" threat',
      severity: 'critical',
      weight: 30,
      phrases: ['digital arrest', 'arrest warrant', 'money laundering', 'illegal parcel', 'drugs in parcel', 'fir registered', 'non-bailable', 'aadhaar misused', 'sim will be disconnected'],
      reason: '"Digital arrest" does not exist under Indian law. Police never detain citizens over video calls.',
    },
    {
      id: 'video_isolation',
      category: 'coercion',
      label: 'Video-call surveillance & secrecy tactics',
      severity: 'high',
      weight: 22,
      phrases: ['skype', 'whatsapp video', 'stay on camera', 'do not disconnect', 'do not tell anyone', 'lock the door', 'confidential investigation', 'keep video on'],
      reason: 'Forcing continuous video monitoring and forbidding contact with family prevents victims from verifying the scam.',
    },
    {
      id: 'escrow_payment',
      category: 'payment',
      label: 'Immediate "verification" or bail transfer demand',
      severity: 'critical',
      weight: 28,
      phrases: ['transfer money', 'verification account', 'rbi escrow', 'clear your name', 'bail amount', 'rtgs', 'neft', 'upi transfer', 'security deposit', 'freeze account'],
      reason: 'Legitimate agencies NEVER demand money transfers to "verify" bank funds or avoid arrest.',
    },
    {
      id: 'sensitive_data',
      category: 'credentials',
      label: 'Banking, Aadhaar, or OTP extraction attempt',
      severity: 'high',
      weight: 18,
      phrases: ['bank balance', 'account number', 'share screen', 'aadhaar number', 'pan details', 'otp'],
      reason: 'Screen-sharing and financial disclosures give attackers direct access to drain accounts.',
    },
  ];

  for (const rule of daRules) {
    const matched = rule.phrases.filter((p) => lower.includes(p));
    if (matched.length > 0) {
      score += rule.weight + Math.min(6, (matched.length - 1) * 3);
      indicators.push({
        id: rule.id,
        label: rule.label,
        severity: rule.severity,
        detail: `Detected terms: ${matched.join(', ')}. ${rule.reason}`,
      });
      for (const phrase of matched) {
        highlights.push({ phrase, category: rule.category, reason: rule.reason });
      }
    }
  }

  const clampedScore = Math.min(99, Math.max(5, score));
  const riskLevel = scoreToRiskLevel(clampedScore);

  return {
    id: makeId('scan_da'),
    type: 'digital-arrest',
    targetPreview: trimmed.slice(0, 96) + (trimmed.length > 96 ? '...' : ''),
    status: 'Completed',
    riskLevel,
    riskScore: clampedScore,
    confidenceLabel: 'Local Heuristic Coercion & Impersonation Analysis (Demo Mode)',
    analysisSource: 'Local Heuristic Demo Mode',
    analyzedAt: new Date().toISOString(),
    indicators:
      indicators.length > 0
        ? indicators
        : [
            {
              id: 'da_none',
              label: 'No explicit digital arrest coercion phrases matched',
              severity: 'info',
              detail: 'Still hang up immediately if any unknown caller demands money or secrecy.',
            },
          ],
    highlights,
    explanation:
      clampedScore >= 50
        ? 'Strong Digital Arrest scam signature detected. Real police, CBI, ED, TRAI, and courts NEVER conduct interrogations or arrests via video call, nor do they ever ask for money to avoid arrest.'
        : 'Few explicit Digital Arrest keywords detected in demo mode. Remain cautious with any unsolicited official call.',
    recommendedActions: [
      'Disconnect the call or video session immediately—do not stay on the line out of fear.',
      'Do NOT transfer money to any "RBI verification" or "escrow" account, and never share OTPs or screen access.',
      'Speak with a trusted family member and verify directly with your local police station.',
      'Report the caller number immediately at cybercrime.gov.in or call India Cybercrime Helpline 1930.',
    ],
  };
}

// -----------------------------------------------------------------------------
// 4. MALICIOUS ANDROID APPLICATION (APK) STATIC HEADER INSPECTOR
// -----------------------------------------------------------------------------
/**
 * Safely parses only the ZIP End-of-Central-Directory & entry filenames from an ArrayBuffer
 * in-memory. NEVER executes the file.
 */
function inspectZipCentralDirectory(buffer: ArrayBuffer): {
  isValidZip: boolean;
  entryNames: string[];
} {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    return { isValidZip: false, entryNames: [] };
  }

  const view = new DataView(buffer);
  // Locate End of Central Directory signature 0x06054b50 from the tail
  const searchStart = Math.max(0, bytes.length - 65557);
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= searchStart; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    return { isValidZip: false, entryNames: [] };
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  if (cdOffset >= bytes.length) {
    return { isValidZip: true, entryNames: [] };
  }

  const decoder = new TextDecoder('utf-8', { fatal: false });
  const entryNames: string[] = [];
  let cursor = cdOffset;
  const maxEntriesToRead = Math.min(totalEntries, 250);

  for (let idx = 0; idx < maxEntriesToRead && cursor + 46 <= bytes.length; idx++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const nameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const nameStart = cursor + 46;
    if (nameStart + nameLen <= bytes.length) {
      entryNames.push(decoder.decode(bytes.subarray(nameStart, nameStart + nameLen)));
    }
    cursor = nameStart + nameLen + extraLen + commentLen;
  }

  return { isValidZip: true, entryNames };
}

export async function analyzeApkFile(file: File): Promise<ThreatAnalysisResult> {
  const baseUrl = getApiBaseUrl();

  if (baseUrl) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${baseUrl}/api/analyze/apk`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const remote = (await res.json()) as ThreatAnalysisResult;
        return { ...remote, analysisSource: 'Flask API Backend' };
      }
    } catch {
      // Fall through to transparent static container check + Service unavailable status
    }
  }

  await new Promise((r) => setTimeout(r, 700));

  const isApkExtension = file.name.toLowerCase().endsWith('.apk');
  if (!isApkExtension) {
    return {
      id: makeId('scan_apk'),
      type: 'apk',
      targetPreview: file.name,
      status: 'Failed',
      riskLevel: 'Inconclusive',
      riskScore: null,
      confidenceLabel: 'File type validation failed',
      analysisSource: 'Static File Inspection',
      analyzedAt: new Date().toISOString(),
      indicators: [
        {
          id: 'invalid_ext',
          label: 'Unsupported file extension',
          severity: 'high',
          detail: 'Only Android Package (.apk) files are accepted for static package inspection.',
        },
      ],
      explanation: 'Validation failed because the selected file does not have a .apk extension. Failed scans are never marked safe.',
      recommendedActions: [
        'Upload a valid .apk package file without running or installing it on your device.',
      ],
    };
  }

  // Read file slice safely in memory for ZIP structure inspection only (never execute!)
  const buffer = await file.slice(0, Math.min(file.size, 8 * 1024 * 1024)).arrayBuffer();
  const { isValidZip, entryNames } = inspectZipCentralDirectory(buffer);

  const hasAndroidManifest = entryNames.some((n) => n === 'AndroidManifest.xml');
  const hasClassesDex = entryNames.some((n) => /^classes\d*\.dex$/i.test(n));
  const hasMetaInfSignature = entryNames.some((n) => n.startsWith('META-INF/'));

  const apkMetadata: ApkInspectionMetadata = {
    fileName: file.name,
    fileSizeBytes: file.size,
    fileType: file.type || 'application/vnd.android.package-archive',
    isValidZipArchive: isValidZip,
    hasAndroidManifest,
    hasClassesDex,
    hasMetaInfSignature,
    entryCount: entryNames.length,
    sampleEntries: entryNames.slice(0, 8),
    packageName: null,
    mobsfConfigured: false,
  };

  return {
    id: makeId('scan_apk'),
    type: 'apk',
    targetPreview: `${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
    status: 'Service unavailable',
    riskLevel: 'Inconclusive',
    riskScore: null,
    confidenceLabel: 'MobSF / Flask Static Decompiler Not Connected',
    analysisSource: 'Static File Inspection',
    analyzedAt: new Date().toISOString(),
    apkMetadata,
    indicators: [
      {
        id: 'mobsf_unavailable',
        label: 'Deep APK malware & permission engine unavailable',
        severity: 'medium',
        detail:
          'Real AndroidManifest.xml binary decoding, dangerous permission extraction, and DEX code inspection require the Flask backend connected to MobSF (Mobile Security Framework).',
      },
      {
        id: 'local_zip_check',
        label: isValidZip
          ? 'Valid ZIP archive header detected locally (static metadata only)'
          : 'Could not read complete ZIP central directory from file slice',
        severity: 'info',
        detail: isValidZip
          ? `Observed ${entryNames.length} package entries${hasAndroidManifest ? ', including AndroidManifest.xml' : ''}${hasClassesDex ? ' and DEX bytecode' : ''}. No code was executed.`
          : 'File header did not match a standard readable APK central directory within the local inspection window.',
      },
    ],
    explanation:
      'Deep malware scanning is currently unavailable because no MobSF/Flask backend is configured. CyberShield AI never fabricates permission lists or safe verdicts when the security engine is offline.',
    recommendedActions: [
      'Do NOT install sideloaded APK files received via WhatsApp, Telegram, or SMS links.',
      'Connect the Python Flask backend + MobSF service via NEXT_PUBLIC_API_BASE_URL for full manifest permission and signature analysis.',
      'Only install mobile applications from the official Google Play Store and keep Google Play Protect enabled.',
    ],
  };
}

// -----------------------------------------------------------------------------
// 5. FUTURE FLASK API HOOKS (WITH TRANSPARENT DEMO FALLBACKS)
// -----------------------------------------------------------------------------
export async function registerUserApi(payload: { name: string; email: string; password: string }) {
  const remote = await postToBackend<{ user: UserProfile; token?: string }>('/api/auth/register', payload);
  return remote;
}

export async function loginUserApi(payload: { email: string; password: string }) {
  const remote = await postToBackend<{ user: UserProfile; token?: string }>('/api/auth/login', payload);
  return remote;
}

export async function fetchScanHistoryApi() {
  return getFromBackend<ThreatAnalysisResult[]>('/api/scans/history');
}

export async function fetchLearningModulesApi() {
  return getFromBackend<unknown[]>('/api/learning/modules');
}

export async function fetchLearningProgressApi() {
  return getFromBackend<unknown>('/api/learning/progress');
}

export async function fetchQuizzesApi(category?: QuizCategory) {
  const q = category ? `?category=${encodeURIComponent(category)}` : '';
  return getFromBackend<QuizQuestion[]>(`/api/quizzes${q}`);
}

export async function submitQuizAttemptApi(attempt: QuizAttempt) {
  return postToBackend<{ saved: boolean }>('/api/quizzes/attempts', attempt);
}
