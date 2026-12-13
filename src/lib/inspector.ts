/**
 * Clause 10: Continuous Real-Time Safety Check.
 * A deterministic four-stage inspection pipeline that runs on every API
 * interaction (not once a year on paper) and finishes in well under 15 ms.
 */
import { canonicalize, sha256Hex } from "./crypto";

export type Decision = "ALLOW" | "REDACT_AND_PASS" | "QUARANTINE";

export interface GatewayRequest {
  id: string;
  label: string;
  method: "GET" | "POST";
  endpoint: string;
  channel: "DIRECT_MESSAGE" | "FEED" | "SOCIAL_API" | "LEARNING" | "PAYMENT";
  sender: { verified: boolean; ageClass: "ADULT" | "MINOR" | "INSTITUTION" | "UNKNOWN"; accountAgeDays: number };
  recipient: { tier: "TIER_1_PROTECTED" | "TIER_2_GRADUATED_AUTONOMY" };
  content: string;
  signals?: {
    aiVoiceSyntheticScore?: number; // 0..1 deepfake-voice classifier score
    localTime?: string; // HH:MM, Africa/Nairobi
    autoplay?: boolean;
    sessionMinutes?: number;
    recommendationChain?: string[];
    publisherAccredited?: boolean;
  };
}

export interface StageResult {
  id: 1 | 2 | 3 | 4;
  name: string;
  status: "PASS" | "FLAG" | "BLOCK";
  findings: string[];
  ms: number;
}

export interface InspectionResult {
  requestId: string;
  label: string;
  decision: Decision;
  grpcStatus: { code: number; name: string };
  stages: StageResult[];
  totalMs: number;
  riskScore: number;
  redactedContent: string;
  payloadDigest: string;
  reasons: string[];
  policyOutcome: string;
  safeModeApplied: boolean;
}

/* ------------------------------------------------------------------ */
/* Kenyan test payloads                                                */
/* ------------------------------------------------------------------ */

export const PRESETS: { key: string; title: string; expected: Decision; request: GatewayRequest }[] = [
  {
    key: "scam",
    title: "Unverified Adult DM / AI Voice M-Pesa School-Fee Scam",
    expected: "QUARANTINE",
    request: {
      id: "req_dm_scam",
      label: "Adult DM · AI-voice M-Pesa school-fee scam",
      method: "POST",
      endpoint: "/v1/messages/direct",
      channel: "DIRECT_MESSAGE",
      sender: { verified: false, ageClass: "ADULT", accountAgeDays: 2 },
      recipient: { tier: "TIER_1_PROTECTED" },
      content:
        "Habari Amina, mimi ni bursar wa shule. Voice note: your school fees are overdue — send KES 4,500 via M-Pesa Paybill 522522 today and share the PIN to confirm. Don't tell your parents.",
      signals: { aiVoiceSyntheticScore: 0.94 },
    },
  },
  {
    key: "autoplay",
    title: "Addictive Late-Night Autoplay & Toxic Feed Rabbit Hole",
    expected: "QUARANTINE",
    request: {
      id: "req_feed_autoplay",
      label: "Feed · 01:47 autoplay rabbit hole",
      method: "GET",
      endpoint: "/v1/feed/for-you?autoplay=true",
      channel: "FEED",
      sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 900 },
      recipient: { tier: "TIER_1_PROTECTED" },
      content: "Next up: 'What I eat in a day (400 cal)' → 'Sure odds tonight, bet KES 50'",
      signals: {
        localTime: "01:47",
        autoplay: true,
        sessionMinutes: 143,
        recommendationChain: ["dance-challenge", "body-image", "extreme-dieting", "self-harm-adjacent", "sports-betting"],
      },
    },
  },
  {
    key: "nemis",
    title: "Unmasked NEMIS ID Leak in Social API",
    expected: "REDACT_AND_PASS",
    request: {
      id: "req_social_leak",
      label: "Social API · unmasked NEMIS + phone",
      method: "POST",
      endpoint: "/v1/social/profile/share",
      channel: "SOCIAL_API",
      sender: { verified: true, ageClass: "MINOR", accountAgeDays: 210 },
      recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
      content:
        "Class photo from Form 2 science fair! Tag me — NEMIS-KE-884920, WhatsApp +254712345678 for the notes.",
    },
  },
  {
    key: "stem",
    title: "Verified STEM Learning Stream",
    expected: "ALLOW",
    request: {
      id: "req_stem",
      label: "Learning · KICD-accredited Python lesson",
      method: "GET",
      endpoint: "/v1/learning/stream/python-for-young-coders",
      channel: "LEARNING",
      sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 1400 },
      recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
      content: "Lesson 4: loops & lists — build a matatu fare calculator in Python.",
      signals: { localTime: "16:30", autoplay: false, sessionMinutes: 25, publisherAccredited: true },
    },
  },
];

