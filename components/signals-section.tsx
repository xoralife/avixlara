"use client"

import { useRef, useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import servicesData from "@/data/services.json"

gsap.registerPlugin(ScrollTrigger)

export function SignalsSection() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const scrollSpeedRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const pinActiveRef = useRef(false)

  useEffect(() => {
    if (!sectionRef.current || !cursorRef.current || !scrollRef.current) return

    const section = sectionRef.current
    const cursor = cursorRef.current
    const scroller = scrollRef.current

    const EDGE_ZONE = 160
    const MAX_SPEED = 16

    const stopScroll = () => {
      scrollSpeedRef.current = 0
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }

    const tick = () => {
      const speed = scrollSpeedRef.current
      if (speed === 0) {
        rafRef.current = null
        return
      }

      const maxScroll = scroller.scrollWidth - scroller.clientWidth
      if ((speed > 0 && scroller.scrollLeft >= maxScroll - 1) || (speed < 0 && scroller.scrollLeft <= 1)) {
        stopScroll()
        return
      }

      scroller.scrollLeft += speed
      rafRef.current = requestAnimationFrame(tick)
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      gsap.to(cursor, {
        x: x,
        y: y,
        duration: 0.5,
        ease: "power3.out",
      })

      // Edge-hover auto scroll is disabled while vertical scroll drives the pinned carousel
      let speed = 0
      if (!pinActiveRef.current) {
        const scrollerRect = scroller.getBoundingClientRect()
        const fromLeft = e.clientX - scrollerRect.left
        const fromRight = scrollerRect.right - e.clientX

        if (fromRight < EDGE_ZONE) {
          speed = ((EDGE_ZONE - fromRight) / EDGE_ZONE) * MAX_SPEED
        } else if (fromLeft < EDGE_ZONE) {
          speed = -((EDGE_ZONE - fromLeft) / EDGE_ZONE) * MAX_SPEED
        }
      }

      scrollSpeedRef.current = speed
      if (speed !== 0 && rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick)
      } else if (speed === 0 && rafRef.current !== null) {
        stopScroll()
      }
    }

    const handleMouseEnter = () => setIsHovering(true)
    const handleMouseLeave = () => {
      setIsHovering(false)
      stopScroll()
    }

    section.addEventListener("mousemove", handleMouseMove)
    section.addEventListener("mouseenter", handleMouseEnter)
    section.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      stopScroll()
      section.removeEventListener("mousemove", handleMouseMove)
      section.removeEventListener("mouseenter", handleMouseEnter)
      section.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [])

  useEffect(() => {
    if (!sectionRef.current || !headerRef.current || !scrollRef.current) return

    const scroller = scrollRef.current
    const ctx = gsap.context(() => {
      // Header slide in from left
      gsap.fromTo(
        headerRef.current,
        { x: -60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        },
      )

      const getMaxScroll = () => Math.max(0, scroller.scrollWidth - scroller.clientWidth)

      // Pin the section: vertical scroll first runs through all cards horizontally,
      // then releases the page to continue downward.
      if (getMaxScroll() > 0) {
        gsap.to(scroller, {
          scrollLeft: () => getMaxScroll(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${getMaxScroll()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => {
              pinActiveRef.current = true
            },
            onEnterBack: () => {
              pinActiveRef.current = true
            },
            onLeave: () => {
              pinActiveRef.current = false
            },
            onLeaveBack: () => {
              pinActiveRef.current = false
            },
          },
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="signals"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-start pt-10 pb-8 md:pt-14 md:pb-10 pl-6 md:pl-28"
    >
      <div
        ref={cursorRef}
        className={cn(
          "pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 z-50",
          "w-12 h-12 rounded-full border-2 border-accent bg-accent",
          "transition-opacity duration-300",
          isHovering ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Section header */}
      <div ref={headerRef} className="mb-8 md:mb-12 pr-6 md:pr-12">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">{servicesData.eyebrow}</span>
        <h2 className="mt-3 md:mt-4 font-[var(--font-bebas)] text-4xl md:text-7xl tracking-tight">
          {servicesData.title.split("\n").map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h2>
        <p className="hidden md:block mt-6 max-w-md font-mono text-xs text-muted-foreground leading-relaxed">
          {servicesData.intro}
        </p>
      </div>

      {/* Horizontal scroll container */}
      <div
        ref={(el) => {
          scrollRef.current = el
          cardsRef.current = el
        }}
        className="flex gap-8 overflow-x-auto pb-8 pr-12 scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {servicesData.items.map((service, index) => (
          <SignalCard key={service.title} signal={service} index={index} />
        ))}
      </div>
    </section>
  )
}

function SignalCard({
  signal,
  index,
}: {
  signal: { tag: string; title: string; note: string; items: string[] }
  index: number
}) {
  return (
    <article
      className={cn(
        "group relative flex-shrink-0 w-80",
        "transition-transform duration-500 ease-out",
        "hover:-translate-y-2",
      )}
    >
      {/* Card with paper texture effect */}
      <div className="relative bg-card border border-border/50 md:border-t md:border-l md:border-r-0 md:border-b-0 p-8">
        {/* Top torn edge effect */}
        <div className="absolute -top-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/40 to-transparent" />

        {/* Issue number - editorial style */}
        <div className="flex items-baseline justify-between mb-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            No. {String(index + 1).padStart(2, "0")}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent/80">{signal.tag}</span>
        </div>

        {/* Title */}
        <h3 className="font-[var(--font-bebas)] text-4xl tracking-tight mb-4 group-hover:text-accent transition-colors duration-300">
          {signal.title}
        </h3>

        {/* Divider line */}
        <div className="w-12 h-px bg-accent/60 mb-6 group-hover:w-full transition-all duration-500" />

        {/* Description */}
        <p className="font-mono text-xs text-muted-foreground leading-relaxed mb-6">{signal.note}</p>

        {/* Sub-services list */}
        <ul className="space-y-2 border-t border-border/30 pt-5">
          {signal.items.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-foreground/70 group-hover:text-foreground transition-colors duration-300"
            >
              <span className="h-1 w-1 rounded-full bg-accent flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        {/* Bottom right corner fold effect */}
        <div className="absolute bottom-0 right-0 w-6 h-6 overflow-hidden">
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-background rotate-45 translate-x-4 translate-y-4 border-t border-l border-border/30" />
        </div>
      </div>

      {/* Shadow/depth layer */}
      <div className="absolute inset-0 -z-10 translate-x-1 translate-y-1 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </article>
  )
}
