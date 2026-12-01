# 📻 Radio Parque 94.5: página web tipo app (PWA)

Página de **una sola pantalla**, minimalista y pensada para celular, para una radio online. Está hecha en **HTML, CSS y JavaScript puros** (sin WordPress, sin frameworks y sin dependencias) y se puede **instalar como app** en el teléfono.

> Proyecto de portfolio basado en un pedido real de Workana: "Maquetación web One Page minimalista tipo App (PWA) para radio online".

**🔗 Demo en vivo:** https://bmes935.github.io/radio-parque-pwa/ (abrila desde el celular e instalala como app)

*La radio "Radio Parque 94.5" es ficticia. Audio y datos de "Ahora suena" de demostración: [KEXP 90.3 FM](https://www.kexp.org) (Seattle).*

## ✨ Funcionalidades

| Requisito del cliente | Cómo se resolvió |
|---|---|
| Una pantalla, un solo scroll vertical, márgenes mínimos | Diseño *mobile-first* sin barras de scroll internas. Respeta el *notch* (`safe-area-inset`) |
| Cabecera compacta con logo y eslogan | Logo de 44 px + nombre + eslogan |
| Reproductor a 100% de ancho y a escala real | Acepta el `<iframe>` del proveedor (MultiRadio) sin achicarlo ni recortarlo. Si no hay embed, usa un reproductor propio liviano |
| Barra de redes + botón compartir | Íconos SVG configurables. **Compartir nativo** del celular (Web Share API), con respaldo de "copiar link" |
| Bloque rotativo conectado a Google Sheets | Lee la planilla publicada como CSV. El dueño edita la planilla y la web se actualiza sola, sin tocar código |
| Acceso a WhatsApp | Botón `wa.me` con mensaje precargado |
| Modo app (PWA) + https | Manifest, íconos (incluido *maskable*), Service Worker con caché offline y botón "Instalar app" |

**Extras (no pedidos por el cliente):** bloque **"Ahora suena"** con tema, artista y tapa del disco, que se actualiza solo (compatible con KEXP, servidores Icecast o un JSON simple, se configura en `config.js`);  también controles en la pantalla de bloqueo con el tema actual (Media Session API), el stream se corta al pausar para no gastar datos, se respeta `prefers-reduced-motion` y se cuida la accesibilidad (aria-labels, contraste).

## 🗂️ Estructura

```
├── index.html             # Estructura de la página
├── styles.css             # Estilos (colores de marca en :root)
├── app.js                 # Lógica: reproductor, redes, compartir, rotativo, PWA
├── config.js              # ⚙️ ÚNICO archivo a editar por el cliente
├── sw.js                  # Service Worker (instalable + offline)
├── manifest.webmanifest   # Configuración de la app instalable
├── data/novedades.csv     # Datos de respaldo del bloque rotativo
└── icons/                 # Logo e íconos de la app
```

## ⚙️ Configuración (`config.js`)

Todo lo que cambia de una radio a otra está en `config.js`: nombre, eslogan, embed del reproductor, URL del stream, redes, WhatsApp y planilla.

### Conectar la planilla de Google Sheets
1. Crear una planilla con estas columnas en la fila 1: `texto | detalle | link`
2. Ir a **Archivo → Compartir → Publicar en la web**, elegir la hoja y el formato **CSV**
3. Copiar la URL (termina en `output=csv`) y pegarla en `sheetCsvUrl`

Si la planilla no carga, la página muestra los datos de `data/novedades.csv`.

### Usar el reproductor de MultiRadio
Pegar el código `<iframe>` que da el proveedor en `playerEmbed` y su alto real en `playerEmbedAlto`.

## 🚀 Publicación

La PWA necesita **https**. Algunas opciones gratis: **GitHub Pages**, **Netlify** o **Vercel** (se arrastra la carpeta y listo). En el hosting propio del cliente, alcanza con subir la carpeta a un dominio con SSL.

Cuando cambies archivos, subí `VERSION` en `sw.js` para que los celulares que ya la instalaron reciban la actualización.

## 🧪 Probar localmente

```bash
npx serve .
# o
python3 -m http.server 8080
```
`localhost` cuenta como contexto seguro, así que ahí también funcionan el Service Worker y la instalación.
