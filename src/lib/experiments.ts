/**
 * Central registry of the app's live experiments.
 *
 * Add an experiment here, then read it in a component with
 * `useExperiment(EXPERIMENTS.someKey)`. Keeping every experiment in one typed
 * object means the keys are autocompleted at call sites and there is a single
 * place to flip an experiment on or off.
 */

import type { Experiment } from './ab-testing';

export const EXPERIMENTS = {
  /**
   * Landing-page hero copy test. The control keeps the original headline; the
   * "benefit" variant leads with the outcome (getting paid fast) instead of the
   * mechanic (snap a photo).
   */
  heroHeadline: {
    key: 'hero_headline',
    description: 'Landing hero headline + subheadline copy',
    enabled: true,
    variants: [
      { key: 'control', weight: 1 },
      { key: 'benefit', weight: 1 },
    ],
  },
} satisfies Record<string, Experiment>;

export type ExperimentName = keyof typeof EXPERIMENTS;
