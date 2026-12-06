"use client";

import { useI18n } from "@/context/LanguageContext";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import Image from "next/image";
import type React from "react";
import { CommissionInquiryForm } from "./CommissionInquiryForm";
import { RevealOnScroll } from "./MotionWrapper";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-alt rounded-sm";

export function GrandFinaleContact() {
  const { t } = useI18n();

  const email = "keklikabdullah07@gmail.com";
  const phone = "+90 553 167 56 69";
  const phoneRaw = "905531675669";

  return (
    <footer
      id="contact"
      className="relative w-full bg-canvas-alt text-canvas pt-28 md:pt-36 pb-16 px-6 md:px-12 mt-16 transition-colors overflow-hidden"
    >
      {/* İnce Arka Plan Taktil Işıltısı */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="max-w-7xl mx-auto flex flex-col justify-between">
        {/* Üst Künye */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-8 text-xs font-mono uppercase tracking-widest text-canvas/60">
          <span>{t.contact.sectionBadge}</span>
          <span className="text-amber font-medium">{t.contact.statusBadge}</span>
        </div>

        {/* Başlık + Birincil Doğrudan Kanallar */}
        <RevealOnScroll>
          <div className="my-16 md:my-24">
            <p className="text-sm md:text-base font-mono text-primary uppercase tracking-wider mb-6">
              {t.contact.tagline}
            </p>

            <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tight text-canvas leading-[0.95] select-none font-sans">
              LET&apos;S CRAFT
              <br />
              <span className="text-canvas/40">TOGETHER.</span>
            </h2>

            <div className="mt-10 pt-8 border-t border-white/10">
              <div className="text-xs font-mono uppercase tracking-wider text-canvas/60 mb-4">
                <span>{t.contactForm.directChannelsHeading}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <a
                  href={`https://wa.me/${phoneRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-md bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/30 text-emerald-300 font-mono text-xs uppercase tracking-wider transition-colors duration-200 ${FOCUS_RING}`}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp ({phone})</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                </a>

                <a
                  href={`mailto:${email}`}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-md bg-primary hover:bg-primary-hover text-primary-contrast font-mono text-xs uppercase tracking-wider transition-colors duration-200 ${FOCUS_RING}`}
                >
                  <Mail className="w-4 h-4" />
                  <span>{t.contact.sendEmail}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Kısa Proje Talep Formu */}
        <RevealOnScroll>
          <CommissionInquiryForm />
        </RevealOnScroll>

        {/* Alt Künye: Monogram, GitHub / LinkedIn, Telif */}
        <div className="pt-12 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8 items-end text-xs font-mono text-canvas/60">
          <div className="md:col-span-6 flex items-center gap-4">
            <div className="relative h-10 w-[60px] sm:h-12 sm:w-[72px] shrink-0 flex items-center justify-center">
              <Image
                src="/logo-monogram.png"
                alt="Abdullah Keklik Beyaz AK Monogramı"
                width={72}
                height={48}
                className="object-contain w-full h-full"
                unoptimized
              />
            </div>
            <div>
              <div className="text-canvas font-medium tracking-wide">{t.contact.footerTitle}</div>
              <div className="text-canvas/50 text-[11px] mt-0.5">{t.contact.footerLoc}</div>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-wrap gap-4 sm:gap-5 uppercase">
            <a
              href="https://github.com/keklikabdullah07"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 min-h-[32px] hover:text-primary transition-colors ${FOCUS_RING}`}
            >
              <span>GITHUB</span>
              <ArrowUpRight className="w-3 h-3 opacity-60" />
            </a>
            <a
              href="https://www.linkedin.com/in/keklikabdullah/"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 min-h-[32px] hover:text-primary transition-colors ${FOCUS_RING}`}
            >
              <span>LINKEDIN</span>
              <ArrowUpRight className="w-3 h-3 opacity-60" />
            </a>
          </div>

          <div className="md:col-span-3 text-left md:text-right text-[11px] text-canvas/40">
            <div>© 2026 ABDULLAH KEKLİK</div>
            <div className="mt-0.5 text-primary/80 font-medium">{t.contact.footerPatience}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
