import { platformImage } from '@/lib/platformServices';

export const productCatalogue = [
  {
    slug: 'abonnement-numerique',
    name: { fr: 'Abonnement numérique', en: 'Digital subscription' },
    type: { fr: 'Abonnement', en: 'Subscription' },
    tag: { fr: 'Le plus choisi', en: 'Most popular' },
    price: '350 HTG',
    period: { fr: 'par mois', en: 'per month' },
    description: {
      fr: 'Tous nos articles, les relevés de prix hebdomadaires et l\u2019accès complet à l\u2019Atlas agricole.',
      en: 'All our articles, the weekly price surveys and full access to the Agricultural Atlas.',
    },
    features: [
      { fr: 'Articles illimités, sans publicité', en: 'Unlimited ad-free articles' },
      { fr: 'Bulletin des marchés chaque lundi', en: 'Markets newsletter every Monday' },
      { fr: 'Atlas agricole en accès complet', en: 'Full access to the Agricultural Atlas' },
      { fr: 'Archives depuis 2019', en: 'Archive back to 2019' },
    ],
    image:
      platformImage('query=Clean%20flat%20lay%20of%20a%20tablet%20displaying%20a%20farming%20newspaper%20website%20beside%20a%20cup%20of%20coffee%20on%20a%20warm%20wooden%20desk%2C%20soft%20morning%20light%2C%20minimalist%20editorial%20product%20photography%2C%20muted%20earth%20tones&width=800&height=600&seq=sla-prod-item-01&orientation=landscape'),
  },
  {
    slug: 'abonnement-papier',
    name: { fr: 'Papier + numérique', en: 'Print + digital' },
    type: { fr: 'Abonnement', en: 'Subscription' },
    tag: { fr: 'Livraison nationale', en: 'Nationwide delivery' },
    price: '1 500 HTG',
    period: { fr: 'par an', en: 'per year' },
    description: {
      fr: 'Le mensuel imprimé livré chez vous, les hors-séries et l\u2019intégralité de nos contenus en ligne.',
      en: 'The printed monthly delivered to your door, special issues and all of our online content.',
    },
    features: [
      { fr: '12 numéros papier par an', en: '12 print issues a year' },
      { fr: '2 hors-séries inclus', en: '2 special issues included' },
      { fr: 'Livraison dans les 10 départements', en: 'Delivery in all 10 departments' },
      { fr: 'Accès numérique partagé', en: 'Shared digital access' },
    ],
    image:
      platformImage('query=Stack%20of%20freshly%20printed%20agricultural%20magazines%20on%20a%20rustic%20table%20with%20small%20green%20plants%2C%20warm%20natural%20light%2C%20minimalist%20editorial%20product%20photography%2C%20muted%20earth%20tones&width=800&height=600&seq=sla-prod-item-02&orientation=landscape'),
  },
  {
    slug: 'atlas-agricole',
    name: { fr: 'Atlas agricole d\u2019Haïti', en: 'Agricultural Atlas of Haiti' },
    type: { fr: 'Livre', en: 'Book' },
    tag: { fr: 'Nouveauté', en: 'New' },
    price: '2 800 HTG',
    period: { fr: 'édition reliée', en: 'hardback edition' },
    description: {
      fr: '184 pages de cartes, de données et de portraits de producteurs, département par département.',
      en: '184 pages of maps, data and producer portraits, department by department.',
    },
    features: [
      { fr: '184 pages, format 24 × 30 cm', en: '184 pages, 24 × 30 cm format' },
      { fr: 'Cartographie inédite par commune', en: 'Unpublished commune-level mapping' },
      { fr: 'Bilingue français / anglais', en: 'Bilingual French / English' },
      { fr: 'Papier certifié FSC', en: 'FSC certified paper' },
    ],
    image:
      platformImage('query=Hardcover%20atlas%20book%20open%20to%20a%20detailed%20agricultural%20map%20with%20a%20magnifying%20glass%2C%20warm%20neutral%20background%2C%20soft%20studio%20light%2C%20minimalist%20editorial%20product%20photography%2C%20muted%20earth%20tones&width=800&height=600&seq=sla-prod-item-03&orientation=landscape'),
  },
  {
    slug: 'coffret-te-a-fatige',
    name: { fr: 'Coffret Tè a fatige', en: 'Tè a fatige box set' },
    type: { fr: 'Vidéo', en: 'Video' },
    tag: { fr: 'Série documentaire', en: 'Documentary series' },
    price: '2 200 HTG',
    period: { fr: '6 épisodes', en: '6 episodes' },
    description: {
      fr: 'La série documentaire complète sur l\u2019érosion des sols, en DVD et en accès streaming illimité.',
      en: 'The complete documentary series on soil erosion, on DVD and unlimited streaming access.',
    },
    features: [
      { fr: '6 épisodes sous-titrés', en: '6 subtitled episodes' },
      { fr: 'Livret pédagogique de 40 pages', en: '40-page teaching booklet' },
      { fr: 'Droits de projection en classe', en: 'Classroom screening rights' },
      { fr: 'Streaming illimité', en: 'Unlimited streaming' },
    ],
    image:
      platformImage('query=Documentary%20DVD%20box%20set%20with%20earthy%20cover%20design%20resting%20on%20dry%20cracked%20soil%2C%20warm%20side%20light%2C%20minimalist%20editorial%20product%20photography%2C%20muted%20earth%20tones&width=800&height=600&seq=sla-prod-item-04&orientation=landscape'),
  },
  {
    slug: 'hors-serie-semences',
    name: { fr: 'Hors-série « Semences »', en: '\u201CSeeds\u201D special issue' },
    type: { fr: 'Numéro', en: 'Issue' },
    tag: { fr: 'Épuisé en kiosque', en: 'Sold out in stores' },
    price: '900 HTG',
    period: { fr: 'numéro 116', en: 'issue 116' },
    description: {
      fr: 'Cent pages sur les variétés paysannes, les greniers communautaires et les brevets qui les menacent.',
      en: 'One hundred pages on farm varieties, community granaries and the patents that threaten them.',
    },
    features: [
      { fr: '100 pages, grand format', en: '100 pages, large format' },
      { fr: 'Entretiens avec 12 producteurs', en: 'Interviews with 12 producers' },
      { fr: 'Cahier photo de 16 pages', en: '16-page photo section' },
      { fr: 'Version numérique offerte', en: 'Digital version included' },
    ],
    image:
      platformImage('query=Open%20magazine%20showing%20a%20photo%20essay%20on%20corn%20varieties%20beside%20woven%20baskets%20of%20seeds%2C%20warm%20wooden%20surface%2C%20soft%20daylight%2C%20minimalist%20editorial%20product%20photography&width=800&height=600&seq=sla-prod-item-05&orientation=landscape'),
  },
  {
    slug: 'balado-jaden-lakou',
    name: { fr: 'Balado Jaden Lakou', en: 'Jaden Lakou podcast' },
    type: { fr: 'Audio', en: 'Audio' },
    tag: { fr: 'Accès libre', en: 'Free access' },
    price: { fr: 'Gratuit', en: 'Free' },
    period: { fr: 'saison 2', en: 'season 2' },
    description: {
      fr: 'Chaque semaine, une voix paysanne raconte son jardin, ses savoirs et ses combats. Sans paywall, pour toujours.',
      en: 'Every week, a farmer\u2019s voice tells the story of a garden, its knowledge and its struggles. Free, forever.',
    },
    features: [
      { fr: '24 épisodes par saison', en: '24 episodes per season' },
      { fr: 'En créole haïtien', en: 'In Haitian Creole' },
      { fr: 'Disponible hors connexion', en: 'Available offline' },
      { fr: 'Soutenu par nos partenaires', en: 'Supported by our partners' },
    ],
    image:
      platformImage('query=Small%20microphone%20on%20a%20wooden%20table%20beside%20fresh%20garden%20herbs%20and%20a%20phone%20showing%20a%20podcast%20player%2C%20warm%20soft%20daylight%2C%20minimalist%20editorial%20product%20photography%2C%20muted%20earth%20tones&width=800&height=600&seq=sla-prod-item-06&orientation=landscape'),
  },
];