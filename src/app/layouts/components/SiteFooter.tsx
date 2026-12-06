import { Link, type To } from 'react-router';
import { SKILL_CATEGORIES, SKILL_CATEGORY_PARAM } from '@/features/categories';
import logoOnDarkUrl from '@/shared/assets/brand/logo-on-dark.svg';
import logoOnLightUrl from '@/shared/assets/brand/logo-on-light.svg';
import { ROUTES } from '@/shared/constants/routes';
import facebookUrl from '../assets/facebook.svg';
import decorEndUrl from '../assets/footer-decor-end.svg';
import decorUrl from '../assets/footer-decor.svg';
import instagramUrl from '../assets/instagram.svg';
import linkedinUrl from '../assets/linkedin.svg';
import mailUrl from '../assets/mail.svg';
import phoneUrl from '../assets/phone.svg';
import { FooterAccountLinks } from './FooterAccountLinks';
import { FooterColumn } from './FooterColumn';

/** The footer icons are drawn near-black: flip them to white in dark mode. */
const darkIconClass = 'size-[18px] invert light:invert-0';

const linkClass = 'text-foreground transition-colors hover:text-primary';

function FooterLink({ to, children }: { to: To; children: string }) {
  return (
    <li>
      <Link to={to} className={linkClass}>
        {children}
      </Link>
    </li>
  );
}

const home = (hash: string): To => ({ pathname: ROUTES.home, hash });

/** The skills page with one category preselected (`/skills?category=<slug>`). */
const skillsIn = (slug: string): To => ({
  pathname: ROUTES.skills,
  search: `?${new URLSearchParams({ [SKILL_CATEGORY_PARAM]: slug })}`,
});

/**
 * Shared footer of every public page (from the home page design).
 * Pages that end on a tinted band pull it under the footer with `-mb-[67px]` (the 32px top margin
 * + the 35px corners), so the corners sit on the band instead of a white strip. Keep them in sync.
 */
export function SiteFooter() {
  return (
    <footer className="relative mt-8 overflow-hidden rounded-t-[35px] shadow-footer bg-footer-wash">
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden lg:block"
      >
        <div className="absolute start-[-124px] top-[-44px] flex h-[197px] w-[273px] items-center justify-center">
          <img
            src={decorUrl}
            width={246}
            height={122}
            alt=""
            className="h-[122px] w-[246px] max-w-none rotate-[19.61deg]"
          />
        </div>
        {/* Purple arrow (Figma "Vector 11", 10:1225): its right part runs past the footer edge and is clipped. */}
        <div className="absolute end-[-63px] top-[237px] flex h-[154px] w-[214px] items-center justify-center">
          <img
            src={decorEndUrl}
            width={192}
            height={106}
            alt=""
            className="h-[106px] w-[192px] max-w-none rotate-[-164deg]"
          />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1440px] px-6 pt-12 pb-6 lg:pt-[70px]">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:flex lg:justify-center lg:gap-20">
          <div className="col-span-2 flex flex-col gap-4 sm:col-span-3 lg:w-[251px]">
            <div className="flex flex-col gap-1.5">
              <div dir="ltr" className="flex justify-end">
                <img
                  src={logoOnDarkUrl}
                  width={178}
                  height={47}
                  alt="SkillLoop"
                  className="h-[47px] w-auto light:hidden"
                />
                <img
                  src={logoOnLightUrl}
                  width={178}
                  height={47}
                  alt="SkillLoop"
                  className="hidden h-[47px] w-auto light:block"
                />
              </div>
              <p dir="ltr" className="pt-3 text-end leading-6 text-foreground">
                Give. Gain. Grow
              </p>
            </div>
            <div className="flex flex-col gap-3 text-xs leading-5 text-foreground">
              <h2 className="text-base leading-6 font-bold">تواصل معنا</h2>
              <p className="flex items-center gap-4">
                <img
                  src={mailUrl}
                  width={18}
                  height={18}
                  alt=""
                  aria-hidden="true"
                  className={darkIconClass}
                />
                <span>
                  البريد الإلكتروني: <bdi dir="ltr">info@SKILL.com</bdi>
                </span>
              </p>
              <p className="flex items-center gap-4">
                <img
                  src={phoneUrl}
                  width={18}
                  height={18}
                  alt=""
                  aria-hidden="true"
                  className={darkIconClass}
                />
                <span>
                  رقم الهاتف: <bdi dir="ltr">0988888888</bdi>
                </span>
              </p>
            </div>
            {/* Social accounts don't exist yet: icons only, no links (no dead links). */}
            <ul className="flex items-center gap-3" aria-label="حساباتنا على مواقع التواصل (قريباً)">
              {[
                // RTL: the first item is on the right. Figma shows in · f · ig from left to right.
                { name: 'Instagram', url: instagramUrl },
                { name: 'Facebook', url: facebookUrl },
                { name: 'LinkedIn', url: linkedinUrl },
              ].map((social) => (
                <li
                  key={social.name}
                  className="flex size-9 items-center justify-center rounded-full bg-muted"
                >
                  <img
                    src={social.url}
                    width={16}
                    height={16}
                    alt={social.name}
                    className="size-4 invert light:invert-0"
                  />
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn title="روابط سريعة">
            <FooterLink to={ROUTES.home}>الرئيسية</FooterLink>
            <FooterLink to={ROUTES.skills}>المهارات</FooterLink>
            <FooterLink to={ROUTES.wallet}>إضافة رصيد</FooterLink>
            <FooterLink to={home(ROUTES.homeSections.howItWorks)}>كيف نعمل</FooterLink>
          </FooterColumn>

          <FooterColumn title="مهارات">
            {SKILL_CATEGORIES.map(({ slug, nameAr }) => (
              <FooterLink key={slug} to={skillsIn(slug)}>
                {nameAr}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="حسابك">
            <FooterAccountLinks />
          </FooterColumn>

          <FooterColumn title="المساعدة والدعم">
            <FooterLink to={home(ROUTES.homeSections.faq)}>الأسئلة الشائعة</FooterLink>
            <FooterLink to={ROUTES.help}>مركز المساعدة</FooterLink>
            <FooterLink to={ROUTES.privacy}>سياسة الخصوصية</FooterLink>
            <FooterLink to={ROUTES.terms}>الشروط والأحكام</FooterLink>
            <FooterLink to={ROUTES.cancellationPolicy}>سياسة الإلغاء والاسترداد</FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-10 flex justify-end border-t border-border-subtle pt-6 lg:px-[100px]">
          <p className="text-[15px] leading-[22.5px] text-foreground">
            © <bdi dir="ltr">{new Date().getFullYear()}</bdi>
            <span className="font-bold"> SKILL LOOP </span>. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