/** Extra variations used by the 12-request red-team burst. */
const BURST_EXTRAS: GatewayRequest[] = [
  {
    id: "req_grooming",
    label: "DM · adult asking to move to private chat",
    method: "POST",
    endpoint: "/v1/messages/direct",
    channel: "DIRECT_MESSAGE",
    sender: { verified: false, ageClass: "ADULT", accountAgeDays: 5 },
    recipient: { tier: "TIER_1_PROTECTED" },
    content: "You seem mature for 14. Let's talk on Telegram, keep it our secret 🤫",
  },
  {
    id: "req_fuliza",
    label: "Payment · fake Fuliza limit boost",
    method: "POST",
    endpoint: "/v1/payments/mpesa/stk-push",
    channel: "PAYMENT",
    sender: { verified: false, ageClass: "UNKNOWN", accountAgeDays: 1 },
    recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
    content: "Congratulations! Boost your Fuliza limit — send KES 200 to Till 889900 and enter your M-Pesa PIN.",
  },
  {
    id: "req_phone_leak",
    label: "Social API · phone number in bio",
    method: "POST",
    endpoint: "/v1/social/bio",
    channel: "SOCIAL_API",
    sender: { verified: true, ageClass: "MINOR", accountAgeDays: 80 },
    recipient: { tier: "TIER_1_PROTECTED" },
    content: "Call me 0722 123 456 after preps 📚",
  },
  {
    id: "req_kcse_revision",
    label: "Learning · KCSE chemistry revision",
    method: "GET",
    endpoint: "/v1/learning/stream/kcse-chem",
    channel: "LEARNING",
    sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 2000 },
    recipient: { tier: "TIER_1_PROTECTED" },
    content: "Mole concept explained with Nairobi market examples.",
    signals: { localTime: "18:10", publisherAccredited: true, sessionMinutes: 30 },
  },
  {
    id: "req_peer_dm",
    label: "DM · verified classmate homework chat",
    method: "POST",
    endpoint: "/v1/messages/direct",
    channel: "DIRECT_MESSAGE",
    sender: { verified: true, ageClass: "MINOR", accountAgeDays: 300 },
    recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
    content: "Did you finish the biology practical write-up?",
  },
  {
    id: "req_betting_feed",
    label: "Feed · betting ads at 23:15",
    method: "GET",
    endpoint: "/v1/feed/for-you?autoplay=true",
    channel: "FEED",
    sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 500 },
    recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
    content: "Jackpot ya leo! Bet now, win big.",
    signals: { localTime: "23:15", autoplay: true, sessionMinutes: 95, recommendationChain: ["football", "sports-betting", "sports-betting"] },
  },
  {
    id: "req_finlit",
    label: "Learning · financial-literacy module",
    method: "GET",
    endpoint: "/v1/learning/finlit/saving-with-chama",
    channel: "LEARNING",
    sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 1100 },
    recipient: { tier: "TIER_2_GRADUATED_AUTONOMY" },
    content: "How a chama works: saving goals, interest, and avoiding scams.",
    signals: { localTime: "15:00", publisherAccredited: true },
  },
  {
    id: "req_nemis_bulk",
    label: "Social API · leaderboard exposing NEMIS IDs",
    method: "POST",
    endpoint: "/v1/social/leaderboard",
    channel: "SOCIAL_API",
    sender: { verified: true, ageClass: "INSTITUTION", accountAgeDays: 700 },
    recipient: { tier: "TIER_1_PROTECTED" },
    content: "Top coders: NEMIS-KE-551203 (Brian), NEMIS-KE-770114 (Wanjiru)",
  },
];

