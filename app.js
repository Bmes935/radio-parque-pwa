(function () {
  "use strict";
  var C = window.RADIO_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Identidad ---------- */
  if (C.nombre) {
    document.title = C.nombre;
    $("nombre").textContent = C.nombre;
    $("nombrePie").textContent = C.nombre;
  }
  if (C.eslogan) $("eslogan").textContent = C.eslogan;
  $("anio").textContent = new Date().getFullYear();

  /* ---------- Reproductor ---------- */
  var player = $("player");
  if (C.playerEmbed && C.playerEmbed.trim()) {
    // Embed del proveedor (MultiRadio) a escala real y 100% de ancho
    var embed = $("embed");
    embed.innerHTML = C.playerEmbed;
    var iframe = embed.querySelector("iframe");
    if (iframe && C.playerEmbedAlto) iframe.style.height = C.playerEmbedAlto + "px";
    embed.hidden = false;
    player.hidden = true;
  } else {
    iniciarPlayerPropio();
  }

  function iniciarPlayerPropio() {
    var audio = $("audio");
    var btn = $("btnPlay");
    var estado = $("estado");
    var reproductor = $("reproductor");
    var vol = $("vol");

    function setEstado(clase, texto) {
      reproductor.classList.remove("reproduciendo", "cargando");
      if (clase) reproductor.classList.add(clase);
      estado.textContent = texto;
    }

    btn.addEventListener("click", function () {
      if (audio.paused) {
        // Se vuelve a asignar la URL para engancharse al vivo (no al buffer viejo)
        audio.src = C.streamUrl + (C.streamUrl.indexOf("?") > -1 ? "&" : "?") + "t=" + Date.now();
        setEstado("cargando", "CONECTANDO…");
        audio.play().catch(function () {
          setEstado(null, "NO SE PUDO CONECTAR");
        });
      } else {
        audio.pause();
        audio.removeAttribute("src");
        audio.load(); // corta la descarga del stream para no gastar datos
        setEstado(null, "EN VIVO");
        btn.setAttribute("aria-label", "Reproducir");
      }
    });

    audio.addEventListener("playing", function () {
      setEstado("reproduciendo", "SONANDO EN VIVO");
      btn.setAttribute("aria-label", "Pausar");
    });
    audio.addEventListener("waiting", function () {
      if (!audio.paused) setEstado("cargando", "CARGANDO…");
    });
    audio.addEventListener("error", function () {
      if (audio.getAttribute("src")) setEstado(null, "SIN SEÑAL, PROBÁ DE NUEVO");
    });

    vol.addEventListener("input", function () { audio.volume = Number(vol.value); });

    // Controles en pantalla de bloqueo / notificación
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: "En vivo",
        artist: C.nombre || "",
        artwork: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }
        ]
      });
      navigator.mediaSession.setActionHandler("play", function () { if (audio.paused) btn.click(); });
      navigator.mediaSession.setActionHandler("pause", function () { if (!audio.paused) btn.click(); });
    }
  }

  /* ---------- Ahora suena (tema actual) ---------- */
  var AS = C.ahoraSuena || {};
  if (AS.url) iniciarAhoraSuena();

  function iniciarAhoraSuena() {
    var caja = $("ahora");
    var tapa = $("ahoraTapa");
    var temaEl = $("ahoraTema");
    var artistaEl = $("ahoraArtista");
    var ultimo = "";

    // Cada proveedor devuelve los datos con una forma distinta:
    // estas funciones los llevan todos a { tema, artista, tapa }.
    var LECTORES = {
      kexp: function (j) {
        var p = j.results && j.results[0];
        if (!p) return null;
        if (p.play_type !== "trackplay") return { tema: "En el aire", artista: "Habla el conductor", tapa: "" };
        return { tema: p.song, artista: p.artist, tapa: p.thumbnail_uri || p.image_uri || "" };
      },
      icecast: function (j) {
        var s = j.icestats && j.icestats.source;
        if (Array.isArray(s)) s = s[0];
        if (!s || !s.title) return null;
        // Icecast suele mandar "Artista - Tema" en un solo texto
        var partes = String(s.title).split(" - ");
        return partes.length > 1
          ? { artista: partes.shift(), tema: partes.join(" - "), tapa: "" }
          : { tema: s.title, artista: s.artist || "", tapa: "" };
      },
      simple: function (j) {
        if (!j.title) return null;
        return { tema: j.title, artista: j.artist || "", tapa: j.cover || "" };
      }
    };
    var leer = LECTORES[AS.formato] || LECTORES.simple;

    function actualizar() {
      if (document.hidden) return; // no gastar datos con la pantalla apagada
      fetch(AS.url, { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          var d = leer(j);
          if (!d || !d.tema) return;
          var clave = d.tema + "|" + d.artista;
          if (clave === ultimo) return; // no cambió la canción
          ultimo = clave;

          temaEl.textContent = d.tema;
          artistaEl.textContent = d.artista;
          if (d.tapa && /^https:\/\//i.test(d.tapa)) {
            tapa.src = d.tapa;
            tapa.hidden = false;
          } else {
            tapa.hidden = true;
          }
          caja.hidden = false;

          // También se ve en la pantalla de bloqueo del celular
          if ("mediaSession" in navigator && window.MediaMetadata) {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: d.tema,
              artist: d.artista + " · " + (C.nombre || ""),
              artwork: d.tapa
                ? [{ src: d.tapa, sizes: "512x512" }]
                : [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }]
            });
          }
        })
        .catch(function () { /* si falla, se deja el último dato que había */ });
    }

    actualizar();
    setInterval(actualizar, (AS.cadaSegundos || 20) * 1000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) actualizar();
    });
  }

  /* ---------- Redes ---------- */
  var ICONOS = {
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 1.8a3.7 3.7 0 0 0-3.7 3.7v9a3.7 3.7 0 0 0 3.7 3.7h9a3.7 3.7 0 0 0 3.7-3.7v-9a3.7 3.7 0 0 0-3.7-3.7z"/>',
    facebook: '<path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.7l.3-3z"/>',
    tiktok: '<path d="M16.5 2h-3.3v13.3a2.9 2.9 0 1 1-2-2.8V9.1a6.2 6.2 0 1 0 5.3 6.2V8.6a7.6 7.6 0 0 0 4.3 1.4V6.7a4.4 4.4 0 0 1-4.3-4.7z"/>',
    youtube: '<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
    x: '<path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z"/>'
  };
  var NOMBRES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", x: "X" };
  var redes = $("redes");
  Object.keys(C.redes || {}).forEach(function (red) {
    var url = C.redes[red];
    if (!url || !ICONOS[red]) return;
    var a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", NOMBRES[red]);
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONOS[red] + "</svg>";
    redes.appendChild(a);
  });
  if (!redes.children.length) redes.hidden = true;

  /* ---------- Compartir ---------- */
  var btnCompartir = $("btnCompartir");
  btnCompartir.addEventListener("click", function () {
    var datos = {
      title: C.nombre || document.title,
      text: "Escuchá " + (C.nombre || "la radio") + " en vivo 📻",
      url: location.href.split("#")[0]
    };
    if (navigator.share) {
      navigator.share(datos).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(datos.url).then(function () {
        var original = btnCompartir.lastChild.textContent;
        btnCompartir.lastChild.textContent = " ¡Link copiado!";
        setTimeout(function () { btnCompartir.lastChild.textContent = original; }, 2000);
      });
    }
  });

  /* ---------- WhatsApp ---------- */
  var wa = $("btnWhatsapp");
  if (C.whatsappNumero) {
    wa.href = "https://wa.me/" + C.whatsappNumero + "?text=" + encodeURIComponent(C.whatsappMensaje || "");
  } else {
    wa.hidden = true;
  }

  /* ---------- Bloque rotativo (Google Sheets) ---------- */
  var rot = $("rotativo");
  var puntos = $("rotPuntos");

  // Parser CSV mínimo (soporta comillas y comas dentro de comillas)
  function parseCSV(texto) {
    var filas = [], fila = [], campo = "", comillas = false;
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (comillas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') comillas = false;
        else campo += c;
      } else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        fila.push(campo); filas.push(fila); fila = []; campo = "";
      } else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  }

  function aObjetos(filas) {
    if (!filas.length) return [];
    var enc = filas[0].map(function (h) { return h.trim().toLowerCase(); });
    return filas.slice(1).map(function (f) {
      var o = {};
      enc.forEach(function (h, i) { o[h] = (f[i] || "").trim(); });
      return o;
    }).filter(function (o) { return o.texto; });
  }

  function esUrlSegura(u) { return /^https?:\/\//i.test(u); }

  function render(items) {
    if (!items.length) {
      rot.innerHTML = '<p class="rot-texto">¡Gracias por escucharnos!</p>';
      return;
    }
    puntos.innerHTML = "";
    items.forEach(function () { puntos.appendChild(document.createElement("span")); });
    var i = 0;
    function mostrar() {
      var it = items[i];
      var div = document.createElement("div");
      div.className = "rot-item";
      var p = document.createElement("p");
      p.className = "rot-texto";
      p.textContent = it.texto;
      div.appendChild(p);
      if (it.detalle) {
        var d = document.createElement("p");
        d.className = "rot-detalle";
        d.textContent = it.detalle;
        div.appendChild(d);
      }
      if (it.link && esUrlSegura(it.link)) {
        var a = document.createElement("a");
        a.className = "rot-link";
        a.href = it.link;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Ver más →";
        div.appendChild(a);
      }
      rot.replaceChildren(div);
      Array.prototype.forEach.call(puntos.children, function (s, k) {
        s.classList.toggle("activo", k === i);
      });
      i = (i + 1) % items.length;
    }
    mostrar();
    if (items.length > 1) setInterval(mostrar, (C.rotacionSegundos || 6) * 1000);
  }

  var fuente = (C.sheetCsvUrl && C.sheetCsvUrl.trim()) ? C.sheetCsvUrl : "data/novedades.csv";
  fetch(fuente, { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (t) { render(aObjetos(parseCSV(t))); })
    .catch(function () {
      // Sin conexión o planilla mal publicada: usa el archivo local de respaldo
      if (fuente !== "data/novedades.csv") {
        fetch("data/novedades.csv").then(function (r) { return r.text(); })
          .then(function (t) { render(aObjetos(parseCSV(t))); })
          .catch(function () { render([]); });
      } else render([]);
    });

  /* ---------- PWA: instalación ---------- */
  var eventoInstalar = null;
  var btnInstalar = $("btnInstalar");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    eventoInstalar = e;
    btnInstalar.hidden = false;
  });
  btnInstalar.addEventListener("click", function () {
    if (!eventoInstalar) return;
    eventoInstalar.prompt();
    eventoInstalar.userChoice.finally(function () {
      eventoInstalar = null;
      btnInstalar.hidden = true;
    });
  });
  window.addEventListener("appinstalled", function () { btnInstalar.hidden = true; });

  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
