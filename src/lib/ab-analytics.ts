/**
 * Optional analytics bridge for the A/B harness.
 *
 * Registers a single sink that forwards every A/B event to whatever analytics
 * layer the page happens to have — Google Analytics (`gtag`), a GTM
 * `dataLayer`, or nothing at all — without the harness taking a hard dependency
 * on any of them. It also keeps a small in-memory ring buffer so exposures and
 * conversions can be inspected from the console during QA
 * (`window.__abEvents`).
 */

import { registerABSink, type ABEvent } from './ab-testing';

type Gtag = (command: 'event', eventName: string, params: Record<string, unknown>) => void;

type AnalyticsWindow = Window & {
  gtag?: Gtag;
  dataLayer?: Array<Record<string, unknown>>;
  __abEvents?: ABEvent[];
};

const MAX_BUFFERED_EVENTS = 100;

function forward(event: ABEvent): void {
  if (typeof window === 'undefined') return;
  const w = window as AnalyticsWindow;

  // Keep a bounded, inspectable history for debugging.
  const buffer = (w.__abEvents ??= []);
  buffer.push(event);
  if (buffer.length > MAX_BUFFERED_EVENTS) buffer.shift();

  const payload = {
    experiment_id: event.experiment,
    variant_id: event.variant,
    participant_id: event.participantId,
    ...(event.name ? { goal: event.name } : {}),
    ...(event.properties ?? {}),
  };
  const eventName = event.type === 'exposure' ? 'ab_exposure' : 'ab_conversion';

  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, payload);
  } else if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: eventName, ...payload });
  }
}

let initialised = false;

/**
 * Wires A/B events into the page's analytics layer. Safe to call once at
 * startup; repeated calls are ignored. Returns an unsubscribe function.
 */
export function initABAnalytics(): () => void {
  if (initialised) return () => undefined;
  initialised = true;
  return registerABSink(forward);
}
