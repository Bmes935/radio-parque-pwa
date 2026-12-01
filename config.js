/*
 * ============================================================
 *  CONFIGURACIÓN DE LA RADIO
 *  Este es el ÚNICO archivo que hay que editar para adaptar
 *  la página a otra radio. No hace falta tocar nada más.
 * ============================================================
 */
window.RADIO_CONFIG = {
  // --- Identidad ---
  nombre: "Radio Parque 94.5",
  eslogan: "La que suena en tu barrio",

  // --- Reproductor ---
  // Opción A (la del cliente): pegar acá el código <iframe> de MultiRadio
  // tal cual lo entrega el proveedor. Se muestra al 100% de ancho y a escala real.
  // Ejemplo: '<iframe src="https://..." width="100%" height="260" frameborder="0"></iframe>'
  playerEmbed: "",
  // Alto real del reproductor embebido (en px), tal como lo indica el proveedor.
  playerEmbedAlto: 260,

  // Opción B (demo / respaldo): si playerEmbed está vacío, se usa este stream
  // con un reproductor propio liviano.
  streamUrl: "https://stream.radioparadise.com/mp3-128",

  // --- Redes sociales (dejar "" para ocultar un ícono) ---
  redes: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    tiktok: "https://tiktok.com/",
    youtube: "https://youtube.com/",
    x: ""
  },

  // --- WhatsApp ---
  // Número en formato internacional, sin "+" ni espacios.
  whatsappNumero: "59899000000",
  whatsappMensaje: "¡Hola! Te escribo desde la app de la radio.",

  // --- Bloque rotativo (Google Sheets) ---
  // En la planilla: Archivo > Compartir > Publicar en la web > formato CSV.
  // Pegar acá la URL que termina en "output=csv".
  // Columnas esperadas (fila 1 = encabezados): texto | detalle | link
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR-ylK1nKh0qe3lTpMC1LOl4CcWDbUWtoc7zKN9u4HD4P5Fffmy0R6ZdyMqE0AaKg8kv7_-z95fW81n/pub?output=csv",
  // Segundos que se muestra cada mensaje.
  rotacionSegundos: 6
};
