// A classic script, like the rules it wires: the page also opens by double click.
(() => {
  const { booking, coverage, hours } = globalThis.Sonria;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const LAST_FRAME = 6;
  const MAX_TYPED = 40;
  const ERRORS = {
    name: () => 'Nos falta tu nombre.',
    phone: (value) => (value.trim() ? 'A ese celular le faltan números.' : 'Nos falta un celular para confirmarte.'),
  };
  const TIMES = { 'mañana': 'a la mañana', tarde: 'a la tarde' };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
  const form = $('#turno form');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function wireLaugh() {
    const horse = $('[data-horse]');
    const frameMs = Number(getComputedStyle(document.documentElement).getPropertyValue('--laugh-frame-ms'));
    let playing = false;

    async function laugh() {
      if (playing || still.matches) return;
      playing = true;
      for (let frame = 0; frame <= LAST_FRAME; frame += 1) {
        horse.dataset.frame = frame;
        await wait(frameMs);
      }
      playing = false;
    }

    Promise.all($$('.frame', horse).map((image) => image.decode()))
      .then(laugh, () => { horse.dataset.frame = LAST_FRAME; });
    horse.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') laugh(); });
    horse.addEventListener('click', laugh);
  }

  function drawHorses() {
    const drawing = $('#regalado').content;
    for (const holder of $$('[data-regalado]')) holder.append(drawing.cloneNode(true));
  }

  function setMood(section, mood) {
    $(`${section} [data-regalado]`).dataset.mood = mood;
  }

  function showUrgencyStatus() {
    const { urgency, opens } = hours.status(new Date());
    const text = urgency ? 'Ahora te contestamos.' : `Ahora la guardia está cerrada: abre ${opens}.`;
    const status = $('[data-urgency-status]');
    if (status.textContent !== text) status.textContent = text;
    setMood('#urgencia', urgency ? 'calm' : 'asleep');
  }

  function showObject(row) {
    const stage = $('[data-stage]');
    const source = $('img', row);
    if (stage.lastElementChild.getAttribute('src') === source.getAttribute('src')) return;
    const next = source.cloneNode();
    next.removeAttribute('loading');
    next.dataset.object = '';
    next.addEventListener('animationend', () => {
      while (next.previousElementSibling) next.previousElementSibling.remove();
    });
    stage.append(next);
  }

  function openRow(row) {
    for (const other of $$('[data-treatment]')) {
      $('h3 button', other).setAttribute('aria-expanded', String(other === row));
    }
    showObject(row);
  }

  function wirePrices() {
    for (const row of $$('[data-treatment]')) {
      $('h3 button', row).addEventListener('click', () => openRow(row));
      row.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') showObject(row); });
      row.addEventListener('focusin', () => showObject(row));
      $('[data-book]', row).dataset.book = row.dataset.treatment;
    }
  }

  function book(treatment) {
    form.elements.treatment.value = treatment;
    offerOptions();
    $('#turno').scrollIntoView();
    form.elements.name.focus({ preventScroll: true });
  }

  // Keeps the answer that was chosen while it is still offered.
  function fill(select, options) {
    const chosen = select.value;
    select.replaceChildren(...options.map(([value, text]) => new Option(text, value)));
    if (options.some(([value]) => value === chosen)) select.value = chosen;
  }

  function offerOptions() {
    const { treatment, professional, day, time } = form.elements;
    const people = booking.professionals(treatment.value).map(({ id, name }) => [id, name]);
    fill(professional, people.length > 1 ? [['', 'quien pueda antes'], ...people] : people);
    const days = booking.days(professional.value).map((name) => [name, `el ${name}`]);
    fill(day, [['', 'cualquier día'], ...days]);
    const times = booking.times(professional.value, day.value).map((name) => [name, TIMES[name]]);
    fill(time, times.length > 1 ? [['', 'a cualquier hora'], ...times] : times);
  }

  function fillForm() {
    fill(form.elements.treatment, Object.entries(booking.reasons));
    fill(form.elements.insurer, [
      ['', 'Voy de manera particular'],
      ...coverage.insurers.map(({ name }) => [name, `Tengo ${name}`]),
    ]);
    offerOptions();
  }

  const answers = () => ({
    ...Object.fromEntries(new FormData(form)),
    fear: form.elements.fear.checked,
  });

  function setError(field, wrong) {
    const input = form.elements[field];
    const error = $(`[data-error="${field}"]`, form);
    error.textContent = wrong ? ERRORS[field](input.value) : '';
    error.hidden = !wrong;
    input.setAttribute('aria-invalid', String(wrong));
  }

  function onAnswer(event) {
    const { name } = event.target;
    if (['treatment', 'professional', 'day'].includes(name)) offerOptions();
    const missing = booking.missing(answers());
    if (name in ERRORS && event.target.getAttribute('aria-invalid') === 'true') setError(name, missing.includes(name));
    setMood('#turno', missing.length ? 'calm' : 'laugh');
  }

  function send(event) {
    event.preventDefault();
    const values = answers();
    const missing = booking.missing(values);
    for (const field of Object.keys(ERRORS)) setError(field, missing.includes(field));
    if (missing.length) {
      form.elements[missing[0]].focus();
      return;
    }
    window.open(booking.link(booking.message(values)), '_blank', 'noopener');
  }

  function wireBooking() {
    fillForm();
    form.addEventListener('input', onAnswer);
    form.addEventListener('submit', send);
    for (const button of $$('[data-book]')) button.addEventListener('click', () => book(button.dataset.book));
    $('[data-fear]').addEventListener('click', () => { form.elements.fear.checked = true; });
  }

  const lead = (text) => element('p', 'lead', text);

  function askByWhatsApp(typed) {
    const link = element('a', 'tooth', 'Preguntar por WhatsApp');
    link.dataset.ask = '';
    link.href = booking.link(`Hola, tengo ${typed}. ¿Me pueden atender?`);
    link.target = '_blank';
    link.rel = 'noopener';
    return link;
  }

  function bookWith(name) {
    const link = element('a', 'tooth', `Pedir turno con ${name}`);
    link.href = '#turno';
    link.addEventListener('click', () => { form.elements.insurer.value = name; });
    return link;
  }

  function choices(matches, search) {
    const row = element('div', 'choices');
    row.append(...matches.map(({ name }) => {
      const button = element('button', 'link', name);
      button.type = 'button';
      button.addEventListener('click', () => {
        search.value = name;
        search.focus();
        answerCoverage(search);
      });
      return button;
    }));
    return row;
  }

  const ANSWERS = {
    empty: () => [element('p', '', 'Escribila como la conozcas: Galeno, OSDE 210, petroleros.')],
    match: ({ matches: [{ name }], plan }) => [lead(`Sí, atendemos ${name}${plan ? ` ${plan}` : ''}.`), bookWith(name)],
    several: ({ matches }, typed, search) => [lead('¿Cuál de estas?'), choices(matches, search)],
    plan: ({ matches: [{ plans }], plan }, typed) => [
      lead(`OSDE sí, pero el ${plan} no lo tenemos.`),
      element('p', '', `Atendemos ${plans.slice(0, -1).join(', ')} y ${plans.at(-1)}.`),
      askByWhatsApp(typed),
    ],
    unlisted: (found, typed) => [
      lead(`${typed} no la tenemos.`),
      element('p', '', 'La consulta particular sale $ 25.000 y te damos factura para pedir el reintegro.'),
      askByWhatsApp(typed),
    ],
  };

  // The lists start from where they were and travel to their new place; CSS owns the timing
  function slideLists(change) {
    const lists = $$('#cobertura .list');
    const before = lists.map((list) => list.getBoundingClientRect().top);
    change();
    for (const list of lists) Object.assign(list.style, { transition: 'none', transform: '' });
    lists.forEach((list, i) => { list.style.transform = `translateY(${before[i] - list.getBoundingClientRect().top}px)`; });
    document.body.getBoundingClientRect();
    for (const list of lists) Object.assign(list.style, { transition: '', transform: '' });
  }

  function answerCoverage(search) {
    const found = coverage.find(search.value);
    const typed = search.value.trim().slice(0, MAX_TYPED);
    slideLists(() => $('[data-coverage-answer]').replaceChildren(...ANSWERS[found.state](found, typed, search)));
    const matched = found.state === 'match' ? found.matches[0].name : '';
    for (const span of $$('[data-insurer]')) span.classList.toggle('match', span.dataset.insurer === matched);
    setMood('#cobertura', matched ? 'laugh' : 'calm');
  }

  function wireCoverage() {
    const search = $('#insurer-search');
    search.addEventListener('input', () => answerCoverage(search));
    if (search.value) answerCoverage(search);
  }

  drawHorses();
  wireLaugh();
  wirePrices();
  wireBooking();
  wireCoverage();
  showUrgencyStatus();
  setInterval(showUrgencyStatus, 60_000);
  document.addEventListener('visibilitychange', showUrgencyStatus);
})();
