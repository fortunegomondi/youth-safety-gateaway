# LindaMesh KE

> *Linda* (Swahili): **to protect, to guard.**
> LindaMesh KE is an open-source Zero-Trust API Privacy, Selective-Disclosure Identity, and Youth Safety Enforcement Gateway.

This is a standalone open-source hackathon project. It is aligned with **Kenya's Online Safety Bill 2026**, specifically Clauses 10, 12, 13–16 and 18, and with the **Kenya Data Protection Act, 2019** for minors aged 13–17.

---

## Project Specification

Build a Zero-Trust API Privacy, Selective-Disclosure Identity, and Youth Safety Enforcement Gateway aligned with Kenya's Online Safety Bill 2026 (specifically Clauses 10, 12, 13–16, and 18) and the Kenya Data Protection Act (for minors aged 13–17).

### Tech Stack & Offline Reliability

- Next.js (App Router, TypeScript), Tailwind CSS, Lucide React (`lucide-react`).
- Initialize Next.js in the current directory (non-interactive flags: `--ts --tailwind --eslint --app --src-dir --import-alias "@/*"`).
- Must run 100% locally in the browser with ZERO external API keys, databases, or network calls so it demos reliably offline on conference Wi-Fi.

### Mandatory Real Cryptography (`window.crypto.subtle`)

Do NOT use fake or mocked hashes. Implement real browser-native Web Crypto API functions in `src/lib/crypto.ts`:

1. Generate an in-memory `ECDSA` (P-256, SHA-256) keypair on startup to sign Verifiable Youth Credentials, Anonymous Safety Reports, and Audit Receipts.
2. Use `AES-GCM` (256-bit) to encrypt/tokenize minor PII fields into realistic vault tokens (`tok_aes_...`).
3. Use `SHA-256` to maintain a genuine hash-chained compliance audit ledger (`prevHash` -> `entryHash`).

### Design Aesthetic & Global Header

- Institutional cyber-legal command center: deep obsidian background (`#090D16`), slate cards (`#111827`), crisp monospace telemetry, emerald green (`#10B981`) and electric cyan (`#06B6D4`) accents.
- Top live status bar: `MESH: ZERO-TRUST ACTIVE | CRYPTO: ECDSA-P256 / AES-256-GCM | JURISDICTION: REPUBLIC OF KENYA`
- **Global Dual-Lens Toggle in Header:**
  - `[Policy & Regulator View]`: highlights plain-English legal outcomes, child-protection safeguards, and statutory citations.
  - `[Systems Architect View]`: exposes raw JSON wire payloads, ECDSA signatures, AES-GCM IVs, stage latencies (ms), and gRPC status codes.

### 4 Integrated Interactive Modules Mapped Directly to the 2026 Bill Clauses

#### 1. CLAUSE 12 — Fair Age Checks & Graduated Parental Consent (Selective-Disclosure Vault)

- Input form for simulated minor onboarding: Full Name (default: "Amina Wanjiku"), NEMIS Student ID (default: "NEMIS-KE-884920"), Phone (default: "+254712345678"), Age slider/input (13–17), and a "One-Time Cryptographic Parental Consent Grant" toggle.
- Automatically assign a **Graduated Autonomy Tier** to keep treatment fair between ages 13 and 17:
  - Ages 13–15 -> `TIER_1_PROTECTED` (strict parental consent required + tight DM/fintech limits).
  - Ages 16–17 -> `TIER_2_GRADUATED_AUTONOMY` (lightweight consent unlocking educational, coding, and financial-literacy tools while keeping zero-knowledge privacy).
- Live 3-column pipeline: `Raw Incoming Payload` -> `AES-256-GCM PII Scrubber` -> `ECDSA-Signed Selective-Disclosure Credential` (revealing ONLY `is_minor: true`, `age_bracket`, `autonomy_tier`, and `jurisdiction: "KE"`).
- **Live Third-Party Verifier Box:** one-click mathematical ECDSA verification + **"Tamper 1 Byte"** button proving verification fails immediately if altered.

