"use client"

import { useRef, useEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import testimonialsData from "@/data/testimonials.json"

gsap.registerPlugin(ScrollTrigger)

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current || !headerRef.current || !gridRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(headerRef.current, {
        x: -60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: headerRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      })

      const cards = gridRef.current?.querySelectorAll("article")
      if (cards && cards.length > 0) {
        gsap.from(cards, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="relative py-20 md:py-24 pl-6 md:pl-28 pr-6 md:pr-12 border-t border-border/30"
    >
      <div ref={headerRef} className="mb-10">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          {testimonialsData.eyebrow}
        </span>
        <h2 className="mt-4 font-[var(--font-bebas)] text-5xl md:text-7xl tracking-tight">
          {testimonialsData.title}
        </h2>
        <p className="mt-4 max-w-md font-mono text-xs text-muted-foreground leading-relaxed">
          {testimonialsData.intro}
        </p>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonialsData.items.map((item, index) => (
          <article
            key={index}
            className="group relative flex flex-col justify-between border border-border/40 p-8 transition-all duration-500 hover:-translate-y-2 hover:border-accent/60"
          >
            <span className="font-[var(--font-bebas)] text-6xl leading-none text-accent/40">“</span>
            <p className="mt-4 font-mono text-xs text-foreground/85 leading-relaxed flex-1">{item.quote}</p>
            <div className="mt-8 border-t border-border/30 pt-5">
              <div className="font-[var(--font-bebas)] text-2xl tracking-tight group-hover:text-accent transition-colors duration-300">
                {item.author}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {item.role}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
