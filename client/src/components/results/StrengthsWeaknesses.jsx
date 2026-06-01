import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

const itemVariantsRight = {
  hidden: { opacity: 0, x: 12 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

function Section({ title, icon: Icon, iconClass, headerClass, items, variant }) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <Icon size={18} className={iconClass} strokeWidth={2} />
        <h3 className="text-base font-semibold text-white">{title}</h3>
      </div>

      {!items?.length ? (
        <p className="text-sm text-gray-500 italic">None identified.</p>
      ) : (
        <motion.ul
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {items.map((item, idx) => (
            <motion.li key={idx} variants={variant} className="flex items-start gap-3">
              <Icon
                size={14}
                className={`${iconClass} flex-shrink-0 mt-0.5`}
                strokeWidth={2.5}
              />
              <span className="text-sm text-gray-300 leading-relaxed">{item}</span>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

export default function StrengthsWeaknesses({ strengths, weaknesses }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <Section
        title="Strengths"
        icon={CheckCircle2}
        iconClass="text-green-400"
        items={strengths}
        variant={itemVariants}
      />
      <Section
        title="Areas to Improve"
        icon={AlertTriangle}
        iconClass="text-amber-400"
        items={weaknesses}
        variant={itemVariantsRight}
      />
    </div>
  );
}
