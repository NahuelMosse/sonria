(() => {
  const SHORTEST_QUERY = 2;
  const SHORTEST_WITH_TYPO = 5;

  const insurers = [
    { name: 'OSDE', kind: 'prepaga', plans: ['210', '310', '410', '450', '510'], also: [] },
    { name: 'Swiss Medical', kind: 'prepaga', also: [] },
    { name: 'Galeno', kind: 'prepaga', also: [] },
    { name: 'Medifé', kind: 'prepaga', also: [] },
    { name: 'Omint', kind: 'prepaga', also: [] },
    { name: 'Sancor Salud', kind: 'prepaga', also: [] },
    { name: 'Prevención Salud', kind: 'prepaga', also: [] },
    { name: 'Hominis', kind: 'prepaga', also: [] },
    { name: 'OSECAC', kind: 'obra social', also: ['empleados de comercio', 'comercio'] },
    { name: 'Unión Personal', kind: 'obra social', also: [] },
    { name: 'OSDEPYM', kind: 'obra social', also: [] },
    { name: 'Luis Pasteur', kind: 'obra social', also: [] },
    { name: 'OSPE', kind: 'obra social', also: ['petroleros'] },
    { name: 'ObSBA', kind: 'obra social', also: ['ciudad de buenos aires', 'gobierno de la ciudad'] },
  ];

  const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const labels = (insurer) => [insurer.name, ...insurer.also].map(plain);

  function oneLetterApart(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let start = 0;
    while (start < a.length && a[start] === b[start]) start += 1;
    const skipA = a.length >= b.length ? 1 : 0;
    const skipB = b.length >= a.length ? 1 : 0;
    return a.slice(start + skipA) === b.slice(start + skipB);
  }

  const startsAWord = (label, query) => ` ${label}`.includes(` ${query}`);
  const isNamedIn = (label, query) => ` ${query} `.includes(` ${label} `);

  function find(typed) {
    const query = plain(typed);
    if (query.length < SHORTEST_QUERY) {
      const barelyTyped = typed.trim().length < SHORTEST_QUERY;
      return { state: barelyTyped ? 'empty' : 'unlisted', matches: [] };
    }

    const osde = insurers[0];
    const [, plan] = query.match(/^osde (?:plan )?(\d+)$/) ?? [];
    if (plan?.length === 3) return { state: osde.plans.includes(plan) ? 'match' : 'plan', matches: [osde], plan };
    if (plan) return { state: 'match', matches: [osde] };

    const exact = insurers.filter((insurer) => labels(insurer).includes(query));
    const partial = insurers.filter((insurer) => labels(insurer)
      .some((label) => startsAWord(label, query) || isNamedIn(label, query)));
    const mistyped = query.length < SHORTEST_WITH_TYPO ? [] : insurers
      .filter((insurer) => labels(insurer).some((label) => oneLetterApart(label, query)));

    const matches = [exact, partial, mistyped].find((found) => found.length) ?? [];
    return { state: ['unlisted', 'match'][matches.length] ?? 'several', matches };
  }

  globalThis.Sonria = { ...globalThis.Sonria, coverage: { find, insurers } };
})();
