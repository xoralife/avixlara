"use client"

import { useEffect, useRef, useState } from "react"
import { ScrambleTextOnHover } from "@/components/scramble-text"
import { SplitFlapText, SplitFlapAudioProvider, SplitFlapSoundIndicator } from "@/components/split-flap-text"
import { AnimatedNoise } from "@/components/animated-noise"
import { BitmapChevron } from "@/components/bitmap-chevron"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import heroData from "@/data/hero.json"

gsap.registerPlugin(ScrollTrigger)

function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
  delay = 0,
  animationKey = 0,
}: {
  value: number
  decimals?: number
  suffix?: string
  delay?: number
  animationKey?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const counter = { val: 0 }
    const tween = gsap.to(counter, {
      val: value,
      duration: 1.8,
      delay: animationKey === 0 ? delay : 0,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${counter.val.toFixed(decimals)}${suffix}`
      },
    })

    return () => {
      tween.kill()
    }
  }, [value, decimals, suffix, delay, animationKey])

  return <span ref={ref}>{`0${suffix}`}</span>
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [statKeys, setStatKeys] = useState(heroData.stats.map(() => 0))

  useEffect(() => {
    if (!sectionRef.current || !contentRef.current) return

    const ctx = gsap.context(() => {
      gsap.to(contentRef.current, {
        y: -100,
        opacity: 0,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="hero" className="relative min-h-screen flex items-center pl-6 md:pl-28 pr-6 md:pr-12">
      <AnimatedNoise opacity={0.03} />

      {/* Left vertical labels */}
      <div className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground -rotate-90 origin-left block whitespace-nowrap">
          {heroData.verticalLabel}
        </span>
      </div>

      {/* Main content */}
      <div ref={contentRef} className="flex-1 w-full">
        <SplitFlapAudioProvider>
          <div className="relative">
            <SplitFlapText text={heroData.splitFlapText} speed={heroData.splitFlapSpeed} />
            <div className="mt-4">
              <SplitFlapSoundIndicator />
            </div>
          </div>
        </SplitFlapAudioProvider>

        <h2 className="font-[var(--font-bebas)] text-muted-foreground/60 text-[clamp(1rem,3vw,2rem)] mt-4 tracking-wide">
          {heroData.headline}
        </h2>

        <p className="mt-12 max-w-md font-mono text-sm text-muted-foreground leading-relaxed">{heroData.description}</p>

        <div className="mt-16 flex items-center gap-8">
          <a
            href={heroData.primaryCtaHref}
            className="group inline-flex items-center gap-3 border border-foreground/20 px-6 py-3 font-mono text-xs uppercase tracking-widest text-foreground hover:border-accent hover:text-accent transition-all duration-200"
          >
            <ScrambleTextOnHover text={heroData.primaryCta} as="span" duration={0.6} />
            <BitmapChevron className="transition-transform duration-[400ms] ease-in-out group-hover:rotate-45" />
          </a>
          <a
            href={heroData.secondaryCtaHref}
            className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors duration-200"
          >
            {heroData.secondaryCta}
          </a>
        </div>

        {/* Stats with count-up animation on load and hover */}
        <div className="mt-16 pt-8 border-t border-border/30 grid grid-cols-3 gap-6 max-w-lg">
          {heroData.stats.map((stat, index) => (
            <div
              key={stat.label}
              className="cursor-pointer group"
              onMouseEnter={() =>
                setStatKeys((prev) => prev.map((key, i) => (i === index ? key + 1 : key)))
              }
            >
              <div className="font-[var(--font-bebas)] text-4xl md:text-5xl tracking-tight text-accent group-hover:brightness-125 transition-all duration-200">
                <AnimatedNumber
                  value={stat.value}
                  decimals={stat.decimals}
                  suffix={stat.suffix}
                  delay={index * 0.15}
                  animationKey={statKeys[index]}
                />
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors duration-200">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating info tag */}
      <div className="absolute bottom-8 right-8 md:bottom-12 md:right-12">
        <div className="border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {heroData.versionTag}
        </div>
      </div>
    </section>
  )
}
