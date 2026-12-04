import { useEffect, useId, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { cn } from '@/shared/lib/cn';

/** Paths of the brand logo (`shared/assets/brand/logo-on-*.svg`), split by color. */
const LETTER_PATHS = [
  // k
  'M302.5879.1376h46.94l-34.3732,110.7013c-.0479,2.7498,2.1376,4.3777,4.7635,3.534,18.4538-17.8818,40.4033-43.6338,58.9782-62.0231h46.4384l-82.3749,90.6852c-.0054.9719.5572,1.7131.9586,2.5298,4.8827,9.935,22.3673,38.1754,30.7532,44.0476,23.1157,16.1865,33.1617-18.9423,37.7439-34.4644,7.6776-26.0077,31.9961-103.3003,31.9961-103.3003h45.183l-42.083,139.3408c-13.3326,39.3171-50.6767,54.3361-86.6165,38.3061-28.102-12.5342-41.2711-41.8317-54.1231-67.8706-1.6861-2.7501-4.9859-3.3667-6.4781-.1181l-22.0545,72.5785h-48.1951c3.1171-12.3604,8.4644-26.5333,12.1822-38.7739,14.2006-46.7545,27.8328-93.6963,42.4054-140.3342L302.5879.1376Z',
  // l
  'M567.4675.6598c-.6297,3.3892-1.6944,6.6734-2.6244,9.9726-.1351.4349-.2698.9298-.4049,1.3796-15.971,54.2418-33.1121,108.2588-48.3183,162.7705-1.1547,4.049-.8549,8.458,1.0647,12.2371,2.2645,4.4989,6.1783,7.918,11.1722,10.1975,1.7248.7949,3.6444,1.4696,5.6537,1.9945,3.7341.9448,7.6033,1.1997,11.4274,1.1547,4.1987-.075,9.8077-.4048,14.1415-1.0197.1201.3899.2548.7949.3599,1.1547-1.2895,8.5029-3.5093,16.6459-9.2526,23.4093-6.6883,7.8881-18.4156,12.687-30.3977,12.492-2.5793-.045-5.1587-.4349-7.6933-.9748-29.8126-6.3584-44.299-24.2491-43.6993-53.0721.1347-5.5187,1.1247-10.9924,2.6244-16.3311,5.3835-18.6555,10.6476-37.341,15.986-55.9815,9.8227-34.6266,34.0417-109.5184,34.0417-109.5184l45.9191.1349Z',
  // i dot
  'M468.9907.7838c9.523-.8282,18.2116,5.1668,21.3613,14.0578,7.1201,20.0987-17.7637,37.0287-34.1684,23.8356-15.4983-12.4642-6.2768-36.2337,12.8071-37.8934Z',
  // S
  'M185.5134,169.4277c37.5989-35.6436-32.1335-57.2414-52.1037-73.0515C88.2138,60.5952,122.186,8.0104,170.2003,2.1481c20.8793-2.5492,60.6822-.642,78.0574,17.6631l-10.9932,38.1798s-7.4845-4.7589-14.1901-8.5232c-15.9881-8.9752-36.2998-14.3938-54.2798-8.5033-11.9733,3.9226-17.6414,16.3046-8.007,26.0447,10.9971,11.1178,37.5466,20.3975,51.8828,31.8852,11.5819,9.2807,22.7111,23.025,24.1287,38.6363,7.4969,82.5593-122.3014,108.9584-181.3457,92.998C-38.6462,205.0926-2.2337,82.286,84.5156,107.4425c35.012,10.1532,60.6036,45.987,87.4447,69.0362,3.0239,1.3165,11.145-4.7681,13.5531-7.051ZM136.6901,191.4825c-18.4183-17.2826-57.9692-60.7817-85.5321-46.2721-13.2495,6.9748-15.158,23.9429-5.8441,35.2866,17.2146,20.9662,67.5933,16.1811,91.3763,10.9856Z',
];

/** The holes of the two "o"s: the eye sockets. The pupils are clipped to them. */
const EYE_HOLES = [
  'M734.557,162.2907c-6.7033,5.1588-17.3059,10.4824-29.8426,6.5684-8.3681-2.6244-13.6919-8.353-15.8212-17.0209-4.094-16.706,5.0389-40.3402,15.7912-51.0926,10.8423-10.8423,27.1436-15.4312,38.7504-10.9323,8.9231,3.4491,14.1268,11.8771,14.6669,23.7093.7945,17.1258-9.1179,37.6408-23.5446,48.7682Z',
  'M889.0195,162.2907c-6.7033,5.1588-17.3059,10.4824-29.8426,6.5684-8.3681-2.6244-13.6919-8.353-15.8212-17.0209-4.094-16.706,5.0389-40.3402,15.7912-51.0926,10.8423-10.8423,27.1436-15.4312,38.7504-10.9323,8.9231,3.4491,14.1268,11.8771,14.6669,23.7093.7945,17.1258-9.1179,37.6408-23.5446,48.7682Z',
];

const LOOP_PATHS = [
  // p
  'M951.8696,199.4503c8.256-28.4983,15.9787-55.7519,26.6157-82.3233,11.998-29.9712,34.5802-59.9686,67.5992-65.9411,57.2358-10.3527,95.364,31.0755,80.4829,83.9972-16.9406,60.2459-80.24,92.003-138.7056,99.5029l-19.1821,64.1606h-47.1908l18.0545-61.0027s-12.6399-.6226-14.2144-.7536c-12.6642-1.0543-27.32-6.0259-36.9035-14.299,12.1757-7.2909,37.4252-25.544,37.6734-24.6683,16.2478,3.6233,25.7707,1.3273,25.7707,1.3273ZM1059.4353,89.6382c-25.2563,2.8519-35.4905,27.2634-42.1923,48.1735-6.1445,19.1714-12.2677,39.8655-18.1985,59.1062h0c34.1314-7.1729,73.0605-30.0826,85.6133-63.9839,7.9344-21.4283,3.7582-46.5683-25.2225-43.2958Z',
  // second o
  `M926.4358,61.0952c-18.7608-13.5267-46.1138-13.3767-71.3678.3749-23.2143,12.642-42.3197,39.7404-47.5684,67.4237-2.8645,15.0713-2.9693,36.9661,12.7319,55.7115,1.7094,2.0395,4.5289,4.9937,6.6283,6.6434.0901.06.1951.1499.3149.2549-21.7597,7.6631-39.0803,9.4477-56.0713,5.7886l-.3149-.075-37.4162,25.8387.945.5999c13.7215,8.7728,30.0828,13.1669,48.948,13.1669,19.4653,0,41.5999-4.6639,66.2392-13.9916,59.8504-22.6595,88.9732-52.3973,97.3713-99.4709,4.7838-26.7685-2.6694-49.458-20.4399-62.2649Z${EYE_HOLES[1]}`,
  // first o + l
  `M771.9732,61.0952c-18.7608-13.5267-46.1138-13.3767-71.3678.3749-23.2143,12.642-42.3197,39.7404-47.5684,67.4237-2.8645,15.0713-2.9693,36.9661,12.7319,55.7115,1.7094,2.0395,4.5289,4.9937,6.6283,6.6434.0901.06.1951.1499.3149.2549-20.4399,7.1982-36.9659,9.2078-52.9673,6.3885-12.2219-4.139-19.3602-14.1266-15.431-29.5579L656.291.135l-46.8186-.135-2.3545,6.1336c-17.4856,52.6372-31.8673,106.0843-47.2235,159.3514-1.5447,5.3387-2.4893,10.8123-2.6244,16.331-.1197,6.2686.6301,12.0571,2.2344,17.3059.015.075.045.1499.0751.2249.1201.3899.2548.7949.3599,1.1547,6.5086,19.4953,24.3091,31.3724,46.9087,35.5564,19.7651,4.3939,43.5795.6748,63.9444-5.3387,7.783-2.0845,15.8813-4.7089,24.2494-7.8881,59.8504-22.6595,88.9732-52.3973,97.3713-99.4709,4.7838-26.7685-2.6694-49.458-20.4399-62.2649Z${EYE_HOLES[0]}`,
];

/** Pupil centers at rest (the middle of each hole), in viewBox units. */
const EYES = [
  { cx: 723, cy: 129, hole: EYE_HOLES[0] },
  { cx: 877, cy: 129, hole: EYE_HOLES[1] },
] as const;

const PUPIL_R = 15;
/** How far a pupil travels from the middle of its hole (the holes are taller than wide). */
const REACH_X = 17;
const REACH_Y = 22;
/** Pointer distance (viewBox units) at which the pupil reaches the edge of the hole. */
const FULL_REACH_AT = 500;

const LOOK_SPRING = { stiffness: 260, damping: 22, mass: 0.6 };
const LID_SPRING = { stiffness: 600, damping: 40 };

/** A focused password field (or its show/hide button) shuts the eyes. */
function isSecretFocused() {
  const el = document.activeElement;
  return el instanceof Element && el.closest('[data-password-field]') !== null;
}

export type AnimatedLogoProps = { className?: string };

/**
 * The SkillLoop logo with eyes in the two "o"s: the pupils follow the pointer (or the focused
 * field), blink now and then, and shut while a password field has focus.
 * With `prefers-reduced-motion` the pupils stay in the middle and do not blink.
 */
export function AnimatedLogo({ className }: AnimatedLogoProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [shut, setShut] = useState(false);
  const [blinking, setBlinking] = useState(false);

  // Where the eyes look, in viewBox units. NaN: straight ahead.
  const targetX = useMotionValue(Number.NaN);
  const targetY = useMotionValue(Number.NaN);

  // 0 = open, 1 = shut.
  const lid = useSpring(0, LID_SPRING);
  const closed = shut || blinking;
  useEffect(() => {
    if (reduceMotion) lid.jump(closed ? 1 : 0);
    else lid.set(closed ? 1 : 0);
  }, [closed, lid, reduceMotion]);

  // Shut while a password field has focus. `focusout` fires before focus lands on the next
  // element, so read `activeElement` on the next frame.
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setShut(isSecretFocused()));
    };
    sync();
    document.addEventListener('focusin', sync);
    document.addEventListener('focusout', sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', sync);
      document.removeEventListener('focusout', sync);
    };
  }, []);

  // Follow the pointer, and look at a field when it gets focus (keyboard and touch users).
  useEffect(() => {
    if (reduceMotion) {
      targetX.set(Number.NaN);
      targetY.set(Number.NaN);
      return;
    }
    const lookAt = (clientX: number, clientY: number) => {
      const matrix = svgRef.current?.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
      targetX.set(point.x);
      targetY.set(point.y);
    };
    const onPointerMove = (event: PointerEvent) => lookAt(event.clientX, event.clientY);
    const onFocusIn = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement) || !event.target.matches('input, textarea'))
        return;
      const rect = event.target.getBoundingClientRect();
      lookAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('focusin', onFocusIn);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [reduceMotion, targetX, targetY]);

  // Blink every 3–6 s while open.
  useEffect(() => {
    if (reduceMotion || shut) return;
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          setBlinking(true);
          timer = window.setTimeout(() => {
            setBlinking(false);
            schedule();
          }, 140);
        },
        3000 + Math.random() * 3000,
      );
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      setBlinking(false);
    };
  }, [reduceMotion, shut]);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1129.8013 298.8466"
      width={217}
      height={57}
      role="img"
      aria-label="SkillLoop"
      className={cn('overflow-visible', className)}
    >
      {LETTER_PATHS.map((d) => (
        <path key={d.slice(0, 16)} d={d} className="fill-foreground" />
      ))}
      {LOOP_PATHS.map((d) => (
        <path key={d.slice(0, 16)} d={d} className="fill-brand-purple" />
      ))}
      {EYES.map((eye) => (
        <Pupil key={eye.cx} {...eye} targetX={targetX} targetY={targetY} lid={lid} />
      ))}
    </svg>
  );
}