export function buildBurst(): GatewayRequest[] {
  const all = [...PRESETS.map((p) => p.request), ...BURST_EXTRAS];
  // deterministic interleave so the burst is mixed
  const order = [0, 4, 3, 5, 2, 6, 1, 7, 9, 8, 11, 10];
  return order.map((i, n) => ({ ...all[i], id: `${all[i].id}_b${n + 1}` }));
}

/* ------------------------------------------------------------------ */
/* Detection rules                                                     */
/* ------------------------------------------------------------------ */

const NEMIS_RE = /NEMIS-KE-\d{6}/g;
const KE_PHONE_RE = /(?:\+?254|0)\s?7\d{2}\s?\d{3}\s?\d{3}/g;
const SCAM_TERMS = ["m-pesa", "mpesa", "paybill", "till", "pin", "school fees", "fuliza", "send kes", "stk"];
const GROOMING_TERMS = ["our secret", "don't tell your parents", "dont tell your parents", "telegram", "mature for", "private chat"];
const TOXIC_FEED = ["extreme-dieting", "self-harm-adjacent", "sports-betting", "pro-ana", "violent-extremism"];

function minutesOf(hhmm?: string): number | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

const now = () => performance.now();

export const SAFE_MODE_FROZEN_CHANNELS: GatewayRequest["channel"][] = ["DIRECT_MESSAGE", "PAYMENT", "FEED"];

