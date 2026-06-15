/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * The engine does three things and nothing more:
 *   1. Gives every browser a stable, anonymous participant id.
 *   2. Deterministically buckets that participant into a variant for each
 *      experiment (same person -> same variant, forever, with no server call).
 *   3. Emits structured events (exposures + conversions) to any sinks you
 *      register, so analytics wiring stays completely decoupled from the UI.
 *
 * There are no external dependencies and no network calls: assignment is a pure
 * hash of `participantId + experiment`, so it works offline, during SSR/build,
 * and inside tests. Plug a real analytics backend in later by registering a sink.
 */

export type Variant = {
  /** Stable identifier for the variant, unique within its experiment. */
  key: string;
  /**
   * Relative traffic weight. Weights are normalised across the experiment, so
   * `[1, 1]` is a 50/50 split and `[3, 1]` sends 75% of traffic to the first.
   * Defaults to 1 when omitted.
   */
  weight?: number;
};

export type Experiment = {
  /** Stable identifier, used as the storage key and analytics dimension. */
  key: string;
  /** Human-readable description of what is being tested (for dashboards). */
  description?: string;
  /** Candidate variants. The first entry is treated as the control. */
  variants: Variant[];
  /**
   * When false the experiment is dormant: everyone receives the control and no
   * exposure events fire. Handy for shipping the wiring ahead of the launch.
   */
  enabled?: boolean;
};

export type ABEventType = 'exposure' | 'conversion';

export type ABEvent = {
  type: ABEventType;
  /** Experiment key the event belongs to. */
  experiment: string;
  /** Variant the participant is assigned to. */
  variant: string;
  /** Stable anonymous participant id. */
  participantId: string;
  /** For conversions: the metric/goal name (e.g. "signup", "cta_click"). */
  name?: string;
  /** Arbitrary extra context to forward to analytics. */
  properties?: Record<string, unknown>;
  /** Epoch milliseconds when the event was created. */
  timestamp: number;
};

export type ABEventSink = (event: ABEvent) => void;

const PARTICIPANT_STORAGE_KEY = 'ab:pid';
const ASSIGNMENT_PREFIX = 'ab:assign:';
const OVERRIDE_PREFIX = 'ab:override:';
const URL_OVERRIDE_PREFIX = 'ab_';

const isBrowser = typeof window !== 'undefined';
const isDev =
  typeof import.meta !== 'undefined' &&
  Boolean((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV);

/** In-memory fallbacks for when localStorage is unavailable (private mode, SSR). */
let memoryParticipantId: string | null = null;
const memoryAssignments = new Map<string, string>();

const sinks = new Set<ABEventSink>();

function safeGet(key: string): string | null {
  if (!isBrowser) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage full or blocked — assignment still works via in-memory cache */
  }
}

function generateId(): string {
  const cryptoObj =
    isBrowser && typeof window.crypto !== 'undefined' ? window.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  // Fallback: RFC-4122-ish id from Math.random. Uniqueness here only needs to be
  // good enough to keep bucketing stable per browser, not cryptographically sound.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Returns the stable anonymous participant id for this browser, minting and
 * persisting one on first call.
 */
export function getParticipantId(): string {
  const stored = safeGet(PARTICIPANT_STORAGE_KEY);
  if (stored) return stored;
  if (memoryParticipantId) return memoryParticipantId;

  const fresh = generateId();
  memoryParticipantId = fresh;
  safeSet(PARTICIPANT_STORAGE_KEY, fresh);
  return fresh;
}

/**
 * FNV-1a hash mapped to a float in [0, 1). Deterministic and fast, giving each
 * (participant, experiment) pair a stable position in the traffic distribution.
 */
function hashToUnitInterval(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply, kept in range via Math.imul.
    hash = Math.imul(hash, 0x01000193);
  }
  // Coerce to an unsigned 32-bit int, then normalise.
  return (hash >>> 0) / 0xffffffff;
}

