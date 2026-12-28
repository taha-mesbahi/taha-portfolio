/** Textes de la section « Mes cinq villes ». L'ordre suit le panorama, de gauche à droite. */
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
const WORDS = {
  fr: {
    title: 'Mes cinq villes', intro: 'De Rouen à Casablanca, en suivant l’eau.', end: 'Un même pont les relie toutes.', again: 'Choisissez une ville pour y retourner.', art: 'Panorama des cinq villes, de Rouen à Casablanca, reliées par un même pont au-dessus de l’eau.',
    cities: [
      ['Rouen', 'Normandie, France', 'Mon diplôme d’ingénieur, à l’INSA', 'La cathédrale et sa flèche, le Gros-Horloge et les maisons à colombages.'],
      ['Montpellier', 'Occitanie, France', 'Mon travail aujourd’hui, chez IDEA Informatique', 'La promenade du Peyrou, l’aqueduc des Arceaux, les Trois Grâces, la cathédrale Saint‑Pierre et le pic Saint‑Loup.'],
      ['Béziers', 'Occitanie, France', 'Ma ville préférée', 'La cathédrale Saint‑Nazaire et l’ancien palais des évêques sur leurs remparts, au-dessus de l’Orb et du Pont Vieux.'],
      ['Tanger', 'Tanger-Tétouan-Al Hoceïma, Maroc', 'Ma ville natale', 'Le phare du cap Spartel, un café en terrasses face à la mer, la médina et la kasbah.'],
      ['Casablanca', 'Casablanca-Settat, Maroc', 'Mon coup de cœur, pour son pôle économique', 'La mosquée Hassan II, le quartier d’affaires et le port.'],
    ],
  },
  en: {
    title: 'My five cities', intro: 'From Rouen to Casablanca, along the water.', end: 'One bridge links them all.', again: 'Pick a city to go back to it.', art: 'Panorama of the five cities, from Rouen to Casablanca, linked by a single bridge above the water.',
    cities: [
      ['Rouen', 'Normandy, France', 'My engineering degree, at INSA', 'The cathedral and its spire, the Gros-Horloge clock and the half-timbered houses.'],
      ['Montpellier', 'Occitanie, France', 'My work today, at IDEA Informatique', 'The Peyrou promenade, the Arceaux aqueduct, the Three Graces, Saint‑Pierre Cathedral and Pic Saint‑Loup.'],
      ['Béziers', 'Occitanie, France', 'My favourite city', 'Saint‑Nazaire Cathedral and the former bishops’ palace on their ramparts, above the river Orb and the Old Bridge.'],
      ['Tangier', 'Tanger-Tetouan-Al Hoceima, Morocco', 'Where I was born', 'The Cape Spartel lighthouse, a terraced café facing the sea, the medina and the kasbah.'],
      ['Casablanca', 'Casablanca-Settat, Morocco', 'The one I admire, for its business hub', 'The Hassan II Mosque, the business district and the port.'],
    ],
  },
};
export const citiesText = (lang) => ({ ...WORDS[lang], cities: WORDS[lang].cities.map(([name, region, fact, see], i) => ({ name, region, fact, see, emblems: PLACES[i].map((id) => ({ id, label: EMBLEMS[lang][id] })) })) });
