export const genres = [
  { id: 'narrativa', name: 'Narrativa' },
  { id: 'misterio', name: 'Misterio' },
  { id: 'ciencia-ficcion', name: 'Ciencia ficción' },
]

function createMockIsbn(number) {
  const base = `978000000${String(number).padStart(3, '0')}`

  const sum = [...base].reduce(
    (total, digit, index) =>
      total + Number(digit) * (index % 2 === 0 ? 1 : 3),
    0,
  )

  return `${base}${(10 - (sum % 10)) % 10}`
}

const bookRows = [
  ['El jardín de los recuerdos', 'Elena Vargas', 'narrativa', 3],
  ['Cartas de invierno', 'Daniel Fuentes', 'narrativa', 1],
  ['La casa del horizonte', 'Camila Torres', 'narrativa', 4],
  ['Un lugar bajo el cielo', 'Martín Silva', 'narrativa', 3],
  ['Los caminos del sur', 'Isabel Rojas', 'narrativa', 2],
  ['Días de septiembre', 'Gabriel Soto', 'narrativa', 5],
  ['El último verano', 'Lucía Herrera', 'narrativa', 3],
  ['Memorias del puerto', 'Andrés Navarro', 'narrativa', 2],
  ['Donde nace el río', 'Paula Méndez', 'narrativa', 4],
  ['La ventana azul', 'Tomás Morales', 'narrativa', 3],
  ['El tiempo entre nosotros', 'Ana Castillo', 'narrativa', 2],
  ['Voces de la montaña', 'Javier Peña', 'narrativa', 4],

  ['La habitación cerrada', 'Claudia Vega', 'misterio', 2],
  ['Sombras en la estación', 'Ricardo León', 'misterio', 3],
  ['El reloj desaparecido', 'Mónica Salas', 'misterio', 1],
  ['La última pista', 'Felipe Álvarez', 'misterio', 4],
  ['El secreto del archivista', 'Natalia Reyes', 'misterio', 2],

  ['Más allá de Orión', 'Sebastián Luna', 'ciencia-ficcion', 3],
  ['La ciudad orbital', 'Valentina Cruz', 'ciencia-ficcion', 2],
  ['Horizonte de titanio', 'Diego Campos', 'ciencia-ficcion', 4],
  ['Ecos del futuro', 'Sofía Miranda', 'ciencia-ficcion', 3],
  ['El planeta silencioso', 'Nicolás Vidal', 'ciencia-ficcion', 2],
]

export const books = bookRows.map(
  ([title, author, genreId, totalCopies], index) => ({
    id: `b${String(index + 1).padStart(2, '0')}`,
    title,
    author,
    genreId,
    isbn: createMockIsbn(index + 1),
    totalCopies,
  }),
)

export const users = [
  { id: 'u01', name: 'María González' },
  { id: 'u02', name: 'Carlos Muñoz' },
  { id: 'u03', name: 'Valentina Pérez' },
  { id: 'u04', name: 'Jorge Castillo' },
  { id: 'u05', name: 'Fernanda Silva' },
  { id: 'u06', name: 'Matías Herrera' },
]

export const loans = [
  {
    id: 'p01',
    userId: 'u01',
    bookId: 'b01',
    loanDate: '2026-12-05',
    dueDate: '2026-12-26',
    returnedAt: null,
  },
  {
    id: 'p02',
    userId: 'u02',
    bookId: 'b01',
    loanDate: '2026-12-06',
    dueDate: '2026-12-27',
    returnedAt: null,
  },
  {
    id: 'p03',
    userId: 'u03',
    bookId: 'b02',
    loanDate: '2026-12-10',
    dueDate: '2026-12-31',
    returnedAt: null,
  },
  {
    id: 'p04',
    userId: 'u01',
    bookId: 'b03',
    loanDate: '2026-11-10',
    dueDate: '2026-12-01',
    returnedAt: '2026-11-28',
  },
  {
    id: 'p05',
    userId: 'u04',
    bookId: 'b13',
    loanDate: '2026-12-08',
    dueDate: '2026-12-29',
    returnedAt: null,
  },
  {
    id: 'p06',
    userId: 'u05',
    bookId: 'b15',
    loanDate: '2026-12-09',
    dueDate: '2026-12-30',
    returnedAt: null,
  },
  {
    id: 'p07',
    userId: 'u02',
    bookId: 'b18',
    loanDate: '2026-12-12',
    dueDate: '2027-01-02',
    returnedAt: null,
  },
  {
    id: 'p08',
    userId: 'u03',
    bookId: 'b20',
    loanDate: '2026-11-12',
    dueDate: '2026-12-03',
    returnedAt: '2026-12-01',
  },
  {
    id: 'p09',
    userId: 'u05',
    bookId: 'b19',
    loanDate: '2026-12-15',
    dueDate: '2027-01-05',
    returnedAt: null,
  },
]