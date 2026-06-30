// Este archivo controla la página de búsqueda de películas.
// Cuando el usuario escribe en el cuadro de búsqueda, busca en TMDb
// y muestra los resultados en una cuadrícula de tarjetas.

import { buscarPeliculas } from './api.js';

// ------------------------------------------------------------
// Referencias a las partes de la página
// ------------------------------------------------------------
const entrada = document.getElementById('busquedaInput');  // Cuadro de texto donde se escribe
const grilla = document.getElementById('grilla');          // Cuadrícula donde se muestran las películas
const cargando = document.getElementById('cargando');      // Rueda de carga (spinner)
const estado = document.getElementById('estado');          // Texto que dice "3 resultados para ..."

let temporizador;  // Para esperar mientras el usuario escribe

// ------------------------------------------------------------
// esperar(): espera a que el usuario deje de escribir
// ------------------------------------------------------------
// Si el usuario sigue escribiendo, cancelamos la búsqueda anterior
// y empezamos a contar de nuevo. Así no buscamos a cada letra.
// ------------------------------------------------------------
function esperar(funcion, ms) {
  clearTimeout(temporizador);
  temporizador = setTimeout(funcion, ms);
}

// ------------------------------------------------------------
// Cuando el usuario escribe algo, buscamos películas
// ------------------------------------------------------------
entrada.addEventListener('input', () => {
  esperar(async () => {
    const consulta = entrada.value.trim();

    if (!consulta) {
      grilla.innerHTML = '';
      estado.textContent = 'Escribe el nombre de una película para empezar';
      return;
    }

    // Mostrar la rueda de carga
    cargando.classList.add('visible');
    estado.textContent = '';

    try {
      const peliculas = await buscarPeliculas(consulta);
      cargando.classList.remove('visible');

      if (!peliculas.length) {
        estado.textContent = `No se encontraron resultados para "${consulta}"`;
        grilla.innerHTML = '';
        return;
      }

      estado.textContent = `${peliculas.length} resultado${peliculas.length !== 1 ? 's' : ''} para "${consulta}"`;
      renderizarGrilla(peliculas);
    } catch (error) {
      cargando.classList.remove('visible');
      estado.textContent = 'Error al buscar. Verifica tu API key de TMDb.';
      console.error(error);
    }
  }, 300);
});

// ------------------------------------------------------------
// renderizarGrilla(): dibuja las tarjetas de películas en la página
// ------------------------------------------------------------
function renderizarGrilla(peliculas) {
  grilla.innerHTML = peliculas.map(crearHTMLTarjeta).join('');

  // Cuando se hace clic en una tarjeta, se abre el modal
  grilla.querySelectorAll('.pel-tarjeta').forEach(tarjeta => {
    tarjeta.addEventListener('click', () => {
      const id = tarjeta.dataset.id;
      const pelicula = peliculas.find(p => p.id == id);
      if (pelicula) abrirModal(pelicula);
    });
  });
}

// ------------------------------------------------------------
// crearHTMLTarjeta(): genera el HTML de una tarjeta
// ------------------------------------------------------------
function crearHTMLTarjeta(pelicula) {
  const imagen = pelicula.poster
    ? `<img src="${pelicula.poster}" alt="${pelicula.title}" loading="lazy" />`
    : `<div class="pel-sin-poster">${pelicula.title[0]}</div>`;

  return `
    <div class="pel-tarjeta" data-id="${pelicula.id}">
      <div class="pel-poster">${imagen}</div>
      <div class="pel-info">
        <div class="pel-titulo">${pelicula.title}</div>
        <div class="pel-meta">
          <span class="pel-anyo">${pelicula.year}</span>
          <span class="pel-puntuacion">⭐ ${pelicula.rating}</span>
        </div>
      </div>
    </div>
  `;
}

// ------------------------------------------------------------
// abrirModal(): abre una ventana flotante con los detalles
// ------------------------------------------------------------
function abrirModal(pelicula) {
  const modal = document.getElementById('modal');

  document.getElementById('modalCuerpo').innerHTML = crearHTMLModal(pelicula);

  modal.classList.add('visible');

  // Cerrar al hacer clic en la X
  document.getElementById('modalCerrar').addEventListener('click', () => modal.classList.remove('visible'));

  // Cerrar al hacer clic fuera del modal
  modal.addEventListener('click', (evento) => {
    if (evento.target === modal) modal.classList.remove('visible');
  });
}

// ------------------------------------------------------------
// crearHTMLModal(): genera el HTML del modal
// ------------------------------------------------------------
function crearHTMLModal(pelicula) {
  const fondo = pelicula.backdrop
    ? `<img src="${pelicula.backdrop}" alt="${pelicula.title}" class="modal-fondo" />`
    : '<div class="modal-fondo-placeholder"></div>';

  const poster = pelicula.poster
    ? `<img src="${pelicula.poster}" alt="${pelicula.title}" />`
    : `<div class="pel-sin-poster grande">${pelicula.title[0]}</div>`;

  const generos = pelicula.generos
    ? `<p class="modal-generos">${pelicula.generos}</p>`
    : '';

  return `
    <button class="modal-cerrar" id="modalCerrar">✕</button>
    ${fondo}
    <div class="modal-contenido">
      <div class="modal-poster">${poster}</div>
      <div class="modal-info">
        <h2 class="modal-titulo">${pelicula.title}</h2>
        <div class="modal-meta">
          <span>${pelicula.year}</span>
          <span>⭐ ${pelicula.rating} (${pelicula.votes} votos)</span>
        </div>
        ${generos}
        <p class="modal-resumen">${pelicula.overview}</p>
      </div>
    </div>
  `;
}
