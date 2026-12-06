import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { formatPoints } from '@/shared/lib/format';
import {
  endPointsFlight,
  FLIGHT_COINS,
  FLIGHT_STAGGER,
  POINTS_FALLBACK_ATTR,
  POINTS_TARGET_ATTR,
  setShownPoints,
  type PointsFlight,
} from '../lib/pointsCelebration';
import { Coin3D } from './Coin3D';

const COINS = FLIGHT_COINS;
/** Flying coin size (px), and its scale on landing to match the 24px header icon. */
const COIN_SIZE = 36;
const LANDING_SCALE = 24 / COIN_SIZE;
/** Seconds between two coins: small enough that they read as one line along the path. */
const STAGGER = FLIGHT_STAGGER;
/** Seconds one coin takes from the gift to the balance. */
const FLIGHT = 1.1;
/**
 * Same easing for every coin, so each one follows the one before it along the path. A soft start
 * out of the gift, then steady and a little faster into the balance: no slowing down at the end,
 * so the coins keep their spacing instead of piling up on the balance.
 */
const PATH_EASE = [0.32, 0, 0.67, 0.95] as const;

type Point = { x: number; y: number };

const isShown = (el: Element) => el.getClientRects().length > 0;

function center(el: Element): Point {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * Where the coins land: the header balance's coin icon; when it is hidden (phones), the element
 * that opens it (the menu button); else the top end corner.
 */
function findTarget(): { point: Point; element: HTMLElement | null } {
  const balance = [...document.querySelectorAll<HTMLElement>(`[${POINTS_TARGET_ATTR}]`)].find(
    isShown,
  );
  if (balance) return { point: center(balance.querySelector('img') ?? balance), element: balance };
  const fallback = [...document.querySelectorAll<HTMLElement>(`[${POINTS_FALLBACK_ATTR}]`)].find(
    isShown,
  );
  if (fallback) return { point: center(fallback), element: fallback };
  const rtl = document.documentElement.dir === 'rtl';
  return { point: { x: rtl ? 32 : window.innerWidth - 32, y: 32 }, element: null };
}

type Path = [Point, Point, Point, Point];

/**
 * One curved path for every coin (cubic Bézier): it leaves the gift sideways, away from the
 * balance, swings round and comes up into the balance from below.
 */
function flightPath(from: Point, to: Point): Path {
  const dx = to.x - from.x;
  const distance = Math.hypot(dx, to.y - from.y);
  return [
    from,
    { x: from.x - dx * 0.35, y: from.y - distance * 0.12 },
    { x: to.x + dx * 0.1, y: to.y + distance * 0.45 },
    to,
  ];
}

function pointAt([p0, p1, p2, p3]: Path, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

export type CoinFlightProps = { flight: PointsFlight };

/**
 * One `celebratePoints` run: a line of coins leaves the gift, follows one curved path to the
 * header balance, and the balance counts up smoothly while they land. Loaded on demand by
 * `PointsCelebrationHost`.
 */
export function CoinFlight({ flight }: CoinFlightProps) {
  const { source, from, to } = flight;
  // Measured once when the flight starts (the component is keyed by flight).
  const [target] = useState(findTarget);
  const [path] = useState(() =>
    flightPath(
      { x: source.left + source.width / 2, y: source.top + source.height / 2 },
      target.point,
    ),
  );
  const layer = useRef<HTMLDivElement>(null);
  const landed = useRef(0);
  const counter = useRef<ReturnType<typeof animate> | null>(null);
  const pulse = useRef<ReturnType<typeof animate> | null>(null);

  // Top layer: above any open `<dialog>` (the mobile menu), which no z-index can beat.
  useEffect(() => {
    layer.current?.showPopover();
  }, []);

  // Safety net: never leave the header on the old balance (e.g. the tab was hidden mid-flight).
  useEffect(() => {
    const timer = window.setTimeout(endPointsFlight, (FLIGHT + STAGGER * COINS) * 1000 + 1500);
    return () => {
      window.clearTimeout(timer);
      counter.current?.stop();
      pulse.current?.stop();
    };
  }, []);

  const onLand = () => {
    landed.current += 1;
    if (landed.current === 1) {
      // One continuous count from the first landing to the last, not a jump per coin.
      counter.current = animate(from, to, {
        duration: STAGGER * (COINS - 1) + 0.2,
        ease: [0.3, 0, 0.3, 1],
        onUpdate: (v) => setShownPoints(Math.round(v)),
      });
    }
    if (target.element) {
      pulse.current?.stop();
      pulse.current = animate(
        target.element,
        { scale: [1.07, 1] },
        { duration: 0.22, ease: 'easeOut' },
      );
    }
    if (landed.current === COINS) {
      // Let the "+N" finish, then hand back to the real balance.
      window.setTimeout(endPointsFlight, 900);
    }
  };

  return (
    // `dir="ltr"`: coins are placed with screen coordinates measured from the left.
    <div
      ref={layer}
      popover="manual"
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 m-0 size-full max-h-none max-w-none overflow-visible border-0 bg-transparent p-0"
    >
      {Array.from({ length: COINS }, (_, i) => (
        <FlyingCoin key={i} path={path} delay={i * STAGGER} onLand={onLand} />
      ))}
      <motion.span
        className="absolute start-0 top-0 font-latin text-lg font-bold text-primary drop-shadow"
        initial={{ x: target.point.x + 14, y: target.point.y + 6, opacity: 0 }}
        animate={{
          y: [target.point.y + 6, target.point.y + 22, target.point.y + 30],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 1.4,
          delay: FLIGHT + STAGGER * (COINS - 1) - 0.1,
          times: [0, 0.3, 1],
        }}
      >
        {formatPoints(to - from, { signed: true })}
      </motion.span>
    </div>
  );
}

type FlyingCoinProps = { path: Path; delay: number; onLand: () => void };

/** A coin driven by its progress (0 → 1) along the shared path: position, size, fade and spin. */
function FlyingCoin({ path, delay, onLand }: FlyingCoinProps) {
  const progress = useMotionValue(0);
  const half = COIN_SIZE / 2;
  const x = useTransform(progress, (t) => pointAt(path, t).x - half);
  const y = useTransform(progress, (t) => pointAt(path, t).y - half);
  const scale = useTransform(progress, [0, 0.15, 0.8, 1], [0.45, 1, 1, LANDING_SCALE]);
  const opacity = useTransform(progress, [0, 0.06, 0.95, 1], [0, 1, 1, 0]);
  const rotateY = useTransform(progress, [0, 1], [0, 720]);

  const land = useEffectEvent(onLand);
  // Starts once per coin (`progress` and `delay` never change for a coin).
  useEffect(() => {
    const run = animate(progress, 1, {
      duration: FLIGHT,
      delay,
      ease: PATH_EASE,
      onComplete: () => land(),
    });
    return () => run.stop();
  }, [progress, delay]);

  return (
    <motion.div
      className="absolute start-0 top-0 will-change-transform perspective-[400px]"
      style={{ x, y, scale, opacity }}
    >
      <Spin rotateY={rotateY} />
    </motion.div>
  );
}

function Spin({ rotateY }: { rotateY: MotionValue<number> }) {
  return (
    <motion.div className="transform-3d" style={{ rotateY, rotateX: 18 }}>
      <Coin3D detail="light" className="[--coin-depth:5px] [--coin-size:36px]" />
    </motion.div>
  );
}
