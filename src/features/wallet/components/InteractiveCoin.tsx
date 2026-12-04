import { useEffect, useRef, type PointerEvent } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { cn } from '@/shared/lib/cn';
import { Coin3D } from './Coin3D';

/** Largest hover tilt, in degrees, when the pointer is on the coin's edge. */
const TILT = 22;
const TILT_SPRING = { stiffness: 220, damping: 18, mass: 0.6 };
/** Speed (deg/s) one click adds to the spin. */
const PUSH = 1300;
/** Fastest spin (deg/s), however many clicks pile up. */
const MAX_SPEED = 3 * PUSH;
/** The spin slows down exponentially with this time constant (s)… */
const SLOW_DOWN = 0.6;
/** …and stops after this many of them (by then it moves under 1% of its start speed). */
const STOP_AFTER = 5;
/** Exponential slow-down as an easing: starts at the speed it was given, eases to a stop. */
const decay = (t: number) => (1 - Math.exp(-STOP_AFTER * t)) / (1 - Math.exp(-STOP_AFTER));
/** The spin stops with a face to the viewer (both faces are the same coin). */
const toFace = (angle: number) => Math.round(angle / 180) * 180;

export type InteractiveCoinProps = {
  /** Size and thickness of the coin, e.g. `[--coin-size:96px] [--coin-depth:14px]`. */
  coinClassName?: string;
  /** Placement of the coin's (still) hit area. */
  className?: string;
};

/**
 * The 3D points coin that plays: it leans towards the mouse while hovered, and a click spins it
 * around its tilted vertical axis, the way a push on that side would (left half one way, right
 * half the other), then it slows down and stops. Clicks add up: on the same side faster, on the
 * other side it brakes and turns back. Still with `prefers-reduced-motion`. Decorative only.
 */
export function InteractiveCoin({ coinClassName, className }: InteractiveCoinProps) {
  const reduceMotion = useReducedMotion();
  const tiltX = useSpring(0, TILT_SPRING);
  const tiltY = useSpring(0, TILT_SPRING);
  const spin = useMotionValue(0);
  const spinning = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => () => spinning.current?.stop(), []);

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    // The side under the pointer dips away from the viewer.
    tiltY.set(x * 2 * TILT);
    tiltX.set(-y * 2 * TILT);
  };

  const rest = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const push = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    // Pushing the left half sends it back (negative rotateY), the right half the other way.
    const side = event.clientX < rect.left + rect.width / 2 ? -1 : 1;
    // Adds to the spin it already has: the same side speeds it up, the other one brakes it.
    const velocity = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, spin.getVelocity() + side * PUSH));
    const from = spin.get();
    spinning.current?.stop();
    spinning.current = animate(spin, toFace(from + velocity * SLOW_DOWN), {
      duration: SLOW_DOWN * STOP_AFTER,
      ease: decay,
    });
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={lean}
      onPointerLeave={rest}
      onPointerDown={push}
      className={cn('cursor-pointer touch-manipulation select-none perspective-[500px]', className)}
    >
      <motion.div className="transform-3d" style={{ rotateX: tiltX, rotateY: tiltY }}>
        {/* The coin's resting pose: turned a little and seen slightly from above. */}
        <div className="[transform:rotateZ(-12deg)_rotateX(12deg)] transform-3d">
          <motion.div className="transform-3d" style={{ rotateY: spin }}>
            <Coin3D className={coinClassName} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
