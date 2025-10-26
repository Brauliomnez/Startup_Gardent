// Archivo para @/utils

/**
 * Convierte un nombre de página en una URL en minúsculas.
 * @param {string} pageName - El nombre de la página (ej. "Dashboard").
 * @returns {string} La URL formateada (ej. "/dashboard").
 */
export const createPageUrl = (pageName) => {
  if (!pageName) return '/';
  return `/${pageName.toLowerCase().replace(/\s/g, '')}`;
};
