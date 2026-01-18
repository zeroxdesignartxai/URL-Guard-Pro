import { ScoringWeights, UrlRiskReport } from "../types";

// Levenshtein distance implementation
const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));

  for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= b.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // deletion
        matrix[j - 1][i] + 1, // insertion
        matrix[j - 1][i - 1] + indicator // substitution
      );
    }
  }
  return matrix[b.length][a.length];
};

const isIp = (host: string): boolean => {
  return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
};

const normalizeUrl = (url: string): string => {
  let u = (url || "").trim();
  if (!u) return "";
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(u)) {
    u = "https://" + u;
  }
  return u;
};

export const analyzeUrl = (
  url: string,
  officialDomains: string[],
  suspiciousWords: string[],
  weights: ScoringWeights,
  typosquatMaxDistance: number = 2
): UrlRiskReport => {
  const flags: string[] = [];
  let risk = 0;
  const typos_matches: Array<{ domain: string; distance: number }> = [];

  const normalized = normalizeUrl(url);
  if (!normalized) {
    return { url, normalized_url: url, host: null, risk_score: 0, flags: ["URL is empty."], details: { typos_matches } };
  }

  let host: string = "";
  let pathname = "";
  let search = "";

  try {
    const p = new URL(normalized);
    host = p.hostname.toLowerCase();
    pathname = p.pathname;
    search = p.search;
  } catch (e) {
    return {
      url,
      normalized_url: normalized,
      host: null,
      risk_score: Math.min(100, weights.invalid_url),
      flags: ["Invalid URL format or missing host."],
      details: { typos_matches }
    };
  }

  // Feature: IP Host
  if (isIp(host)) {
    flags.push("Host is an IP address (uncommon for official sites).");
    risk += weights.ip_host;
  }

  // Feature: .gov requirement
  const cleanOfficialDomains = officialDomains.map(d => d.trim().toLowerCase()).filter(Boolean);
  const requiresGov = cleanOfficialDomains.some(d => d.endsWith(".gov")) && cleanOfficialDomains.every(d => d.endsWith(".gov"));
  
  if (requiresGov && !host.endsWith(".gov")) {
    flags.push("Does not end in .gov (flagged because preset expects government sites).");
    risk += weights.not_gov;
  }

  // Feature: Unicode/Punycode
  if (host.includes("xn--") || /[^\u0000-\u007F]/.test(host)) {
    flags.push("Domain contains Punycode/Unicode (possible visual spoofing).");
    risk += weights.unicode;
  }

  // Feature: Subdomain depth
  const labels = host.split('.');
  // Subtract TLD and SLD (e.g. google.com has 2 parts, so depth 0). 
  // We want to flag things like secure.login.bank.com (depth 2)
  const subDepth = Math.max(0, labels.length - 2); 
  if (subDepth >= 3) {
    flags.push(`Excessive subdomains (depth=${subDepth}).`);
    risk += weights.many_subdomains;
  }

  // Feature: Hyphens
  const hyphens = (host.match(/-/g) || []).length;
  if (hyphens >= 2) {
    flags.push(`Multiple hyphens in domain (${hyphens}).`);
    risk += weights.many_hyphens;
  }

  // Feature: Long Domain
  if (host.length >= 35) {
    flags.push(`Suspiciously long domain length (${host.length}).`);
    risk += weights.long_domain;
  }

  // Feature: Suspicious words in path/query
  const pathBlob = (pathname + search).toLowerCase();
  const foundSuspicious = suspiciousWords
    .map(w => w.trim().toLowerCase())
    .filter(Boolean)
    .filter(w => pathBlob.includes(w));
  
  if (foundSuspicious.length > 0) {
    flags.push(`URL contains suspicious keywords: ${foundSuspicious.join(", ")}`);
    risk += weights.suspicious_words;
  }

  // Feature: Typosquatting
  const hostCore = labels.length >= 2 ? labels.slice(-2).join('.') : host;

  for (const off of cleanOfficialDomains) {
    const offLabels = off.split('.');
    const offCore = offLabels.length >= 2 ? offLabels.slice(-2).join('.') : off;

    const d = levenshtein(hostCore, offCore);
    if (d > 0 && d <= typosquatMaxDistance) {
      typos_matches.push({ domain: off, distance: d });
    }
  }

  if (typos_matches.length > 0) {
    const matchStr = typos_matches.map(m => `${m.domain} (dist=${m.distance})`).join(', ');
    flags.push(`Possible typosquatting detected against: ${matchStr}`);
    risk += weights.typosquat;
  }

  risk = Math.min(100, risk);

  if (risk === 0 && flags.length === 0) {
    flags.push("No obvious risk factors detected based on current rules.");
  }

  return {
    url,
    normalized_url: normalized,
    host,
    risk_score: risk,
    flags,
    details: { typos_matches }
  };
};