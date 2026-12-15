# VUKA — Revised Master Plan & Market-Tuned Build Specification

> Spec ID: `VUKA-OMNI-FINAL` → revised as **`VUKA-KE-R2`** (December 2026)
> Source reviewed: *Vuka Complete Self-Contained Architecture Prompt* (6 pp., Revanics Tech).
> Purpose: (1) list what in the original spec is mis-tuned for the Kenyan market, legally risky, or technically wrong; (2) give a corrected, phased build plan that an engineering team or AI coding assistant can execute.

> **Revision 2 — market focus confirmed: football matches and stadium functions** (league and national-team football, rugby and athletics meets, stadium concerts, crusades and national-day functions). **Part D (Football and stadium focus) overrides Parts A–C where they conflict.** In particular, 3D moves back into the core product for stadium events, with automatic 2D fallback.
>
> **Revision 3 — scope: sport *and* entertainment.** Vuka is one platform with **vertical packs** (Sport, Live Music and Festivals, Nightlife, Stage and Comedy, Faith and Community, Expos and Shows). **Part E** adds the entertainment strategy and replaces D8 and D9 with a combined roadmap and go-to-market. Read the order of precedence as **E > D > A–C**.

**How to read this:** Part A is the review: what to change and why. Part B is the corrected specification, which replaces the original wherever they disagree. Part C is the delivery plan. Items marked **⚠ VERIFY** are market facts (tariffs, fees, regulations) that change often. Confirm each one with the provider or a Kenyan advocate or tax agent before go-live. This document is engineering and product planning. It is not legal or tax advice.

---

## Table of contents

- **Part A — Review of the original spec**
  - A1. Executive summary: the 12 most important changes
  - A2. Product–market fit corrections
  - A3. Payments, money movement and licensing
  - A4. Legal, tax and data protection
  - A5. Security and cryptography corrections
  - A6. Technical and architecture corrections
  - A7. Defects in the document itself
- **Part B — Corrected specification**
  - B1. Positioning, users and jobs-to-be-done
  - B2. Corporate and brand setup
  - B3. System topology (revised)
  - B4. Ticket model: tiers, price phases, booking modes
  - B5. Payments architecture (Settlement Adapter v2)
  - B6. Lipa Pole Pole (layaway) v2
  - B7. Chama Split-Pay (Squad) v2
  - B8. PartyPlus+ upgrades v2
  - B9. Ticket credential and gate security (replaces TOTP design)
  - B10. Gate app (gate.vuka.ke) v2
  - B11. Omnichannel: WhatsApp, SMS, USSD, email
  - B12. Spatial and venue experience (2D-first, 3D progressive)
  - B13. Organizer console (admin.vuka.ke)
  - B14. Resale, transfers and anti-touting
  - B15. Refunds, cancellations and trust and safety
  - B16. Data model (revised schema)
  - B17. RPCs, jobs and state machines
  - B18. API contracts
  - B19. Security, privacy and compliance controls
  - B20. Performance budgets and device targets
  - B21. Observability, SRE and incident response
  - B22. Environment variables and repo structure
- **Part C — Delivery plan**
  - C1. Phased roadmap (MVP → scale)
  - C2. Go-to-market plan
  - C3. Unit economics and pricing
  - C4. Risk register
  - C5. Pre-launch checklist
  - C6. KPIs
- **Part D — Football and stadium focus (Revision 2, overrides A–C)**
  - D1. The football and stadium market: what is different
  - D2. Stadium event types and inventory model
  - D3. 3D strategy for stadiums (revised)
  - D4. Matchday operations: gates, turnstiles, segregation, stewarding
  - D5. Clubs, season tickets and memberships
  - D6. Safety, security and regulatory requirements for sport
  - D7. Football unit economics and B2B pricing
  - D8. Revised roadmap (supersedes C1)
  - D9. Revised go-to-market (supersedes C2)
  - D10. Football-specific risks and KPIs
- **Part E — Sport + entertainment platform (Revision 3, overrides D8–D9)**
  - E1. Positioning: one platform, vertical packs
  - E2. Entertainment segments and what each needs
  - E3. Why sport + entertainment together is the right business
  - E4. Entertainment features (new modules)
  - E5. Venue experience for entertainment (3D, 2D and festival maps)
  - E6. Money: revenue splits, artist deals and promoter advances
  - E7. Discovery and fan growth
  - E8. Regulatory and tax items specific to entertainment
  - E9. Data model additions
  - E10. Entertainment unit economics
  - E11. Combined roadmap (supersedes D8)
  - E12. Combined go-to-market (supersedes D9)
  - E13. Entertainment risks and KPIs

---

# PART A — REVIEW OF THE ORIGINAL SPEC

## A1. Executive summary: the 12 most important changes

| # | Original | Problem | Change |
|---|---|---|---|
| 1 | **3D stadium (`.glb`) is the core purchase experience** | *(Revised in Part D.)* For **stadiums**, 3D is justified: sectioned seating, home/away segregation, VIP and hospitality upsell, and operations heatmaps. Two problems remain. Most football buyers use entry-level Android phones on metered data. And a terrace ticket must be buyable in seconds on matchday. | **3D stays core for stadium events**, but **capability-gated with automatic 2D fallback**. The 3D chunk loads *after* the buy button is usable, and the **terrace "Quick Buy" path never touches WebGL**. 3D is used most where it earns money: VIP and hospitality, upgrades, sponsor inventory and the ops heatmap. See D3. |
| 2 | **No price phases** | Kenyan pricing follows **Early Bird → Advance → Gate** (sometimes "Flash Sale" too). The spec only has a single `price_kes` per tier. | Add `price_phases` with automatic cut-over by date or quantity sold. Make the countdown to the next price phase a main conversion lever. |
| 3 | **No VIP tables or bottle packages** | VVIP at Kenyan events often means a **table/booth for 6–10 people with a bottle package**. | Add booking mode `table`, plus add-on packages for bottles, parking and merch. |
| 4 | **"Vuka Wallet" plus the platform collecting and holding funds** | Holding customer or organizer funds, or storing value, falls under the **National Payment System Act** and needs **CBK** authorization (PSP or e-money). Running that without a license is a serious regulatory risk. | Never hold funds on your own books. Collect through a **CBK-licensed PSP/aggregator** with split settlement or sub-accounts and a trust/escrow arrangement. The "wallet" holds tickets only, never money. |
| 5 | **Lipa Pole Pole forfeiture and reminders** | The design is sound (layaway, not credit, so no ticket before full payment). But **forfeiting 100% of a deposit** risks an unfair-terms finding under the Consumer Protection Act and CAK rules. | Use a configurable cancellation fee (for example 10% or KES 200, whichever is higher). The rest goes back or becomes event credit. Disclose terms before payment. Integrate with **M-Pesa Ratiba** (standing orders) **⚠ VERIFY** API availability. |
| 6 | **TOTP rotating QR plus "never expose secrets to gate devices"** | These conflict. Verifying TOTP needs the shared secret on the scanner. | Replace with **asymmetric signed credentials**. The server signs a ticket certificate; the buyer's device signs a rotating time-step challenge with a per-ticket key. Gates hold only public keys. See B9. |
| 7 | **Rotating QR plus PDF download plus SMS delivery** | A PDF or SMS ticket cannot rotate. Feature-phone users cannot show a rotating QR at all. | Use **tiered credentials**: rotating (PWA or app), static signed QR (PDF or WhatsApp image), and SMS short code with ID-name check. Offline duplicate control covers all three. |
| 8 | **"HMAC verification" on payment webhooks** | **Safaricom Daraja callbacks are not HMAC-signed.** | Use secret-path callback URLs plus a Safaricom IP allowlist **⚠ VERIFY**, then **always re-confirm** with the Transaction Status or STK Query API. Store an idempotency key per callback. Run a reconciliation job against M-Pesa statements. Use HMAC only where the PSP supports it (IntaSend, Paystack and others). |
| 9 | **WebXR AR wayfinder** | iOS Safari has no immersive-AR WebXR. Most budget Android phones lack ARCore. Cost is high and use is low. | **Cut from roadmap.** Replace with a 2D venue map, gate assignment ("Enter via Gate 7"), and a Google Maps deep link. |
| 10 | **Collect national ID** | Breaches the data minimisation principle (DPA 2019 s.25) when collected by default. | **Off by default.** Turn it on per match only for **high-risk fixtures** where the federation, CAF or the police require named or ID-linked tickets (see D6). Then store only an encrypted value plus a blind index, purge it after the event, and cover it in the DPIA. KYC applies to organizers and payees. |
| 11 | **Corporate identity: "Revanics Tech Inc." at `revanics.vercel.app`** | "Inc." is a US entity form. Daraja go-live, KRA PIN, eTIMS, PSP merchant onboarding and ODPC registration all need a **Kenyan-registered entity**. A `vercel.app` domain hurts trust with organizers and banks. | Register **Revanics Tech Ltd** (Kenya, Companies Act 2015) or a Kenyan subsidiary. Use a proper domain (for example `revanics.co.ke`). |
| 12 | **Scope: 5 subdomains plus 3D plus USSD plus WhatsApp plus AR plus merch plus B2C at once** | Too much to ship well. Ticketing trust is won or lost on **payment reliability and gate entry**, not 3D. | Ship a ruthless MVP in the order **Pay → Deliver → Scan → Settle**. Add differentiators in phases (Part C). |

## A2. Product–market fit corrections

### A2.1 Who actually buys, and on what

- **Devices:** mostly entry/mid Android (2–4 GB RAM), often with low storage and an inaccurate system clock. iPhone share is small. Many attendees, especially outside Nairobi, older buyers and church or community events, use **feature phones** or shared phones.
- **Data:** prepaid bundles. Pages must be light. Users drop off on large downloads.
- **Discovery happens off-platform:** Instagram, TikTok, X, WhatsApp Status and groups, posters, radio and influencers. Vuka's event page is a **landing page reached by link**, not a destination feed. Optimize for **link → pay in under 60 seconds**.
- **Payment = M-Pesa STK Push.** Cards serve diaspora, tourists and corporates. Airtel Money is a small but real share. Pesalink is not a consumer ticket-checkout method; use it for **payouts**.
- **No sign-up.** Buyers expect phone number → STK → ticket on WhatsApp/SMS. Accounts (phone OTP) are optional, used to view all tickets.
- **Last-minute buying:** a large share of sales lands in the last 48 hours and at the gate. **Gate sales** (usher-assisted STK Push at the entrance) are missing from the spec and are essential.

### A2.2 What organizers actually need (and the spec under-weights)

1. **Cash flow before the event.** Artist deposits, venue and sound must be paid before show day. Offer **risk-scored payout advances** (for example up to 30–50% of net sales held for verified organizers with history). This is the strongest reason for an organizer to switch platforms.
2. **Trustworthy gate operations:** no fake tickets, no usher collusion, no gate-crash-induced revenue leakage, plus real-time head count.
3. **Simple setup:** create an event in under 10 minutes from a phone. Many organizers run everything from WhatsApp on an Android phone. The admin console must be **mobile-responsive**, not a desktop-only 3D studio.
4. **Promoter/influencer tracking:** the affiliate module is good. Add per-promoter links, live leaderboards, and automated commission statements (with withholding tax handling, A4).
5. **Guest list and complimentary tickets** with accountability (who issued which comp).
6. **Fast, transparent payouts** to Paybill, Till or bank, with statements that their accountant and KRA will accept.

### A2.3 Event-type coverage (add these)

| Segment | Needs | Booking mode |
|---|---|---|
| Concerts and festivals (core) | Phases, VIP/VVIP, tables, multi-day passes, wristband exchange | GA, table |
| Football (FKF Premier League, national team, continental fixtures) | Reserved seating at Kasarani/Nyayo, high-volume flash sales, strong anti-fraud | Reserved, GA terraces |
| Church, gospel and conferences | Free RSVP with capacity, donations or offerings, group/bulk registration | Free RSVP, GA |
| Comedy, theatre, film screenings | Small venues, reserved seats | Reserved |
| Campus events | Student pricing, verification by student email or ID at gate | GA |
| Corporate events and galas | Invoices, bulk purchase, table sales, PO/bank transfer | Table, GA |
| Sports (marathons, races) | Registration forms, T-shirt sizes, timing-chip integration later | Registration |

**Free events and RSVPs** should be free to organizers. This is a strong acquisition funnel that later converts to paid.

### A2.4 Cultural and naming tuning

- **"Squad Split-Pay" → "Chama Tickets"** (keep "Squad" as a sub-label). *Chama* (group savings) is native Kenyan behaviour and instantly understood.
- **"Lipa Pole Pole"**: keep it; it is the right name. Add the reassurance line *"Ticket yako iko salama — utapata ukimaliza kulipa"* ("Your ticket is safe — you get it when you finish paying").
- **"PartyPlus+"**: fine. Consider **"Panda Daraja"** ("move up a level") in Swahili copy.
- **Bilingual UI** (English and Kiswahili) from day one. USSD menus in Swahili by default, with an English option.
- **Venue nicknames** (for example terrace names) must be **confirmed with the venue or organizer**. Do not hard-code fan nicknames in the seed data without checking them.
- **Venue list:** add **Talanta Stadium** (Nairobi, built for AFCON 2027 **⚠ VERIFY** completion status), KICC grounds, Kenya National Theatre, Ngong Racecourse, and Mombasa and Kisumu venues (for example Mama Ngina Waterfront, Jomo Kenyatta Stadium Kisumu). Mombasa, Kisumu, Nakuru and Eldoret are under-served markets.

### A2.5 Market timing: AFCON 2027 (Kenya, Uganda, Tanzania co-host) — see also D1

- **Opportunity:** stadium upgrades, a football ticketing culture, and a flood of fan zones, watch parties and side events around the tournament.
- **Reality:** official tournament ticketing is controlled by CAF and its chosen provider. **Do not plan revenue on official AFCON match tickets.** Target **fan zones, watch parties, hospitality, side concerts and local-league football**, and position Vuka as the reliable gate system for those.
- **Risk:** government-run venues (Sports Kenya) may require government payment rails (eCitizen) for some events **⚠ VERIFY**. Build an "external payment rail" mode where Vuka does gate and credential only.

### A2.6 Competition (positioning)

The local market already has several ticketing platforms (for example Ticketsasa, Mookh, Madfun, HustleSasa, and global players like Eventbrite) **⚠ VERIFY** current share and fees. Vuka should **not** compete on "we sell tickets". It should compete on:

1. **"Tickets that can't be faked, gates that don't leak"**: the signed-credential and offline gate system (B9–B10).
2. **"Get paid before your show"**: risk-scored advances (B5.6).
3. **"Buy the way Kenyans pay"**: Lipa Pole Pole, Chama, USSD, WhatsApp-native.
4. **"See your seat"**: 2D/3D for reserved venues, as a later differentiator, not the lead pitch.

## A3. Payments, money movement and licensing

| Issue in original | Why it matters | Fix |
|---|---|---|
| Platform collects and pays out (B2C) as principal | Holding third-party funds = payment service activity under the NPS Act and needs CBK oversight. | **Agency model** through a licensed PSP (for example IntaSend, Paystack Kenya, Pesapal, Flutterwave, or a bank-sponsored collection account) **⚠ VERIFY** each provider's licensing and split-settlement support. Funds sit in the PSP's or bank's trust/settlement account, not in Revanics' operating account. |
| "Vuka Wallet" and P2P gift transfer | Any stored monetary value = e-money. | Wallet = **tickets only**. Gift = transfer of a ticket, or buying a ticket for someone else's phone number. No balances, no cash-out. Event credit from refunds is **non-withdrawable and event- or organizer-scoped**, with a clear expiry policy **⚠ VERIFY** legal treatment. |
| Daraja B2C for payouts | B2C is for business-to-**customer** (individuals). Organizer payouts to Paybills, Tills or banks need **B2B** or bank rails. B2C also needs a separate disbursement shortcode, initiator credentials and Safaricom approval. | Payouts go through the PSP's payout API (M-Pesa B2B to Paybill/Till, B2C to an individual promoter, Pesalink/EFT/RTGS to bank). Daraja is a direct-rail option later, once volume justifies it. |
| `PAYMENT_PROVIDER=intasend|paystack|daraja` alongside Airtel, Pesalink and cards | Good abstraction. Missing: failover, reconciliation, idempotency and fee modelling. | See B5. |
| M-Pesa limits not modelled | Per-transaction and daily caps exist (currently KES 250,000 per transaction **⚠ VERIFY**). Table and corporate purchases can exceed them. | Auto-split large orders into multiple STK requests, or route to card or bank transfer with an invoice. |
| STK field limits | `AccountReference` is limited to 12 characters and `TransactionDesc` to 13 **⚠ VERIFY**. | Order reference format `VK` + 8 Crockford base32 characters = 10 characters (B16). |
| Phone number formats | Safaricom now issues **01xx** numbers (for example 0110/0111/0112/0113/0114/0115) as well as 07xx. Airtel and Telkom have their own ranges. The spec's mask `2547XX***890` assumes 07. | Normalize to E.164 (`2547…` / `2541…`). Detect the network by prefix to route STK (Safaricom) versus Airtel Money push. Mask as `254 7•• ••• 890` or `254 1•• ••• 890`. |
| No reconciliation | Daraja callbacks are sometimes delayed, duplicated or lost. Customers pay and do not get tickets, which destroys trust. | (a) STK Query polling for pending payments after 30s, 2m and 5m. (b) C2B Paybill fallback with account = order reference. (c) Nightly reconciliation against the M-Pesa/PSP statement. (d) "I paid but no ticket" self-serve flow: enter the M-Pesa code, auto-match, issue the ticket. |
| Fuliza and Okoa | Buyers may pay with Fuliza overdraft. No action is needed, but **never** market Lipa Pole Pole as credit. | Copy review: layaway language only ("reserve now, pay in parts, ticket on completion"). |

