"use client"

import { useRef, useEffect, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import teamData from "@/data/team.json"
import { BitmapChevron } from "@/components/bitmap-chevron"

gsap.registerPlugin(ScrollTrigger)

interface TeamMember {
  name: string
  role: string
  image: string
  portfolio: string
  buttonLabel: string
}

function TeamCard({ member }: { member: TeamMember }) {
  const [imgError, setImgError] = useState(false)

  return (
    <article className="group relative rounded-2xl border border-border/40 bg-card p-6 flex flex-col transition-all duration-300 hover:border-accent/60 hover:-translate-y-2">
      {teamData.showImages && (
        <div className="w-full h-[272px] rounded-xl overflow-hidden mb-4 bg-foreground/[0.04]">
          <img
            src={imgError ? "/placeholder-user.jpg" : member.image}
            alt={member.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-top object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <h3 className="font-[var(--font-bebas)] text-2xl tracking-tight mb-1 group-hover:text-accent transition-colors duration-300">
        {member.name}
      </h3>
      <p className="font-mono text-xs text-muted-foreground leading-relaxed mb-5 flex-1">{member.role}</p>
      <a
        href={member.portfolio}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border/50 font-mono text-[10px] uppercase tracking-widest text-foreground/70 hover:border-accent hover:text-accent hover:bg-accent/5 transition-all duration-200"
      >
        {member.buttonLabel}
        <BitmapChevron className="w-3 h-3" />
      </a>
    </article>
  )
}

export function TeamSection() {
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
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="team"
      className="relative py-32 pl-6 md:pl-28 pr-6 md:pr-12 border-t border-border/30"
    >
      <div ref={headerRef} className="mb-16">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">{teamData.eyebrow}</span>
        <h2 className="mt-4 font-[var(--font-bebas)] text-5xl md:text-7xl tracking-tight">{teamData.title}</h2>
        <p className="mt-6 max-w-md font-mono text-xs text-muted-foreground leading-relaxed">{teamData.intro}</p>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {teamData.members.map((member) => (
          <TeamCard key={member.name} member={member} />
        ))}
      </div>
    </section>
  )
}
