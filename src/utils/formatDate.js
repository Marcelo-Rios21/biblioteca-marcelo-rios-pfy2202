export function formatDate(date) {
  if (!date) {
    return 'Pendiente'
  }

  const [year, month, day] = date.split('-')

  return `${day}/${month}/${year}`
}