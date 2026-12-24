(() => {
  // Argentina keeps UTC-3 all year.
  const OFFSET_HOURS = -3;
  const OPENS = 8;
  const URGENCY_CLOSES = 22;
  const SATURDAY = 6;
  const officeCloses = (weekday) => (weekday === SATURDAY ? 13 : 20);

  function status(now) {
    const local = new Date(now.getTime() + OFFSET_HOURS * 3_600_000);
    const weekday = local.getUTCDay();
    const hour = local.getUTCHours();
    const works = weekday !== 0;
    const isOpen = (closes) => works && hour >= OPENS && hour < closes;
    const urgency = isOpen(URGENCY_CLOSES);
    return { office: isOpen(officeCloses(weekday)), urgency, opens: urgency ? '' : nextOpening(weekday, hour) };
  }

  function nextOpening(weekday, hour) {
    if (weekday !== 0 && hour < OPENS) return `hoy a las ${OPENS}`;
    return weekday === SATURDAY ? `el lunes a las ${OPENS}` : `mañana a las ${OPENS}`;
  }

  globalThis.Sonria = { ...globalThis.Sonria, hours: { status } };
})();