## A4. Legal, tax and data protection

> Every item here needs a Kenyan advocate's and tax agent's sign-off. Items are flagged to scope the work, not to settle it.

### A4.1 Corporate and registration

- Register a Kenyan company (**Ltd**), get a KRA PIN, and VAT-register (mandatory above the turnover threshold **⚠ VERIFY**; register voluntarily early because organizers will want VAT invoices).
- **ODPC registration** as a data controller and processor. Ticketing processes personal data at scale, so this is expected **⚠ VERIFY** exemption thresholds under the Registration Regulations 2021.
- Trademark search and registration for **"Vuka"** at **KIPI** (classes 9, 35, 41, 42). Check `.ke` domain availability with KENIC registrars. Hold `vuka.ke`, `vuka.co.ke` and social handles.
- Terms of Service, Organizer Agreement (agency, chargebacks, refunds, advances, indemnities), Privacy Notice (English and Kiswahili), Cookie notice, and Acceptable Use (no fraudulent events).

### A4.2 Tax (eTIMS, VAT, WHT)

- **Agency structure:** the organizer is the seller of the ticket. Vuka sells a **service (the platform fee)**. This determines what Vuka reports as revenue and on what it charges VAT.
- **KRA eTIMS:** all businesses must issue eTIMS-compliant invoices. Vuka must issue eTIMS invoices for **its fees** to organizers (and for buyer-paid booking fees). Give organizers **eTIMS-ready exports**, and later a direct OSCU/VSCU integration so organizers' ticket sales can be invoiced automatically **⚠ VERIFY** integration route (OSCU/VSCU or a third-party eTIMS API).
- **VAT at 16%** on Vuka's fees (if VAT-registered). Ticket VAT is the organizer's responsibility, but the platform should calculate and display it if the organizer is VAT-registered.
- **Withholding tax** on promoter commissions and possibly on payments to certain service providers **⚠ VERIFY** current rates (for example on marketing or agency commissions). Generate WHT certificates and statements.
- County **entertainment levies** or permits may apply to organizers **⚠ VERIFY** per county. Show this in the organizer onboarding checklist, not in the platform's tax engine.
- **Copyright/music licensing** (for example MCSK, KAMP/PRISK collective management organisations) is the organizer's obligation. Add it to the event-creation checklist.

### A4.3 Data Protection Act 2019 (DPA) and regulations

| Principle | Original spec | Fix |
|---|---|---|
| Data minimisation (s.25) | Collects national ID, email and name for every buyer | Required: phone. Optional: name (for named tickets), email (for receipts). **Remove national ID.** |
| Lawful basis and consent for marketing (s.30, s.37) | Bulk SMS/email "campaigns" to buyer lists | Marketing only to buyers who **opted in** (an unticked checkbox at checkout, per organizer). Include opt-out ("STOP") in every SMS. Keep a suppression list. **ODPC has fined Kenyan businesses for unsolicited marketing and image misuse.** |
| Children's data (s.33) | Not addressed | Under-18 attendees: a parent or guardian buys. No marketing to minors. 18+ gating for alcohol events (Alcoholic Drinks Control Act). |
| Cross-border transfer (s.48–50; General Regs 2021) | Supabase and Cloudflare hosting region unspecified | Document hosting region and transfer safeguards in the DPIA. Prefer a region with adequate safeguards. Evaluate local or African hosting if certain processing is classed as strategic **⚠ VERIFY**. |
| DPIA (s.31) | None | Do a DPIA before launch (high-volume processing plus location and gate-scan telemetry). |
| Data subject rights | None | Self-serve "download/delete my data" via phone OTP. Retention schedule (for example scan logs 12 months, financial records 7 years as tax law requires **⚠ VERIFY**). |
| Breach notification (s.43) | None | Incident runbook: notify ODPC within 72 hours. |
| Photos and video at events | Not addressed | Organizer template for a photography notice at the gate. Never use attendee images in marketing without consent. |

### A4.4 Consumer protection

- **All-in pricing:** show the total including fees **before** the M-Pesa prompt. Surprise fees kill conversion and invite complaints.
- **Refund policy:** if the event is cancelled, refund the face value (and, by policy, the platform fee) automatically to the original M-Pesa number. If it is postponed, the ticket stays valid, with a refund window (for example 14 days).
- **Lipa Pole Pole:** clear schedule, reminder cadence, reasonable cancellation fee, no 100% forfeiture.
- **Resale:** price cap (for example face value + 10%) to curb touting and protect consumers.

### A4.5 Event safety

- Each event must hold the organizer's county or venue permit and police notification (Public Order Act) **⚠ VERIFY** requirements. Vuka can **ask for uploads** and award a **"Verified Event"** badge. This fights fake-event scams on social media, which are common.
- **Hard capacity cap** = the venue's licensed capacity. Never oversell. Comps count against capacity.
- Live **head count** for safety officers.

## A5. Security and cryptography corrections

| # | Original | Problem | Fix |
|---|---|---|---|
| S1 | TOTP secret in `tickets.totp_secret` (plaintext) and gates verifying TOTP | Secret needed on gate; plaintext at rest | Signed credentials (B9). No shared secrets on gates. |
| S2 | `KRYPTOSHIELD_AES_KEY` single env key | No rotation, no key versioning, and a leaked env equals full PII exposure | **Envelope encryption**: data keys wrapped by a KMS key (cloud KMS or Supabase Vault). Store `key_version` alongside ciphertext. Rotate yearly. |
| S3 | Phone encrypted (AES-GCM, random IV) but used for lookups ("enter VUK-XXXX + phone") | Random-IV ciphertext cannot be searched | Add a **blind index**: `phone_bidx = HMAC-SHA256(index_key, normalized_phone)`, stored next to the ciphertext. Lookups use the blind index. |
| S4 | Email stored plaintext; name plaintext | Inconsistent with "zero-trust PII" | Encrypt email and blind-index it. Name is shown on tickets; keep it in a separate column with restricted RLS. |
| S5 | `VUK-XXXX` order reference (4 characters) and `VK-XXXXXX` ticket code | Collisions and enumeration (lookup portal + phone gives an oracle) | Order ref `VK` + 8 Crockford base32 characters (no 0/O/1/I/L/U ambiguity). Ticket links use a separate **128-bit URL token**. The human-readable code is for support only and is useless without phone match plus rate limiting. |
| S6 | Usher PIN in `org_members.pin_hash` | Ushers are casual staff without `auth.users` accounts. A 4-digit PIN can be brute-forced. | Separate `gate_staff` table. 6-digit PIN with Argon2id hashing. **Device binding** (device keypair registered by a supervisor QR). PIN attempt lockout. Per-shift session expiry. Remote revoke. |
| S7 | Audit log not tamper-evident | Collusion or fraud investigations need integrity | **Hash-chained audit log** (`prev_hash` → `entry_hash`, SHA-256), with a periodic anchor signed by a platform key. The LindaMesh ledger pattern in this repo can be reused. |
| S8 | API on the same Next.js deployment with no rate-limit spec | Flash sales plus bots plus touts | Per-IP, per-phone and per-device rate limits. Bot challenge (Turnstile) on lock and checkout. Per-phone purchase caps per event. A **virtual waiting room** for hype on-sales. |
| S9 | `/verify` public authenticity checker | Can become a ticket-status oracle for scammers ("is this screenshot still valid?") | `/verify` confirms **"genuine ticket for event X issued by Vuka"** only. It does not reveal check-in status or whether the ticket was transferred. Rate-limited. |
| S10 | Supabase service-role key on edge functions | High-value secret | Keep the service role only in server-only route handlers. Use RLS everywhere. Use separate keys per environment. |

## A6. Technical and architecture corrections

