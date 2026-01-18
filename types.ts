export interface ScoringWeights {
  invalid_url: number;
  ip_host: number;
  not_gov: number;
  unicode: number;
  many_subdomains: number;
  many_hyphens: number;
  long_domain: number;
  suspicious_words: number;
  typosquat: number;
}

export interface CategoryPreset {
  name: string;
  official_domains: string[];
  suspicious_words: string[];
}

export interface UrlRiskReport {
  url: string;
  normalized_url: string;
  host: string | null;
  risk_score: number;
  flags: string[];
  details: {
    typos_matches: Array<{ domain: string; distance: number }>;
  };
}

export interface AppState {
  url: string;
  category: string;
  officialDomainsText: string;
  suspiciousWordsText: string;
  weights: ScoringWeights;
  typosquatDistance: number;
}