
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/Button";
import TechGlobe from "./TechGlobe";

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const enterTransition = {
    duration: shouldReduceMotion ? 0 : 0.55,
    ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  };

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40 lg:pt-36"
    >
      <div className="container-edge">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-5 xl:gap-8">

          {/* Left: Hero content */}
          <div className="relative z-10 min-w-0">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={enterTransition}
              className="eyebrow mb-6 sm:mb-7"
            >
              Digital Agency — Pakistan &amp; International
            </motion.p>

            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                ...enterTransition,
                delay: shouldReduceMotion ? 0 : 0.08,
              }}
              className="font-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-semibold leading-[1.02] tracking-tightest text-balance"
            >
              We build digital experiences that move businesses forward.
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                ...enterTransition,
                delay: shouldReduceMotion ? 0 : 0.18,
              }}
              className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:mt-8 sm:text-lg"
            >
              Techlance designs and builds websites, digital products and
              performance marketing for businesses in Pakistan and
              internationally — with a focus on clean engineering and
              considered design.
            </motion.p>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                ...enterTransition,
                delay: shouldReduceMotion ? 0 : 0.26,
              }}
              className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4"
            >
              <Button href="#contact" variant="primary">
                Get a Quote
              </Button>

              <Button href="#work" variant="secondary">
                Explore Our Work
              </Button>
            </motion.div>
          </div>

          {/* Right: Lightweight 3D globe */}
          <div className="relative mx-auto w-full min-w-0 max-w-[560px] lg:max-w-none">
            <div
              className="pointer-events-none absolute inset-[12%] rounded-full bg-accent/[0.07] blur-2xl"
              aria-hidden="true"
            />

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.65,
                delay: shouldReduceMotion ? 0 : 0.12,
              }}
              className="relative z-10"
            >
              <TechGlobe />
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
