import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import DonateDialog from '@/components/feature/DonateDialog';
import { useLocale } from '@/hooks/useLocale';
import { fetchDonateSlides } from '@/lib/donate';
import { platformImage } from '@/lib/platformServices';

const SLIDE_DURATION = 6000;

interface Slide {
  id: string;
  src: string;
  captionFr: string;
  captionEn: string;
}

const fallbackSlides: Slide[] = [
  {
    id: 'demo-1',
    src: platformImage('query=Sunrise%20over%20the%20green%20mornes%20hills%20of%20Haiti%2C%20golden%20orange%20sun%20rising%20behind%20distant%20mountain%20ridges%2C%20soft%20morning%20mist%20in%20the%20valleys%2C%20lush%20tropical%20vegetation%20in%20the%20foreground%2C%20warm%20amber%20and%20deep%20green%20tones%2C%20cinematic%20wide%20landscape%20photography%20with%20atmospheric%20light%20and%20rich%20detail&width=1920&height=900&seq=donate-sunrise-haiti-mornes-01&orientation=landscape'),
    captionFr: "Lever de soleil sur les mornes d'Haïti",
    captionEn: 'Sunrise over the hills of Haiti',
  },
  {
    id: 'demo-2',
    src: platformImage('query=Group%20of%20Haitian%20farmers%20working%20together%20on%20a%20green%20hillside%20field%20with%20hoes%20and%20woven%20baskets%2C%20warm%20late%20afternoon%20sunlight%2C%20lush%20vegetation%20and%20palm%20trees%20around%2C%20authentic%20documentary%20photography%2C%20wide%20cinematic%20composition%2C%20earthy%20natural%20tones%20and%20high%20detail&width=1920&height=900&seq=donate-haiti-farmers-field-02&orientation=landscape'),
    captionFr: 'Paysans haïtiens travaillant ensemble sur une colline',
    captionEn: 'Haitian farmers working together on a hillside',
  },
  {
    id: 'demo-3',
    src: platformImage('query=Colorful%20Haitian%20open%20air%20market%20scene%20with%20women%20selling%20mangoes%2C%20avocados%20and%20root%20vegetables%20from%20woven%20baskets%2C%20warm%20golden%20sunlight%20filtering%20through%20tarps%2C%20bustling%20authentic%20documentary%20photography%2C%20rich%20warm%20earth%20tones%2C%20wide%20cinematic%20framing%2C%20high%20detail&width=1920&height=900&seq=donate-haiti-market-03&orientation=landscape'),
    captionFr: 'Marché haïtien coloré, vendeuses de fruits et légumes',
    captionEn: 'Colourful Haitian market, women selling fruit and vegetables',
  },
  {
    id: 'demo-4',
    src: platformImage('query=Haitian%20schoolchildren%20in%20simple%20uniforms%20walking%20along%20a%20rural%20green%20path%20between%20banana%20plants%20and%20mango%20trees%2C%20smiling%20and%20waving%2C%20soft%20warm%20morning%20light%2C%20documentary%20humanitarian%20photography%2C%20authentic%20and%20hopeful%20mood%2C%20wide%20cinematic%20composition%2C%20natural%20colors&width=1920&height=900&seq=donate-haiti-children-04&orientation=landscape'),
    captionFr: 'Écoliers haïtiens sur un chemin de campagne',
    captionEn: 'Haitian schoolchildren on a country path',
  },
  {
    id: 'demo-5',
    src: platformImage('query=Haitian%20fisherman%20rowing%20a%20small%20wooden%20boat%20on%20a%20calm%20turquoise%20bay%20lined%20with%20green%20mangroves%20at%20sunset%2C%20golden%20reflections%20on%20the%20water%2C%20distant%20mountain%20silhouette%2C%20cinematic%20documentary%20landscape%20photography%2C%20warm%20ambient%20light%2C%20high%20detail&width=1920&height=900&seq=donate-haiti-coast-05&orientation=landscape'),
    captionFr: 'Pêcheur haïtien sur une barque dans une baie bordée de mangroves',
    captionEn: 'Haitian fisherman in a small boat on a mangrove-lined bay',
  },
];

export default function DonateBand() {
  const { t, lang } = useLocale();
  const { hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [slides, setSlides] = useState<Slide[]>(fallbackSlides);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const rows = await fetchDonateSlides();
        if (!alive) return;
        if (rows.length > 0) {
          setSlides(
            rows.map((row) => ({
              id: row.id,
              src: row.src,
              captionFr: row.captionFr,
              captionEn: row.captionEn,
            })),
          );
          setActive(0);
        } else {
          setSlides(fallbackSlides);
        }
      } catch {
        if (alive) setSlides(fallbackSlides);
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, SLIDE_DURATION);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (hash !== '#donate') return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById('donate')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [hash]);

  const captionOf = (slide: Slide) =>
    (lang === 'en' ? slide.captionEn : slide.captionFr) ||
    slide.captionFr ||
    t('home.donate.title');

  return (
    <section id="donate" className="relative scroll-mt-24 overflow-hidden border-y border-background-200">
      <div className="absolute inset-0 w-full h-full">
        {slides.map((slide, index) => {
          const caption = captionOf(slide);
          return (
            <img
              key={slide.id}
              src={slide.src}
              alt={caption}
              title={`${caption} - soutenir la mission`}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-[2000ms] ease-out ${
                index === active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.06]'
              }`}
            />
          );
        })}
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />
      </div>

      <div className="relative px-4 md:px-8 py-16 md:py-24">
        <div className="mx-auto w-full flex flex-col items-center text-center">
          <h2 className="font-heading font-extrabold whitespace-nowrap leading-[1.1] tracking-tight text-white drop-shadow-[0_2px_22px_rgba(0,0,0,0.6)] text-[clamp(1.15rem,4.2vw,3.25rem)]">
            {t('home.donate.title')}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-8 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-8 py-3.5 font-label text-xs font-extrabold uppercase tracking-[0.18em] text-white hover:bg-accent-400 transition-colors cursor-pointer"
          >
            <i className="ri-hand-heart-line text-base" /> {t('footer.donate.cta')}
          </button>
        </div>
      </div>

      <DonateDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}