import { motion } from 'framer-motion'

const SIZE = 220
const STROKE = 10
const R = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * R

export default function RingTimer({ remaining, total, accent, running }) {
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0')
  const secs = String(remaining % 60).padStart(2, '0')
  const fraction = total > 0 ? remaining / total : 1

  // stroke-dashoffset 控制进度：0 = 满圆，CIRCUMFERENCE = 空圆
  const offset = CIRCUMFERENCE * (1 - fraction)

  return (
    <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} style={{ transform: 'rotate(-90deg)' }}>
        {/* 轨道环 */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={STROKE}
        />
        {/* 进度环：用 motion 平滑过渡 dashoffset */}
        <motion.circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={accent}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 8px ${accent}88)`,
          }}
        />
      </svg>

      {/* 中央时间文字 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          className="text-white font-semibold tracking-tight leading-none"
          style={{ fontSize: 62, fontVariantNumeric: 'tabular-nums' }}
          animate={{ scale: running ? [1, 1.02, 1] : 1 }}
          transition={running ? { duration: 1, repeat: Infinity, ease: 'easeInOut' } : {}}
        >
          {mins}:{secs}
        </motion.div>
        <div className="text-white/40 text-xs mt-2 font-medium tracking-widest uppercase">
          {running ? 'running' : remaining === total ? 'ready' : 'paused'}
        </div>
      </div>
    </div>
  )
}