type PupilProps = {
  cx: number;
  cy: number;
  hole: string;
  targetX: MotionValue<number>;
  targetY: MotionValue<number>;
  lid: MotionValue<number>;
};

function Pupil({ cx, cy, hole, targetX, targetY, lid }: PupilProps) {
  const clipId = useId();

  const offset =
    (axis: 'x' | 'y') =>
    ([x, y]: number[]) => {
      const dx = x - cx;
      const dy = y - cy;
      const distance = Math.hypot(dx, dy);
      if (!Number.isFinite(distance) || distance === 0) return 0;
      const reach = Math.min(1, distance / FULL_REACH_AT);
      return axis === 'x' ? (dx / distance) * REACH_X * reach : (dy / distance) * REACH_Y * reach;
    };
  const x = useSpring(useTransform([targetX, targetY], offset('x')), LOOK_SPRING);
  const y = useSpring(useTransform([targetX, targetY], offset('y')), LOOK_SPRING);

  // Shut: the pupil flattens into a line in the middle of the hole.
  const lookX = useTransform([x, lid], ([value, closed]: number[]) => value * (1 - closed));
  const lookY = useTransform([y, lid], ([value, closed]: number[]) => value * (1 - closed));
  const scaleY = useTransform(lid, [0, 1], [1, 0.14]);
  const scaleX = useTransform(lid, [0, 1], [1, 1.35]);

  return (
    <g clipPath={`url(#${clipId})`} aria-hidden="true">
      <clipPath id={clipId}>
        <path d={hole} />
      </clipPath>
      <motion.ellipse
        cx={cx}
        cy={cy}
        rx={PUPIL_R}
        ry={PUPIL_R}
        className="fill-foreground"
        style={{ x: lookX, y: lookY, scaleX, scaleY }}
      />
    </g>
  );
}
