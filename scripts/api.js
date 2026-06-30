// Este archivo se encarga de buscar películas en TMDb (The Movie Database).
// TMDb es una API pública que guarda información de películas (pósters, fechas, etc.).

// Dirección base de la API de TMDb
const TMDB_BASE = 'https://api.themoviedb.org/3';

// Clave para conectarse a la API (es como una contraseña pública)
const TMDB_KEY = '4a8ef53991d1719f307570fe263077c7';

// Direcciones base para obtener imágenes de películas
const BASE_IMAGEN = 'https://image.tmdb.org/t/p/w500';       // Imagen tamaño mediano
const BASE_IMAGEN_ORIG = 'https://image.tmdb.org/t/p/original'; // Imagen tamaño original

// ------------------------------------------------------------
// buscarPeliculas: busca películas por nombre
// ------------------------------------------------------------
// Recibe:   consulta = texto a buscar (ej: "Inception")
// Devuelve: lista de hasta 12 películas
// ------------------------------------------------------------
export async function buscarPeliculas(consulta) {
  if (!consulta.trim()) return [];

  const url = `${TMDB_BASE}/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(consulta)}&language=es-MX&include_adult=false`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`Error de TMDb: ${respuesta.status}`);

  const datos = await respuesta.json();
  return (datos.results || []).slice(0, 12).map(normalizarPelicula);
}

// ------------------------------------------------------------
// obtenerPeliculaPorId: obtiene una película por su ID único
// ------------------------------------------------------------
// Recibe:   id = número de ID de la película
// Devuelve: la película o null si no existe
// ------------------------------------------------------------
export async function obtenerPeliculaPorId(id) {
  const url = `${TMDB_BASE}/movie/${id}?api_key=${TMDB_KEY}&language=es-MX`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) return null;

  const datos = await respuesta.json();
  return normalizarPelicula(datos);
}

// ------------------------------------------------------------
// normalizarPelicula: ordena los datos de una película
// ------------------------------------------------------------
// TMDb devuelve muchos datos desordenados.
// Esta función elige solo lo que necesitamos y lo pone bonito.
// ------------------------------------------------------------
function normalizarPelicula(pelicula) {
  return {
    id: pelicula.id,
    title: pelicula.title,
    year: pelicula.release_date ? pelicula.release_date.slice(0, 4) : '—',
    overview: pelicula.overview || 'Sin descripción disponible.',
    poster: pelicula.poster_path ? `${BASE_IMAGEN}${pelicula.poster_path}` : null,
    backdrop: pelicula.backdrop_path ? `${BASE_IMAGEN_ORIG}${pelicula.backdrop_path}` : null,
    rating: pelicula.vote_average != null ? pelicula.vote_average.toFixed(1) : '—',
    votes: pelicula.vote_count || 0,
    generos: pelicula.genres ? pelicula.genres.map(g => g.name).join(', ') : null,
  };
}
