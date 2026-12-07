export type DateZone = "local" | "utc";

export const MIN_BIRTH_DATE = "1900-01-01";
export const MIN_AGE_YEARS = 12;

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

const daysInMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

const formatIsoDate = (year: number, month: number, day: number) =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

/** Calendar date of `date` in the given zone, as `YYYY-MM-DD`. */
export const toIsoDate = (date: Date, zone: DateZone): string =>
  zone === "utc"
    ? formatIsoDate(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate(),
      )
    : formatIsoDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

/** Midnight of a `YYYY-MM-DD` date in the given zone. */
export const fromIsoDate = (isoDate: string, zone: DateZone): Date => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return zone === "utc"
    ? new Date(Date.UTC(year, month - 1, day))
    : new Date(year, month - 1, day);
};

export const getMaxBirthDate = (today: Date): string => {
  const year = today.getFullYear() - MIN_AGE_YEARS;
  const month = today.getMonth() + 1;
  const day = Math.min(today.getDate(), daysInMonth(year, month));
  return formatIsoDate(year, month, day);
};
