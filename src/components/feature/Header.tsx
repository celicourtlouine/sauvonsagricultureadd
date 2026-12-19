import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { socialLinks } from '@/mocks/socialLinks';
import HeaderSearch from '@/components/feature/HeaderSearch';
import DonateDialog from '@/components/feature/DonateDialog';
import useSiteIdentity from '@/hooks/useSiteIdentity';
import useTodayLabel from '@/hooks/useTodayLabel';
import useWeather from '@/hooks/useWeather';
import { BRAND_LOGO_URL } from '@/lib/platformServices';
import AccountMenu from '@/components/feature/AccountMenu';
import NotificationsMenu from '@/components/feature/NotificationsMenu';

const navItems = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.news', to: '/actualites' },
  { key: 'nav.interviews', to: '/entretiens' },
  { key: 'nav.explainers', to: '/explicatifs' },
  { key: 'nav.opinions', to: '/opinions' },
  { key: 'nav.portraits', to: '/portraits' },
  { key: 'nav.reports', to: '/reportages' },
  { key: 'nav.videos', to: '/videos' },
];

const serviceItems = [
  { key: 'nav.partnership', to: '/partenaires' },
  { key: 'nav.store', to: '/nos-produits' },
];
const moreItems = [...serviceItems, { key: 'nav.about', to: '/a-propos' }];

