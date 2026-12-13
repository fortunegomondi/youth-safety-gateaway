# LindaMesh KE

*Linda* (Swahili): **to protect.** LindaMesh KE is an open-source **Zero-Trust API Privacy, Selective-Disclosure Identity & Youth Safety Enforcement Gateway**. It is aligned with Kenya's **Online Safety Bill 2026** (Clauses 10, 12, 13–16, 18) and the **Data Protection Act 2019**, and covers minors aged 13–17.

Runs **100% in the browser**. It needs no API keys, no database and no network calls, so it demos reliably offline.

## Modules

| Clause | Module | What it proves |
| --- | --- | --- |
| 12 | Selective-Disclosure Vault | AES-256-GCM PII tokenisation (`tok_aes_…`), graduated autonomy tiers, ECDSA-signed credential revealing only `is_minor`, `age_bracket`, `autonomy_tier`, `jurisdiction`. A live verifier and a "Tamper 1 Byte" button show that any change breaks the signature |
| 10 | Continuous Real-Time Safety Check | 4-stage pipeline (PII Leak Guard → Adult Contact & M-Pesa Scam Shield → Feed & Autoplay Risk → Decision), sub-15 ms, 12-request red-team burst |
| 13–16 | Anonymous Reporting & Ledger | ECDSA-signed Watchdog Receipts routed to ODPC/CA, SHA-256 hash-chained ledger, malicious-edit simulation, ODPC bundle export |
| 18 | Mandatory Safe-Mode SDK | Enforcement toggle that freezes adult DMs, risky algorithms and youth transfers; 6-line SDK; inspectable manifest |

Use the header's **Dual-Lens toggle** to switch between *Policy & Regulator View* (plain-English outcomes and citations) and *Systems Architect View* (wire payloads, signatures, IVs, latencies, gRPC codes).

## Real cryptography

All primitives are `window.crypto.subtle`. See `src/lib/crypto.ts`:

- ECDSA P-256 / SHA-256 keypair generated in memory on startup (private key non-extractable)
- AES-256-GCM with 96-bit IVs and field-bound AAD
- SHA-256 hash chain (`prevHash → entryHash`), each block ECDSA-signed

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

> Web Crypto requires a secure context: `http://localhost` or `https://`.

Reference prototype for demonstration and advocacy. Not legal advice.
