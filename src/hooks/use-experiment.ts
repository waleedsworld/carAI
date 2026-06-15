import * as React from 'react';
import {
  assignVariant,
  trackExposure,
  trackConversion,
  type Experiment,
} from '@/lib/ab-testing';

export type UseExperimentResult = {
  /** The variant key this participant is assigned to. */
  variant: string;
  /** True while the assigned variant equals `key` — handy for JSX branching. */
  isVariant: (key: string) => boolean;
  /**
   * Records a conversion for this experiment/variant (e.g. a CTA click).
   * Wire it to the goal you are optimising for.
   */
  track: (goal: string, properties?: Record<string, unknown>) => void;
};

/**
 * Assigns the current participant to a variant of `experiment` and fires a
 * single exposure event the first time the component mounts with it.
 *
 * Assignment is deterministic and cached, so re-renders (and future visits)
 * always yield the same variant. The returned `track` helper lets the component
 * report conversions attributed to that variant.
 *
 * @example
 *   const { isVariant, track } = useExperiment(EXPERIMENTS.heroHeadline);
 *   return <h1>{isVariant('benefit') ? 'Get paid fast' : 'Snap and sell'}</h1>;
 */
export function useExperiment(experiment: Experiment): UseExperimentResult {
  // Resolve once per experiment key; assignment is pure + cached so this is cheap.
  const variant = React.useMemo(
    () => assignVariant(experiment),
    // Only the identity of the experiment matters for the assignment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [experiment.key],
  );

  // Fire exactly one exposure per experiment key, even under StrictMode's
  // double-invoked effects, using a ref guard keyed on what we last reported.
  const reportedRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (experiment.enabled === false) return;
    const signature = `${experiment.key}:${variant}`;
    if (reportedRef.current === signature) return;
    reportedRef.current = signature;
    trackExposure(experiment.key, variant);
  }, [experiment.key, experiment.enabled, variant]);

  const isVariant = React.useCallback((key: string) => key === variant, [variant]);

  const track = React.useCallback(
    (goal: string, properties?: Record<string, unknown>) => {
      trackConversion(experiment.key, variant, goal, properties);
    },
    [experiment.key, variant],
  );

  return { variant, isVariant, track };
}

/**
 * Convenience wrapper that maps the assigned variant straight to a value.
 * Falls back to the first experiment variant's value when a key is missing.
 *
 * @example
 *   const cta = useExperimentValue(EXPERIMENTS.heroHeadline, {
 *     control: 'Sell your car',
 *     benefit: 'Get paid today',
 *   });
 */
export function useExperimentValue<T>(
  experiment: Experiment,
  values: Record<string, T>,
): T {
  const { variant } = useExperiment(experiment);
  if (variant in values) return values[variant];
  const fallbackKey = experiment.variants[0]?.key;
  return fallbackKey !== undefined ? values[fallbackKey] : (Object.values(values)[0] as T);
}