export default function Header() {
  const [moreOpen, setMoreOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const navTrackRef = useRef<HTMLDivElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const navMeasureRef = useRef<HTMLUListElement>(null);
  const labelRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const [visibleCount, setVisibleCount] = useState(0);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [sliding, setSliding] = useState(false);
  const { t, lang } = useLocale();
  const location = useLocation();
  const navigate = useNavigate();
  const identity = useSiteIdentity();
  const tagline = lang === 'en' ? identity.taglineEn : identity.taglineFr;
  const todayLabel = useTodayLabel();
  const temperature = useWeather();
  const donateLabel = t('footer.donate.cta');
  const isActive = (to: string) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));

  const visibleNavItems = navItems.slice(0, visibleCount);
  const overflowNavItems = navItems.slice(visibleCount);
  const moreActive = [...overflowNavItems, ...moreItems].some((item) => isActive(item.to));

  const activeNavKey = visibleNavItems.find((item) => isActive(item.to))?.to ?? (moreActive || moreOpen ? 'more' : null);

  useLayoutEffect(() => {
    const track = navTrackRef.current;
    const measureList = navMeasureRef.current;
    const more = moreRef.current;
    if (!track || !measureList || !more) return;

    const measureItems = () => {
      const trackWidth = track.getBoundingClientRect().width;
      if (trackWidth === 0) return;
      const available = trackWidth - more.getBoundingClientRect().width - parseFloat(getComputedStyle(track).columnGap);
      const gap = parseFloat(getComputedStyle(measureList).columnGap);
      let used = 0;
      let count = 0;
      for (const item of measureList.children) {
        const next = used + (count > 0 ? gap : 0) + item.getBoundingClientRect().width;
        if (next > available) break;
        used = next;
        count += 1;
      }
      setVisibleCount(count);
    };

    measureItems();
    const observer = new ResizeObserver(measureItems);
    observer.observe(track);
    observer.observe(measureList);
    observer.observe(more);
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) measureItems();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [lang]);

  const measureIndicator = useCallback(() => {
    const track = navTrackRef.current;
    const el = activeNavKey ? labelRefs.current[activeNavKey] : null;
    if (!track || !el) {
      setIndicator(null);
      return;
    }
    const trackRect = track.getBoundingClientRect();
    const labelRect = el.getBoundingClientRect();
    const listRect = activeNavKey === 'more' ? null : navListRef.current?.getBoundingClientRect();
    const left = listRect ? Math.max(labelRect.left, listRect.left) : labelRect.left;
    const right = listRect ? Math.min(labelRect.right, listRect.right) : labelRect.right;
    setIndicator(right > left ? { left: left - trackRect.left, width: right - left } : null);
  }, [activeNavKey]);

  useLayoutEffect(() => {
    measureIndicator();
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measureIndicator();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [measureIndicator, lang, visibleCount]);

  useEffect(() => {
    const handleResize = () => measureIndicator();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [measureIndicator]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSliding(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setServicesOpen(false);
    setSearchOpen(false);
    setMobileOpen(false);
    setDonateOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    setMobileMoreOpen(moreItems.some((item) => location.pathname.startsWith(item.to)));
    setMobileServicesOpen(serviceItems.some((item) => location.pathname.startsWith(item.to)));
  }, [mobileOpen, location.pathname]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        navigate('/recherche');
      }
    };
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
        setServicesOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="w-full sticky top-0 z-40 bg-background-50 border-b border-background-200 shadow-sm">
      <div className="bg-[#008000] border-b border-primary-900">
        <div className="site-gutter w-full px-3 md:px-8 min-h-12 flex items-center justify-between gap-2 font-label text-[10px] md:text-[11px] font-bold uppercase tracking-[0.14em] text-background-50">
          <span className="flex min-w-0 items-center gap-1.5 md:gap-2">
            <i className="ri-calendar-line shrink-0 text-[12px] text-accent-200 opacity-90" aria-hidden="true" />
            <span className="truncate normal-case tracking-[0.06em]">{todayLabel}</span>
          </span>
          <span className="hidden">
            <i className="ri-map-pin-line text-[12px] text-accent-200 opacity-90" aria-hidden="true" />
            <span className="whitespace-nowrap">{t('header.location')}</span>
            {temperature !== null && (
              <>
                <span className="h-2.5 w-px bg-background-50/35" aria-hidden="true" />
                <span className="whitespace-nowrap tabular-nums">{temperature}°C</span>
              </>
            )}
          </span>
          <div className="relative flex shrink-0 items-center gap-2">
            <NotificationsMenu />
            <AccountMenu />
          </div>
        </div>
      </div>
      <div className="bg-background-50">
        <div className="site-gutter w-full px-3 sm:px-4 md:px-8 h-[72px] md:h-[118px] flex items-center justify-between gap-2 md:gap-4">
          <div className="flex items-center gap-1 md:gap-3 min-w-0 flex-1">
            <button
              type="button"
              aria-label={t('header.menu')}
              aria-expanded={mobileOpen}
              aria-haspopup="true"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden shrink-0 w-9 h-9 sm:w-10 sm:h-10 -ml-1 flex items-center justify-center rounded-full text-primary-800 hover:bg-background-100 cursor-pointer text-[21px] sm:text-[22px]"
            >
              <i className={mobileOpen ? 'ri-close-line' : 'ri-menu-line'} />
            </button>
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2 md:gap-3 cursor-pointer min-w-0 flex-1">
            <span className="h-[26px] sm:h-[40px] md:h-[56px] shrink-0 flex items-center justify-start max-[359px]:hidden">
              <img
                src={BRAND_LOGO_URL}
                alt="Logo Sauvons l'Agriculture"
                title="Sauvons l'Agriculture"
                className="h-full w-auto object-contain object-left"
              />
            </span>
            <span className="flex flex-col justify-center leading-none min-w-0 flex-1">
              <span className="block font-heading font-extrabold uppercase text-[14px] leading-[1.1] sm:text-xl md:text-[34px] tracking-[-0.015em] sm:leading-[1.05] sm:tracking-[-0.01em] text-primary-700 whitespace-normal break-words">
                Sauvons
                <br className="sm:hidden" />{' '}
                l&apos;Agriculture
              </span>
              <span className="hidden sm:block max-w-[240px] md:max-w-[340px] text-[10px] uppercase leading-tight tracking-[0.18em] text-foreground-500 font-label font-semibold -mt-0.5 md:mt-0">
                {tagline}
              </span>
            </span>
          </Link>
          </div>

          <div className="flex items-center gap-2 md:gap-5 shrink-0">
            <div className="lg:hidden flex items-center gap-1 sm:gap-2">
              <button type="button" aria-label={t('header.search')} title={t('header.search')} onClick={() => setSearchOpen(!searchOpen)} className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full text-foreground-700 hover:bg-background-100 cursor-pointer text-[17px] sm:text-lg">
                <i className={searchOpen ? 'ri-close-line' : 'ri-search-line'} />
              </button>
              <button
                type="button"
                aria-label={donateLabel}
                title={donateLabel}
                onClick={() => setDonateOpen(true)}
                className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full bg-primary-700 text-background-50 text-[15px] sm:text-[16px] hover:bg-primary-800 dark:hover:bg-primary-600 cursor-pointer"
              >
                <i className="ri-hand-heart-line" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="lg:hidden border-t border-background-200 bg-background-50 px-4 py-3">
          <HeaderSearch variant="mobile" autoFocus onSubmitted={() => setSearchOpen(false)} />
        </div>
      )}

      <nav className="hidden lg:block border-t border-background-200">
        <div className="site-gutter px-4 md:px-8 flex items-center justify-between gap-3 xl:gap-5">
          <div ref={navTrackRef} className="relative flex items-center gap-[1cm] min-w-0 flex-1">
            <ul
              ref={navMeasureRef}
              aria-hidden="true"
              className="pointer-events-none invisible fixed left-0 top-0 flex w-max items-center gap-[1cm] font-label text-[12px] 2xl:text-[13px] font-bold tracking-[0.06em] 2xl:tracking-[0.08em] uppercase"
            >
              {navItems.map((item) => <li key={item.to}>{t(item.key)}</li>)}
            </ul>
            <ul
              ref={navListRef}
              className="flex shrink-0 items-center gap-[1cm] font-label text-[12px] 2xl:text-[13px] font-bold tracking-[0.06em] 2xl:tracking-[0.08em] uppercase"
            >
              {visibleNavItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`group block py-3.5 whitespace-nowrap cursor-pointer transition-colors ${
                      isActive(item.to)
                        ? 'text-primary-800'
                        : 'text-primary-700 hover:text-primary-900'
                    }`}
                  >
                    <span
                      ref={(el) => {
                        labelRefs.current[item.to] = el;
                      }}
                      className="relative inline-block"
                    >
                      {t(item.key)}
                      {!isActive(item.to) && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-[14px] left-0 right-0 h-[3px] bg-background-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        />
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div ref={moreRef} className="relative shrink-0 font-label">
              <button
                type="button"
                onClick={() => setMoreOpen(!moreOpen)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                className={`group pr-2 2xl:pr-3 py-3.5 flex items-center gap-1 whitespace-nowrap cursor-pointer uppercase font-bold text-[12px] 2xl:text-[13px] tracking-[0.06em] 2xl:tracking-[0.08em] transition-colors ${
                  moreOpen || moreActive
                    ? 'text-primary-800'
                    : 'text-primary-700 hover:text-primary-900'
                }`}
              >
                <span
                  ref={(el) => {
                    labelRefs.current.more = el;
                  }}
                  className="relative inline-block"
                >
                  {t('nav.more')}
                  {!moreOpen && !moreActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-[14px] left-0 right-0 h-[3px] bg-background-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                  )}
                </span>
                <i className={`ri-arrow-down-s-line transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreOpen && (
                <div className="absolute right-0 top-full z-50 w-56 bg-background-50 shadow-xl border border-background-200 rounded-md py-2 normal-case tracking-normal">
                  {overflowNavItems.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreOpen(false)}
                      aria-current={isActive(item.to) ? 'page' : undefined}
                      className="block px-5 py-2.5 text-sm font-semibold text-foreground-900 hover:bg-primary-50 hover:text-primary-700 cursor-pointer"
                    >
                      {t(item.key)}
                    </Link>
                  ))}
                  {overflowNavItems.length > 0 && <div className="my-2 border-t border-background-200" />}
                  <button type="button" onClick={() => setServicesOpen((value) => !value)} aria-expanded={servicesOpen} className="flex w-full items-center justify-between px-5 py-2.5 text-left text-sm font-semibold text-foreground-900 hover:bg-primary-50 hover:text-primary-700">
                    {t('nav.services')}
                    <i className={servicesOpen ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'} aria-hidden="true" />
                  </button>
                  {servicesOpen && serviceItems.map((m) => (
                    <Link
                      key={m.to}
                      to={m.to}
                      onClick={() => setMoreOpen(false)}
                      className="block py-2.5 pl-8 pr-5 text-sm font-semibold text-foreground-900 hover:bg-primary-50 hover:text-primary-700 cursor-pointer"
                    >
                      {t(m.key)}
                    </Link>
                  ))}
                  <Link to="/a-propos" onClick={() => setMoreOpen(false)} className="block px-5 py-2.5 text-sm font-semibold text-foreground-900 hover:bg-primary-50 hover:text-primary-700 cursor-pointer">
                    {t('nav.about')}
                  </Link>
                </div>
              )}
            </div>

            {indicator && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-0 h-[3px] bg-accent-500 ${
                  sliding ? 'transition-[left,width] duration-300 ease-out' : ''
                }`}
                style={{ left: `${indicator.left}px`, width: `${indicator.width}px` }}
              />
            )}
          </div>

          <div className="flex items-center gap-2 xl:gap-3 shrink-0">
            <div className="hidden">
              {socialLinks.map((s) => (
                <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label} className="w-4 h-4 flex items-center justify-center text-foreground-400 hover:text-primary-700 transition-colors cursor-pointer"><i className={s.icon} /></a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDonateOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-primary-700 px-3.5 py-1.5 font-label text-[11px] font-extrabold uppercase tracking-[0.1em] text-background-50 transition-colors hover:bg-primary-800 dark:hover:bg-primary-600 cursor-pointer"
            >
              <i className="ri-hand-heart-line text-[13px]" /> <span className="hidden xl:inline">{donateLabel}</span>
            </button>
            <HeaderSearch />
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label={t('header.menu')}
            tabIndex={-1}
            onClick={() => setMobileOpen(false)}
            className="lg:hidden fixed inset-0 z-30 bg-foreground-950/45 cursor-default"
          />

          <nav
            aria-label={t('header.menu')}
            className="mobile-menu-in lg:hidden absolute left-0 right-0 top-full z-40 w-full max-w-full max-h-[calc(100dvh-72px)] overflow-y-auto overflow-x-hidden border-t border-background-200 bg-background-50 shadow-2xl"
          >
            <div className="w-full px-4 pt-3 pb-6">
              <ul className="flex w-full flex-col gap-1">
                {navItems.map((item, index) => {
                  const active = isActive(item.to);
                  return (
                    <li key={item.to} className="w-full">
                      <Link
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-3 font-label text-[12px] font-extrabold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                          active
                            ? 'border-primary-700 bg-primary-700 text-background-50'
                            : 'border-background-200 bg-background-100 text-primary-900 hover:border-primary-400 hover:bg-background-200'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className={`w-5 shrink-0 text-[10px] tabular-nums ${active ? 'text-background-50/70' : 'text-foreground-400'}`}>
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate">{t(item.key)}</span>
                        </span>
                        <i className={`shrink-0 text-base ${active ? 'ri-check-line' : 'ri-arrow-right-s-line opacity-50'}`} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 w-full overflow-hidden rounded-lg border border-background-200 bg-background-100">
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(!mobileMoreOpen)}
                  aria-expanded={mobileMoreOpen}
                  className="flex w-full items-center justify-between gap-3 px-3 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary-900 transition-colors cursor-pointer hover:bg-background-200"
                >
                  <span>{t('nav.more')}</span>
                  <i className={`ri-arrow-down-s-line text-lg transition-transform duration-200 ${mobileMoreOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileMoreOpen && (
                  <ul className="space-y-1 border-t border-background-200 p-1.5">
                    <li>
                      <button type="button" onClick={() => setMobileServicesOpen((value) => !value)} aria-expanded={mobileServicesOpen} className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-[13px] font-semibold text-foreground-900 hover:bg-background-200">
                        {t('nav.services')}
                        <i className={mobileServicesOpen ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'} aria-hidden="true" />
                      </button>
                    </li>
                    {mobileServicesOpen && serviceItems.map((item) => {
                      const active = isActive(item.to);
                      return (
                        <li key={item.to} className="w-full">
                          <Link
                            to={item.to}
                            onClick={() => setMobileOpen(false)}
                            className={`flex w-full items-center justify-between gap-2 rounded-md py-2.5 pl-7 pr-3 text-[13px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-accent-100 text-accent-900'
                                : 'text-foreground-900 hover:bg-background-200'
                            }`}
                          >
                            <span className="truncate">{t(item.key)}</span>
                            <i className="ri-arrow-right-s-line shrink-0 text-base text-foreground-400" aria-hidden="true" />
                          </Link>
                        </li>
                      );
                    })}
                    <li>
                      <Link to="/a-propos" onClick={() => setMobileOpen(false)} className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-[13px] font-semibold ${isActive('/a-propos') ? 'bg-accent-100 text-accent-900' : 'text-foreground-900 hover:bg-background-200'}`}>
                        {t('nav.about')}
                        <i className="ri-arrow-right-s-line text-base text-foreground-400" aria-hidden="true" />
                      </Link>
                    </li>
                  </ul>
                )}
              </div>
            </div>
          </nav>
        </>
      )}

      <DonateDialog open={donateOpen} onClose={() => setDonateOpen(false)} />
    </header>
  );
}