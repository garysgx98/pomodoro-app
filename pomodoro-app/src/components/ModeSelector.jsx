import { motion } from 'framer-motion'
import { MODE_META } from '../App'

const MODES = ['work', 'short', 'long']
const LABELS = { work: '专注', short: '短休息', long: '长休息' }

export default function ModeSelector({ mode, onSwitch }) {
  return (
    <div className="flex justify-center px-6 pb-1">
      <div
        className="flex gap-1 p-1 rounded-2xl"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
      >
        {MODES.map(m => (
          <motion.button
            key={m}
            onClick={() => onSwitch(m)}
            className="relative px-4 py-1.5 text-sm font-medium rounded-xl transition-colors"
            style={{ color: mode === m ? '#fff' : 'rgba(255,255,255,0.45)' }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            {/* 选中指示器 */}
            {mode === m && (
              <motion.div
                layoutId="mode-pill"
                className="absolute inset-0 rounded-xl"
                style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">{LABELS[m]}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
