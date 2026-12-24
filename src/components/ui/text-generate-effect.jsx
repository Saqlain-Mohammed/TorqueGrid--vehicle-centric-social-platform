// Aceternity UI Text Generate Effect, adapted for reduced motion and inline text
import { useEffect } from 'react'
import { motion, stagger, useAnimate, useReducedMotion } from 'framer-motion'

export function TextGenerateEffect({ words }) {
  const [scope, animate] = useAnimate()
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const playback = animate('span', { opacity: [0, 1], y: [5, 0] },
      { duration: 0.25, delay: stagger(0.035) })
    return () => playback.stop()
  }, [animate, reduce, words])
  return <span ref={scope}>{words.split(' ').map((word, i) =>
    <motion.span style={{display:'inline-block'}} key={word+i}>{word}&nbsp;</motion.span>
  )}</span>
}
