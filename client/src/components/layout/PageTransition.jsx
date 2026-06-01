import { motion, AnimatePresence } from 'framer-motion'

const variants = {
  initial: { opacity: 0, y:  20 },
  animate: { opacity: 1, y:   0 },
  exit:    { opacity: 0, y: -20 },
}

const transition = {
  duration: 0.3,
  ease: [0.25, 0.46, 0.45, 0.94], // easeOutQuad
}

/**
 * Page-level transition wrapper.
 * Wrap each route's top-level component with this to get a consistent
 * fade + slide animation on entry and exit.
 *
 * Usage:
 *   <PageTransition>
 *     <MyPage />
 *   </PageTransition>
 */
export default function PageTransition({ children }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={transition}
        className="flex min-h-screen flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
