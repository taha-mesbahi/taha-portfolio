/** Textes de la section « Mon réseau ». L'ordre suit le panorama, de gauche à droite. Entreprises et chiffres viennent du parcours (content.js, ImpactStory.jsx). */
const EMBLEMS = {
  fr: {
    france: 'Fleur de lis, emblème historique de la France', normandie: 'Les deux léopards de Normandie', occitanie: 'La croix occitane',
    maroc: 'L’étoile à huit branches des zelliges marocains', tanger: 'L’ouverture des grottes d’Hercule, en forme d’Afrique', casablanca: 'Le minaret de la mosquée Hassan II au-dessus de l’océan',
  },
  en: {
    france: 'Fleur-de-lis, a historic emblem of France', normandie: 'The two leopards of Normandy', occitanie: 'The Occitan cross',
    maroc: 'The eight-pointed star of Moroccan zellige', tanger: 'The mouth of the Caves of Hercules, shaped like Africa', casablanca: 'The minaret of the Hassan II Mosque above the ocean',
  },
};
const PLACES = [['france', 'normandie'], ['france', 'occitanie'], ['france', 'occitanie'], ['maroc', 'tanger'], ['maroc', 'casablanca']];
/* Les liens de chaque ville : nom, lieu s'il est ailleurs, logo déjà utilisé dans le parcours. */
const LINKS = [
  [['INSA Rouen Normandie', '', 'insarouen.jpg'], ['Ampere, groupe Renault', '', 'ampere-renault.png'], ['MS Food'], ['Fnac Darty', '', 'fnacdarty.jpeg'], ['IM Discounts', '', 'im-discounts-mark.webp']],
  [['IDEA Informatique', '', 'idea-informatique.webp']],
  [],
  [['العربية'], ['Français'], ['English']],
  [['AMA Détergents', 'El Jadida', 'amadetergent.jpg'], ['INSA Euro-Méditerranée', 'Fès', 'INSA_Euro-Mediterranee_Fes.png'], ['Planet Of Morocco', 'Fès', 'planet-of-morocco-mark.webp']],
];
const WORDS = {
  fr: {
    title: 'Mon réseau, de\u00a0Rouen à\u00a0Casablanca', intro: 'Cinq villes, deux pays, trois langues.', end: 'Un seul réseau, deux rives.',
    art: 'Panorama de Rouen, Montpellier, Béziers, Tanger et Casablanca, reliées par un même pont au-dessus de l’eau : la cathédrale et le Gros-Horloge, le Peyrou et l’aqueduc des Arceaux, la cathédrale Saint-Nazaire et le Pont Vieux, le cap Spartel et la médina, la mosquée Hassan II et le quartier d’affaires.',
    proof: [['9', 'entreprises, en France, au Maroc et au Canada'], ['40+', 'fast-foods équipés en France, avec MS Food'], ['700+', 'dépanneurs dans le réseau de Jdepann&Go']],
    cities: [
      ['Rouen', 'Normandie, France', 'Mon école d’ingénieur et quatre entreprises', 'J’y ai connu le terrain : l’usine, le magasin et le restaurant.'],
      ['Montpellier', 'Occitanie, France', 'Mon travail aujourd’hui, chez IDEA Informatique', 'J’y mène la conformité NF525 d’un logiciel de 35 ans et j’y développe Hélios Caisse.'],
      ['Béziers', 'Occitanie, France', 'Ma ville préférée', 'Un point d’attache de plus dans la région où je travaille.'],
      ['Tanger', 'Tanger-Tétouan-Al Hoceïma, Maroc', 'Ma ville natale, face à l’Europe', 'Franco-marocain, je parle arabe, français et anglais.'],
      ['Casablanca', 'Casablanca-Settat, Maroc', 'Mon coup de cœur, pour son pôle économique', 'Au Maroc, mon parcours passe aussi par El Jadida, dans la même région, et par Fès.'],
    ],
  },
  en: {
    title: 'My network, from\u00a0Rouen to\u00a0Casablanca', intro: 'Five cities, two countries, three languages.', end: 'One network, two shores.',
    art: 'Panorama of Rouen, Montpellier, Béziers, Tangier and Casablanca, linked by a single bridge above the water: the cathedral and the Gros-Horloge, the Peyrou and the Arceaux aqueduct, Saint-Nazaire Cathedral and the Old Bridge, Cape Spartel and the medina, the Hassan II Mosque and the business district.',
    proof: [['9', 'companies, in France, Morocco and Canada'], ['40+', 'fast-food restaurants equipped in France, with MS Food'], ['700+', 'recovery drivers in the Jdepann&Go network']],
    cities: [
      ['Rouen', 'Normandy, France', 'My engineering school and four companies', 'I learned the field there: the factory, the store and the restaurant.'],
      ['Montpellier', 'Occitanie, France', 'My work today, at IDEA Informatique', 'I lead NF525 compliance for a 35-year-old product and build Hélios Caisse.'],
      ['Béziers', 'Occitanie, France', 'My favourite city', 'One more anchor in the region where I work.'],
      ['Tangier', 'Tanger-Tetouan-Al Hoceima, Morocco', 'Where I was born, facing Europe', 'French-Moroccan, I speak Arabic, French and English.'],
      ['Casablanca', 'Casablanca-Settat, Morocco', 'The one I admire, for its business hub', 'In Morocco, my path also runs through El Jadida, in the same region, and Fez.'],
    ],
  },
};
const PLACE = { en: { Fès: 'Fez' }, fr: {} }, NAME = { en: { 'Ampere, groupe Renault': 'Ampere, Renault Group' }, fr: {} };
export const citiesText = (lang) => ({ ...WORDS[lang], cities: WORDS[lang].cities.map(([name, region, fact, see], i) => ({
  name, region, fact, see, emblems: PLACES[i].map((id) => ({ id, label: EMBLEMS[lang][id] })),
  links: LINKS[i].map(([n, place, logo]) => ({ name: NAME[lang][n] ?? n, place: PLACE[lang][place] ?? place, logo })),
})) });
