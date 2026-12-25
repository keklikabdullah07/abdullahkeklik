"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export const EASE_EDITORIAL: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  duration?: number;
}

export function RevealOnScroll({
  children,
  className = "",
  delay = 0,
  yOffset = 20,
  duration = 0.65,
}: RevealOnScrollProps) {
  const shouldReduceMotion = useReducedMotion();

  // Düz <div> dönmek yasak: sunucunun satır içi opacity:0 stili React tarafından
  // kaldırılmadığı için bölüm hareket azaltma açıkken görünmez kalır.
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      animate={shouldReduceMotion ? { opacity: 1, y: 0 } : undefined}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={shouldReduceMotion ? undefined : { once: true, margin: "-40px" }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
