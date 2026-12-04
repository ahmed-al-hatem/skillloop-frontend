import { motion, useReducedMotion, type Transition } from 'motion/react';
import { Coin3D } from '@/features/wallet';

/** One loop: sway to show both sides of the edge, then a full turn (ends where it started). */
const TURN = { rotateY: [-28, 28, -28, 332] };
const TURN_TIMING: Transition = {
  duration: 5,
  times: [0, 0.35, 0.7, 1],
  repeat: Infinity,
  ease: 'easeInOut',
};
const FLOAT: Transition = { duration: 2.5, repeat: Infinity, ease: 'easeInOut' };

/**
 * The gift's coin: a thick 3D coin that floats over its shadow, sways to show its ridged edge
 * and turns over now and then. Still (slightly turned) with `prefers-reduced-motion`.
 */
export function SpinningCoin() {
  const reduceMotion = useReducedMotion();
  return (
    <div className="relative flex size-[100px] items-center justify-center perspective-[600px]">
      {/* Floor shadow: shrinks and fades as the coin rises. */}
      <motion.span
        aria-hidden="true"
        className="absolute bottom-0.5 h-2.5 w-14 rounded-full bg-black/25 blur-[3px] light:bg-black/20"
        animate={reduceMotion ? undefined : { scaleX: [1, 0.8, 1], opacity: [1, 0.6, 1] }}
        transition={FLOAT}
      />
      <motion.div
        className="transform-3d"
        animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
        transition={FLOAT}
      >
        <motion.div
          className="transform-3d"
          initial={{ rotateX: 14, rotateY: -28 }}
          animate={reduceMotion ? undefined : TURN}
          transition={TURN_TIMING}
        >
          <Coin3D className="[--coin-depth:12px] [--coin-size:80px]" />
        </motion.div>
      </motion.div>
    </div>
  );
}
