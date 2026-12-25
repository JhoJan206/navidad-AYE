// Pega el enlace de la playlist en url. tracks puede quedar vacío.
// Ejemplo de pista: { title: 'Título de la canción', artist: 'Artista' }
const playlist = {
  title: 'La playlist de Aye',
  url: '',
  tracks: [],
};

// Agrega la portada y el PDF a assets/ o usa un enlace de lectura en url.
// Cada libro admite title, author, description, cover, pdf y url.
const books = [
  {
    title: 'Navidad en colores',
    author: 'Lámina para colorear',
    description: 'Un vinilo con un lazo, libros y un rollito de canela para imprimir y colorear.',
    cover: 'assets/navidad-en-colores.png',
    pdf: 'assets/navidad-en-colores.pdf',
    coloring: true,
  },
  { title: '', cover: '', pdf: '', url: '' },
  { title: '', cover: '', pdf: '', url: '' },
];

const posters = [
  { id: 'taylor-swift', name: 'Taylor Swift' },
  { id: 'olivia-rodrigo', name: 'Olivia Rodrigo' },
  { id: 'audrey-hobert', name: 'Audrey Hobert' },
  { id: 'laufey', name: 'Laufey' },
  { id: 'conan-gray', name: 'Conan Gray' },
  { id: '5-seconds-of-summer', name: '5 Seconds of Summer' },
];

const watchlist = {
  'Fantasía': [
    ['La escuela del bien y del mal', 'Película', 2022, 'Dos amigas terminan en una escuela donde se forman héroes y villanos.'],
    ['The Magicians', 'Serie', 2015, 'Un grupo de jóvenes descubre que la magia es real y mucho más peligrosa de lo que imaginaban.'],
    ['Damsel', 'Película', 2024, 'Una princesa descubre que su matrimonio es una trampa y tendrá que luchar para sobrevivir.'],
    ['Cristal oscuro: La era de la resistencia', 'Serie', 2019, 'Criaturas fantásticas, magia y una aventura en un mundo completamente diferente.'],
  ],
  'Ciencia ficción': [
    ['The 100', 'Serie', 2014, 'Jóvenes regresan a la Tierra después de vivir durante años en el espacio.'],
    ['El proyecto Adam', 'Película', 2022, 'Un viajero del tiempo conoce a su versión más joven y juntos intentan cambiar el futuro.'],
    ['Bodies', 'Serie', 2023, 'Cuatro detectives de distintas épocas investigan el mismo misterio.'],
    ['Maze Runner: Correr o morir', 'Película', 2014, 'Un grupo de jóvenes intenta escapar de un laberinto lleno de secretos.'],
  ],
  'Sitcoms': [
    ['Abbott Elementary', 'Serie', 2021, 'Profesores de una escuela pública intentan hacer lo mejor posible entre situaciones bastante absurdas.'],
    ['Derry Girls', 'Serie', 2018, 'Cinco adolescentes viven situaciones caóticas mientras crecen en Irlanda del Norte.'],
    ['The Good Place', 'Serie', 2016, 'Una mujer llega por error al supuesto lugar perfecto después de morir.'],
    ['Superstore', 'Serie', 2015, 'Los empleados de un supermercado convierten cada jornada laboral en una aventura llena de humor.'],
  ],
  'Romcoms': [
    ['Rye Lane', 'Película', 2023, 'Dos desconocidos se conocen después de atravesar rupturas amorosas y comienzan a conectar.'],
    ['Set It Up: El plan imperfecto', 'Película', 2018, 'Dos asistentes intentan juntar a sus jefes y terminan acercándose ellos.'],
    ['Conquista a medias', 'Película', 2020, 'Una chica acepta escribir cartas de amor por otro estudiante y todo se complica.'],
    ['La probabilidad estadística del amor a primera vista', 'Película', 2023, 'Dos desconocidos conectan durante un viaje y el destino vuelve a cruzar sus caminos.'],
  ],
};
