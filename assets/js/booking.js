// A classic script: the page also opens by double click, where the browser refuses ES modules.
(() => {
  const WHATSAPP = 'https://wa.me/5491155550142';
  const WEEK = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MIN_PHONE_DIGITS = 8;

  const team = [
    { id: 'ferraro', name: 'la Dra. Lucía Ferraro', does: ['limpieza', 'odontopediatria', 'consulta'] },
    { id: 'sosa', name: 'la Dra. Valeria Sosa', does: ['caries', 'endodoncia', 'implantes', 'blanqueamiento', 'consulta'] },
    { id: 'iturralde', name: 'el Dr. Martín Iturralde', does: ['ortodoncia'], days: ['martes', 'jueves', 'sábado'], times: ['mañana'] },
  ];

  const reasons = {
    limpieza: 'una limpieza y control',
    caries: 'arreglar una caries',
    endodoncia: 'una endodoncia',
    ortodoncia: 'empezar ortodoncia',
    implantes: 'un implante',
    blanqueamiento: 'un blanqueamiento',
    odontopediatria: 'traer a un chico',
    consulta: 'una consulta',
  };

  const professionals = (treatment) => team.filter((person) => person.does.includes(treatment));
  const person = (id) => team.find((candidate) => candidate.id === id);
  const days = (professional) => person(professional)?.days ?? WEEK;

  function times(professional, day) {
    const offered = person(professional)?.times ?? ['mañana', 'tarde'];
    return day === 'sábado' ? offered.filter((time) => time === 'mañana') : offered;
  }

  function missing({ name = '', phone = '' }) {
    const gaps = [];
    if (!name.trim()) gaps.push('name');
    if (phone.replace(/\D/g, '').length < MIN_PHONE_DIGITS) gaps.push('phone');
    return gaps;
  }

  function message({ treatment, professional, day, time, name, phone, insurer, fear }) {
    const who = professional ? ` con ${person(professional).name}` : '';
    const when = `${day ? `el ${day}` : 'cualquier día'}${time ? ` a la ${time}` : ''}`;
    return [
      `Hola, soy ${name.trim()}.`,
      `Quiero un turno para ${reasons[treatment]}${who}, ${when}.`,
      insurer ? `Tengo ${insurer}.` : 'Voy de manera particular.',
      `Mi celular es ${phone.trim()}.`,
      fear ? 'Me da miedo el dentista.' : '',
    ].filter(Boolean).join(' ');
  }

  const link = (text) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;

  globalThis.Sonria = { ...globalThis.Sonria, booking: { days, link, message, missing, professionals, reasons, times } };
})();
