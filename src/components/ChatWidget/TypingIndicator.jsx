import { motion } from 'framer-motion';

const dotVariants = {
  initial: { y: 0, opacity: 0.4 },
  animate: { y: [-2, -6, -2], opacity: [0.4, 1, 0.4] },
};

const Dot = ({ delay }) => (
  <motion.span
    className="block w-2 h-2 rounded-full bg-on-surface-variant"
    variants={dotVariants}
    initial="initial"
    animate="animate"
    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay }}
  />
);

const TypingIndicator = () => (
  <div
    role="status"
    aria-label="المساعد يكتب"
    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-surface-container-high w-fit"
  >
    <Dot delay={0} />
    <Dot delay={0.15} />
    <Dot delay={0.3} />
  </div>
);

export default TypingIndicator;
