// Pega el enlace de la playlist en url. tracks puede quedar vacío.
// Ejemplo de pista: { title: 'Título de la canción', artist: 'Artista' }
const playlist = {
  title: 'La playlist de Aye',
  url: 'https://open.spotify.com/playlist/7bGrspjGVoelYRqhL3OgSN?si=PTY8slXpQYKLyGlJmFOxXA&utm_source=copy-link&pi=t7zXYRzLTtSYr&sci=spotify%3Acard-config%3A5wL3qG7UQQrbvnnFtN55lV',
  tracks: [],
};

// Agrega la portada y el PDF a assets/ o usa un enlace de lectura en url.
// Cada libro admite title, author, description, cover, pdf y url.
const books = [
  {
    title: "Caraval",
    cover: "assets/libros/portadas/caraval.jpg",
    pdf: "assets/libros/1. Caraval - Stephanie Garber.pdf",
    author: "Stephanie Garber",
  },
  {
    title: "La Reina Roja",
    cover: "assets/libros/portadas/la-reina-roja.jpg",
    pdf: "assets/libros/01. La Reina Roja - Victoria Aveyard.pdf",
    author: "Victoria Aveyard",
  },
  {
    title: "Mejor que en las películas",
    cover: "assets/libros/portadas/mejor-que-en-las-peliculas.jpg",
    pdf: "assets/libros/01. Mejor que en las películas - Lynn Painter.pdf",
    author: "Lynn Painter",
  },
  {
    title: "El día que se perdió la cordura",
    cover: "assets/libros/portadas/el-dia-que-se-perdio-la-cordura.jpg",
    pdf: "assets/libros/El_día_que_se_perdió_la_cordura_--_Javier_Castillo.pdf",
    author: "Javier Castillo",
  },
  {
    title: "Murdoku",
    cover: "assets/libros/portadas/murdoku.jpg",
    pdf: "assets/libros/01.MURDOKU ESPAÑOL(original).pdf",
  },
  {
    title: "Sopicidios",
    cover: "assets/libros/portadas/sopicidios.jpg",
    pdf: "assets/libros/03.sopicidios-para-imprimir-apaisado-con-tapa.pdf",
  },
];

const posters = [
  { id: 'taylor-swift', name: 'Taylor Swift', file: '1.png' },
  { id: 'olivia-rodrigo', name: 'Olivia Rodrigo', file: '2.png' },
  { id: 'audrey-hobert', name: 'Audrey Hobert', file: '3.png' },
  { id: 'laufey', name: 'Laufey', file: '4.png' },
  { id: 'conan-gray', name: 'Conan Gray', file: '5.png' },
  { id: '5-seconds-of-summer', name: '5 Seconds of Summer', file: '6.png' },
];

const watchlist = {
  'Fantasía': [
    ['La escuela del bien y del mal', 'Película', 2022, 'Dos amigas terminan en una escuela donde se forman héroes y villanos.', 'escuela-bien-mal'],
    ['The Magicians', 'Serie', 2015, 'Un grupo de jóvenes descubre que la magia es real y mucho más peligrosa de lo que imaginaban.', 'the-magicians'],
    ['Damsel', 'Película', 2024, 'Una princesa descubre que su matrimonio es una trampa y tendrá que luchar para sobrevivir.', 'damsel'],
    ['Cristal oscuro: La era de la resistencia', 'Serie', 2019, 'Criaturas fantásticas, magia y una aventura en un mundo completamente diferente.', 'cristal-oscuro'],
  ],
  'Ciencia ficción': [
    ['The 100', 'Serie', 2014, 'Jóvenes regresan a la Tierra después de vivir durante años en el espacio.', 'the-100'],
    ['El proyecto Adam', 'Película', 2022, 'Un viajero del tiempo conoce a su versión más joven y juntos intentan cambiar el futuro.', 'proyecto-adam'],
    ['Bodies', 'Serie', 2023, 'Cuatro detectives de distintas épocas investigan el mismo misterio.', 'bodies'],
    ['Maze Runner: Correr o morir', 'Película', 2014, 'Un grupo de jóvenes intenta escapar de un laberinto lleno de secretos.', 'maze-runner'],
  ],
  'Sitcoms': [
    ['Abbott Elementary', 'Serie', 2021, 'Profesores de una escuela pública intentan hacer lo mejor posible entre situaciones bastante absurdas.', 'abbott-elementary'],
    ['Derry Girls', 'Serie', 2018, 'Cinco adolescentes viven situaciones caóticas mientras crecen en Irlanda del Norte.', 'derry-girls'],
    ['The Good Place', 'Serie', 2016, 'Una mujer llega por error al supuesto lugar perfecto después de morir.', 'the-good-place'],
    ['Superstore', 'Serie', 2015, 'Los empleados de un supermercado convierten cada jornada laboral en una aventura llena de humor.', 'superstore'],
  ],
  'Romcoms': [
    ['Rye Lane', 'Película', 2023, 'Dos desconocidos se conocen después de atravesar rupturas amorosas y comienzan a conectar.', 'rye-lane'],
    ['Set It Up: El plan imperfecto', 'Película', 2018, 'Dos asistentes intentan juntar a sus jefes y terminan acercándose ellos.', 'set-it-up'],
    ['Conquista a medias', 'Película', 2020, 'Una chica acepta escribir cartas de amor por otro estudiante y todo se complica.', 'conquista-a-medias'],
    ['La probabilidad estadística del amor a primera vista', 'Película', 2023, 'Dos desconocidos conectan durante un viaje y el destino vuelve a cruzar sus caminos.', 'amor-a-primera-vista'],
  ],
};