| # | Original | Fix |
|---|---|---|
| T1 | "Next.js 15" with `middleware.ts` | Use the **current Next.js (16.x)**. In Next.js 16, **`middleware.ts` is renamed to `proxy.ts`** (Node runtime). Host-based rewriting moves there. Read `node_modules/next/dist/docs/` before coding (as this repo's AGENTS.md says). |
| T2 | One Next.js app serving 4 hostnames, including `api.` | Fine for MVP. But webhooks must be **isolated**: put payment webhooks in a separate small deployment or function group so a frontend deploy cannot break payment ingestion. Gate sync should have its own rate limits. |
| T3 | `inventory_units` row for every GA ticket | For a 60,000-capacity GA terrace, row-per-unit locking is wasteful and creates hot-row contention. **GA uses counter-based inventory** (`tier_inventory.available` with atomic `UPDATE … WHERE available >= n RETURNING`) plus time-limited **holds**. Reserved seats keep per-seat rows. |
| T4 | `pg_cron` every 60s releasing locks | The lock RPC already treats expired locks as available. Cron is only cosmetic cleanup. Keep it, but **correctness must never depend on cron**. |
| T5 | `sold_count` denormalised in `ticket_tiers` | Drift risk. Derive it from holds and tickets, or update only inside the same transaction as issuance. |
| T6 | Payment webhook dispatches WhatsApp, SMS and email inline | Slow third-party calls inside a webhook cause timeouts and retries, which cause duplicates. Use an **outbox pattern**: the webhook commits payment + ticket + outbox rows in one transaction, and a worker sends the messages. |
| T7 | Edge runtime for everything | Postgres transactions, crypto signing (Ed25519) and PDF generation belong in the Node runtime. Edge only for static and read paths. |
| T8 | IndexedDB "tokenized hashes" offline | Needs a defined sync protocol, conflict rules and multi-device duplicate prevention (B10). |
| T9 | Apple/Google Wallet `.pkpass` in core | Apple Wallet passes need an Apple Developer pass-type certificate, and the iPhone share is small. Google Wallet API is more relevant. Deliver to **WhatsApp first**. Wallet passes are phase 3. |
| T10 | `vaul` drawer, React Three Fiber, Draco | Keep for the reserved-seat flow only, **lazy-loaded**. The default event page ships without three.js. |
| T11 | No testing strategy | Add load tests (on-sale burst), payment sandbox contract tests, offline gate chaos tests, and accessibility audits. |
| T12 | No multi-currency | Store KES as integer cents (or integer shillings consistently). Display USD estimates for diaspora card buyers. Settle in KES. |

## A7. Defects in the document itself

1. **Page 3 is blank.** The schema heading is orphaned and the schema continues on page 4.
2. The `pg_cron` statement is split across pages 4 and 5 mid-SQL.
3. **"Nothing is external to this document"** conflicts with dependence on provider APIs, credentials and approvals (Safaricom, Meta, Africa's Talking, Apple).
4. `tickets.scanned_by_usher_id` and `redeemed_by_usher_id` reference no table.
5. `org_members.role` includes `super_admin`, but super-admins are platform-level, not per-organization.
6. `orders.split_group_token` exists, but there is no split-group or share table to track each friend's payment.
7. No tables for: price phases, holds, payment attempts, webhook events, refunds, transfers, consents, gate devices, scan events, outbox, payout lines, ledger.
8. "Usher PIN + device binding" and "<100 ms scanning" are stated without a mechanism.
9. The USSD code is listed as `*384*99#`. That is a shared-code pattern. A dedicated code requires CA approval and MNO onboarding with weeks of lead time **⚠ VERIFY**.
10. Milestones have no acceptance criteria.

---

# PART B — CORRECTED SPECIFICATION

## B1. Positioning, users and jobs-to-be-done

**One-liner:** *Vuka — Kenya's trusted ticketing: pay the way you pay, enter without stress, and organizers get paid on time.*

| Persona | Job to be done | Success metric |
|---|---|---|
| **Buyer: Wanjiru, 24, Nairobi, mid-range Android** | Buy 2 VIP tickets from an Instagram link in under 60 seconds with M-Pesa; get them on WhatsApp | Link-to-paid conversion ≥ 35% of checkout starts |
| **Buyer: Otieno, 38, Kisumu, feature phone** | Buy a GA football ticket via USSD and enter with an SMS code | USSD completion ≥ 60% |
| **Buyer group: chama of 6 friends** | Reserve 6 together, each pays their share | ≥ 70% of chama orders fully paid |
| **Organizer: Promoter Kevo** | Launch an event from his phone, track promoters, get a 40% advance to pay the artist | Event setup < 10 min; advance approved < 24 h |
| **Gate supervisor: Achieng** | Run 12 gates with casual ushers, no fakes, no internet | ≥ 30 scans/min per lane; 0 duplicate admits |
| **Revanics ops** | Detect fraud, reconcile money, resolve "paid but no ticket" in minutes | Unmatched payments < 0.1%; median resolution < 10 min |

**Non-goals (v1):** official CAF/FIFA ticketing, airline-style dynamic pricing, stored-value wallets, AR, NFTs, lending.

## B2. Corporate and brand setup

- Legal entity: **Revanics Tech Ltd (Kenya)**. Footer reads "Vuka — by Revanics Tech Ltd".
- Domains: `vuka.ke` (buyers), `org.vuka.ke` or `admin.vuka.ke` (organizers), `gate.vuka.ke` (staff PWA), `api.vuka.ke` (public API and webhooks), `status.vuka.ke` (status page). Corporate site on a professional domain.
- Support channels (essential in this market): WhatsApp support number, phone line during on-sales and event nights, in-app "Help: I paid but have no ticket".
- Brand voice: confident, warm, bilingual, with light Sheng in social copy only. Never in legal or payment copy.

## B3. System topology (revised)

```
                        ┌──────────────────────── CHANNELS ────────────────────────┐
                        │ vuka.ke PWA (2D-first, 3D lazy) │ WhatsApp bot │ USSD │ SMS │
                        └───────────────┬─────────────────────────────┬────────────┘
                                        │                             │
                 ┌──────────────────────▼─────────────────────────────▼────────────────┐
                 │ Next.js 16 app (Node runtime)  proxy.ts host routing                 │
                 │  (consumer) (organizer) (gate) route groups + Route Handlers         │
                 │  Rate limiting · bot challenge · waiting room (on-sale mode)         │
                 └───────┬────────────────────┬──────────────────────┬─────────────────┘
                         │                    │                      │
         ┌───────────────▼───┐   ┌────────────▼──────────┐   ┌───────▼───────────────────┐
         │ Postgres (Supabase)│   │ Payments service       │   │ Workers (queue/outbox)    │
         │ RLS · RPCs · pg_cron│◄─┤ (separate deployment)  │   │ messaging · PDF · payouts │
         │ ledger · audit chain│   │ PSP adapters + webhooks│   │ reconciliation · eTIMS    │
         └─────────┬──────────┘   └───────────┬────────────┘   └───────────┬───────────────┘
                   │                          │                            │
         ┌─────────▼──────────┐   ┌───────────▼────────────┐   ┌───────────▼──────────────┐
         │ Object storage/CDN  │   │ Licensed PSP(s)         │   │ WhatsApp Cloud API,      │
         │ (banners, GLB, SVG) │   │ M-Pesa · Airtel · Cards │   │ Africa's Talking SMS/USSD│
         └─────────────────────┘   │ B2B/B2C/bank payouts    │   │ email provider, KRA eTIMS│
                                   └─────────────────────────┘   └──────────────────────────┘
         gate.vuka.ke PWA ⇄ (event bundle + delta sync) ⇄ API;  gate ⇄ gate local LAN sync (optional)
```

**Runtime rules:**

- Payment webhooks live in a **separate deployment** with its own on-call alerting.
- Every money-affecting operation runs in **one Postgres transaction**, idempotent on a key.
- Messaging, PDF generation, payouts and eTIMS run on **workers via an outbox**.

## B4. Ticket model: tiers, price phases, booking modes

### B4.1 Concepts

- **Event** → contains **Tiers** (Regular, VIP, VVIP, Student, Table of 8…).
- **Tier** has `booking_mode`: `general_admission` | `reserved_seat` | `table` | `free_rsvp` | `registration`.
- **Price phases** per tier: Early Bird → Advance → Gate (custom names allowed). Each phase ends by `ends_at` **or** `quantity_cap`, whichever comes first. The next phase starts automatically.
- **Bundles:** `bundle_size` (Couple = 2, Squad = 4, Table = 8). The price is per bundle.
- **Add-ons:** parking, bottle packages, merch, camping, shuttle. Add-ons have their own inventory.
- **Access zones:** `MAIN`, `VIP`, `VVIP`, `BACKSTAGE`, `PRESS`, `VENDOR`. A tier grants a set of zones.
- **Multi-day passes:** a ticket can have N admissions (one per day) via `admissions_allowed` and per-day scan windows.
- **Wristband exchange mode** (festivals): a scan at "exchange" issues a physical wristband. Later scans are at zone boundaries only.

### B4.2 Pricing display rules

- Always show the **all-in** price on the event page (face value + buyer fee if pass-through).
- Show a **phase countdown** ("Early Bird ends in 2d 4h" or "37 left at this price").
- Show the Lipa Pole Pole availability badge and minimum deposit.

## B5. Payments architecture (Settlement Adapter v2, formerly "NexusLink")

### B5.1 Interface

```ts
interface PaymentRail {
  id: 'psp_intasend' | 'psp_paystack' | 'psp_pesapal' | 'daraja_direct' | 'airtel_direct' | 'card_psp';
  initiateCollection(req: {
    orderRef: string;               // ≤ 12 chars for STK AccountReference
    amountKes: number;              // integer
    msisdn?: string;                // E.164 without '+'
    method: 'mpesa_stk' | 'airtel_push' | 'card' | 'mpesa_paybill_manual';
    idempotencyKey: string;
    callbackUrl: string;
  }): Promise<{ providerRef: string; status: 'pending' | 'failed'; checkoutUrl?: string }>;
  queryStatus(providerRef: string): Promise<PaymentStatus>;
  verifyWebhook(req: Request): Promise<VerifiedEvent | null>;  // HMAC if supported, else re-query
  refund(req: { providerRef: string; amountKes: number; idempotencyKey: string }): Promise<RefundResult>;
  payout(req: { destination: PayoutDestination; amountKes: number; idempotencyKey: string }): Promise<PayoutResult>;
  fees(method: string, amountKes: number): { collectionFeeKes: number };
}
```

### B5.2 Routing

- Detect the network from the MSISDN prefix. Safaricom → M-Pesa STK. Airtel → Airtel push. Unknown → offer the manual Paybill option.
- **Failover:** if the primary PSP's STK success rate drops below a threshold over 5 minutes, route new attempts to the secondary rail.
- Amount above the M-Pesa per-transaction cap → split into multiple STKs, or route to card or bank invoice.

### B5.3 Payment lifecycle

```
order.created → hold.created (TTL 10 min; 15 min for chama; extendable once)
→ payment_attempt.initiated (STK sent)
→ [callback | STK query | C2B match]  ── verified ─▶ payment.confirmed
→ TX: ledger entries + tickets issued + hold converted + outbox(messages)
→ worker: WhatsApp/SMS/email delivery → delivered
```

- **Late payment** (payment arrives after the hold expired): if inventory is still available, issue the ticket. Otherwise **auto-refund** and notify the buyer. Never silently keep money.
- **Duplicate payment:** auto-refund the duplicate.
- **"Paid, no ticket" self-serve:** the buyer enters their M-Pesa confirmation code. The system queries the transaction status, matches it, issues the ticket, and logs the incident.

### B5.4 Double-entry ledger (required)

Every shilling has a debit and a credit. Accounts:
`psp_clearing`, `organizer_payable:{org}`, `platform_fee_revenue`, `vat_payable`, `affiliate_payable:{promoter}`, `wht_payable`, `refunds_payable`, `processing_cost`, `advance_receivable:{org}`.

Example: a KES 2,000 ticket with a 5% fee absorbed by the organizer:

| Entry | Debit | Credit |
|---|---|---|
| Collection | psp_clearing 2,000 | organizer_payable 2,000 |
| Platform fee | organizer_payable 100 | platform_fee_revenue 86.21; vat_payable 13.79 (if fee is VAT-inclusive) |
| Affiliate (5% of face) | organizer_payable 100 | affiliate_payable 95; wht_payable 5 (rate **⚠ VERIFY**) |

### B5.5 Fees model

- Organizer chooses **absorb** or **pass to buyer**.
- Recommended default: **5% + KES 0 for tickets < KES 1,000** (keeps small events viable). Use a flat minimum per paid ticket above that (for example KES 30) to cover SMS, WhatsApp and STK costs. Final numbers come from the unit economics in C3.
- Free events: free. Optional paid add-on: SMS delivery credits.

### B5.6 Payouts and advances

- **Standard settlement:** T+1–T+3 after the event ends, once gate reconciliation and the refund window close.
- **Advance (verified organizers):** up to X% of **net confirmed sales**, recalculated daily. X = 0% for new organizers, rising to 30–50% with history, KYC, permits uploaded and a clean refund record. Advances are recorded as `advance_receivable` and netted at settlement.
- **Reserves:** hold back a % until the event completes, to cover cancellation refunds.
- **Destinations:** organizer Paybill/Till (B2B), bank (Pesalink/EFT), individual (B2C). A **payee change** needs 2-person approval plus an OTP to the organizer owner, with a 24h cool-down. This is a common fraud vector.
- **Statements:** per-event settlement statement (gross, fees, VAT, affiliates, WHT, refunds, advances, net) plus eTIMS invoice for platform fees.

## B6. Lipa Pole Pole (layaway) v2

| Rule | Value (organizer-configurable within platform bounds) |
|---|---|
| Eligibility | Tiers flagged `allows_installments`; event ≥ 14 days away at purchase |
| Minimum deposit | Default 30% (bounds 20–50%) |
| Installment deadline | Default event date − 7 days |
| Schedule | Suggested weekly or bi-weekly amounts. Buyer can pay **any amount, any time** via STK or Paybill (account = order ref) |
| Reminders | WhatsApp or SMS at deadline −7, −3, −1 days plus a "you're 80% there" nudge. Max 1 per day. Quiet hours 21:00–08:00 |
| Ticket issuance | **Only on full payment.** Until then the order shows "Reserved — KES X remaining" (no credential issued) |
| Missed deadline | 48h grace. Then the hold is released. **Refund paid amount minus cancellation fee** (default max(10%, KES 200), capped at the amount paid), or convert to organizer event credit |
| Price phases | The price is locked at the phase active when the deposit was paid |
| M-Pesa Ratiba | Optional: buyer sets up a standing order **⚠ VERIFY** API |
| Capacity | Installment holds count against capacity. Organizer sets a max % of tier inventory in layaway (default 30%) |

## B7. Chama Split-Pay (Squad) v2

1. The initiator picks a tier and bundle (or N seats/GA tickets) and enters friends' phone numbers (or shares a link to the WhatsApp group).
2. Hold TTL: **30 minutes by default** (15 is too short for friends who aren't next to their phones), configurable 15–120 minutes.
3. Each member gets an STK push for their share, plus a WhatsApp/SMS link to pay later.
4. Live progress view: "4 of 6 paid", with names or masked numbers.
5. On expiry with unpaid shares: the **initiator gets an "Cover the rest" STK** for the remainder. If that also fails, issue tickets **only for paid members** if the tier allows partial issue (GA). For reserved-seat contiguous blocks and tables, refund everyone (organizer setting).
6. Each payer gets their own named ticket (transferable within the group).

## B8. PartyPlus+ upgrades v2

- Available until a cut-off (for example 2h before doors), if the higher tier has inventory.
- **Price = current price of the target tier − face value originally paid**, plus the platform fee on the difference. If the difference is ≤ 0 (a lower phase is active), the upgrade costs KES 0 + a flat fee, or the organizer can disable it.
- Atomic: the old credential is revoked, the new seat or zone is assigned, and the new credential is issued. Gate bundles receive the revocation via delta sync **before** the new ticket is valid.
- Upsell surfaces: post-purchase page, WhatsApp message 3 days before the event, and the "Explore venue" 3D view (where 3D earns its place).

## B9. Ticket credential and gate security (replaces the TOTP design)

### B9.1 Credential types

| Type | Used by | Security level | Offline duplicate protection |
|---|---|---|---|
| **R — Rotating signed QR** | PWA (online once to install the ticket key) | High: screenshots expire in 30s | Yes |
| **S — Static signed QR** | PDF, WhatsApp image, printed | Medium: copyable, first scan wins | Yes (sync and partitioning) |
| **C — SMS short code** | Feature phones, USSD buyers | Medium: code + name/phone check at manual lane | Yes |

### B9.2 Cryptographic design

- **Event signing key:** Ed25519 (or ECDSA P-256 for broader WebCrypto support) per event. The private key is in KMS on the server. Gates receive **only the public key**.
- **Ticket certificate** (server-signed, embedded in every credential):
  `cert = sign_event_sk({ tid, eid, zones, admissions, valid_from, valid_to, kpub?, v })`
- **Type R:** on install, the PWA generates a non-extractable **ticket device keypair** (WebCrypto) and registers `kpub` with the server. The server issues a cert that includes `kpub`. The QR shows `cert || t || sig_ticket_sk(tid || t)` where `t = floor(unix/30)`. The gate verifies the cert with the event public key, then verifies the device signature with `kpub`, and accepts `|t − gate_t| ≤ 2` steps. **Clock skew:** the PWA computes its offset from server time at install and sync, so wrong phone clocks are tolerated.
- **Type S/C:** cert only (no `kpub`). The QR payload is compact (CBOR + base45, or similar) to keep QR density low for cheap cameras.
- **Transfer:** the server revokes the old `tid` and issues a new `tid` and cert for the recipient. Revocation goes to gates via a delta.
- **Compact revocation list** per event, distributed with the gate bundle and updated incrementally.

Result: **gates hold no secrets.** A stolen gate phone cannot mint tickets. A screenshot of a Type R QR is useless after 60–90 seconds.

## B10. Gate app (gate.vuka.ke) v2

### B10.1 Setup

1. A supervisor logs in (organizer account plus 2FA). They create a **shift** and print or show **device-enrolment QRs**.
2. An usher's phone scans the enrolment QR. The device generates a keypair, registers it, and gets assigned gate(s) and zone(s). The usher sets or enters a **6-digit PIN**.
3. The device downloads the **event bundle**: event public key, revocation list, tier and zone rules, and the **check-in state of its partition** (below). Then it works offline.

### B10.2 Duplicate prevention offline (the hard problem)

Use layers:

1. **Online first:** if connectivity exists, every scan is a sub-200 ms API call that records `scan_event` atomically (unique constraint on `tid + admission_day`).
2. **Local mesh:** gate devices sync scan events peer-to-peer over the venue's local Wi-Fi or a supervisor hotspot (WebRTC data channel or a small LAN relay app on the supervisor laptop). Sync latency is a few seconds.
3. **Partitioning (fallback):** when fully offline, each ticket is pinned to an **entry gate set** printed on the ticket ("Enter via Gates 1–3"). Only those devices accept it, which makes cross-gate duplicates structurally impossible. Supervisors can override with an audited action.
4. **Post-hoc reconciliation:** all scans upload on reconnection. Duplicates are flagged with device, usher and time for investigation (usher collusion detection).

### B10.3 Scan UX

- Full-screen camera. Auto-torch toggle (venues are dark). Big **green ADMIT / red DENY / amber CHECK** with a distinct vibration and sound. Show the tier and zone in large type. Show the attendee name for Type C or named tickets.
- Target **≥ 30 scans per minute** per lane. Decode with ZXing or native BarcodeDetector where available, with a WASM fallback.
- **Gate sales mode:** usher enters a phone number → STK push → on payment, the ticket is issued and auto-admitted. This captures last-minute buyers and cuts cash leakage.
- **Manual lookup:** by SMS code + last 3 digits of phone.
- **Merch and add-on redemption** mode.
- **Battery:** dark theme, camera stops between scans, battery saver hints.

### B10.4 Telemetry

Live head count per gate and zone, scans per minute, deny reasons, and device health (battery, last sync). Shown on the organizer dashboard and a **safety officer view** with capacity alerts at 80%, 90% and 100%.

## B11. Omnichannel: WhatsApp, SMS, USSD, email

### B11.1 WhatsApp (primary delivery and support channel)

- Business verification with Meta plus approved **utility templates**: ticket delivery, payment receipt, installment reminder, chama invite, event reminder, refund notice. Pricing is per message **⚠ VERIFY** current Meta pricing for Kenya. Messages within a customer-initiated service window are cheaper or free.
- Bot flows: "Tickets zangu" (my tickets), "Lipa salio" (pay balance), "Help, I paid", and event FAQ.
- Ticket delivery = static QR image + link to the PWA (to upgrade to Type R) + PDF.

### B11.2 SMS (fallback and feature phones)

- Africa's Talking (or another aggregator). Register an **alphanumeric sender ID "VUKA"** with the networks; this takes lead time **⚠ VERIFY**.
- Ticket SMS: `VUKA: Tiketi yako ya [Event] ni VK7QH2M9. Lango: 3. Onyesha SMS hii mlangoni. Msaada: 07XX…`
- Opt-out keyword for marketing SMS. Transactional SMS is separate.

### B11.3 USSD

- Start on a **shared code** (for example `*XXX*NN#`) via an aggregator. Apply for a dedicated code only once volume justifies it **⚠ VERIFY** CA process and cost.
- Scope: **GA tiers only**, no seat maps. Flow:

```
CON Karibu VUKA
1. Nunua tiketi (Buy ticket)
2. Tiketi zangu (My tickets)
3. Lipa salio (Pay balance)
4. English
→ 1 → Enter event code (e.g. 4521) → choose tier → quantity → confirm
→ STK Push sent → SMS ticket on payment
```

- Keep every screen ≤ 160 characters. Finish within the session timeout. Use **event codes** (4–5 digits) printed on posters and radio adverts.

### B11.4 Email

Secondary. Receipt + PDF. Mainly for corporate and diaspora buyers.

## B12. Spatial and venue experience (2D-first, 3D progressive)

> **Superseded for stadium events by D3.** B12 still applies to non-stadium venues.

### B12.1 Defaults

- **GA events:** no map, or a simple illustrated zone map (static SVG < 50 KB).
- **Reserved events:** interactive **2D SVG seat map** is the default (pinch-zoom, accessible, < 150 KB). "Best available" auto-select is the primary call to action.
- **3D ("Explore venue"):** loaded **on demand** only if the device passes a capability check (WebGL2, `deviceMemory ≥ 4`, not Save-Data, connection not 2G/3G) **and** the user taps. Used for seat POV previews and upgrade upsell.

### B12.2 Keep from the original (it's good)

- Mesh naming contract (`Env_Structure`, `Center_*`, `Sec_*`, `Booth_*`, `Gate_N`), the spatial JSON schema with per-event overrides, POV cameras, clamped orbit controls, and the procedural fallback.

### B12.3 Changes

- Budget: **≤ 800 KB GLB** (Draco or Meshopt), ≤ 10k triangles, KTX2 textures, baked AO.
- Generate the **2D SVG and 3D from one source of truth**: section polygons plus seat coordinates in the spatial JSON. This avoids drift between maps.
- Add `accessible: true` sections and seats (wheelchair spaces, companion seats) and **step-free route** notes.
- Venue model **permissions:** get venue operator consent to publish models and names.
- Drop WebXR AR (see A1 #9).

## B13. Organizer console (admin.vuka.ke)

Mobile-responsive first. Sections:

1. **Home:** sales today and to date, revenue (gross and net), phase status, top promoters, check-ins live (on event day).
2. **Events:** create wizard (10 min): details → venue → tiers and phases → add-ons → policies (refunds, Lipa Pole Pole, chama, upgrades) → permits upload → publish. Duplicate event. Draft preview link.
3. **Tickets and orders:** search by order ref, masked phone or M-Pesa code. Resend ticket. Refund (with reason). Comp issue (quota and audit).
4. **Promoters:** codes and links, commission rules, leaderboard, statements.
5. **Guest list and accreditation:** import CSV, zones, named credentials, press and vendor passes.
6. **Campaigns:** consented audience only. SMS/WhatsApp/email templates. Cost estimate before sending. Quiet-hours enforcement.
7. **Gate:** shifts, devices, ushers, live gate telemetry, capacity alerts.
8. **Payouts:** balances, advance eligibility, request advance, statements, eTIMS invoices, payee management (2-person approval).
9. **Venue Studio** (phase 3): stage swap and mesh-to-tier mapping on the 2D map first, then 3D.
10. **Team and roles:** `owner`, `manager`, `finance`, `marketing`, `gate_supervisor`, `viewer`. Platform roles are separate (`platform_admin`, `platform_support`, `platform_risk`).

**Platform console** (Revanics staff): organizer KYC and verification, event review queue (fraud signals), payment reconciliation, refunds escalation, risk limits, audit-log viewer with chain verification.

## B14. Resale, transfers and anti-touting

- **Transfer:** free, to a phone number. Recipient accepts via WhatsApp/SMS link. Max transfers per ticket (default 2). Transfer cut-off (for example 2h before doors) for high-risk events.
- **Official resale marketplace** (phase 3): the seller lists at ≤ face value + cap (organizer-set, default 10%). When the buyer pays, the seller is refunded by the PSP to the original number, and a fee is split between organizer and Vuka. This kills screenshot-touting and creates a new revenue line.
- **Per-phone purchase caps** per event and tier. **Velocity rules** (same device or IP buying across many phones).

## B15. Refunds, cancellations and trust and safety

- **Event cancelled:** one-click mass refund to original payment methods via the PSP, batched with status tracking. Buyers are notified on WhatsApp/SMS.
- **Postponed:** tickets carry over. Refund window opens for N days.
- **Organizer fraud controls:** KYC (ID, KRA PIN, business registration if a company), permit uploads, new-organizer limits (no advance, delayed payout until after the event), and a risk score (event size versus history, price anomalies, celebrity name without verification).
- **Buyer scam education:** "Vuka will never ask you to send money to a personal number. Pay only via the M-Pesa prompt or Paybill [number]." Show this on every event page and ticket.
- **Verified Event** badge for events with permits uploaded and organizer KYC verified.

## B16. Data model (revised schema)

Conventions: `uuid` PKs (`gen_random_uuid()`), `timestamptz`, money as **integer KES**, `created_at` and `updated_at` on all tables. RLS on all tables. Encrypted fields are `bytea` with a `key_version`, and blind indexes are `bytea`.

```sql
-- PLATFORM & ORGANIZATIONS
organizations(id, name, legal_name, kra_pin, kyc_status CHECK IN ('pending','verified','rejected','suspended'),
  risk_tier int DEFAULT 0, fee_pct numeric(5,2) DEFAULT 5.00, fee_min_kes int DEFAULT 0,
  advance_limit_pct numeric(5,2) DEFAULT 0, vat_registered bool DEFAULT false, created_at)
payout_destinations(id, org_id FK, kind CHECK IN ('mpesa_paybill','mpesa_till','bank','mpesa_b2c'),
  details_enc bytea, key_version int, label, status CHECK IN ('pending_approval','active','disabled'),
  approved_by uuid[], cooldown_until timestamptz)
org_members(id, org_id FK, user_id FK auth.users, role CHECK IN ('owner','manager','finance','marketing','gate_supervisor','viewer'))
platform_staff(user_id PK FK auth.users, role CHECK IN ('platform_admin','platform_support','platform_risk'))
org_documents(id, org_id FK, event_id FK NULL, kind CHECK IN ('id','kra_pin','cert_incorp','permit','police_notice','venue_contract','other'),
  storage_path, status, reviewed_by, reviewed_at)

-- VENUES & EVENTS
venues(id, name, slug UNIQUE, county, city, lat, lng, capacity_licensed int,
  spatial_json jsonb NOT NULL, svg_url, glb_url NULL, operator_consent bool DEFAULT false)
events(id, org_id FK, venue_id FK NULL, title, slug UNIQUE, short_code int UNIQUE,   -- USSD/radio code
  category, starts_at, ends_at, doors_at, timezone DEFAULT 'Africa/Nairobi', age_min int DEFAULT 0,
  capacity_cap int NOT NULL, spatial_overrides jsonb, status CHECK IN ('draft','in_review','published','on_sale','sold_out','completed','cancelled','postponed'),
  is_verified bool DEFAULT false, refund_policy jsonb, settings jsonb)   -- installments/chama/upgrades/transfer rules
access_zones(id, event_id FK, code, label)            -- MAIN, VIP, VVIP, BACKSTAGE...
gates(id, event_id FK, label, zone_ids uuid[], mesh_name NULL)

-- TIERS, PHASES, INVENTORY
ticket_tiers(id, event_id FK, name, description, booking_mode CHECK IN ('general_admission','reserved_seat','table','free_rsvp','registration'),
  bundle_size int DEFAULT 1, zone_ids uuid[], capacity int NOT NULL, admissions_allowed int DEFAULT 1,
  section_mesh_name NULL, color_hex, max_per_order int DEFAULT 10, max_per_phone int DEFAULT 10,
  allows_installments bool, min_deposit_pct numeric, installment_cap_pct numeric DEFAULT 30,
  allows_chama bool, allows_upgrade_to bool, allows_transfer bool DEFAULT true, sort int)
price_phases(id, tier_id FK, name, price_kes int NOT NULL, starts_at, ends_at NULL, quantity_cap int NULL, sort int)
tier_inventory(tier_id PK FK, available int NOT NULL CHECK (available >= 0), held int DEFAULT 0, sold int DEFAULT 0)  -- GA/table counters
seats(id, event_id FK, tier_id FK, section_mesh_name, row_label, seat_number int, coords jsonb,
  accessible bool DEFAULT false, status CHECK IN ('available','held','sold','blocked','comp'),
  UNIQUE(event_id, section_mesh_name, row_label, seat_number))
add_ons(id, event_id FK, kind CHECK IN ('parking','bottle','merch','camping','shuttle','other'), title, price_kes, stock int,
  fulfillment CHECK IN ('venue_pickup','delivery','digital'), pickup_booth_mesh NULL, vendor_payee_id NULL)

-- HOLDS & ORDERS
holds(id, event_id FK, session_id, kind CHECK IN ('checkout','installment','chama','upgrade'),
  tier_id FK, quantity int, seat_ids uuid[] NULL, expires_at, status CHECK IN ('active','converted','released','expired'))
buyers(id, phone_enc bytea, phone_bidx bytea UNIQUE, email_enc bytea NULL, email_bidx bytea NULL,
  name text NULL, key_version int, network CHECK IN ('safaricom','airtel','telkom','other'),
  marketing_opt_ins jsonb DEFAULT '{}', created_at)
orders(id, event_id FK, buyer_id FK, order_ref text UNIQUE NOT NULL,   -- 'VK' + 8 base32 (10 chars)
  plan CHECK IN ('full','lipa_pole_pole','chama','upgrade','gate_sale','comp'),
  affiliate_id FK NULL, phase_id FK, subtotal_kes, discount_kes, buyer_fee_kes, total_kes, paid_kes DEFAULT 0,
  balance_kes GENERATED ALWAYS AS (total_kes - paid_kes) STORED,
  due_at NULL, status CHECK IN ('pending','reserved','partially_paid','paid','cancelled','refunded','partially_refunded','expired'),
  hold_id FK, channel CHECK IN ('web','whatsapp','ussd','gate','admin'), idempotency_key UNIQUE)
order_items(id, order_id FK, tier_id FK NULL, add_on_id FK NULL, seat_id FK NULL, quantity, unit_price_kes)
chama_groups(id, order_id FK, initiator_buyer_id FK, share_count int, expires_at, status)
chama_shares(id, group_id FK, buyer_id FK NULL, phone_bidx, amount_kes, status CHECK IN ('invited','pending','paid','expired','refunded'), paid_at)
installment_plans(id, order_id FK UNIQUE, deposit_kes, deadline_at, grace_until, cancellation_fee_kes, ratiba_ref NULL)

-- PAYMENTS & MONEY
payment_attempts(id, order_id FK, chama_share_id FK NULL, rail, method, amount_kes, msisdn_bidx, provider_ref,
  status CHECK IN ('initiated','pending','succeeded','failed','cancelled','timeout'), failure_code, idempotency_key UNIQUE, created_at)
payments(id, order_id FK, attempt_id FK NULL, rail, amount_kes, provider_txn_id UNIQUE,   -- e.g. M-Pesa receipt
  payer_msisdn_bidx, confirmed_via CHECK IN ('callback','query','c2b','manual_match','reconciliation'), confirmed_at)
webhook_events(id, rail, provider_event_id, payload jsonb, received_at, processed_at, status, UNIQUE(rail, provider_event_id))
refunds(id, order_id FK, payment_id FK, amount_kes, reason, initiated_by, provider_ref, status, idempotency_key UNIQUE)
ledger_accounts(id, code UNIQUE, org_id NULL, kind)
ledger_entries(id, txn_id uuid, account_id FK, debit_kes int DEFAULT 0, credit_kes int DEFAULT 0, memo, created_at)
  -- constraint (deferred trigger): sum(debit) = sum(credit) per txn_id
payouts(id, org_id FK, event_id FK NULL, destination_id FK, kind CHECK IN ('advance','settlement','affiliate','vendor'),
  amount_kes, status CHECK IN ('requested','approved','processing','paid','failed','reversed'), provider_ref, approved_by uuid[], created_at)
tax_invoices(id, org_id FK, kind CHECK IN ('platform_fee','buyer_fee'), period, amount_kes, vat_kes, etims_invoice_no, etims_status, issued_at)

-- PROMOTERS
affiliates(id, event_id FK, code, name, phone_bidx, payee_id NULL, discount_type, discount_value,
  commission_pct, usage_limit, times_used, UNIQUE(event_id, code))

-- TICKETS & GATE
tickets(id, order_id FK, event_id FK, tier_id FK, seat_id FK NULL, holder_buyer_id FK, attendee_name NULL,
  human_code text UNIQUE,              -- 8-char base32, support use
  url_token_hash bytea UNIQUE,         -- hash of 128-bit link token
  device_kpub bytea NULL, cert_version int, entry_gate_ids uuid[], admissions_allowed int,
  status CHECK IN ('valid','checked_in','transferred','upgraded_void','revoked','refunded'),
  transferred_from FK NULL, upgraded_from FK NULL, issued_at)
ticket_transfers(id, ticket_id FK, from_buyer FK, to_buyer FK, new_ticket_id FK, status, created_at)
resale_listings(id, ticket_id FK, price_kes, status, created_at)             -- phase 3
gate_staff(id, org_id FK, display_name, pin_hash text, failed_attempts int, locked_until, created_by)
gate_devices(id, event_id FK, staff_id FK, device_kpub bytea, gate_ids uuid[], enrolled_by, revoked_at, last_seen_at, battery int)
shifts(id, event_id FK, supervisor_id FK, starts_at, ends_at)
scan_events(id, event_id FK, ticket_id FK NULL, device_id FK, staff_id FK, gate_id FK, zone_id FK,
  admission_day date, result CHECK IN ('admit','deny_revoked','deny_duplicate','deny_zone','deny_invalid_sig','deny_expired','override'),
  scanned_at, synced_at, offline bool)
  -- partial UNIQUE (ticket_id, admission_day) WHERE result='admit'
revocations(event_id FK, ticket_id FK, revoked_at, seq bigserial)   -- delta sync cursor

-- MESSAGING, CONSENT, AUDIT
outbox(id, topic, payload jsonb, available_at, attempts, status, last_error)
messages(id, buyer_id FK, channel, template, status, provider_ref, cost_kes_estimate, sent_at)
consents(id, buyer_id FK, org_id FK NULL, purpose CHECK IN ('marketing_sms','marketing_whatsapp','marketing_email'), granted bool, source, at)
audit_log(id, seq bigserial, actor_type, actor_id, org_id NULL, action, resource_type, resource_id, metadata jsonb,
  prev_hash bytea, entry_hash bytea, created_at)    -- SHA-256 chain; daily signed anchor
```

**Indexes (minimum):** `orders(event_id, status)`, `orders(buyer_id)`, `payment_attempts(provider_ref)`, `payments(order_id)`, `tickets(event_id, status)`, `scan_events(event_id, scanned_at)`, `holds(expires_at) WHERE status='active'`, `seats(event_id, tier_id, status)`, `revocations(event_id, seq)`, `buyers(phone_bidx)`.

**RLS outline:**

- Buyers (phone-OTP session): read only their own `orders` and `tickets` via `buyer_id = auth_buyer_id()`.
- Org members: read and write rows where `org_id` is in their memberships, with role checks per table (finance-only for payouts and payee changes).
- Gate devices: no direct table access. They use only signed RPC endpoints (`gate_bundle`, `gate_sync`).
- Platform staff: separate policies, every access audited.
- Service role: payments service and workers only.

## B17. RPCs, jobs and state machines

### B17.1 RPCs (SECURITY DEFINER, idempotent, single transaction)

| RPC | Behaviour |
|---|---|
| `create_hold(event, tier, qty, seat_ids?, kind, session, ttl)` | GA: `UPDATE tier_inventory SET available=available-qty, held=held+qty WHERE tier_id=$1 AND available>=qty RETURNING`. Reserved: `SELECT … FOR UPDATE SKIP LOCKED` on the requested seats, where status is `available` or (`held` with an expired hold). Enforces per-phone caps and the event `capacity_cap`. |
| `find_best_seats(event, tier, n, prefer_contiguous=true)` | Contiguous run in one row nearest the section's "best" anchor. Falls back to adjacent rows. |
| `release_hold(hold_id)` | Returns inventory. Idempotent. |
| `confirm_payment(provider_txn_id, attempt_id?, amount, rail, via)` | Inserts the payment (UNIQUE `provider_txn_id` gives idempotency). Updates `paid_kes`. If fully paid: converts the hold, issues tickets and certs, writes ledger entries and outbox rows. If late: issues the ticket if inventory is available, otherwise creates a refund. |
| `issue_tickets(order_id)` | Creates tickets, human codes, URL tokens and entry-gate partition. Enqueues cert signing. |
| `transfer_ticket(ticket, to_phone)` | Revokes the old ticket, issues a new one, appends to `revocations`. |
| `upgrade_ticket(ticket, target_tier, seat?)` | Price delta, hold on the target, payment, then atomic swap. |
| `gate_sync(device, since_seq, scans[])` | Ingests offline scans (detects duplicates). Returns revocations and check-ins after the cursor. |
| `compute_settlement(event)` | Builds the payout statement from the ledger. |

### B17.2 Scheduled jobs

| Job | Frequency |
|---|---|
| Expire holds (cosmetic, correctness doesn't depend on it) | 1 min |
| STK pending re-query | 30s / 2m / 5m after initiation |
| Price phase cut-over notifications | 1 min |
| Installment reminders (respect quiet hours) | hourly |
| Installment default processing (after grace) | hourly |
| Chama expiry → "cover the rest" → partial issue or refund | 1 min |
| PSP statement reconciliation | nightly + on demand |
| Advance eligibility recompute | nightly |
| eTIMS invoice submission and retry | hourly |
| Audit chain anchor (sign daily head hash) | daily |
| Data retention purge | daily |

### B17.3 Order state machine

```
pending ──pay full──▶ paid ──refund──▶ refunded
   │                    ▲
   │ deposit (LPP)      │ balance cleared
   ▼                    │
reserved ─▶ partially_paid ─(deadline + grace)─▶ cancelled (refund − fee | credit)
   │
   └─(hold expired, no payment)─▶ expired
```

## B18. API contracts (api.vuka.ke, versioned `/v1`)

| Method & path | Auth | Purpose |
|---|---|---|
| `POST /v1/holds` | session + bot challenge | Create a hold (GA qty or seat ids) |
| `DELETE /v1/holds/:id` | session | Release |
| `POST /v1/orders` | session | Create an order from a hold (plan: full, lpp, chama) |
| `POST /v1/orders/:ref/payments` | session or phone match | Initiate STK/Airtel/card. Returns `attempt_id` |
| `GET /v1/orders/:ref` | phone OTP or URL token | Status, balance, tickets |
| `POST /v1/orders/:ref/claim-payment` | phone match + rate limit | "I paid": submit M-Pesa code |
| `POST /v1/chama/:token/shares/:id/pay` | link token | Pay a share |
| `POST /v1/tickets/:id/install` | URL token | Register device `kpub`, get cert (Type R) |
| `POST /v1/tickets/:id/transfer` | holder OTP | Transfer |
| `POST /v1/tickets/:id/upgrade` | holder OTP | Upgrade quote and initiate |
| `GET /v1/verify/:human_code` | public, rate-limited | Genuine yes/no, event name only |
| `POST /v1/webhooks/{rail}` | rail-specific verification | Payment events → `webhook_events` → `confirm_payment` |
| `POST /v1/webhooks/whatsapp` | Meta signature (X-Hub-Signature-256) | Bot messages |
| `POST /v1/ussd` | aggregator IP allowlist + shared secret param | USSD session |
| `GET /v1/gate/bundle` | device signature | Event bundle |
| `POST /v1/gate/sync` | device signature | Scans up, deltas down |
| `POST /v1/gate/scan` | device signature | Online scan |
| `POST /v1/gate/sales` | device signature + staff PIN session | Gate-sale STK |

All mutating endpoints accept `Idempotency-Key`. Errors use RFC 9457 problem+json.

## B19. Security, privacy and compliance controls

- **Secrets:** a cloud secret manager. No secrets in client bundles. Separate prod and staging PSP credentials.
- **Encryption:** TLS everywhere. PII envelope-encrypted at the application layer. Blind indexes for lookup. Backups encrypted.
- **Access:** SSO with 2FA for staff. Least-privilege RLS. Break-glass access is logged into the hash chain.
- **AppSec:** OWASP ASVS L2 target, dependency scanning, CSP, SRI for third-party scripts (ideally none on checkout), and a pen test before the first major on-sale.
- **Fraud:** velocity limits, device fingerprint (privacy-respecting, disclosed), and risk rules on organizers and events.
- **Privacy:** DPIA, ROPA (record of processing), retention schedule, DSAR tooling, and a breach runbook (ODPC within 72h).
- **Compliance artifacts:** ODPC registration certificate, PSP contract (with trust-account clause), eTIMS integration evidence, and the organizer agreement.

## B20. Performance budgets and device targets

| Budget | Target |
|---|---|
| Reference device | Entry Android (2 GB RAM, Chrome), 3G/"slow 4G" throttled |
| Event page (GA) first load | ≤ 150 KB JS (compressed), LCP ≤ 2.5s on slow 4G |
| Event page total transfer (no 3D) | ≤ 400 KB including banner (AVIF/WebP, responsive) |
| 2D seat map | ≤ 150 KB, interactive ≤ 1s after load |
| 3D venue (opt-in) | ≤ 800 KB GLB + lazy three.js chunk; never on Save-Data |
| Hold creation API | p95 ≤ 150 ms |
| STK initiation API | p95 ≤ 1.5 s (PSP-bound) |
| Payment confirmed → ticket on WhatsApp | p95 ≤ 20 s |
| Gate scan decision (offline) | ≤ 100 ms after decode |
| On-sale capacity | 2,000 checkout starts/min sustained; waiting room above that |

PWA: offline shell, installed tickets available offline. Fonts: system stack or a single self-hosted variable font. No third-party trackers on checkout.

## B21. Observability, SRE and incident response

- **Golden signals per rail:** STK initiation success %, callback latency, confirmation %, unmatched payments.
- **Alerts:** confirmation rate drop > 10% in 5 min, webhook error spike, outbox backlog > 1 min, gate sync failures, ledger imbalance (any non-zero is a page).
- **Event-night war room:** a live dashboard per event (sales, gate flow, deny reasons, device health) and an on-call rota covering on-sales and event nights.
- **Status page** and pre-written WhatsApp broadcast templates for incidents ("M-Pesa delays — your payment is safe").
- **Runbooks:** PSP outage → failover. Safaricom outage → queue and retry, extend holds. Gate offline → partition mode. Mass cancellation → batch refunds.

## B22. Environment variables and repo structure

```bash
# App
NEXT_PUBLIC_ROOT_DOMAIN=vuka.ke            # dev: localhost:3000 (admin.localhost, gate.localhost)
NEXT_PUBLIC_DEFAULT_LOCALE=en              # en | sw
# Database
NEXT_PUBLIC_SUPABASE_URL= ; NEXT_PUBLIC_SUPABASE_ANON_KEY= ; SUPABASE_SERVICE_ROLE_KEY=   # server-only
# Crypto (references to KMS/secret manager, not raw keys, in production)
PII_KMS_KEY_ID= ; PII_BLIND_INDEX_KEY_ID= ; EVENT_SIGNING_KMS_KEY_RING= ; AUDIT_ANCHOR_KEY_ID=
# Payments
PAYMENT_PRIMARY_RAIL=psp_intasend ; PAYMENT_SECONDARY_RAIL=psp_paystack
PSP_*_PUBLIC_KEY= ; PSP_*_SECRET_KEY= ; PSP_*_WEBHOOK_SECRET=
MPESA_PAYBILL_SHORTCODE=                   # displayed for manual C2B fallback
DARAJA_* (phase 3 direct rail only)
# Messaging
WHATSAPP_CLOUD_TOKEN= ; WHATSAPP_PHONE_NUMBER_ID= ; WHATSAPP_APP_SECRET=
AT_API_KEY= ; AT_USERNAME= ; AT_SENDER_ID=VUKA ; AT_USSD_CODE=
EMAIL_PROVIDER_API_KEY=
# Tax
ETIMS_MODE=oscu|vscu|provider ; ETIMS_*=
# Storage/CDN
ASSET_CDN_URL=
# Ops
SENTRY_DSN= ; TURNSTILE_SITE_KEY= ; TURNSTILE_SECRET_KEY=
```

```
/apps
  /web                      # Next.js 16: (consumer) (organizer) (gate) route groups, proxy.ts host routing
  /payments                 # isolated webhook + rail adapters deployment
  /workers                  # outbox consumers, reconciliation, eTIMS, reminders
/packages
  /db                       # SQL migrations, RLS policies, RPCs, seed (Nyayo, Kasarani, Uhuru Gardens, Carnivore, Talanta)
  /crypto                   # envelope encryption, blind index, credential signing/verification (shared with gate)
  /rails                    # PaymentRail implementations + contract tests
  /spatial                  # spatial JSON schema, SVG generator, R3F viewer (lazy)
  /i18n                     # en, sw message catalogs
  /ui                       # design system
/tests
  /load  /contract  /e2e  /gate-chaos
```

---

# PART C — DELIVERY PLAN

## C1. Phased roadmap

> **Superseded by D8** (football and stadium sequencing). Kept for reference.

Each phase ends with **acceptance criteria**. Durations assume a team of 3–4 engineers, 1 product/design and 1 ops/partnerships lead. Partnership lead times (PSP onboarding, WhatsApp verification, sender ID, ODPC) **start in week 1 in parallel**.

### Phase 0 — Foundations (weeks 0–3)

- Company, KRA PIN, bank account. PSP onboarding (primary + secondary). Meta Business verification. Sender ID application. ODPC registration. Trademark filing. Legal docs drafted.
- Repo, CI/CD, environments, secret manager, Sentry, schema v1, RLS, ledger, audit chain.
- **Accept:** a sandbox STK round-trip creates a balanced ledger transaction. RLS test suite passes. Audit chain verifies.

### Phase 1 — MVP "Pay → Deliver → Scan → Settle" (weeks 4–11)

- GA and table tiers, price phases, add-ons (parking only), promo codes.
- Event page (2D-only), all-in pricing, M-Pesa STK via PSP, Airtel, card. Manual Paybill fallback. "I paid" claim flow. Reconciliation job.
- WhatsApp + SMS + email delivery with Type S and Type C credentials.
- Gate PWA: enrolment, PIN, online scan, offline with partitioning, gate sales, live head count.
- Organizer console (mobile): event wizard, orders, comps, promoters, basic payouts (post-event settlement), statements.
- Platform console: KYC review, event review, refunds.
- English and Kiswahili.
- **Accept:** a pilot of 3–5 real events (500–5,000 attendees). 0 unreconciled payments after 24h. Payment→ticket p95 ≤ 20s. Gate ≥ 30 scans/min/lane. 0 duplicate admits in a chaos test (devices offline). Settlement statements accepted by organizers' accountants.

### Phase 2 — Kenyan differentiators (weeks 12–19)

- **Lipa Pole Pole** (v2 rules), **Chama Split-Pay**, Type R rotating credentials + PWA install, transfers.
- **USSD** (shared code), event short codes.
- **Payout advances** with risk scoring. Payee-change controls.
- Campaigns with consent management. eTIMS invoices for platform fees.
- Waiting room plus bot protection for on-sales.
- Gate local mesh sync.
- **Accept:** LPP completion ≥ 70%. Chama completion ≥ 70%. USSD completion ≥ 60%. Advance default rate is 0 on the pilot cohort. A load test sustains 2,000 checkouts/min.

### Phase 3 — Reserved seating and venue experience (weeks 20–29)

- Reserved seats with 2D SVG maps generated from spatial JSON. Best-available. Accessible seats.
- 3D "Explore venue" (lazy, capability-gated) for 2–3 flagship venues with operator consent. Seat POV.
- PartyPlus+ upgrades. Official resale marketplace with price cap.
- Venue Studio (2D first). Google Wallet passes.
- Optional direct Daraja rail for cost reduction at scale.
- **Accept:** reserved-seat flagship event (≥ 20k) sold with no double-sold seats. 3D opt-in rate and upgrade conversion measured. Resale share of secondary market tracked.

### Phase 4 — Scale and expansion (weeks 30+)

- Merch and vendor marketplace with venue pickup. Organizer public API and webhooks. Embeddable checkout widget for organizer websites.
- Regional rails (Uganda MTN/Airtel, Tanzania M-Pesa/Tigo) for the AFCON 2027 corridor **⚠ VERIFY** licensing per country.
- Data products for organizers (audience insights, privacy-preserving and aggregated).

### Cut or deferred indefinitely

WebXR AR, stored-value wallet, Apple Wallet (until iOS share justifies it), NFT or blockchain tickets, bulk email-first marketing.

## C2. Go-to-market plan

1. **Beachhead:** Nairobi mid-size concerts, comedy and campus events (1,000–10,000 pax). Then Mombasa and Kisumu. Then football clubs (FKF Premier League) via their gate pain.
2. **Wedge offer to organizers:** "Zero setup cost, gate system included, ushers trained by us for your first event, advances after your second event."
3. **Event-night presence:** Vuka ops staff on site for the first 10–20 events. Gate experience is the strongest word-of-mouth driver among organizers.
4. **Promoter and influencer network:** affiliate codes with transparent, fast commission payouts.
5. **Free events:** free RSVP tool for churches, campuses and community events, to collect organizer accounts.
6. **Trust marketing:** "Verified Event" badge, the anti-scam message, and public stats ("X tickets, 0 fakes").
7. **Partnerships:** venues (bundled gate system), radio (event short codes for USSD), PSP co-marketing, campus student associations.

## C3. Unit economics and pricing (model to validate)

Illustrative per paid ticket. **⚠ VERIFY every cost line** with current provider quotes.

| Line (KES 1,000 ticket) | Estimate |
|---|---|
| Platform fee 5% | 50.00 |
| Less: PSP/M-Pesa collection cost (assume ~1.5–3%) | (15–30) |
| Less: WhatsApp utility template (1–2 msgs) | (1–3) |
| Less: SMS fallback (≈30% of buyers × 1–2 SMS) | (0.5–1) |
| Less: VAT on fee (if inclusive) | (6.90) |
| **Contribution** | **≈ 9–27** |

**Implications:**

- 5% flat is thin on cheap tickets if Vuka absorbs processing costs. Use **"5% + processing passed to buyer"**, or **a flat minimum fee per ticket** (for example KES 30) for tickets above a price floor.
- Higher-margin revenue lines: resale fees, upgrade fees, Lipa Pole Pole convenience fee (a flat booking fee, **not interest**), advance service fee (structure carefully. If it looks like interest on credit, it may fall under CBK digital-credit rules **⚠ VERIFY**), gate system rental for non-Vuka events, and SMS bundles for campaigns.
- Track **cost per delivered ticket** and **cost per scan** as core metrics.

## C4. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Operating as an unlicensed PSP or e-money issuer | Med | Severe | Agency model via licensed PSP, trust account, legal opinion before launch |
| Payment confirmation failures during on-sale | High | High | Multi-rail failover, STK query, C2B fallback, "I paid" flow, reconciliation |
| Gate failure or duplicates at a flagship event | Med | Severe | Partitioning, mesh sync, chaos tests, on-site ops, paper fallback list |
| Organizer fraud (fake event, takes advance) | Med | High | KYC, permits, risk-scored advances, reserves |
| ODPC complaint (marketing or data) | Med | Med | Consent model, DPIA, minimisation, opt-out |
| Tax non-compliance (eTIMS, VAT, WHT) | Med | High | Tax agent, automated invoices, statements |
| Low-end device performance kills conversion | High | High | 2D-first, budgets enforced in CI (Lighthouse on a throttled profile) |
| Venue or official-tournament lock-out | Med | Med | Target fan zones and side events. External-rail gate-only mode |
| Provider dependency (Meta pricing, PSP fees) | Med | Med | Channel mix, cost monitoring, fallback channels |
| Brand or trademark conflict for "Vuka" | Low–Med | Med | KIPI search before spending on brand |

## C5. Pre-launch checklist

- [ ] Kenyan entity, KRA PIN, VAT status decided, bank account
- [ ] PSP contracts (primary and secondary) with split settlement and trust-account terms; production credentials
- [ ] Legal opinion on agency model, Lipa Pole Pole terms and advances
- [ ] ODPC registration; DPIA; privacy notice in English and Kiswahili; ROPA; retention schedule; breach runbook
- [ ] Organizer agreement, buyer ToS, refund policy, resale policy
- [ ] eTIMS integration path live for platform-fee invoices
- [ ] WhatsApp templates approved; SMS sender ID live; USSD code (phase 2)
- [ ] Trademark filed; domains secured
- [ ] Load test (on-sale), gate chaos test, pen test, accessibility audit
- [ ] Support rota, status page, incident templates
- [ ] Pilot organizers signed with on-site ops plan

## C6. KPIs

| Area | KPI | Target (6 months post-MVP) |
|---|---|---|
| Conversion | Checkout start → paid | ≥ 35% |
| Payments | STK success (prompt → confirmed) | ≥ 80% |
| Reliability | Payments without ticket after 10 min | < 0.1% |
| Delivery | Paid → ticket delivered p95 | ≤ 20 s |
| Gate | Scans/min/lane; duplicate admits | ≥ 30; 0 |
| Organizer | Repeat organizers (2+ events) | ≥ 50% |
| Organizer | Time to first payout after event | ≤ 48 h |
| LPP/Chama | Completion rate | ≥ 70% |
| Support | Median resolution time | ≤ 10 min (event nights) |
| Economics | Contribution margin per ticket | ≥ KES 15 at KES 1,000 average |

---

# PART D — FOOTBALL AND STADIUM FOCUS (REVISION 2)

> Confirmed market focus: **football matches and stadium functions**. This part overrides Parts A–C wherever they conflict. Facts marked **⚠ VERIFY** (capacities, venue status, fees, federation and CAF rules) must be confirmed with the venue operator, the federation or counsel.

## D1. The football and stadium market: what is different

| Factor | Implication for Vuka |
|---|---|
| **Low terrace prices** (domestic league terraces are typically a few hundred shillings **⚠ VERIFY**) | A % fee on a KES 200–500 ticket cannot cover M-Pesa, SMS and support costs. You need **flat per-ticket fees and/or B2B pricing to clubs and venues** (D7). |
| **Demand is spiky** | Most league fixtures draw modest crowds. **Derbies** (for example Gor Mahia vs AFC Leopards, "Mashemeji"), **Harambee Stars** qualifiers, continental club fixtures and big stadium concerts bring huge spikes and crush risk. The system must be built for the peak: waiting room, flash-sale inventory, gate throughput. |
| **Matchday walk-up culture** | Many fans decide on the day and historically paid cash at the gate, which leaks revenue. **Gate sales and pre-gate QR posters ("scan → pay → enter")** are core, not optional. |
| **Gate integrity is the real pain** | Gate crashing, fake tickets, steward collusion and cash leakage. Kenya's recent hosting of CAF competitions saw **gate-security breaches at Kasarani that drew CAF sanctions and warnings** **⚠ VERIFY** details. Organizers and the government now care a great deal about controlled access. **This is Vuka's strongest pitch.** |
| **Segregation and safety** | Home and away fans must be separated. Section capacities are licensed. Real-time occupancy matters for safety officers. 3D and 2D section maps are **operational tools**, not just sales tools. |
| **Few, powerful buyers** | Sports Kenya (national stadiums), county governments (county stadiums), FKF and league bodies, top clubs, promoters who hire stadiums, and CAF for official tournament matches. Sales are **B2B and relationship-led**. |
| **Government payment rails** | Government-owned venues and government-organised events may require collection via **eCitizen** or other official channels **⚠ VERIFY**. Vuka must support a **"gate-and-credential only" mode** where payment happens elsewhere and Vuka imports the paid list and runs access control. |
| **Stadium functions beyond football** | Rugby (for example Safari Sevens), athletics (for example Kip Keino Classic at Nyayo **⚠ VERIFY**), big stadium concerts, crusades and prayer days, national-day celebrations (often free but access-controlled), graduations, political and corporate rallies. Many are **free but ticketed for capacity and security**. Vuka should support **free accreditation at stadium scale**. |
| **AFCON 2027 window** | Stadium upgrades (Kasarani, Nyayo, new Talanta Stadium **⚠ VERIFY** status), plus the national push to prove Kenya can run safe stadiums. Official match ticketing belongs to CAF's provider. The opportunity is: **warm-up friendlies, the league, fan zones, stadium concerts, and becoming the reference access-control system for Kenyan venues before and after the tournament.** |

### Target venues (seed and pilot list)

| Tier | Venues | Notes |
|---|---|---|
| National (Sports Kenya) | Moi International Sports Centre **Kasarani**, **Nyayo** National Stadium, **Talanta** Stadium (new) | Flagship 3D models. Confirm current capacities and stand names with the operator **⚠ VERIFY** |
| Military / institutional | **Ulinzi** Sports Complex | Access constraints; confirm permissions |
| County stadiums | Kenyatta Stadium Machakos, Kipchoge Keino Eldoret, Bukhungu Kakamega, Jomo Kenyatta Kisumu (Mamboleo) / Moi Stadium Kisumu, Mombasa (Mombasa Municipal), Afraha Nakuru **⚠ VERIFY** names and status | Host league matches. Cheaper procedural 3D (D3.4) |
| Event grounds | Uhuru Gardens, Carnivore grounds, Ngong Racecourse | GA and concert layouts using the `Center_*` and pitch-floor zones |

## D2. Stadium event types and inventory model

### D2.1 Event templates

| Template | Typical layout | Inventory | Special rules |
|---|---|---|---|
| **League match** | Terraces GA + main stand reserved/semi-reserved + VIP | GA counters per stand + reserved rows in VIP | Low price; gate sales on; away allocation optional |
| **Derby / high-risk match** | Strict home/away segregation, buffer zones | Per-stand caps; **away stand sold only via the away club's allocation link** | Per-phone cap (for example 4), named tickets optional, transfer cut-off 24h, no gate sales once a stand is near capacity |
| **National team / continental match** | Full stadium, hospitality, press, accreditation | Reserved seating across all stands | Federation/CAF accreditation zones; ID-linked tickets if mandated |
| **Stadium concert** | Pitch becomes standing floor (Golden Circle, Floor GA) + stands | `Floor_*` zones GA + stands reserved/GA + tables in VVIP | Stage swaps via `Center_EndStage` / `Center_360Stage`; obstructed-view seats flagged |
| **Rugby/athletics meeting** | Multi-day passes | Day passes + weekend passes | `admissions_allowed` > 1, per-day windows |
| **Function (crusade, national day, graduation)** | Free accreditation or invitation | Free RSVP with capacity per stand | Bulk issue to institutions (churches, schools, ministries) with group codes |

### D2.2 Mesh contract additions (extends the original naming contract)

- Pitch zones for concerts and functions: `Floor_GoldenCircle`, `Floor_GA_A`, `Floor_GA_B`, `Floor_Accessible`.
- Segregation: `Buffer_*` meshes (never sellable). `Sec_Away_*` sections, flagged `allocation: "away"`.
- Hospitality: `Box_01..Box_N` (corporate boxes) and `Lounge_*`.
- Operations (admin view only): `Turnstile_Bank_*`, `Gate_N`, `Exit_*`, `Medical_*`, `Police_Post_*`, `Muster_*`.
- Sponsor inventory: `Board_LED_*`, `Banner_*` (see D3.5).
- Each section gets `licensed_capacity`, `allocation` (`home` | `away` | `neutral` | `hospitality` | `media` | `closed`) and `nearest_gates`.

### D2.3 Tier presets for football (organizer can edit)

| Preset | Example |
|---|---|
| Terrace (GA) | Per stand, cheapest |
| Main Stand / Covered | Semi-reserved (block, not seat) or reserved |
| VIP | Reserved seat, covered, food voucher add-on |
| VVIP / Hospitality | Reserved, lounge access zone, parking add-on, meal |
| Corporate Box | `table` booking mode (bundle 8–20), invoice/PO checkout |
| Student / Child / Women's day | Discount tiers with **gate verification flag** (show student ID at the turnstile) |
| Away allocation | Separate tier, link-only, sold by the away club |
| Season ticket | See D5 |

## D3. 3D strategy for stadiums (revised)

### D3.1 Principle

**3D for choosing a section, 2D for choosing a seat, zero WebGL for buying a terrace ticket.** That keeps 3D as the signature experience without costing terrace sales on low-end phones.

### D3.2 Buyer flow on vuka.ke/e/[slug]

1. **Instant shell (no 3D):** match card (teams, crests, kickoff, venue), tier list with prices and "left" badges, big **"Quick Buy Terrace"** button. Usable within 2.5s on slow 4G.
2. **Progressive 3D load (top 55% viewport, as in the original spec):** after first paint, if the device passes the capability check (WebGL2, `navigator.deviceMemory ≥ 3`, no Save-Data, effective connection not 2G or slow 3G), stream the stadium GLB. Until it loads, the same area shows the **2D SVG stadium** (generated from the same spatial JSON), so the layout never jumps.
3. **3D section picker:** sections coloured by tier and **live availability** (green, amber, red, grey for closed or away). Tap a section to fly the camera there and open the drawer for that section.
4. **Seat POV preview** ("View from your seat") for reserved sections. This is the key conversion tool for VIP, VVIP and boxes.
5. **2D seat grid** in the bottom drawer (vaul) for picking exact seats, with "Best available" as the default.
6. Checkout as normal (M-Pesa STK first).

Low-end devices get the same flow with the 2D SVG stadium, and section taps behave identically. Keep the user-facing **[3D | 2D] toggle** from the original spec.

### D3.3 Asset budgets (stadium-specific)

| Asset | Budget |
|---|---|
| Flagship stadium GLB (Kasarani, Nyayo, Talanta) | ≤ 1.2 MB (Draco/Meshopt + KTX2), ≤ 15k triangles, baked AO (original spec values were right for stadiums; tighten where possible) |
| Concert overlay (stage, floor zones) | ≤ 150 KB separate GLB, swapped in by `active_centerpiece` |
| three.js + R3F chunk | Lazy, split, cached by service worker after first visit |
| 2D SVG stadium | ≤ 80 KB, generated server-side from spatial JSON |
| POV renders | Pre-rendered **WebP stills per section** (≈ 30–60 KB each) as fallback for non-3D devices, so low-end buyers still get "view from seat" |

### D3.4 Procedural stadiums for county venues

Modelling every county stadium in Blender is expensive. Build a **parametric stadium generator** (the original spec's `ProceduralStadium.tsx`, extended). The inputs are pitch dimensions, stand list (side, rows, rake, roof yes/no, capacity) and gate positions. It outputs a lightweight mesh plus the 2D SVG. Onboarding a new county stadium takes **hours, not weeks**. Hand-model only flagship venues.

### D3.5 Where 3D makes money (justifies the investment)

1. **Hospitality and VIP conversion:** seat POV, box previews, upgrade upsell (PartyPlus+ moves to **Phase 1** for stadiums).
2. **Ops heatmap (admin.vuka.ke):** live 3D occupancy per section from scan events, turnstile bank flow rates, capacity alerts. This is what you sell to **Sports Kenya, county governments, police and safety officers**.
3. **Sponsor inventory:** pitch-side boards and banners in the 3D model can show **sponsor creative per event** (rotated in through `spatial_overrides_json`). This is a sellable sponsorship asset that pays for 3D modelling.
4. **Concert layouts:** promoters hiring stadiums can see stage placement, obstructed views and floor capacity before pricing (Venue Studio).
5. **Safety planning:** exits, muster points and segregation buffers shown in 3D for briefing stewards and police (admin view only, never public).

## D4. Matchday operations: gates, turnstiles, segregation, stewarding

### D4.1 Turnstile integration (new, critical for stadiums)

- Stadiums with **electronic turnstiles** (installed or planned at national stadiums **⚠ VERIFY** model and vendor): integrate through the turnstile vendor's **access-control controller API**, or install a **Vuka Gate Edge box** (a small Linux mini-PC per turnstile bank on the local network) that:
  - holds the event public key, revocation list and check-in state (no secrets, per B9);
  - verifies QR payloads from the turnstile's barcode reader and opens the turnstile within 300 ms;
  - syncs scan state between banks over the LAN in near real time (avoids offline duplicates) and uploads to the cloud when online.
- Turnstile readers may not handle **rotating QR**. Make sure Type S (static signed) QR payloads fit reader density limits, and keep rotating QR for handheld-scanner lanes. Test with the actual readers.
- Stadiums **without** turnstiles: handheld scanner lanes (B10) with **one-way barrier queues**. Recommend **ruggedised Android scanners** (built-in 2D imager) for high-volume gates instead of usher phone cameras.

### D4.2 Segregation enforcement

- Each ticket's certificate carries `zones` and `entry_gate_ids` (B9). Away tickets are valid **only at away gates**. Scanning at a home gate gives a red **"WRONG GATE → Gate 12"** with a directional hint.
- Sales rules: the away allocation is sold only through the away club's link or code. Per-phone caps apply across tiers. Buying in both home and away sections from one phone is flagged.
- Buffer sections are never sellable.

### D4.3 Matchday sales

- **Pre-gate "Scan to Buy" posters** around the stadium approach: a QR code to the event page and a USSD short code. Fans buy in the queue and enter with an SMS or WhatsApp ticket. This replaces cash at the gate.
- **Usher-assisted gate sales** (B10.3) at designated sales windows, **not at turnstiles** (keeps entry lanes moving).
- **Stand sell-out:** automatically closes online and gate sales for that stand at `licensed_capacity − safety margin`.
- **Sales cut-off:** configurable (for example kickoff + 30 min).

### D4.4 Stewarding and command centre

- **Stadium Control view** (admin.vuka.ke/control): 3D/2D heatmap of occupancy per section, ingress rate per gate, denied scans by reason (duplicate, wrong gate, revoked, fake signature), device health, and alerts at 80%, 90% and 100% of licensed capacity.
- **Steward roles:** gate supervisor, steward, safety officer (read-only control view), police liaison (read-only).
- **Incident log** (hash-chained audit): gate closure, override admissions, ejections, medical calls. Exportable for the post-match safety report.
- **Post-match report** automatically generated: attendance by section, revenue, denied scans, overrides, incidents. This is what Sports Kenya, the federation or CAF commissioners ask for.

### D4.5 Postponements and sanctions (common in football)

- **Fixture changes:** kickoff time or date changes are pushed to all ticket holders via WhatsApp/SMS. Tickets carry over automatically. A refund window opens.
- **Behind-closed-doors sanctions or abandoned matches:** one-click mass refund, or carry-over policy per organizer settings.
- **Venue change:** re-map tiers to the new venue's sections, using an assisted mapping tool, and reissue credentials.

## D5. Clubs, season tickets and memberships

Clubs are recurring customers with recurring fans. This is the **retention engine**.

- **Club workspace:** a club is an organization with fixtures auto-created from the season schedule (import CSV, or the league fixture list if available).
- **Season tickets:** one purchase grants a credential valid for all home fixtures in a named seat or stand. **Lipa Pole Pole is ideal here** (pay over 2–3 months before the season). Unused match seats can be **released for resale** with credit back to the holder (B14), which fills the stadium and rewards loyalty.
- **Membership cards (digital):** paid membership (annual) unlocks member pricing, priority windows for derbies, and voting or AGM eligibility if the club uses it. Delivered as a credential in the PWA and as an SMS code.
- **Priority sale windows:** members first (48h), then season-ticket holders' guests, then general sale. This fairly allocates scarce derby tickets and drives membership revenue.
- **Club CRM (consented):** attendance history, member segments, and fan-communication tools that respect DPA consent rules (A4.3).
- **Merch pickup at the stadium** (original spec's merch module): club shop pre-orders collected at `Booth_Merch_*`. Moves to Phase 2 for clubs.

## D6. Safety, security and regulatory requirements for sport

| Area | Requirement | Product response |
|---|---|---|
| Capacity | Never exceed licensed or safe capacity per section | Per-section hard caps in the hold RPC (including comps and accreditation) |
| Segregation | Separate home and away fans; buffer zones | D4.2 |
| Accreditation | Media, officials, stewards, police, vendors, VIPs need zone-scoped passes | Accreditation module: bulk import, photo upload optional, zone matrix, printable badges with signed QR |
| Named / ID-linked tickets | May be required for high-risk or CAF matches **⚠ VERIFY** current CAF and federation regulations | Per-event toggle: name required; optional ID last-4 or full ID (encrypted, blind-indexed, auto-purged after the event); spot checks at the gate |
| Banned fans | Clubs, federation or courts may ban individuals **⚠ VERIFY** legal basis | Ban list by phone or ID blind index, blocking purchase. Strict governance: only the federation or club with legal basis, audit-logged, with an appeal process and a DPIA entry |
| Police and county permits | Public events need notification and permits | Required uploads before an event can go on sale (B15) |
| Data protection | Scan telemetry is personal data when linked to buyers | Aggregate for heatmaps; link to individuals only for investigations; retention limits |
| Official tournaments | CAF/FIFA control ticketing for their competitions | Out of scope as seller; offer **access-control-only mode** to venue operators if invited |

## D7. Football unit economics and B2B pricing

### D7.1 Why a % fee alone fails for football

A KES 300 terrace ticket at 5% gives a KES 15 fee. M-Pesa collection, an SMS or WhatsApp delivery and a support share can cost about the same or more **⚠ VERIFY** current rates. Terrace volume at a percentage fee loses money.

### D7.2 Recommended pricing model

| Revenue line | Model (to validate) |
|---|---|
| **Buyer booking fee** | **Flat** per ticket: for example KES 20 on terraces, KES 50 on VIP; capped %. Shown all-in |
| **Organizer % fee** | 3–5% on tickets ≥ KES 1,000 (VIP, VVIP, hospitality) |
| **Venue / club SaaS** | Monthly or season licence for the gate system, Stadium Control and accreditation (per stadium or per club), including hardware rental |
| **Gate-only mode** | Per-scan fee (for example KES 2–5 per admission) when payment runs on eCitizen or another rail |
| **Hardware** | Rent ruggedised scanners and Gate Edge boxes per matchday or season |
| **Sponsorship** | 3D sponsor boards and banners, rev share with venue or club |
| **Hospitality** | Higher % on boxes and VVIP (high value, low volume) |
| **Season tickets / memberships** | % fee + Lipa Pole Pole convenience fee (flat, not interest) |
| **Resale** | Fee split on official resale |

### D7.3 Illustrative matchday (derby, 25,000 attendance, ⚠ all figures hypothetical)

| Line | Assumption | KES |
|---|---|---|
| Terrace 20,000 × flat fee 20 | Buyer fee | 400,000 |
| VIP/VVIP 4,500 × avg 1,500 × 5% + flat 50 | Fees | 562,500 |
| Boxes 20 × 50,000 × 5% | Fees | 50,000 |
| Gate system fee (per match) | Flat | 50,000 |
| **Gross platform revenue** | | **≈ 1.06M** |
| Less processing, messaging, ops staff, hardware wear | | (est. 40–55%) |

The point: football is a **volume and B2B** business, not a percentage-of-cheap-tickets business. The B2B lines (SaaS, hardware, sponsorship) smooth out the spiky match calendar.

## D8. Revised roadmap (supersedes C1)

> **Superseded by E11** (combined sport + entertainment roadmap). The stadium scope below is folded into E11.

Partnership lead times (PSP, WhatsApp, sender ID, ODPC, **Sports Kenya / club MoUs**, venue modelling consent) start in week 1.

### Phase 0 — Foundations (weeks 0–4)

As C1 Phase 0, plus: venue operator MoU for **one flagship stadium** and **one or two pilot clubs**; site surveys of gates and turnstiles; spatial JSON for the pilot stadium; turnstile vendor contact.

### Phase 1 — "Stadium MVP" (weeks 5–14)

- Football event templates; GA stands + reserved VIP; away allocation; per-stand caps; price phases.
- **Event page: instant shell + 2D SVG stadium + 3D section picker (capability-gated) + seat POV stills.** Flagship GLB for the pilot stadium.
- M-Pesa STK via PSP, Airtel, card; reconciliation; "I paid" flow; **gate sales + pre-gate Scan-to-Buy posters + USSD (shared code)**. USSD moves here because football fans need it.
- WhatsApp/SMS delivery; Type S and C credentials; segregation-aware gate rules.
- Gate PWA on ruggedised scanners; enrolment; offline partitioning; **Stadium Control view (2D heatmap)**.
- Organizer and club console (mobile): fixtures, tiers, comps, accreditation (basic), post-match report.
- **Accept:** 3 pilot league matches + 1 high-attendance fixture. 0 double-sold seats. 0 duplicate admits. Gate ≥ 30 scans/min/lane (handheld). Payment→ticket p95 ≤ 20s. 3D loads on ≥ 60% of visiting devices without hurting conversion (A/B against 2D-only).

### Phase 2 — "Matchday at scale" (weeks 15–24)

- **Turnstile integration / Gate Edge boxes** at the flagship stadium; LAN mesh sync.
- **3D Stadium Control heatmap**; incident log; capacity alerts.
- Type R rotating credentials and transfers with derby cut-offs; named-ticket toggle.
- **Season tickets + memberships + priority windows**; Lipa Pole Pole for season tickets; Chama for groups.
- **PartyPlus+ upgrades** (3D POV upsell); hospitality boxes with invoice checkout.
- Waiting room + bot protection for derbies; load test at 5,000 checkouts/min.
- **Procedural stadium generator** for county venues; onboard 3–5 county stadiums.
- **Accept:** a full-stadium derby or national-team fixture run end-to-end. Post-match safety report accepted by the venue operator. Season-ticket Lipa Pole Pole completion ≥ 70%.

### Phase 3 — "Stadium platform" (weeks 25–36)

- Concert layouts (floor zones, stage swaps) and Venue Studio for promoters hiring stadiums.
- 3D sponsor inventory management; official resale (season-ticket seat release); merch pickup.
- Accreditation v2 (photo badges, zone matrix for CAF-style events); gate-only mode for external payment rails.
- Payout advances for clubs and promoters with risk scoring; eTIMS automation.
- **Accept:** a stadium concert and a multi-day rugby or athletics meeting delivered. First sponsor-board revenue. 10+ venues live.

### Phase 4 — AFCON 2027 window and region (weeks 37+)

- Fan zones and watch parties at scale; stadium ops toolkit offered to venues; regional rails (Uganda, Tanzania) **⚠ VERIFY** licensing; public organizer API.

## D9. Revised go-to-market (supersedes C2)

> **Superseded by E12** for overall sequencing. The sport playbook below remains the sport track of E12.

1. **Lead with gate integrity, not 3D.** The pitch to Sports Kenya, county sports departments and clubs: *"We stop gate leakage and fake tickets, give you live head counts and a post-match safety report, and your fans buy on M-Pesa or USSD in seconds."* Then show the 3D Stadium Control and seat POV. That's the "wow" that closes.
2. **Pilot with one big club.** Two big Nairobi clubs (for example Gor Mahia and AFC Leopards) have the largest fan bases and the derby. One club partnership plus one stadium MoU is the beachhead **⚠ VERIFY** existing ticketing contracts.
3. **Prove it on a derby.** One well-run derby (no gate crash, live heatmap, accurate revenue report) is a reference case for the whole market.
4. **Offer revenue guarantees or transparency.** Clubs historically lose gate revenue to leakage. Offer a **real-time revenue dashboard shared with club officials and the league** and same-week settlement.
5. **Fan adoption on matchday:** street teams with posters and USSD codes at the stadium approach, M-Pesa-only messaging in Kiswahili and Sheng, radio and fan-group WhatsApp promotion, club captains and influencers.
6. **County expansion:** procedural stadiums plus a county-government package (gate system for all county stadium events, including national-day celebrations and crusades).
7. **Concert promoters hiring stadiums:** 3D layout and pricing tools plus proven stadium gate operations.
8. **Federation and league relationship:** position Vuka as the access-control standard for top-flight matches. Comply with any league ticketing guidelines.

## D10. Football-specific risks and KPIs

### Risks (additions to C4)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Gate crash or crush at a high-risk match | Med | Severe (safety) | Capacity caps, segregation, Stadium Control alerts, police liaison, sales cut-offs; Vuka never overrides safety officer decisions |
| Turnstile vendor won't integrate | Med | High | Gate Edge box with reader passthrough; handheld lanes fallback |
| Government venue requires eCitizen payment | Med | High | Gate-only mode with per-scan pricing |
| Existing ticketing contracts with clubs or venues | Med | Med | Target contract renewals; offer gate-only mode alongside the incumbent |
| Low per-ticket margin on terraces | High | High | Flat buyer fee + B2B SaaS + sponsorship (D7) |
| 3D hurts terrace conversion | Med | Med | Quick Buy bypasses 3D; A/B test; 2D auto-fallback |
| Political or official pressure to issue mass comps | Med | Med | Comp quotas, audit chain, capacity caps on comps |
| Ban-list misuse or data-protection complaint | Low–Med | Med | Legal-basis check, governance, DPIA, appeals |

### KPIs (additions to C6)

| KPI | Target |
|---|---|
| Revenue leakage vs. previous season (club-reported gate revenue per attendee) | ↑ 30%+ |
| Cash share of matchday sales | ↓ below 10% |
| Ingress rate per turnstile bank | ≥ 600 fans/hour/bank **⚠ VERIFY** turnstile specs |
| Time from gates open to 90% of ticketed fans inside | Tracked and improving per match |
| Duplicate / fake / wrong-gate denials | Tracked; 0 successful duplicate admits |
| 3D load rate and 3D vs 2D conversion | 3D does not lower conversion; VIP conversion ↑ with POV |
| Season-ticket and membership renewals | ≥ 60% |
| Venues and clubs live | 1 flagship + 2 clubs (Phase 1) → 10+ venues (Phase 3) |

---

# PART E — SPORT + ENTERTAINMENT PLATFORM (REVISION 3)

> Scope: **sport and stadium events remain the anchor; entertainment is a full second pillar.** This part overrides D8 and D9 and extends everything else. Entertainment-industry facts marked **⚠ VERIFY** must be confirmed with promoters, venues, collective management organisations or counsel.

## E1. Positioning: one platform, vertical packs

**Brand promise (all verticals):** *"Vuka — stadium-grade ticketing for every live experience."* What fans and organizers trust at a 40,000-seat derby (no fakes, no leaks, fast entry, honest numbers) is exactly what a concert promoter, festival or nightclub wants.

**Architecture principle:** a **single core** (payments, ledger, signed credentials, gate system, organizer console, messaging, venue engine). **Vertical packs** are configuration plus a few modules, not separate products:

| Pack | Templates | Pack-specific modules |
|---|---|---|
| **Sport** | League match, derby, national team, multi-day meet, season ticket | Segregation, turnstiles, Stadium Control, memberships (Part D) |
| **Live Music and Festivals** | Stadium concert, grounds concert, multi-day festival, album launch, tour (multi-city) | Lineup and set times, festival map, wristband exchange, camping and shuttles, vendor stalls, presales, revenue splits |
| **Nightlife** | Weekly club night, themed party, day party, boat party | Recurring events, table reservations with minimum spend, guestlists with plus-ones, door sales |
| **Stage and Comedy** | Comedy special, theatre run, spoken word, dance | Reserved seating for small venues, multi-show runs, show-level scheduling |
| **Faith and Community** | Crusade, gospel concert, conference, prayer day | Free RSVP at scale, group or church registration, donations or offerings |
| **Expos and Shows** | Agricultural shows, car shows, trade expos, food festivals, motorsport spectator events | Day passes, exhibitor and vendor passes, parking, zone access |

The buyer sees **one Vuka app and wallet** for every event. The organizer sees **the console tuned to their pack**.

## E2. Entertainment segments and what each needs

| Segment | Typical Kenyan shape | Ticket price band **⚠ VERIFY** | Must-haves | Nice-to-haves |
|---|---|---|---|---|
| **Major concerts** (local headliners, international tours) | Stadiums, Uhuru Gardens, Carnivore, KICC grounds | Mid–high; VIP/VVIP tables | Flash-sale handling, presales, phases, tables, gate integrity, revenue splits with artist teams | 3D seat or zone POV, PPV livestream for diaspora |
| **Festivals** (music, food, culture; Nairobi and coast) | 1–3 days, multi-stage, camping at some | Mid; day and weekend passes | Wristband exchange, festival map, lineup, vendors, re-entry rules, Lipa Pole Pole | Artist follow and alerts, playlist links |
| **Nightlife** | Weekly recurring in Westlands, Kilimani, Mombasa, Kisumu, Nakuru | Low–mid cover; high table spend | Recurring events in seconds, table bookings with deposit, guestlists, door sales | Loyalty (Nth visit free), promoter tracking |
| **Comedy and theatre** | Small venues (National Theatre, cultural centres, hotels), multi-night runs | Low–mid | Reserved seating, multiple shows per event | Season subscriptions |
| **Gospel and faith** | Concerts, crusades, conferences; very large audiences | Free to low | Free RSVP at scale, group registration, offerings | Live streaming |
| **Expos, shows and motorsport** | Agricultural shows, car shows, rally spectator stages (for example WRC Safari Rally around Naivasha **⚠ VERIFY**) | Low–mid day passes | High-volume day passes, parking, exhibitor passes, multi-gate | Maps, schedules |
| **Corporate and awards** | Galas, award shows, launches | Invite / tables | Invitations, tables, accreditation, invoice payment | Seating charts |

**Priority order for entertainment:** (1) **stadium and grounds concerts** (same venues and gate kit as sport), (2) **festivals**, (3) **nightlife** (recurring weekly revenue), (4) **comedy and theatre**, (5) **faith and expos** (volume plus brand reach, often free).

## E3. Why sport + entertainment together is the right business

1. **Shared infrastructure, shared venues.** Kasarani, Nyayo, Talanta and Uhuru Gardens host both. One stadium model, one gate setup and one steward network serve football on Sunday and a concert on Saturday.
2. **Complementary calendar.** The football season roughly runs across the second half of one year into the first half of the next **⚠ VERIFY** league calendar. Entertainment peaks in **December ("Decemba" festive season)**, Easter, long weekends and public holidays, and school holidays. Revenue and staff utilisation become far smoother than with either alone.
3. **Margin mix.** Football terrace tickets are low-margin volume. Concert, festival, VIP and table tickets carry **higher average ticket value**, so a % fee works there (E10). Entertainment funds the sport build-out; sport delivers volume, trust and government relationships.
4. **Cross-sell the same fans.** A 25-year-old who buys a derby ticket also goes to concerts and clubs. One wallet, one phone number, consented recommendations.
5. **One trust story.** "Zero fakes at the derby" is the best possible marketing for a festival promoter worried about counterfeit tickets.

## E4. Entertainment features (new modules)

### E4.1 Lineups, schedules and multi-stage events

- `performers` (artist profiles: name, photo, socials, streaming links) and `sessions` (stage, start, end).
- Event page shows the **lineup and set times**. Fans can **favourite sets** for a personal schedule with reminders (WhatsApp, opt-in).
- **Set-time changes** are pushed to fans who favourited that set.
- Streaming links to the platforms popular in Kenya (for example Boomplay, Audiomack, Spotify, YouTube **⚠ VERIFY** current usage) for discovery. Link-out only; no embedded audio licensing.

### E4.2 Presales and access codes

- **Fan-club or artist presale:** unique or shared codes, per-code caps, a time window.
- **Sponsor presale:** for example a bank's or telco's customers via a code or BIN range (cards). M-Pesa equivalents through partner codes.
- **Waitlist:** sold-out events collect phone numbers. Released tickets (refunds, resale returns, production holds released) go to the waitlist first, with a timed claim link.

### E4.3 Festivals

- **Wristband exchange** (B4.1): first scan at the exchange tent issues a physical wristband (optionally with an NFC or barcode ID linked to the ticket). Re-entry rules per event (none, unlimited, N times).
- **Day and weekend passes**, camping, glamping and car-camping add-ons, **shuttle tickets** with seat inventory per departure.
- **Festival map** (E5) with stages, bars, food, toilets, medical, water points, lost and found, exits.
- **Vendor and stall management:** vendors apply, pay a **stall fee** through Vuka, get vendor passes (staff count limits) and a stall location on the map. Vendors take customer payments through **their own M-Pesa Till**. Vuka does **not** run festival "cashless" stored-value wristbands (that is e-money; see A3). Partner with a licensed provider later if required.

### E4.4 Nightlife

- **Recurring events:** "every Friday" series auto-generated weeks ahead. Edit one or all.
- **Table reservations with minimum spend:** the deposit is paid through Vuka (ticket-like credential). The venue applies the deposit against the bar bill (the venue's POS remains the source of truth for spend). Clear deposit terms (credit against spend, not refundable within X hours).
- **Guestlists:** promoters each get a guestlist quota with plus-ones, closing time (for example free before 11pm) and SMS confirmations. Door staff check the list in the gate app.
- **Door sales:** fast STK at the door (gate sales mode) and a **QR poster at the queue**.
- **Loyalty (Phase 3):** attendance-based perks (Nth visit free, skip-the-line), computed from scan history with consent.
- **Age gating:** 18+ events need an ID check at the door; the ticket shows "18+" on the gate screen.

### E4.5 Stage and comedy

- **Multi-show runs:** one production, many performances (dates and times), each with its own seat map and inventory.
- **Small-venue seat maps** built in a 2D seat-map editor (rows, curves, aisles, accessible seats) in under 30 minutes.
- **Subscriptions (Phase 3):** for example "3 shows" packs for theatre companies or comedy collectives.

### E4.6 Faith and community

- **Free RSVP at scale** (tens of thousands) with capacity per zone. Group registration by church or organisation with a leader managing names.
- **Offerings and donations:** a payment flow separate from tickets, with its own reporting. Organizer is the recipient via licensed PSP (same agency model). Check whether any charitable-fundraising rules apply **⚠ VERIFY**.
- **Bus and transport coordination:** group transport passes for church buses.

### E4.7 Livestream and pay-per-view (Phase 3–4)

- A **diaspora opportunity**: Kenyans abroad (Gulf, UK, US) pay for concerts, comedy specials and gospel events.
- Vuka sells a **stream access credential** (card + M-Pesa via family members at home). Streaming is delivered by a partner video platform (signed playback URLs, one active session per credential, geo rules if rights require).
- Requires **broadcast and performance rights clearance** by the organizer (E8).

### E4.8 Artist and promoter tools

- **Artist view (read-only):** real-time sales and gate counts for events where the artist has a door deal. This is the transparency artists want from promoters, and matches the club-revenue-transparency pitch in sport.
- **Tour mode:** one tour, many city events, shared branding, combined reporting, per-city promoters and splits.
- **Merch pre-orders** collected at the venue booth (original spec's merch module), with the artist or label as payee via splits (E6).

## E5. Venue experience for entertainment (3D, 2D and festival maps)

| Event type | Default visual | 3D? |
|---|---|---|
| Stadium concert | Stadium model with concert overlay (`Center_EndStage` / `Center_360Stage`, `Floor_*` zones) | **Yes**: same flagship GLBs as sport; seat or zone POV toward the stage; obstructed views flagged |
| Grounds concert / festival (Uhuru Gardens, Carnivore, racecourses) | **Illustrated 2D festival map** (stages, zones, facilities) | Optional: procedural ground layout for promoters' planning in Venue Studio; buyers rarely need 3D here |
| Arena / hall / theatre | 2D seat map | Phase 3 for flagship halls (for example KICC halls **⚠ VERIFY** operator consent) |
| Club / lounge | Floor plan with table positions (2D) | No; a table photo per section sells better |
| Expo / show grounds | 2D map with halls and parking | No |

**Venue Studio for promoters** (Phase 3) becomes a strong selling tool: choose stage type and position, see floor and stand capacity, sightlines and obstructed seats, then price zones by view. This extends the original spec's "stage swap and mesh-to-tier mapper" to grounds as well as stadiums.

**Festival map spec:** a vector map (SVG/GeoJSON) authored in the console. Layers: stages, food, bars, toilets, medical, water, ATMs and M-Pesa agents, gates, exits, camping, parking. Works **offline** in the PWA (cached with the ticket). The fan's own position is shown only if they opt in to location.

## E6. Money: revenue splits, artist deals and promoter advances

Entertainment money flows are more complex than sport. Make them first-class:

### E6.1 Split rules (settlement waterfall)

Configurable per event, executed only through the **licensed PSP** (agency model, A3). Example waterfall:

```
Gross ticket sales
 − refunds and chargebacks
 − Vuka fees (+ VAT)
 − promoter/affiliate commissions (− WHT)
 = Net gate
 → Venue share (e.g. 10% of net gate, or fixed hire already paid)
 → Artist door deal (e.g. 60% of net gate after promoter costs cap)  ⚠ requires agreed cost reporting
 → Co-promoter A 50% / Co-promoter B 50% of remainder
```

- Every payee has a verified payout destination (with the 2-person approval rule, B5.6).
- Each payee gets its own **statement** and, where Vuka pays them, tax documents.
- Splits can be **visible to all parties in real time**. This is a big trust feature in a market where disputes over gate numbers are common.

### E6.2 Promoter advances for entertainment

- Same risk-scored advances as B5.6, tuned for entertainment's bigger pre-event costs (artist deposits, stage, sound, security, marketing).
- **Artist no-show and cancellation risk** is higher than in sport. Use reserves, require cancellation insurance evidence for large advances where available **⚠ VERIFY** local insurance products, and keep advances ≤ the refund-adjusted net.
- **International acts:** fees are usually in USD. Vuka settles in KES only. The promoter handles FX. Vuka can show USD-equivalent reporting.

### E6.3 Tables and minimum spend

The deposit is recorded as organizer revenue in Vuka's ledger. The **remaining spend happens on the venue's POS**, outside Vuka. No stored balances on the Vuka side.

## E7. Discovery and fan growth

Sport fans find fixtures through their club. Entertainment fans need **discovery**, so Vuka needs a light consumer layer:

- **"What's on" pages** by city (Nairobi, Mombasa, Kisumu, Nakuru, Eldoret), by weekend and by category. SEO-friendly, server-rendered, very light.
- **Follow** artists, venues, organizers and clubs. Opt-in WhatsApp or SMS alerts for new events and presales (consent per DPA).
- **Share cards:** auto-generated vertical images for **WhatsApp Status, Instagram Stories and TikTok** ("I'm going — get yours on Vuka"), with an attribution link (referral credit optional).
- **Group plans:** share an event to a WhatsApp group, see who is going (opt-in), then start a **Chama** purchase from the group.
- **Calendar integration** and reminders.
- **Recommendations:** simple and transparent (same artist, same venue, same category, friends going). Only for consented users; no third-party ad trackers on checkout.
- **Content partnerships:** entertainment media, radio stations and influencers. Event short codes for radio adverts (USSD).

## E8. Regulatory and tax items specific to entertainment

| Area | Note | Product response |
|---|---|---|
| **Music copyright licensing** | Public performance of music needs licences from the collective management organisations (for example MCSK, KAMP, PRISK) **⚠ VERIFY** current CMO structure and tariffs | Event checklist item; organizer uploads licence for "Verified Event" |
| **Film and content classification** | Some content (film screenings, possibly stage or broadcast content) may fall under the Kenya Film Classification Board **⚠ VERIFY** scope | Checklist item for screenings and livestreams; age ratings on event pages |
| **Alcohol** | Liquor licensing at venues and events; **18+ for alcohol** (Alcoholic Drinks Control Act) | 18+ flag, gate ID check prompt, no marketing to minors |
| **Noise and curfew** | NEMA noise regulations and county by-laws affect end times **⚠ VERIFY** | End-time field; permit uploads |
| **Non-resident artist payments** | Payments to non-resident entertainers may attract **withholding tax** **⚠ VERIFY** rate and who withholds | Vuka does not pay foreign artists directly in v1; the promoter handles it. If splits include non-residents later, add WHT handling with tax advice |
| **Livestream rights** | Recording and broadcast rights from artists, labels and the venue | Rights confirmation required before PPV goes on sale |
| **Promotions and giveaways** | Ticket giveaways or sweepstakes may fall under betting, lotteries and gaming rules if paid entry is involved **⚠ VERIFY** | Only allow free-entry giveaways; no paid raffles |
| **Consumer protection** | Artist substitution or lineup changes affect refund rights | Policy: headliner cancellation → refund window opens automatically |

## E9. Data model additions (extends B16)

```sql
event_series(id, org_id FK, title, recurrence_rule text, template_event_id FK, status)   -- nightlife, theatre runs
performers(id, name, slug UNIQUE, bio, image_url, links jsonb, verified bool)
event_performers(event_id FK, performer_id FK, billing_order int, is_headliner bool)
stages(id, event_id FK, name, map_feature_id)
sessions(id, event_id FK, stage_id FK, performer_id FK NULL, title, starts_at, ends_at)
session_favourites(buyer_id FK, session_id FK, notify bool)                             -- consented
presale_codes(id, event_id FK, kind CHECK IN ('fan_club','sponsor','artist','promoter','private'),
  code_hash bytea, max_uses int, uses int, per_phone_cap int, starts_at, ends_at)
waitlist_entries(id, event_id FK, tier_id FK NULL, buyer_id FK, position int, offered_at, offer_expires_at, status)
tables(id, event_id FK, label, map_feature_id, capacity int, deposit_kes int, min_spend_kes int, status)
guestlists(id, event_id FK, promoter_affiliate_id FK NULL, quota int, closes_at)
guestlist_entries(id, guestlist_id FK, name, phone_bidx, plus_ones int, checked_in_count int)
vendors(id, event_id FK, business_name, contact_phone_bidx, stall_fee_kes, stall_feature_id, staff_passes int, status)
festival_maps(id, event_id FK, geojson jsonb, version int)
revenue_split_rules(id, event_id FK, version int, waterfall jsonb, approved_by uuid[], effective_at)
split_payees(id, event_id FK, payee_destination_id FK, role CHECK IN ('promoter','co_promoter','venue','artist','label','vendor','other'))
stream_products(id, event_id FK, provider, playback_policy jsonb, price_kes, rights_confirmed bool)
stream_access(id, stream_product_id FK, buyer_id FK, credential_hash bytea, active_session_id, status)
follows(buyer_id FK, target_type CHECK IN ('performer','venue','organization','club'), target_id uuid, notify bool, created_at)
```

Extend `ticket_tiers.booking_mode` with `'day_pass'`, `'session'` (theatre run performance) and `'stream'`. Extend `events` with `pack` (`sport`, `music_festival`, `nightlife`, `stage_comedy`, `faith_community`, `expo_show`) and `age_rating`.

## E10. Entertainment unit economics

Illustrative only; **⚠ VERIFY** every cost and price assumption.

| Scenario | Assumptions | Platform revenue |
|---|---|---|
| **Grounds concert, 8,000 fans** | 6,000 regular × KES 2,500; 1,800 VIP × KES 6,000; 25 tables × KES 100,000; 5% organizer fee + KES 50 buyer fee | ≈ 0.75M + 0.54M + 0.13M + 0.39M ≈ **KES 1.8M** |
| **Weekly club night** | 400 covers × KES 1,000 + 15 table deposits × KES 20,000; 5% fee | ≈ 35k per night ≈ **KES 1.8M / year** per venue |
| **Festival, 2 days, 12,000 fans** | Mix of day and weekend passes, camping, vendors (40 stalls × KES 30,000 stall fee, 5%) | **KES 2–3M** including vendor fees |
| **Gospel concert, 20,000 free RSVPs** | Free tier; SMS credits bundle + donations at 3% | Low direct revenue; **high acquisition value** (20k new verified phone users) |

**Pricing for entertainment:** 5% organizer fee (negotiable down to 3.5–4% for high-volume promoters) + flat buyer booking fee by price band. Free events stay free (paid SMS credits optional). Nightlife SaaS bundle (monthly fee for recurring events, guestlists and tables, with lower per-ticket fees). **Higher average ticket values make entertainment the margin engine** that funds sport.

## E11. Combined roadmap (supersedes D8)

Two tracks share one core. Partnership lead times (PSP, WhatsApp, sender ID, ODPC, venue MoUs, **club and promoter pilots**) start in week 1.

| Phase | Weeks | Core (shared) | Sport track | Entertainment track | Acceptance |
|---|---|---|---|---|---|
| **0 Foundations** | 0–4 | Entity, PSP, ledger, RLS, audit chain, signed credentials, spatial JSON | Stadium MoU, pilot clubs, flagship venue survey | **2–3 pilot promoters** (one stadium/grounds concert, one nightlife group) | Sandbox STK → balanced ledger; RLS and chain tests pass |
| **1 Launch** | 5–14 | Checkout, M-Pesa/Airtel/card, reconciliation, WhatsApp/SMS, USSD, gate PWA, organizer console, price phases, tables, comps, promoter codes | Football templates, segregation rules, 3D section picker + 2D fallback, Stadium Control 2D | **Concert templates (stadium + grounds), tables with deposits, guestlists, recurring nightlife events, door sales** | 3 league matches + 1 high-attendance fixture + **2 concerts + 4 club nights**. 0 double-sold seats; 0 duplicate admits; payment→ticket p95 ≤ 20s |
| **2 Scale** | 15–24 | Rotating credentials, transfers, Lipa Pole Pole, Chama, advances, waiting room, eTIMS, campaigns | Turnstiles/Gate Edge, 3D heatmap, season tickets, memberships, upgrades | **Festivals (wristband exchange, lineup and set times, festival map, vendors, camping, shuttles), presales and waitlists, revenue splits v1, "What's on" discovery + follows + share cards** | Full-stadium derby + **a multi-day festival** delivered; LPP/Chama completion ≥ 70%; first split settlements accepted by all parties |
| **3 Platform** | 25–36 | Official resale, Venue Studio, Google Wallet, organizer API | Procedural county stadiums, sponsor 3D inventory, accreditation v2 | **Theatre and comedy runs and seat-map editor, faith and community pack, expos and shows pack, artist view and tour mode, nightlife loyalty, merch pre-orders** | 10+ venues; 30+ active organizers; resale live |
| **4 Expansion** | 37+ | Regional rails **⚠ VERIFY**, data products | AFCON 2027 window: fan zones and stadium ops toolkit | **Livestream PPV for diaspora**, East Africa tours (multi-country) | Diaspora PPV revenue; first cross-border tour |

**Cut or deferred:** WebXR AR, stored-value cashless wristbands, NFT tickets, Apple Wallet until iOS share justifies it.

## E12. Combined go-to-market (supersedes D9)

### E12.1 Sequencing

1. **Months 0–3: credibility events.** One flagship football fixture (sport track, D9) and **one large concert at a grounds or stadium venue**. Both run with Vuka ops on site. Publish results: attendance, entry speed, zero fakes.
2. **Months 3–6: recurring revenue.** Sign **nightlife groups** (weekly events) and **comedy collectives**. Low acquisition cost, weekly usage, steady fee income between big events.
3. **Months 4–9: Decemba push.** The December festive season is the entertainment peak. Have festivals, concerts and coastal events (Mombasa, Diani, Watamu, Lamu **⚠ VERIFY** event calendars) signed by **September–October**. Run a "Decemba on Vuka" campaign.
4. **Ongoing: faith and community** free events for reach. Every free RSVP adds a verified phone number and a future buyer.

### E12.2 Offer by segment

| Segment | Hook | Offer |
|---|---|---|
| Concert promoters | No fakes, fast gates, transparent splits, advances | Gate team on site for first event; advance after the second; 3D/Venue Studio for stadium shows |
| Festivals | Wristbands, maps, vendors, Lipa Pole Pole for early birds | Festival pack set-up support; vendor fee processing |
| Nightlife | Tables, guestlists, recurring events in seconds | Nightlife SaaS bundle; door QR posters; promoter leaderboards |
| Comedy and theatre | Easy seat maps, multi-show runs | Free seat-map build for first run |
| Faith | Free RSVP at scale, group registration | Free; SMS credits at cost |
| Expos and motorsport | High-volume day passes, parking | Gate kit rental + day-pass fee |
| Artists and managers | Real-time numbers, merch, fan follows | Artist view free; fan presale tools |

### E12.3 Channels

- **Promoter network and artist managers** (relationship sales, as in sport).
- **Influencers and promoters** with affiliate codes and transparent commission payouts.
- **Radio + USSD short codes**, outdoor posters with QR codes.
- **Fan-made share cards** on WhatsApp Status, Instagram and TikTok.
- **Venue partnerships:** venues recommending Vuka to the promoters who hire them (with a venue rev share).
- **Telco, bank and beverage sponsors:** presales for their customers; co-branded campaigns.

### E12.4 Competitive position in entertainment

Entertainment already has established Kenyan ticketing players **⚠ VERIFY** current market share and fees. Vuka wins by:

1. **Stadium-grade gate security** proven in sport (incumbents rarely run full gate operations).
2. **Transparent splits and artist view**, which addresses the trust gap between promoters, artists and venues.
3. **Promoter advances** tied to risk scoring.
4. **Kenyan payment behaviour built in:** Lipa Pole Pole, Chama, USSD, WhatsApp-native.
5. **3D and Venue Studio** for stadium and large-grounds shows, which nobody else offers locally.

Avoid a price war: match on fees where needed, but sell on outcomes (sell-through, zero fakes, faster settlement).

## E13. Entertainment risks and KPIs

### Risks (additions to C4 and D10)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Artist no-show or cancellation after advance | Med | High | Reserves, advance caps, insurance evidence, automatic refunds |
| Exclusive deals between promoters and incumbent platforms | Med | Med | Target renewals; win on a pilot event; gate-only mode alongside incumbents |
| Fake events using famous artists' names | Med | High | Organizer KYC, artist or management confirmation for headliners above a threshold, "Verified Event" badge |
| Split disputes between co-promoters, artists and venues | Med | Med | Signed split rules (`revenue_split_rules` versioned and approved by all payees), shared real-time view |
| Nightlife table no-shows and deposit disputes | Med | Low | Clear deposit terms at checkout; venue-configured policy |
| Seasonality (Decemba spike) overloads ops | High | Med | Hire and train seasonal gate staff in Q3; load test before December |
| Livestream piracy | Med | Low–Med | Signed URLs, single session per credential, watermarking via provider |
| Copyright or KFCB non-compliance by organizers | Med | Med | Checklist + uploads before "Verified"; policy allows takedown |

### KPIs (additions to C6 and D10)

| KPI | Target (12 months post-launch) |
|---|---|
| Entertainment share of gross ticket value | ≥ 50% |
| Active recurring nightlife series | ≥ 20 |
| Festival pass sell-through via Lipa Pole Pole | ≥ 25% of passes |
| Repeat buyers across verticals (sport ↔ entertainment) | ≥ 20% of buyers |
| Presale-to-general-sale conversion | Tracked per event |
| Promoter retention (2+ events) | ≥ 60% |
| Split statements disputed | < 2% |
| December peak: checkout success at peak minute | ≥ 98% of requests served without error |

---

## Appendix 1 — Original → revised mapping (quick reference)

| Original element | Status |
|---|---|
| Subdomain topology (4 hosts) | **Kept**, `proxy.ts` (Next 16), payments isolated |
| KryptoShield AES-256-GCM | **Upgraded**: envelope encryption + blind index + key versioning |
| NexusLink settlement adapter | **Upgraded**: licensed PSP agency model, failover, double-entry ledger |
| 3D stadium core UX | **Kept as core for stadium events (Revision 2, D3)**, capability-gated with auto 2D fallback; terrace Quick Buy never loads WebGL |
| Mesh naming and spatial JSON | **Kept**, also generates the 2D SVG |
| Lipa Pole Pole | **Kept + fixed** (fair cancellation, reminders, Ratiba) |
| Squad Split-Pay | **Renamed to Chama**, longer TTL, "cover the rest" |
| PartyPlus+ | **Kept**, phase 3, pricing rule clarified |
| TOTP QR (otplib) | **Replaced** by signed credentials (R/S/C) |
| Apple/Google Wallet | Google Wallet phase 3; Apple deferred |
| WebXR AR wayfinder | **Cut** |
| Vuka Wallet / P2P gift | **Restricted**: tickets only, no money |
| National ID collection | **Removed** |
| B2C payouts | **Replaced** by PSP payouts (B2B/bank/B2C as appropriate) |
| HMAC on all webhooks | **Corrected**: rail-specific verification + re-query |
| 15 tables | **Expanded** to the complete model in B16 |
| pg_cron lock release | Kept as cleanup; correctness moved into RPCs |
| `VUK-XXXX` / `VK-XXXXXX` codes | **Replaced** by `VK`+8 base32 + 128-bit URL tokens |
| `org_members.pin_hash` | **Replaced** by `gate_staff` + device enrolment |
| audit_logs | **Upgraded** to hash-chained + signed anchors |
| (missing) price phases, tables, gate sales, advances, refunds, consent, resale | **Added** |
| Artist merch shop | **Kept**, as merch pre-orders with artist or label as split payee (E4.8) |
| (missing) lineups, festivals, nightlife, theatre runs, faith and expo packs, splits, discovery, PPV | **Added** in Part E (vertical packs on one core) |
