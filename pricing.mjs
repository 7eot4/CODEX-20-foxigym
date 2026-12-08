export function comparePlans(visits, newMember = true) {
  if (!Number.isInteger(visits) || visits < 1 || visits > 24) throw new RangeError('Liczba wizyt: całkowita od 1 do 24.');
  const fee = newMember ? 20 : 0;
  const options = [
    { id: 'single', name: 'Wejścia jednorazowe', total: visits * 25 + fee },
    { id: 'eight', name: '8 wejść', total: Math.ceil(visits / 8) * 129 + fee },
    { id: 'open', name: 'Open miesiąc', total: 155 + fee },
  ];
  options.sort((a, b) => a.total - b.total);
  return { ...options[0], perVisit: options[0].total / visits, options };
}
