/** Le robot en 3D : sa page publique chez Spline. */
export const SCENE = 'https://my.spline.design/nexbotrobotcharacterconcept-FDt7cww2KDcL0RxmRfz1cZG7/';

/** Tire de cette page l'adresse du moteur et les données de la scène. */
export function unpack(page) {
  const engine = page.match(/https:\/\/unpkg\.com\/@splinetool\/runtime@\d+\.\d+\.\d+\/build\/runtime\.js/)?.[0], from = page.indexOf('app.start([') + 10, to = page.indexOf(']', from) + 1;
  if (!engine || from < 10 || to < from) throw new Error('scène illisible');
  return { engine, data: new Uint8Array(JSON.parse(page.slice(from, to))) };
}
