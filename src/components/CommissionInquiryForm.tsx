"use client";

import { useI18n } from "@/context/LanguageContext";
import { ArrowUpRight, Mail, MessageSquare, Send } from "lucide-react";
import type React from "react";
import { useState } from "react";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-alt rounded-sm";

const ERROR_ID = "inquiry-form-error";

export function CommissionInquiryForm() {
  const { t, locale } = useI18n();

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasError = errorMessage !== null;

  const validate = (): boolean => {
    if (!name.trim() || !contact.trim()) {
      setErrorMessage(t.contactForm.validationError);
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const siteUrl = "https://abdullahkeklik.dev";
    const textPayload = `*PARTRIDGE // ${t.contactForm.templateRequestTitle}*\n\n*${t.contactForm.templateFromLabel}:* ${name.trim()}\n*${t.contactForm.templateContactLabel}:* ${contact.trim()}\n\n*${t.contactForm.templateMessageLabel}:*\n${message.trim() || t.contactForm.templateDefaultMessage}\n\n_${siteUrl} ${t.contactForm.templateSentVia}_`;

    window.open(
      `https://wa.me/905531675669?text=${encodeURIComponent(textPayload)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const subject = encodeURIComponent(`${t.contactForm.emailSubjectPrefix}: ${name.trim()}`);
    const bodyPayload = `${t.contactForm.emailBodyTitle}\n========================\n\n${t.contactForm.templateNameLabel}: ${name.trim()}\n${t.contactForm.templateContactLabel}: ${contact.trim()}\n\n${t.contactForm.templateMessageLabel}:\n${message.trim() || t.contactForm.templateDefaultMessage}\n\n---\n${t.contactForm.emailSentDateLabel}: ${new Date().toLocaleDateString(locale)}\n`;

    window.location.href = `mailto:keklikabdullah07@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyPayload)}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-12 bg-surface/40 border border-white/10 rounded-xl p-6 sm:p-10 backdrop-blur-md shadow-2xl relative overflow-hidden">
      {/* İnce Taktil Üst Hat */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      {/* Başlık ve Editoryal Künye */}
      <div className="mb-8 border-b border-white/10 pb-6">
        <div className="text-[11px] font-mono uppercase tracking-widest text-primary font-semibold mb-2">
          {t.contactForm.badge}
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-canvas font-sans">
          {t.contactForm.title}
        </h3>
        <p className="text-sm font-sans text-canvas/70 mt-2 max-w-2xl leading-relaxed">
          {t.contactForm.subtitle}
        </p>
      </div>

      <form className="space-y-6">
        {/* Ad Soyad ve İletişim Bilgisi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="inquiry-name"
              className="block text-xs font-mono uppercase tracking-wider text-canvas/80"
            >
              {t.contactForm.nameLabel} <span className="text-primary">*</span>
            </label>
            <input
              id="inquiry-name"
              type="text"
              value={name}
              aria-invalid={hasError}
              aria-describedby={hasError ? ERROR_ID : undefined}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={t.contactForm.namePlaceholder}
              className={`w-full bg-white/5 border border-white/15 focus:border-primary focus:bg-white/[0.08] text-canvas rounded-md px-4 py-3 text-sm font-sans placeholder:text-canvas/30 transition-all duration-200 ${FOCUS_RING}`}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="inquiry-contact"
              className="block text-xs font-mono uppercase tracking-wider text-canvas/80"
            >
              {t.contactForm.contactLabel} <span className="text-primary">*</span>
            </label>
            <input
              id="inquiry-contact"
              type="text"
              value={contact}
              aria-invalid={hasError}
              aria-describedby={hasError ? ERROR_ID : undefined}
              onChange={(e) => {
                setContact(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={t.contactForm.contactPlaceholder}
              className={`w-full bg-white/5 border border-white/15 focus:border-primary focus:bg-white/[0.08] text-canvas rounded-md px-4 py-3 text-sm font-sans placeholder:text-canvas/30 transition-all duration-200 ${FOCUS_RING}`}
            />
          </div>
        </div>

        {/* Mesaj / Not */}
        <div className="space-y-2 pt-2">
          <label
            htmlFor="inquiry-message"
            className="block text-xs font-mono uppercase tracking-wider text-canvas/80"
          >
            {t.contactForm.messageLabel}
          </label>
          <textarea
            id="inquiry-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.contactForm.messagePlaceholder}
            className={`w-full bg-white/5 border border-white/15 focus:border-primary focus:bg-white/[0.08] text-canvas rounded-md p-4 text-sm font-sans placeholder:text-canvas/30 transition-all duration-200 resize-y ${FOCUS_RING}`}
          />
        </div>

        {/* Hata Bildirimi */}
        {errorMessage && (
          <div
            id={ERROR_ID}
            role="alert"
            aria-live="polite"
            className="p-3 rounded bg-red-950/60 border border-red-500/40 text-red-200 text-xs font-mono"
          >
            {errorMessage}
          </div>
        )}

        {/* Çift Aksiyon Butonları (WhatsApp & E-posta) */}
        <div className="pt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleWhatsAppSubmit}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-mono text-xs uppercase tracking-wider font-semibold transition-all duration-200 shadow-md hover:shadow-emerald-950 active:translate-y-[1px] ${FOCUS_RING}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{t.contactForm.submitWhatsApp}</span>
            <ArrowUpRight className="w-4 h-4 opacity-80" />
          </button>

          <button
            type="button"
            onClick={handleEmailSubmit}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-white/10 hover:bg-white/15 active:bg-white/20 border border-white/20 text-canvas font-mono text-xs uppercase tracking-wider font-semibold transition-all duration-200 active:translate-y-[1px] ${FOCUS_RING}`}
          >
            <Mail className="w-4 h-4 text-primary" />
            <span>{t.contactForm.submitEmail}</span>
            <Send className="w-3.5 h-3.5 opacity-80" />
          </button>
        </div>
      </form>
    </div>
  );
}
