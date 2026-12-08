export const ui = {
  pl: {
    visitsUnit: count => `${count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14) ? 'treningi' : count === 1 ? 'trening' : 'treningów'} w miesiącu`,
    locale: 'pl-PL', plans: { single: 'Wejścia jednorazowe', eight: '8 wejść', open: 'Open miesiąc' },
    perVisit: (cost, count) => `${cost} / trening przy ${count} ${count === 1 ? 'wizycie' : 'wizytach'}`,
    all: 'Cała instrukcja wejścia i wyjścia', step: (n, total, title) => `Krok ${n} z ${total}: ${title}`,
    collapse: 'Wróć do instrukcji krok po kroku', expand: 'Pokaż całą instrukcję',
    copied: 'Adres skopiowany. Możesz wkleić go do nawigacji.',
    copyFailed: 'Nie udało się skopiować. Adres: Starowiejska 2n, 34-730 Mszana Dolna.',
  },
  en: {
    visitsUnit: count => `${count === 1 ? 'workout' : 'workouts'} this month`,
    locale: 'en-GB', plans: { single: 'Single visits', eight: '8-visit pass', open: 'Monthly unlimited' },
    perVisit: (cost, count) => `${cost} per workout with ${count} ${count === 1 ? 'visit' : 'visits'}`,
    all: 'Full entry and exit guide', step: (n, total, title) => `Step ${n} of ${total}: ${title}`,
    collapse: 'Back to the step-by-step guide', expand: 'Show the full guide',
    copied: 'Address copied. You can paste it into your navigation app.',
    copyFailed: 'Could not copy the address: Starowiejska 2n, 34-730 Mszana Dolna.',
  },
  uk: {
    visitsUnit: count => `${count % 10 >= 1 && count % 10 <= 4 && !(count % 100 >= 11 && count % 100 <= 14) ? 'тренування' : 'тренувань'} на місяць`,
    locale: 'uk-UA', plans: { single: 'Разові відвідування', eight: 'Абонемент на 8 відвідувань', open: 'Безліміт на місяць' },
    perVisit: (cost, count) => `${cost} за тренування, якщо відвідати клуб ${count} ${count === 1 || count === 21 ? 'раз' : count >= 2 && count <= 4 || count >= 22 ? 'рази' : 'разів'}`,
    all: 'Повна інструкція входу та виходу', step: (n, total, title) => `Крок ${n} із ${total}: ${title}`,
    collapse: 'Повернутися до покрокової інструкції', expand: 'Показати всю інструкцію',
    copied: 'Адресу скопійовано. Можна вставити її в навігатор.',
    copyFailed: 'Не вдалося скопіювати адресу: Starowiejska 2n, 34-730 Mszana Dolna.',
  },
};
