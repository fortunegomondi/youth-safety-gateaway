/** Clause 18: inspectable compliance manifest + drop-in SDK snippet. */

export const SDK_SNIPPET = `import { LindaMesh } from "@lindamesh/ke-sdk";
const mesh = await LindaMesh.init({ manifest: "kenya-online-safety-bill-2026-manifest.json" });
app.use(mesh.verifyYouthCredential());   // Cl.12  selective-disclosure age check
app.use(mesh.inspectEveryRequest());     // Cl.10  <15ms 4-stage safety check
app.use(mesh.anonymousReporting({ to: ["ODPC", "CA"] }));  // Cl.13–16
mesh.onViolation(() => mesh.enforceSafeMode());            // Cl.18  freeze, don't fine`;

export const MANIFEST = {
  $schema: "https://schemas.lindamesh.ke/manifest/v1.json",
  manifest: "kenya-online-safety-bill-2026-manifest",
  version: "1.0.0",
  jurisdiction: { country: "KE", name: "Republic of Kenya" },
  instruments: [
    { id: "KE-OSB-2026", title: "Online Safety Bill, 2026", clauses: ["10", "12", "13", "14", "15", "16", "18"] },
    { id: "KE-DPA-2019", title: "Data Protection Act, 2019", sections: ["25", "33", "41"] },
  ],
  subjects: { minors: { minAge: 13, maxAge: 17 } },
  crypto: {
    signing: { alg: "ES256", curve: "P-256", hash: "SHA-256", runtime: "WebCrypto" },
    vault: { alg: "AES-256-GCM", ivBits: 96, tagBits: 128, tokenPrefix: "tok_aes_", aadBinding: "field-name" },
    ledger: { hash: "SHA-256", chaining: "prevHash->entryHash", signedBy: "ES256" },
  },
  controls: {
    "clause-12": {
      name: "Fair Age Checks & Graduated Parental Consent",
      tiers: {
        TIER_1_PROTECTED: {
          ages: [13, 15],
          parentalConsent: "REQUIRED_ONE_TIME_CRYPTOGRAPHIC_GRANT",
          dm: "VERIFIED_PEERS_AND_SCHOOLS_ONLY",
          fintech: { mpesaSendLimitKES: 0, inAppPurchases: false },
        },
        TIER_2_GRADUATED_AUTONOMY: {
          ages: [16, 17],
          parentalConsent: "LIGHTWEIGHT_NOTICE",
          unlocks: ["educational-tools", "coding-sandboxes", "financial-literacy"],
          fintech: { mpesaSendLimitKES: 1000, inAppPurchases: "GUARDIAN_NOTIFIED" },
        },
      },
      disclosedClaims: ["is_minor", "age_bracket", "autonomy_tier", "jurisdiction"],
      neverDisclosed: ["full_name", "nemis_id", "msisdn", "date_of_birth", "device_id"],
    },
    "clause-10": {
      name: "Continuous Real-Time Safety Check",
      latencyBudgetMs: 15,
      stages: ["PII_LEAK_GUARD", "ADULT_CONTACT_MPESA_SCAM_SHIELD", "FEED_AUTOPLAY_RISK_ENGINE", "DECISION_ENGINE"],
      decisions: ["ALLOW", "REDACT_AND_PASS", "QUARANTINE"],
      autoplayCurfewEAT: "22:00-06:00",
    },
    "clauses-13-16": {
      name: "Anonymous Youth Reporting & Tamper-Evident Ledger",
      reportRecipients: ["ODPC", "Communications Authority of Kenya"],
      strippedFromReports: ["name", "device_id", "ip_address", "msisdn"],
      receipt: "ES256-signed, SHA-256 hash-chained",
    },
    "clause-18": {
      name: "Mandatory Safe-Mode (prevention over penalties)",
      trigger: "ANY_VERIFIED_VIOLATION",
      freezes: ["adult-to-minor-DMs", "algorithmic-recommendations-for-minors", "autoplay", "youth-money-transfers"],
      liftCondition: "REGULATOR_ATTESTED_REMEDIATION",
    },
  },
  network: { externalCalls: 0, apiKeys: 0, telemetry: "NONE" },
} as const;
