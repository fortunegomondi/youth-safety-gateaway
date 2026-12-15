# VUKA — Revised Master Plan & Market-Tuned Build Specification

> Spec ID: `VUKA-OMNI-FINAL` → revised as **`VUKA-KE-R2`** (December 2026)
> Source reviewed: *Vuka Complete Self-Contained Architecture Prompt* (6 pp., Revanics Tech).
> Purpose: (1) list what in the original spec is mis-tuned for the Kenyan market, legally risky, or technically wrong; (2) give a corrected, phased build plan that an engineering team or AI coding assistant can execute.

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

---

# PART A — REVIEW OF THE ORIGINAL SPEC

## A1. Executive summary: the 12 most important changes

| # | Original | Problem | Change |
|---|---|---|---|
| 1 | **3D stadium (`.glb`) is the core purchase experience** | Most Kenyan paid events are **general admission (GA)** with Regular / VIP / VVIP tiers: festivals, concerts at Uhuru Gardens or Carnivore, comedy, church and gospel events, campus events. Reserved seating is mostly stadium football and theatre. Most buyers use entry-to-mid Android phones on metered data. A 1.5 MB GLB plus about 600 KB of three.js puts a large cost in front of the purchase. | Build **2D-first and lite by default**. 3D becomes a progressive "Explore venue" enhancement for flagship venues and for upgrade upsells. Checkout must never wait for WebGL. |
| 2 | **No price phases** | Kenyan pricing follows **Early Bird → Advance → Gate** (sometimes "Flash Sale" too). The spec only has a single `price_kes` per tier. | Add `price_phases` with automatic cut-over by date or quantity sold. Make the countdown to the next price phase a main conversion lever. |
| 3 | **No VIP tables or bottle packages** | VVIP at Kenyan events often means a **table/booth for 6–10 people with a bottle package**. | Add booking mode `table`, plus add-on packages for bottles, parking and merch. |
| 4 | **"Vuka Wallet" plus the platform collecting and holding funds** | Holding customer or organizer funds, or storing value, falls under the **National Payment System Act** and needs **CBK** authorization (PSP or e-money). Running that without a license is a serious regulatory risk. | Never hold funds on your own books. Collect through a **CBK-licensed PSP/aggregator** with split settlement or sub-accounts and a trust/escrow arrangement. The "wallet" holds tickets only, never money. |
| 5 | **Lipa Pole Pole forfeiture and reminders** | The design is sound (layaway, not credit, so no ticket before full payment). But **forfeiting 100% of a deposit** risks an unfair-terms finding under the Consumer Protection Act and CAK rules. | Use a configurable cancellation fee (for example 10% or KES 200, whichever is higher). The rest goes back or becomes event credit. Disclose terms before payment. Integrate with **M-Pesa Ratiba** (standing orders) **⚠ VERIFY** API availability. |
| 6 | **TOTP rotating QR plus "never expose secrets to gate devices"** | These conflict. Verifying TOTP needs the shared secret on the scanner. | Replace with **asymmetric signed credentials**. The server signs a ticket certificate; the buyer's device signs a rotating time-step challenge with a per-ticket key. Gates hold only public keys. See B9. |
| 7 | **Rotating QR plus PDF download plus SMS delivery** | A PDF or SMS ticket cannot rotate. Feature-phone users cannot show a rotating QR at all. | Use **tiered credentials**: rotating (PWA or app), static signed QR (PDF or WhatsApp image), and SMS short code with ID-name check. Offline duplicate control covers all three. |
| 8 | **"HMAC verification" on payment webhooks** | **Safaricom Daraja callbacks are not HMAC-signed.** | Use secret-path callback URLs plus a Safaricom IP allowlist **⚠ VERIFY**, then **always re-confirm** with the Transaction Status or STK Query API. Store an idempotency key per callback. Run a reconciliation job against M-Pesa statements. Use HMAC only where the PSP supports it (IntaSend, Paystack and others). |
| 9 | **WebXR AR wayfinder** | iOS Safari has no immersive-AR WebXR. Most budget Android phones lack ARCore. Cost is high and use is low. | **Cut from roadmap.** Replace with a 2D venue map, gate assignment ("Enter via Gate 7"), and a Google Maps deep link. |
| 10 | **Collect national ID** | Breaches the data minimisation principle (DPA 2019 s.25). It is not needed to sell a ticket. | Do not collect buyer national IDs. Check ID physically at the gate only for 18+ events. KYC applies to **organizers and payees**, not buyers. |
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

### A2.5 Market timing: AFCON 2027 (Kenya, Uganda, Tanzania co-host)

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

## Appendix 1 — Original → revised mapping (quick reference)

| Original element | Status |
|---|---|
| Subdomain topology (4 hosts) | **Kept**, `proxy.ts` (Next 16), payments isolated |
| KryptoShield AES-256-GCM | **Upgraded**: envelope encryption + blind index + key versioning |
| NexusLink settlement adapter | **Upgraded**: licensed PSP agency model, failover, double-entry ledger |
| 3D stadium core UX | **Demoted** to progressive enhancement (phase 3) |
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
