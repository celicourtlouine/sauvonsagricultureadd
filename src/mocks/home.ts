import { platformImage } from '@/lib/platformServices';

export const photoReport = {
  title: { fr: 'Kenscoff, les jardins suspendus', en: 'Kenscoff, the hanging gardens' },
  subtitle: { fr: 'Photo-reportage', en: 'Photo essay' },
  text: {
    fr: 'À 1 500 mètres d\u2019altitude, les maraîchers cultivent carottes, choux et poireaux sur des pentes vertigineuses. Une série de 24 images signée Junior Désir.',
    en: 'At 1,500 metres, market gardeners grow carrots, cabbage and leeks on dizzying slopes. A 24-image series by Junior Désir.',
  },
  photographer: 'Junior Désir',
  images: [
    platformImage('query=Terraced%20vegetable%20gardens%20on%20steep%20green%20mountain%20slopes%20of%20Kenscoff%20Haiti%20with%20morning%20mist%2C%20farmers%20working%2C%20documentary%20landscape%20photography%2C%20cinematic%20natural%20light&width=1200&height=800&seq=sla-photo-01&orientation=landscape'),
    platformImage('query=Haitian%20woman%20farmer%20carrying%20basket%20of%20fresh%20carrots%20on%20her%20head%20on%20mountain%20path%2C%20documentary%20portrait%20photography%2C%20misty%20green%20background%2C%20natural%20light&width=600&height=800&seq=sla-photo-02&orientation=portrait'),
    platformImage('query=Weathered%20hands%20of%20old%20Haitian%20farmer%20holding%20freshly%20harvested%20leeks%20and%20soil%2C%20documentary%20close%20up%20photography%2C%20blurred%20green%20garden%20background%2C%20natural%20light&width=600&height=800&seq=sla-photo-03&orientation=portrait'),
  ],
};

export const productions = [
  {
    slug: 'te-a-fatige',
    type: { fr: 'Série documentaire · 6 épisodes', en: 'Documentary series · 6 episodes' },
    title: { fr: 'Tè a fatige', en: 'Tè a fatige' },
    text: {
      fr: 'Une enquête au long cours sur l\u2019érosion des sols et ceux qui tentent de la freiner.',
      en: 'A long-form investigation into soil erosion and the people trying to slow it down.',
    },
    image:
      platformImage('query=Dramatic%20eroded%20bare%20hillside%20in%20Haiti%20with%20lone%20farmer%20silhouette%20planting%20tree%2C%20cinematic%20documentary%20poster%20style%2C%20moody%20sky%2C%20earthy%20tones&width=600&height=800&seq=sla-prod-01&orientation=portrait'),
  },
  {
    slug: 'balado-jaden',
    type: { fr: 'Podcast · Saison 2', en: 'Podcast · Season 2' },
    title: { fr: 'Jaden Lakou', en: 'Jaden Lakou' },
    text: {
      fr: 'Chaque semaine, une voix paysanne raconte son jardin, ses savoirs et ses combats.',
      en: 'Every week, a farmer\u2019s voice tells the story of a garden, its knowledge and its struggles.',
    },
    image:
      platformImage('query=Elderly%20Haitian%20woman%20smiling%20in%20her%20lush%20backyard%20garden%20with%20plantain%20and%20herbs%2C%20cinematic%20documentary%20poster%20style%2C%20warm%20golden%20light&width=600&height=800&seq=sla-prod-02&orientation=portrait'),
  },
  {
    slug: 'atlas-agricole',
    type: { fr: 'Data journalisme', en: 'Data journalism' },
    title: { fr: 'Atlas agricole d\u2019Ha\u00efti', en: 'Agricultural Atlas of Haiti' },
    text: {
      fr: 'Cartes interactives des cultures, des marchés et des risques climatiques, département par département.',
      en: 'Interactive maps of crops, markets and climate risks, department by department.',
    },
    image:
      platformImage('query=Aerial%20patchwork%20of%20green%20agricultural%20fields%20and%20rivers%20in%20Haitian%20plain%2C%20cinematic%20documentary%20poster%20style%2C%20high%20detail%2C%20natural%20colors&width=600&height=800&seq=sla-prod-03&orientation=portrait'),
  },
];