#### 2. CLAUSE 10 — Continuous Real-Time Safety Check (Feeds, Autoplay & Adult Contact)

- Visual 4-stage inspection pipeline: `[1. PII Leak Guard] -> [2. Adult Contact & M-Pesa Scam Shield] -> [3. Feed & Autoplay Risk Engine] -> [4. Decision Engine (ALLOW / REDACT / QUARANTINE)]`.
- Explain clearly that instead of a slow yearly paper check, this audits every interaction in <15ms.
- One-click test buttons for realistic Kenyan payloads:
  - *Unverified Adult DM / AI Voice M-Pesa School-Fee Scam* -> `QUARANTINE`
  - *Addictive Late-Night Autoplay & Toxic Feed Rabbit Hole* -> `QUARANTINE`
  - *Unmasked NEMIS ID Leak in Social API* -> `REDACT_AND_PASS`
  - *Verified STEM Learning Stream* -> `ALLOW`
- **"Fire 12-Request Red-Team Burst"** button running 12 mixed requests rapidly with sub-15ms latency readouts.

#### 3. CLAUSES 13–16 — Trustworthy Anonymous Youth Reporting & Tamper-Evident Ledger

- **"Submit Anonymous Teen Safety Report"** quick-form: a teen can flag a harmful post or adult contact and receive an **ECDSA-signed, SHA-256 hash-chained Watchdog Receipt**. The receipt goes directly to an independent regulator (ODPC/CA) without revealing the teen's name or device ID. This addresses why teens don't trust apps to police themselves.
- Displays all intercepted threats and teen reports as hash-chained blocks (`index`, `timestamp`, `clauseRef`, `decision`, `prevHash`, `entryHash`, `ecdsaSignature`).
- **"Simulate Malicious Log Edit"** button: alters a past record and triggers a dramatic breach alert (`CHAIN INTEGRITY COMPROMISED: HASH MISMATCH`), plus **"Restore & Re-Verify Chain"** and **"Export ODPC Compliance Bundle (.json)"**.

#### 4. CLAUSE 18 — Beyond Big Fines: Prevention & Mandatory Safe-Mode SDK

- Interactive **Compliance Enforcement Toggle**: when a platform violates the rules, the gateway immediately triggers **"Mandatory Safe-Mode Quarantine"** (freezing adult DMs, risky algorithms, and youth money transfers until fixed). This replaces waiting months for fines that don't help harmed kids.
- Clean 6-line drop-in SDK snippet + inspectable `kenya-online-safety-bill-2026-manifest.json`.

### Verification

After building all files, run `npm run build` to verify there are zero TypeScript or Next.js build errors, and fix any issues until the build passes cleanly.

---

## Codebase Map

| Path | Purpose |
| --- | --- |
| `src/lib/crypto.ts` | Real Web Crypto: ECDSA P-256 keypair, AES-256-GCM vault tokenisation, SHA-256 hashing, canonical JSON |
| `src/lib/ledger.ts` | SHA-256 hash-chained, ECDSA-signed audit ledger + integrity verification |
| `src/lib/inspector.ts` | Clause 10 four-stage inspection engine + Kenyan test payloads |
| `src/lib/manifest.ts` | `kenya-online-safety-bill-2026-manifest.json` + SDK snippet |
| `src/components/GatewayProvider.tsx` | React context: keys, lens, ledger, safe-mode state |
| `src/components/Header.tsx` | Live status bar + dual-lens toggle |
| `src/components/modules/*` | The four clause modules |

## Commands

- `npm run dev`: local dev server (http://localhost:3000)
- `npm run build`: production build (must pass cleanly)
- `npm run lint`: ESLint

## Conventions

- All crypto runs client-side via `window.crypto.subtle`. No network calls, no external fonts, no API keys.
- Statutory references are for demonstration and advocacy. LindaMesh KE is a reference prototype, not legal advice.

## Next.js version notes

This project uses Next.js 16. Read the agent rules before changing framework code:

@AGENTS.md
