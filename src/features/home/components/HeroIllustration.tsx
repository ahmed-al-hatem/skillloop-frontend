import arrowBottomUrl from '../assets/hero-arrow-bottom.svg';
import arrowTopUrl from '../assets/hero-arrow-top.svg';
import blobsUrl from '../assets/hero-blobs.svg';
import spark1Url from '../assets/hero-spark-1.svg';
import spark2Url from '../assets/hero-spark-2.svg';
import spark3Url from '../assets/hero-spark-3.svg';
import studentsUrl from '../assets/hero-students.webp';

/*
 * The Figma hero artwork (a 696 × 585 box). Every layer is placed in % of that box, so the
 * picture scales as one piece. It is a picture, not text, so it must not mirror in RTL:
 * `dir="ltr"` makes `start-*` mean "from the left", matching the Figma coordinates.
 */
export function HeroIllustration() {
  return (
    <div dir="ltr" aria-hidden="true" className="relative aspect-[696/585] w-full select-none">
      <img
        src={blobsUrl}
        alt=""
        className="absolute start-[7.04%] top-[7.35%] h-[78.84%] w-[82%] max-w-none"
      />
      <div className="absolute start-[0.43%] top-[73.5%] flex h-[26.53%] w-[31.87%] items-center justify-center">
        <img
          src={arrowBottomUrl}
          alt=""
          className="h-[63.77%] w-[90.76%] max-w-none rotate-[-162.41deg]"
        />
      </div>
      <div className="absolute start-[53.16%] top-0 flex h-[36.46%] w-[44.02%] items-center justify-center">
        <img
          src={arrowTopUrl}
          alt=""
          className="h-[64.14%] w-[90.83%] max-w-none rotate-[17.28deg]"
        />
      </div>
      <div className="absolute inset-x-0 top-[4.27%] h-[77.26%] overflow-hidden rounded-[10%]">
        <img
          src={studentsUrl}
          alt=""
          className="absolute start-[-1.65%] top-[10.13%] h-[89.76%] w-[103.32%] max-w-none"
        />
      </div>
      <img
        src={spark1Url}
        alt=""
        className="absolute start-[9.19%] top-[14.44%] h-[3.72%] w-[4.37%] max-w-none -rotate-[6.71deg]"
      />
      <img
        src={spark2Url}
        alt=""
        className="absolute start-[13.3%] top-[8.41%] h-[4.63%] w-[2.64%] max-w-none -rotate-[12.47deg]"
      />
      <img
        src={spark3Url}
        alt=""
        className="absolute start-[17.67%] top-[6.87%] h-[4.64%] w-[3.29%] max-w-none rotate-[13.54deg]"
      />
    </div>
  );
}
