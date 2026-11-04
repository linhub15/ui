function formatDate(date: Date) {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getBirthdateBounds(today = new Date()) {
  // Include everyone aged 130, up to the day before their 131st birthday.
  const year = today.getFullYear() - 131;
  const month = today.getMonth();
  const day = Math.min(today.getDate(), new Date(year, month + 1, 0).getDate());
  const minimum = new Date(year, month, day + 1);
  return { min: formatDate(minimum), max: formatDate(today) };
}

function getBirthdateAge(value: string, today = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number) as [number, number, number];
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  if (formatDate(date) !== value) return null;

  const { min, max } = getBirthdateBounds(today);
  if (value < min || value > max) return null;

  const birthdayPending =
    today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day);
  return today.getFullYear() - year - Number(birthdayPending);
}

export { getBirthdateAge, getBirthdateBounds };
