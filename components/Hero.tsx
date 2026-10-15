"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/Button";
import TechGlobe from "./TechGlobe";

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative overflow-hidden pb-20 pt-36 sm:pb-28 sm:pt-44"
    >
      <div className="container-edge">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-4">

          {/* Left: Existing hero content */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: shouldReduceMotion ? 0 : 0.05,
              }}
              className="eyebrow mb-7"
            >
              Digital Agency — Pakistan &amp; International
            </motion.p>

            <h1 className="font-display text-[clamp(2.5rem,6.2vw,4.75rem)] font-semibold leading-[1.02] tracking-tightest text-balance">
              {"We build digital experiences that move businesses forward."
                .split(" ")
                .map((word, index) => (
                  <motion.span
                    key={index}
                    className="mr-[0.28em] inline-block"
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.7,
                      delay: shouldReduceMotion
                        ? 0
                        : 0.12 + index * 0.045,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: shouldReduceMotion ? 0 : 0.55,
              }}
              className="mt-8 max-w-lg text-base leading-relaxed text-muted sm:text-lg"
            >
              Techlance designs and builds websites, digital products and
              performance marketing for businesses in Pakistan and
              internationally — with a focus on clean engineering and
              considered design.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: shouldReduceMotion ? 0 : 0.68,
              }}
              className="mt-11 flex flex-wrap items-center gap-4"
            >
              <Button href="#contact" variant="primary">
                Get a Quote
              </Button>

              <Button href="#work" variant="secondary">
                Explore Our Work
              </Button>
            </motion.div>
          </div>

          {/* Right: New rotating golden 3D globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.8,
              delay: shouldReduceMotion ? 0 : 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative mx-auto w-full min-w-0 max-w-[680px] lg:max-w-none"
          >
            <div
              className="pointer-events-none absolute inset-0 rounded-full bg-accent/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <TechGlobe />
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
