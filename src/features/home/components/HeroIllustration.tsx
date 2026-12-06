import arrowBottomUrl from '../assets/hero-arrow-bottom.svg';
import arrowTopUrl from '../assets/hero-arrow-top.svg';
import blobLimeUrl from '../assets/hero-blob-lime.svg';
import blobPurpleUrl from '../assets/hero-blob-purple.svg';
import spark1Url from '../assets/hero-spark-1.svg';
import spark2Url from '../assets/hero-spark-2.svg';
import spark3Url from '../assets/hero-spark-3.svg';
import studentsUrl from '../assets/hero-students.avif';
import students480Url from '../assets/hero-students-480.avif';
import students800Url from '../assets/hero-students-800.avif';

// The image occupies 94% of the artwork column in HeroSection.
const STUDENTS_SIZES =
  '(min-width: 1440px) 654px, (min-width: 1280px) calc((100vw - 744px) * .94), (min-width: 1024px) calc((100vw - 133px) * .47), (min-width: 592px) 526px, calc((100vw - 32px) * .94)';

/*
 * The Figma hero artwork (a 696 × 585 box). Every layer is placed in % of that box, so the
 * picture scales as one piece. It is a picture, not text, so it must not mirror in RTL:
 * `dir="ltr"` makes `start-*` mean "from the left", matching the Figma coordinates.
 */
export function HeroIllustration() {
  return (
    <div dir="ltr" aria-hidden="true" className="relative aspect-[696/585] w-full select-none">
      {/* The two blobs float slowly behind the students, each on its own rhythm. */}
      <img
        src={blobLimeUrl}
        width={485}
        height={384}
        alt=""
        className="absolute start-[19.4%] top-[20.71%] h-[65.48%] w-[69.64%] max-w-none animate-hero-blob-a motion-reduce:animate-none"
      />
      <img
        src={blobPurpleUrl}
        width={333}
        height={430}
        alt=""
        className="absolute start-[7.04%] top-[7.35%] h-[73.5%] w-[47.74%] max-w-none animate-hero-blob-b motion-reduce:animate-none"
      />
      <div className="absolute start-[0.43%] top-[73.5%] flex h-[26.53%] w-[31.87%] items-center justify-center">
        <img
          src={arrowBottomUrl}
          width={201}
          height={99}
          alt=""
          className="h-[63.77%] w-[90.76%] max-w-none rotate-[-162.41deg]"
        />
      </div>
      <div className="absolute start-[53.16%] top-0 flex h-[36.46%] w-[44.02%] items-center justify-center">
        <img
          src={arrowTopUrl}
          width={278}
          height={137}
          alt=""
          className="h-[64.14%] w-[90.83%] max-w-none rotate-[17.28deg]"
        />
      </div>
      {/* Transparent cut-out drawn over the blobs. */}
      <img
        src={students800Url}
        srcSet={`${students480Url} 480w, ${students800Url} 800w, ${studentsUrl} 1308w`}
        sizes={STUDENTS_SIZES}
        fetchPriority="high"
        width={1308}
        height={874}
        alt=""
        className="absolute start-[6%] top-[13%] aspect-[600/401] w-[94%] max-w-none"
      />
      <img
        src={spark1Url}
        width={34}
        height={24}
        alt=""
        className="absolute start-[9.19%] top-[14.44%] h-[3.72%] w-[4.37%] max-w-none -rotate-[6.71deg]"
      />
      <img
        src={spark2Url}
        width={18}
        height={30}
        alt=""
        className="absolute start-[13.3%] top-[8.41%] h-[4.63%] w-[2.64%] max-w-none -rotate-[12.47deg]"
      />
      <img
        src={spark3Url}
        width={18}
        height={32}
        alt=""
        className="absolute start-[17.67%] top-[6.87%] h-[4.64%] w-[3.29%] max-w-none rotate-[13.54deg]"
      />
    </div>
  );
}
