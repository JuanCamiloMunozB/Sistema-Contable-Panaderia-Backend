export function isValidDateString(date: string): boolean {
  // Verifica formato YYYY-MM-DD y que sea una fecha válida
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(date)) return false;

  const [year, month, day] = date.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);

  return (
    dateObj.getFullYear() === year && dateObj.getMonth() + 1 === month && dateObj.getDate() === day
  );
}
