"use client"

import { useRef, useEffect, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import contactData from "@/data/contact.json"
import { BitmapChevron } from "@/components/bitmap-chevron"

gsap.registerPlugin(ScrollTrigger)

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")
  const [feedback, setFeedback] = useState("")

  useEffect(() => {
    if (!sectionRef.current || !headerRef.current || !formRef.current) return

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

      gsap.from(formRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: formRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    setStatus("sending")
    setFeedback("")

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          service: String(data.get("service") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setStatus("error")
        setFeedback(result?.error || contactData.errorMessage)
        return
      }

      setStatus("success")
      setFeedback(contactData.successMessage)
      form.reset()
    } catch {
      setStatus("error")
      setFeedback(contactData.errorMessage)
    }
  }

  const inputClass =
    "w-full bg-transparent border border-border/50 px-4 py-3 font-mono text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-accent transition-colors duration-200"

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative py-32 pl-6 md:pl-28 pr-6 md:pr-12 border-t border-border/30"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        <div ref={headerRef}>
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">{contactData.eyebrow}</span>
          <h2 className="mt-4 font-[var(--font-bebas)] text-5xl md:text-7xl tracking-tight">{contactData.title}</h2>
          <p className="mt-6 max-w-md font-mono text-xs text-muted-foreground leading-relaxed">
            {contactData.description}
          </p>
          <a
            href={`mailto:${contactData.email}`}
            className="mt-10 inline-flex items-center gap-3 border-b border-accent/50 pb-1 font-mono text-sm text-accent hover:border-accent transition-colors duration-200"
          >
            {contactData.email}
            <BitmapChevron className="w-3 h-3" />
          </a>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-name" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                {contactData.labels.name}
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                placeholder="Your name"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                {contactData.labels.email}
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                placeholder="you@company.com"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-service" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
              {contactData.labels.service}
            </label>
            <select id="contact-service" name="service" required className={inputClass} defaultValue="">
              <option value="" disabled>
                Select a service
              </option>
              {contactData.serviceOptions.map((option) => (
                <option key={option} value={option} className="bg-background text-foreground">
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
              {contactData.labels.message}
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              placeholder="Tell us about your project..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={status === "sending"}
            className="group inline-flex items-center gap-3 border border-foreground/30 px-6 py-3 font-mono text-xs uppercase tracking-widest text-foreground hover:border-accent hover:text-accent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "sending" ? contactData.labels.sending : contactData.labels.submit}
            <BitmapChevron className="transition-transform duration-[400ms] ease-in-out group-hover:rotate-45" />
          </button>

          {feedback && (
            <p
              className={`font-mono text-xs ${status === "error" ? "text-red-400" : "text-accent"}`}
              role="status"
            >
              {feedback}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
