import { Shield } from "lucide-react";
import { useExperiment } from "@/hooks/use-experiment";
import { EXPERIMENTS } from "@/lib/experiments";

const HERO_COPY = {
  control: {
    headline: "One click, one snap, sold—AI handles every detail.",
    subheadline: "Sell your car with a single click – fast, easy, and reliable!",
  },
  benefit: {
    headline: "Snap your car. Get paid in as little as 24 hours.",
    subheadline: "Skip the haggling — accredited dealers compete for your car with real offers.",
  },
} as const;

const HeroSection = () => {
  const { isVariant } = useExperiment(EXPERIMENTS.heroHeadline);
  const copy = isVariant("benefit") ? HERO_COPY.benefit : HERO_COPY.control;

  return <section className="relative bg-gradient-to-r from-gray-900 to-gray-800 text-white">
      <div className="absolute inset-0">
        <img src="/output.jpg" alt="Hero background" className="w-full h-full object-cover opacity-30" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-center justify-center mb-8">
          <Shield className="w-12 h-12 mr-4" />
          <h1 className="text-4xl md:text-6xl font-bold">{copy.headline}</h1>
        </div>
        <div className="max-w-3xl mx-auto text-center mb-8">
          <p className="text-xl md:text-2xl text-gray-300">
            {copy.subheadline}
          </p>
        </div>
      </div>
    </section>;
};
export default HeroSection;
