import { CategoryPreset, ScoringWeights } from "./types";

export const DEFAULT_WEIGHTS: ScoringWeights = {
  invalid_url: 80,
  ip_host: 25,
  not_gov: 20,
  unicode: 20,
  many_subdomains: 10,
  many_hyphens: 8,
  long_domain: 6,
  suspicious_words: 8,
  typosquat: 20,
};

export const CATEGORY_PRESETS: Record<string, CategoryPreset> = {
  "Government (.gov)": {
    name: "Government (.gov)",
    official_domains: ["irs.gov", "ssa.gov", "medicare.gov", "usa.gov", "whitehouse.gov", "cdc.gov"],
    suspicious_words: ["login", "verify", "secure", "account", "update", "payment", "pay", "refund", "tax", "stimulus"],
  },
  "Banking": {
    name: "Banking",
    official_domains: ["chase.com", "bankofamerica.com", "wellsfargo.com", "citi.com", "capitalone.com"],
    suspicious_words: ["login", "verify", "secure", "account", "update", "sso", "2fa", "unlock", "alert"],
  },
  "E-commerce": {
    name: "E-commerce",
    official_domains: ["amazon.com", "paypal.com", "ebay.com", "walmart.com", "target.com", "shopify.com"],
    suspicious_words: ["login", "verify", "secure", "invoice", "order", "refund", "payment", "gift", "winner"],
  },
  "Custom": {
    name: "Custom",
    official_domains: [],
    suspicious_words: ["login", "verify", "secure", "pay"],
  },
};