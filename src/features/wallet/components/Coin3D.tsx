import pointsIconUrl from '@/shared/assets/brand/points.svg';
import { cn } from '@/shared/lib/cn';

/**
 * The coin's edge: 36 thin strips around the rim, each turned to face outwards, so together they
 * make a closed cylinder. Lit from above, and every other strip a little darker: the ridges of a
 * reeded coin edge. Literal classes (one per strip) so Tailwind can see them.
 */
const EDGE_STRIPS = [
  '[transform:rotateZ(0deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.78]',
  '[transform:rotateZ(10deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.66]',
  '[transform:rotateZ(20deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.71]',
  '[transform:rotateZ(30deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.60]',
  '[transform:rotateZ(40deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.65]',
  '[transform:rotateZ(50deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.55]',
  '[transform:rotateZ(60deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.61]',
  '[transform:rotateZ(70deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.52]',
  '[transform:rotateZ(80deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.58]',
  '[transform:rotateZ(90deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.51]',
  '[transform:rotateZ(100deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.58]',
  '[transform:rotateZ(110deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.52]',
  '[transform:rotateZ(120deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.61]',
  '[transform:rotateZ(130deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.55]',
  '[transform:rotateZ(140deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.65]',
  '[transform:rotateZ(150deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.60]',
  '[transform:rotateZ(160deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.71]',
  '[transform:rotateZ(170deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.66]',
  '[transform:rotateZ(180deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.78]',
  '[transform:rotateZ(190deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.72]',
  '[transform:rotateZ(200deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.85]',
  '[transform:rotateZ(210deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.77]',
  '[transform:rotateZ(220deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.91]',
  '[transform:rotateZ(230deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.82]',
  '[transform:rotateZ(240deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.95]',
  '[transform:rotateZ(250deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.85]',
  '[transform:rotateZ(260deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.98]',
  '[transform:rotateZ(270deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.86]',
  '[transform:rotateZ(280deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.98]',
  '[transform:rotateZ(290deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.85]',
  '[transform:rotateZ(300deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.95]',
  '[transform:rotateZ(310deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.82]',
  '[transform:rotateZ(320deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.91]',
  '[transform:rotateZ(330deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.77]',
  '[transform:rotateZ(340deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.85]',
  '[transform:rotateZ(350deg)_translateX(var(--coin-r))_rotateY(90deg)] brightness-[0.72]',
];

/** Light edge: a few solid discs between the faces (no filters), for small fast coins. */
const LIGHT_EDGE = [
  '[transform:translateZ(calc(var(--coin-depth)*0.3))]',
  '[transform:translateZ(calc(var(--coin-depth)*0.1))]',
  '[transform:translateZ(calc(var(--coin-depth)*-0.1))]',
  '[transform:translateZ(calc(var(--coin-depth)*-0.3))]',
];

export type Coin3DProps = {
  /**
   * `full` (default): ridged edge, raised rim and sheen, for a coin people look at.
   * `light`: about 8 elements instead of 50, for many small coins in motion.
   */
  detail?: 'full' | 'light';
  /**
   * Size and thickness as CSS variables, e.g. `[--coin-size:84px] [--coin-depth:12px]`.
   * Turn it (or a parent kept in 3D with `transform-3d`) around Y to show the edge. No `filter`
   * or `drop-shadow` on it or its 3D parents: filters flatten 3D.
   */
  className?: string;
};

/**
 * The points coin (`points.svg`) as a solid 3D coin: two faces with a raised rim, a sunken
 * middle and a soft sheen, joined by a ridged edge. It does not move by itself.
 */
export function Coin3D({ detail = 'full', className }: Coin3DProps) {
  const light = detail === 'light';
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative block size-(--coin-size) [--coin-depth:4px] [--coin-size:32px] transform-3d',
        '[--coin-r:calc(var(--coin-size)/2_-_0.5px)] [--coin-strip:calc(var(--coin-size)*0.0873_+_1px)]',
        className,
      )}
    >
      {light
        ? LIGHT_EDGE.map((layer) => (
            <span
              key={layer}
              className={cn(
                'absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--color-brand-lime),var(--color-black)_40%)]',
                layer,
              )}
            />
          ))
        : EDGE_STRIPS.map((strip) => (
            <span
              key={strip}
              className={cn(
                'absolute inset-0 m-auto h-(--coin-strip) w-(--coin-depth) bg-brand-lime',
                'bg-linear-to-r from-black/45 via-black/5 to-black/45',
                strip,
              )}
            />
          ))}
      <CoinFace light={light} className="[transform:translateZ(calc(var(--coin-depth)/2))]" />
      <CoinFace
        light={light}
        className="[transform:rotateY(180deg)_translateZ(calc(var(--coin-depth)/2))]"
      />
    </span>
  );
}

function CoinFace({ light, className }: { light: boolean; className: string }) {
  if (light) {
    return (
      <span className={cn('absolute inset-0 rounded-full', className)}>
        <img src={pointsIconUrl} alt="" className="size-full" />
        <span className="absolute inset-0 rounded-full bg-linear-to-br from-white/35 via-white/0 via-50% to-black/15" />
      </span>
    );
  }
  return (
    <span className={cn('absolute inset-0 rounded-full', className)}>
      <img src={pointsIconUrl} alt="" className="size-full" />
      {/* Raised rim: light on its top, shade on its bottom. */}
      <span className="absolute inset-0 rounded-full shadow-[inset_0_1px_1px_color-mix(in_oklab,var(--color-white)_70%,transparent),inset_0_-2px_2px_color-mix(in_oklab,var(--color-black)_35%,transparent),0_0_0_0.5px_color-mix(in_oklab,var(--color-black)_30%,transparent)]" />
      {/* Sunken middle (the dark disk of the logo starts at 81.6% of the radius). */}
      <span className="absolute inset-[9.2%] rounded-full shadow-[inset_0_2px_3px_color-mix(in_oklab,var(--color-black)_50%,transparent),0_1px_0_color-mix(in_oklab,var(--color-white)_45%,transparent)]" />
      {/* Sheen from the top start. */}
      <span className="absolute inset-0 rounded-full bg-linear-to-br from-white/45 via-white/0 via-45% to-black/20 mix-blend-soft-light" />
    </span>
  );
}
