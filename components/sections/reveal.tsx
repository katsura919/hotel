"use client"

import { motion, useReducedMotion } from "motion/react"
import { createContext, useContext, type CSSProperties, type ReactNode } from "react"

// When true, sections render statically (no entry animation). The builder
// canvas turns this on so previews don't sit hidden until scrolled into view.
const StaticContext = createContext(false)

export function StaticMotionProvider({ children }: { children: ReactNode }) {
  return <StaticContext.Provider value={true}>{children}</StaticContext.Provider>
}

type RevealProps = {
  children: ReactNode
  className?: string
  style?: CSSProperties
  delay?: number
  y?: number
}

// Fade-and-rise on scroll into view. Honors prefers-reduced-motion and the
// static context (builder). Motion is motivated: it sequences content as the
// guest scrolls, guiding attention section by section.
export function Reveal({
  children,
  className,
  style,
  delay = 0,
  y = 24,
}: RevealProps) {
  const reduce = useReducedMotion()
  const isStatic = useContext(StaticContext)

  if (reduce || isStatic) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    )
  }

  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
