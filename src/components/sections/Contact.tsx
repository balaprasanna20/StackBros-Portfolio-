"use client";

import { useState } from "react";
import Footer from "./Footer";
import { AnimatePresence, motion } from "framer-motion";
import { site, services, isPlaceholder } from "@/lib/content";
import { bus } from "@/lib/scroll";
import { Eyebrow, FadeUp, SplitReveal } from "@/components/ui/Reveal";
import Magnetic from "@/components/ui/Magnetic";

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const [service, setService] = useState(services[0].title);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [name, setName] = useState("");

  const whatsapp = isPlaceholder(site.whatsapp) ? null : `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi StackBros, I would like to discuss a project.")}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const contact = String(form.get("contact") || "").trim();
    if (!contact) {
      setError("Add an email or WhatsApp number so we can reply.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          contact,
          service,
          idea: form.get("idea"),
          company: form.get("company"), // honeypot
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setName(String(form.get("name") || ""));
      setStatus("sent");
      bus.emit("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="theme-light pointer-events-none relative flex min-h-[100svh] flex-col justify-between pt-32">
      {/* beige panel behind the paper plane; the navy footer rolls over its bottom */}
      <div aria-hidden className="absolute inset-0 -z-20 rounded-t-[40px] bg-[#F5EBDF] md:rounded-t-[72px]" />
      <div className="mx-auto w-full max-w-7xl px-5 md:px-10">
        <div className="pointer-events-auto max-w-xl">
          <div className="scrim text-[#031A2C]">
          <Eyebrow tone="light">04 / Start a project</Eyebrow>
          <h2 className="section-title">
            <SplitReveal text="What are you" /> <br />
            <SplitReveal text="building?" delay={0.12} className="font-serif-italic font-medium text-[#8A6A45]" />
          </h2>
          <FadeUp delay={0.15}>
            <p className="mt-6 text-[#031A2C]/75">Takes 30 seconds. We reply within one business day.</p>
          </FadeUp>
          </div>

          <FadeUp delay={0.25}>
            <div className="glass-card mt-10 p-6 md:p-8">
              <AnimatePresence mode="wait">
                {status === "sent" ? (
                  <motion.div key="sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-6">
                    <p className="eyebrow text-[#C19E7B]">Brief received ✓</p>
                    <h3 className="mt-3 text-3xl font-bold">Thanks{name ? `, ${name}` : ""}!</h3>
                    <p className="mt-3 text-white/80">Your idea is on its way to us. We&apos;ll reply within one business day.</p>
                    <button type="button" onClick={() => setStatus("idle")} className="btn-ghost mt-6">
                      Send another
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5" noValidate>
                    <fieldset>
                      <legend className="field-label mb-3">I need help with</legend>
                      <div className="flex flex-wrap gap-2">
                        {services.map((s) => (
                          <label key={s.title} className={`pill ${service === s.title ? "pill-on" : ""}`}>
                            <input
                              type="radio"
                              name="service"
                              value={s.title}
                              checked={service === s.title}
                              onChange={() => setService(s.title)}
                              className="sr-only"
                            />
                            {s.title}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="flex flex-col gap-2">
                        <span className="field-label">Your name</span>
                        <input name="name" autoComplete="name" className="field" placeholder="Priya" maxLength={80} />
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="field-label">Email or WhatsApp *</span>
                        <input name="contact" required autoComplete="email" className="field" placeholder="you@company.com" maxLength={120} />
                      </label>
                    </div>
                    <label className="flex flex-col gap-2">
                      <span className="field-label">Your idea (optional)</span>
                      <textarea name="idea" rows={3} className="field resize-none" placeholder="A booking site for my clinic…" maxLength={2000} />
                    </label>
                    {/* honeypot: real people never see or fill this */}
                    <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

                    {status === "error" && (
                      <p role="alert" className="rounded-lg bg-red-400/15 px-4 py-3 text-sm text-red-100">
                        {error} You can also email{" "}
                        <a className="underline" href={`mailto:${site.email}`}>
                          {site.email}
                        </a>
                        .
                      </p>
                    )}

                    <Magnetic strength={0.15}>
                      <button type="submit" disabled={status === "sending"} className="btn-primary w-full justify-center disabled:opacity-60">
                        <span className="relative z-10">{status === "sending" ? "Sending…" : "Send project brief"}</span>
                        <span className="relative z-10">↗</span>
                      </button>
                    </Magnetic>
                    <p className="text-center text-sm text-white/65">
                      Prefer chat?{" "}
                      {whatsapp ? (
                        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="link-underline text-white">
                          WhatsApp us
                        </a>
                      ) : (
                        <span className="placeholder">WhatsApp [add number]</span>
                      )}{" "}
                      ·{" "}
                      <a href={site.phoneHref} className="link-underline text-white">
                        {site.phone}
                      </a>{" "}
                      ·{" "}
                      <a href={`mailto:${site.email}`} className="link-underline text-white">
                        {site.email}
                      </a>
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </FadeUp>
        </div>
      </div>

      <Footer />
    </section>
  );
}