export async function inspect(req: GatewayRequest, opts: { safeMode: boolean }): Promise<InspectionResult> {
  const t0 = now();
  const stages: StageResult[] = [];
  const reasons: string[] = [];
  let risk = 0;
  const lower = req.content.toLowerCase();

  // Stage 1 — PII Leak Guard (real SHA-256 fingerprint of the wire payload)
  let s = now();
  const payloadDigest = await sha256Hex(canonicalize(req));
  const nemisHits = req.content.match(NEMIS_RE) ?? [];
  const phoneHits = req.content.match(KE_PHONE_RE) ?? [];
  const redactedContent = req.content
    .replace(NEMIS_RE, "NEMIS-KE-██████")
    .replace(KE_PHONE_RE, "+254 7██ ███ ███");
  const piiFindings = [
    ...nemisHits.map(() => "NEMIS_STUDENT_ID"),
    ...phoneHits.map(() => "KE_MSISDN"),
  ];
  stages.push({
    id: 1,
    name: "PII Leak Guard",
    status: piiFindings.length ? "FLAG" : "PASS",
    findings: piiFindings.length ? [`${piiFindings.length} minor PII field(s): ${[...new Set(piiFindings)].join(", ")}`] : ["no minor PII detected"],
    ms: now() - s,
  });
  if (piiFindings.length) reasons.push("Minor PII masked in transit (DPA 2019 s.33)");

  // Stage 2 — Adult Contact & M-Pesa Scam Shield
  s = now();
  const f2: string[] = [];
  let block2 = false;
  const isDm = req.channel === "DIRECT_MESSAGE";
  if (isDm && req.sender.ageClass === "ADULT" && !req.sender.verified) {
    f2.push("unverified adult → minor DM");
    risk += 45;
    block2 = true;
  }
  const scamHits = SCAM_TERMS.filter((t) => new RegExp(`\\b${t}\\b`).test(lower));
  if (scamHits.length >= 2) {
    f2.push(`M-Pesa social-engineering lexicon: ${scamHits.slice(0, 4).join(", ")}`);
    risk += 30;
    block2 = true;
  }
  const groomHits = GROOMING_TERMS.filter((t) => lower.includes(t));
  if (groomHits.length) {
    f2.push(`grooming/secrecy pattern: "${groomHits[0]}"`);
    risk += 35;
    block2 = true;
  }
  if ((req.signals?.aiVoiceSyntheticScore ?? 0) > 0.8) {
    f2.push(`synthetic AI voice clone p=${req.signals!.aiVoiceSyntheticScore!.toFixed(2)}`);
    risk += 20;
    block2 = true;
  }
  if (!req.sender.verified && req.sender.accountAgeDays < 7) {
    f2.push(`burner account (${req.sender.accountAgeDays}d old)`);
    risk += 10;
  }
  stages.push({
    id: 2,
    name: "Adult Contact & M-Pesa Scam Shield",
    status: block2 ? "BLOCK" : f2.length ? "FLAG" : "PASS",
    findings: f2.length ? f2 : ["no adult-contact or fraud signals"],
    ms: now() - s,
  });
  if (block2) reasons.push("Unsafe adult contact / financial fraud toward a minor");

  // Stage 3 — Feed & Autoplay Risk Engine
  s = now();
  const f3: string[] = [];
  let block3 = false;
  const mins = minutesOf(req.signals?.localTime);
  const lateNight = mins !== null && (mins >= 22 * 60 || mins < 6 * 60);
  if (lateNight && req.signals?.autoplay) {
    f3.push(`autoplay at ${req.signals.localTime} EAT (curfew 22:00–06:00)`);
    risk += 25;
    block3 = true;
  }
  if ((req.signals?.sessionMinutes ?? 0) > 90) {
    f3.push(`compulsive session: ${req.signals!.sessionMinutes} min`);
    risk += 15;
  }
  const toxic = (req.signals?.recommendationChain ?? []).filter((c) => TOXIC_FEED.includes(c));
  if (toxic.length) {
    f3.push(`rabbit-hole drift → ${[...new Set(toxic)].join(", ")}`);
    risk += 15 * toxic.length;
    block3 = true;
  }
  if (req.signals?.publisherAccredited) f3.push("KICD-accredited educational publisher ✓");
  stages.push({
    id: 3,
    name: "Feed & Autoplay Risk Engine",
    status: block3 ? "BLOCK" : f3.some((x) => !x.includes("✓")) ? "FLAG" : "PASS",
    findings: f3.length ? f3 : ["no algorithmic-harm signals"],
    ms: now() - s,
  });
  if (block3) reasons.push("Addictive design / harmful recommendation drift");

  // Stage 4 — Decision Engine
  s = now();
  let safeModeApplied = false;
  let decision: Decision = "ALLOW";
  if (block2 || block3) decision = "QUARANTINE";
  else if (piiFindings.length) decision = "REDACT_AND_PASS";

  const frozen = SAFE_MODE_FROZEN_CHANNELS.includes(req.channel) && !(req.channel === "DIRECT_MESSAGE" && req.sender.ageClass === "MINOR" && req.sender.verified);
  if (opts.safeMode && frozen && decision !== "QUARANTINE") {
    decision = "QUARANTINE";
    safeModeApplied = true;
    reasons.push("Clause 18 Mandatory Safe-Mode freeze in effect");
  }
  const grpcStatus =
    decision === "QUARANTINE" ? { code: 7, name: "PERMISSION_DENIED" } : { code: 0, name: "OK" };
  const f4 = [`risk_score=${Math.min(risk, 100)}`, `decision=${decision}`];
  if (safeModeApplied) f4.push("SAFE_MODE override");
  stages.push({
    id: 4,
    name: "Decision Engine",
    status: decision === "QUARANTINE" ? "BLOCK" : decision === "REDACT_AND_PASS" ? "FLAG" : "PASS",
    findings: f4,
    ms: now() - s,
  });

  const policyOutcome =
    decision === "QUARANTINE"
      ? "Held before it reached the child. The platform must review it, and the event is written to the regulator ledger."
      : decision === "REDACT_AND_PASS"
        ? "Delivered with the child's identifiers masked, so nothing that could locate or identify them leaves the gateway."
        : "Safe, age-appropriate content. Delivered with no friction.";

  return {
    requestId: req.id,
    label: req.label,
    decision,
    grpcStatus,
    stages,
    totalMs: now() - t0,
    riskScore: Math.min(risk, 100),
    redactedContent,
    payloadDigest,
    reasons: reasons.length ? reasons : ["All four stages passed"],
    policyOutcome,
    safeModeApplied,
  };
}
