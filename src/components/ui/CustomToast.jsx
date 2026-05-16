import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

/* ═══════════════════════════════════════════════════════════
   Type configuration
═══════════════════════════════════════════════════════════ */
const TYPES = {
  success: {
    icon: 'check_circle',
    fill: true,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-50',
    border: 'border-green-100',
    bar: 'from-green-500 to-green-400',
    barTrack: 'bg-green-100',
    accent: 'bg-green-500',
  },
  error: {
    icon: 'cancel',
    fill: true,
    iconColor: 'text-red-600',
    iconBg: 'bg-red-50',
    border: 'border-red-100',
    bar: 'from-red-500 to-red-400',
    barTrack: 'bg-red-100',
    accent: 'bg-red-500',
  },
  warning: {
    icon: 'warning',
    fill: true,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-50',
    border: 'border-amber-100',
    bar: 'from-amber-500 to-amber-400',
    barTrack: 'bg-amber-100',
    accent: 'bg-amber-500',
  },
  info: {
    icon: 'info',
    fill: true,
    iconColor: 'text-[#4f378a]',
    iconBg: 'bg-[#4f378a]/10',
    border: 'border-[#4f378a]/15',
    bar: 'from-[#4f378a] to-[#6750a4]',
    barTrack: 'bg-[#4f378a]/10',
    accent: 'bg-[#4f378a]',
  },
  loading: {
    icon: null,
    fill: false,
    iconColor: 'text-slate-500',
    iconBg: 'bg-slate-100',
    border: 'border-slate-200',
    bar: null,
    barTrack: null,
    accent: 'bg-slate-400',
  },
};

/* ═══════════════════════════════════════════════════════════
   CustomToast component
═══════════════════════════════════════════════════════════ */
const CustomToast = ({ t, type = 'info', message, duration = 4000 }) => {
  const cfg = TYPES[type] ?? TYPES.info;
  const hasBar = type !== 'loading' && Number.isFinite(duration);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={
        t.visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: -14, scale: 0.93 }
      }
      transition={{
        duration: t.visible ? 0.32 : 0.22,
        ease: t.visible ? [0.34, 1.56, 0.64, 1] : [0.4, 0, 0.8, 1],
      }}
      style={{ pointerEvents: 'auto', willChange: 'transform, opacity' }}
      className={`relative flex items-start gap-3 bg-white border rounded-2xl overflow-hidden shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12),0_2px_8px_-2px_rgba(0,0,0,0.06)] w-full min-w-[280px] max-w-[380px] ${cfg.border}`}
    >
      {/* Left accent strip */}
      <div className={`absolute right-0 top-0 bottom-0 w-[3px] ${cfg.accent} rounded-r-2xl`} />

      {/* Inner padding wrapper */}
      <div className="flex items-start gap-3 px-4 pt-3.5 pb-3 w-full">
        {/* Icon */}
        <div
          className={`shrink-0 w-9 h-9 rounded-xl ${cfg.iconBg} flex items-center justify-center mt-0.5`}
        >
          {type === 'loading' ? (
            <motion.div
              className="w-5 h-5 rounded-full border-2 border-slate-200 border-t-slate-500"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
            />
          ) : (
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.05, duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
              className={`material-symbols-outlined text-xl leading-none select-none ${cfg.iconColor}`}
              style={{ fontVariationSettings: cfg.fill ? "'FILL' 1" : "'FILL' 0" }}
            >
              {cfg.icon}
            </motion.span>
          )}
        </div>

        {/* Message */}
        <p className="flex-1 text-sm font-medium text-on-surface leading-relaxed pt-1.5 text-right">
          {message}
        </p>

        {/* Dismiss button */}
        <button
          type="button"
          onClick={() => toast.dismiss(t.id)}
          className="shrink-0 -mt-0.5 -mr-0.5 w-7 h-7 rounded-full flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-all duration-150 active:scale-90"
        >
          <span className="material-symbols-outlined text-base leading-none select-none">
            close
          </span>
        </button>
      </div>

      {/* Progress bar */}
      {hasBar && (
        <div className={`absolute bottom-0 left-0 right-0 h-[3px] ${cfg.barTrack}`}>
          <motion.div
            className={`h-full bg-gradient-to-l ${cfg.bar} origin-right`}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{
              duration: duration / 1000,
              ease: 'linear',
              delay: 0.08,
            }}
          />
        </div>
      )}
    </motion.div>
  );
};

export default CustomToast;