function pickVariant(experiment: Experiment, position: number): Variant {
  const variants = experiment.variants;
  const totalWeight = variants.reduce((sum, v) => sum + (v.weight ?? 1), 0);
  if (totalWeight <= 0) return variants[0];

  const target = position * totalWeight;
  let cumulative = 0;
  for (const variant of variants) {
    cumulative += variant.weight ?? 1;
    if (target < cumulative) return variant;
  }
  return variants[variants.length - 1];
}

function readOverride(experimentKey: string): string | null {
  // URL override wins (great for QA links): ?ab_hero_headline=variant_b
  if (isBrowser) {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get(`${URL_OVERRIDE_PREFIX}${experimentKey}`);
      if (fromUrl) {
        safeSet(`${OVERRIDE_PREFIX}${experimentKey}`, fromUrl);
        return fromUrl;
      }
    } catch {
      /* ignore malformed URLs */
    }
  }
  return safeGet(`${OVERRIDE_PREFIX}${experimentKey}`);
}

/**
 * Resolves the variant a participant should see for an experiment.
 *
 * Assignment is sticky: once bucketed, the choice is cached in localStorage so a
 * participant keeps their variant even if traffic weights are later retuned.
 * Precedence: QA override -> stored assignment -> fresh deterministic bucketing.
 */
export function assignVariant(experiment: Experiment): string {
  const control = experiment.variants[0]?.key ?? 'control';

  if (experiment.enabled === false) return control;
  if (experiment.variants.length === 0) return control;

  const validKeys = new Set(experiment.variants.map((v) => v.key));

  const override = readOverride(experiment.key);
  if (override && validKeys.has(override)) return override;

  const storageKey = `${ASSIGNMENT_PREFIX}${experiment.key}`;
  const cached = safeGet(storageKey) ?? memoryAssignments.get(experiment.key) ?? null;
  if (cached && validKeys.has(cached)) return cached;

  const participantId = getParticipantId();
  const position = hashToUnitInterval(`${participantId}:${experiment.key}`);
  const variant = pickVariant(experiment, position).key;

  memoryAssignments.set(experiment.key, variant);
  safeSet(storageKey, variant);
  return variant;
}

/**
 * Registers an event sink (analytics forwarder). Returns an unsubscribe fn.
 *
 * @example
 *   registerABSink((e) => posthog.capture(`ab_${e.type}`, e));
 */
export function registerABSink(sink: ABEventSink): () => void {
  sinks.add(sink);
  return () => {
    sinks.delete(sink);
  };
}

/** Fans an event out to every registered sink. */
export function emitABEvent(event: ABEvent): void {
  if (isDev) {
    console.debug('[ab]', event.type, event.experiment, '->', event.variant, event.properties ?? '');
  }
  sinks.forEach((sink) => {
    try {
      sink(event);
    } catch {
      /* one broken sink must never take down the others */
    }
  });
}

/** Emits an `exposure` event: the participant was shown a variant. */
export function trackExposure(
  experimentKey: string,
  variant: string,
  properties?: Record<string, unknown>,
): void {
  emitABEvent({
    type: 'exposure',
    experiment: experimentKey,
    variant,
    participantId: getParticipantId(),
    properties,
    timestamp: Date.now(),
  });
}

/** Emits a `conversion` event tied to an experiment/variant. */
export function trackConversion(
  experimentKey: string,
  variant: string,
  name: string,
  properties?: Record<string, unknown>,
): void {
  emitABEvent({
    type: 'conversion',
    experiment: experimentKey,
    variant,
    name,
    participantId: getParticipantId(),
    properties,
    timestamp: Date.now(),
  });
}

/**
 * Test/QA helper: force a specific variant for an experiment (persisted), or
 * pass `null` to clear the override and fall back to normal bucketing.
 */
export function setVariantOverride(experimentKey: string, variant: string | null): void {
  if (!isBrowser) return;
  try {
    if (variant === null) {
      window.localStorage.removeItem(`${OVERRIDE_PREFIX}${experimentKey}`);
    } else {
      window.localStorage.setItem(`${OVERRIDE_PREFIX}${experimentKey}`, variant);
    }
  } catch {
    /* ignore */
  }
}
