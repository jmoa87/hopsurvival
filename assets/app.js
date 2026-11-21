/* Hop Survival · idiomas y animaciones de la web */
(function () {
  "use strict";

  var IDIOMAS = ["es", "en", "fr", "it", "de", "ja"];
  var NOMBRES = { es: "ES", en: "EN", fr: "FR", it: "IT", de: "DE", ja: "日本" };
  var menosMovimiento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function leer(clave) {
    try { return localStorage.getItem(clave); } catch (e) { return null; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, valor); } catch (e) {}
  }

  /* ---------- Idioma ---------- */
  function idiomaInicial() {
    var param = new URLSearchParams(location.search).get("lang");
    if (param && IDIOMAS.indexOf(param) >= 0) return param;
    var guardado = leer("hop-idioma");
    if (guardado && IDIOMAS.indexOf(guardado) >= 0) return guardado;
    var lista = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < lista.length; i++) {
      var codigo = String(lista[i]).slice(0, 2).toLowerCase();
      if (IDIOMAS.indexOf(codigo) >= 0) return codigo;
    }
    return "en";
  }

  function aplicarIdioma(lang) {
    var textos = (window.TEXTOS && window.TEXTOS[lang]) || window.TEXTOS.es;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var t = textos[el.getAttribute("data-t")];
      if (t !== undefined) el.textContent = t;
    });
    var titulo = document.body.getAttribute("data-titulo");
    document.title = titulo ? (textos[titulo] + " · Hop Survival") : textos["meta.titulo"];
    var actual = document.querySelector(".idioma-actual");
    if (actual) actual.textContent = NOMBRES[lang];
    document.querySelectorAll(".idioma-lista button").forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    // Política de privacidad (solo en privacidad.html)
    var cuerpo = document.getElementById("privacidad-cuerpo");
    if (cuerpo && window.PRIVACIDAD) cuerpo.innerHTML = window.PRIVACIDAD[lang] || window.PRIVACIDAD.es;
  }

  var idioma = idiomaInicial();
  aplicarIdioma(idioma);

  var botonIdioma = document.querySelector(".idioma-boton");
  var listaIdioma = document.querySelector(".idioma-lista");
  if (botonIdioma && listaIdioma) {
    botonIdioma.addEventListener("click", function (e) {
      e.stopPropagation();
      var abierta = !listaIdioma.hidden;
      listaIdioma.hidden = abierta;
      botonIdioma.setAttribute("aria-expanded", String(!abierta));
    });
    listaIdioma.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lang]");
      if (!b) return;
      idioma = b.getAttribute("data-lang");
      guardar("hop-idioma", idioma);
      aplicarIdioma(idioma);
      listaIdioma.hidden = true;
      botonIdioma.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", function () {
      listaIdioma.hidden = true;
      botonIdioma.setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- Cabecera con fondo al bajar ---------- */
  var cabecera = document.querySelector(".cabecera");
  var paginaSimple = document.body.classList.contains("pagina-simple");
  function revisarCabecera() {
    if (!cabecera) return;
    cabecera.classList.toggle("con-fondo", paginaSimple || window.scrollY > 40);
  }
  revisarCabecera();
  window.addEventListener("scroll", revisarCabecera, { passive: true });

  /* ---------- Aparecer al hacer scroll ---------- */
  var animables = document.querySelectorAll("[data-aparece]");
  if ("IntersectionObserver" in window && !menosMovimiento) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visto");
        contar(entrada.target);
        observador.unobserve(entrada.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    animables.forEach(function (el) { observador.observe(el); });
  } else {
    animables.forEach(function (el) { el.classList.add("visto"); });
  }

  /* ---------- Contadores ---------- */
  function contar(el) {
    el.querySelectorAll(".contador, .filas strong").forEach(function (n) {
      var hasta = parseInt(n.getAttribute("data-hasta") || n.getAttribute("data-n"), 10);
      if (!hasta || menosMovimiento) return;
      var inicio = null;
      var duracion = 1200;
      function paso(t) {
        if (!inicio) inicio = t;
        var k = Math.min(1, (t - inicio) / duracion);
        var suave = 1 - Math.pow(1 - k, 3);
        n.textContent = String(Math.round(hasta * suave));
        if (k < 1) requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    });
  }

  /* ---------- Cinta de mundos sin fin ---------- */
  if (!menosMovimiento) {
    document.querySelectorAll(".cinta-fila").forEach(function (fila) {
      var copia = Array.prototype.slice.call(fila.children);
      copia.forEach(function (el) {
        var c = el.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        fila.appendChild(c);
      });
      // Repite hasta llenar pantallas anchas
      var vueltas = 0;
      while (fila.scrollWidth > 0 && fila.scrollWidth < window.innerWidth * 2.2 && vueltas++ < 6) {
        copia.forEach(function (el) { var c = el.cloneNode(true); c.setAttribute("aria-hidden", "true"); fila.appendChild(c); });
        copia.forEach(function (el) { var c = el.cloneNode(true); c.setAttribute("aria-hidden", "true"); fila.appendChild(c); });
      }
    });
    // Los clones también cambian de idioma
    aplicarIdioma(idioma);
  }

  /* ---------- Código de sala que cambia ---------- */
  var letras = document.querySelectorAll(".codigo-letras span");
  if (letras.length && !menosMovimiento) {
    var alfabeto = "ABCDEFGHJKLMNPRSTUVWXYZ23456789";
    setInterval(function () {
      letras.forEach(function (s, i) {
        setTimeout(function () {
          s.textContent = alfabeto[Math.floor(Math.random() * alfabeto.length)];
        }, 290 + i * 120);
      });
    }, 3600);
  }

  /* ---------- Sonido del vídeo ---------- */
  var video = document.querySelector(".movil-video");
  var botonSonido = document.querySelector(".sonido");
  if (video && botonSonido) {
    botonSonido.addEventListener("click", function () {
      video.muted = !video.muted;
      if (!video.muted) { video.play().catch(function () {}); }
      botonSonido.setAttribute("aria-pressed", String(!video.muted));
      botonSonido.querySelector(".sonido-icono").textContent = video.muted ? "🔇" : "🔊";
    });
  }

  /* ---------- Confeti ---------- */
  var COLORES = ["#FF1744", "#FFEB3B", "#00E5FF", "#76FF03", "#E040FB", "#FF9100", "#FFFFFF"];
  function confeti(canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var piezas = [];
    var ancho = 0, alto = 0, visible = true, ultima = 0;
    function medir() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = r.width; alto = r.height;
      canvas.width = Math.round(ancho * dpr); canvas.height = Math.round(alto * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nueva(arriba) {
      return {
        x: Math.random() * ancho,
        y: arriba ? -20 - Math.random() * alto * 0.3 : Math.random() * alto,
        v: 30 + Math.random() * 50,
        g: Math.random() * Math.PI * 2,
        gv: 2 + Math.random() * 4,
        b: 0.6 + Math.random() * 1.2,
        w: 6 + Math.random() * 6,
        h: 9 + Math.random() * 8,
        c: COLORES[Math.floor(Math.random() * COLORES.length)],
        s: Math.random() * 20 + 10
      };
    }
    medir();
    var cantidad = ancho < 600 ? 40 : 70;
    for (var i = 0; i < cantidad; i++) piezas.push(nueva(false));
    window.addEventListener("resize", medir);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) requestAnimationFrame(dibujar); }).observe(canvas);
    }
    function dibujar(t) {
      if (!visible) return;
      var dt = ultima ? Math.min(0.05, (t - ultima) / 1000) : 0.016;
      ultima = t;
      ctx.clearRect(0, 0, ancho, alto);
      piezas.forEach(function (p, i) {
        p.y += p.v * dt;
        p.g += p.gv * dt;
        p.x += Math.sin(p.g) * p.s * dt;
        if (p.y > alto + 20) piezas[i] = nueva(true);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.g * p.b);
        ctx.scale(Math.max(0.2, Math.abs(Math.cos(p.g))), 1);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      requestAnimationFrame(dibujar);
    }
    requestAnimationFrame(dibujar);
  }
  if (!menosMovimiento) document.querySelectorAll(".confeti").forEach(confeti);

  /* ---------- Personajes: un salto extra al tocarlos ---------- */
  document.querySelectorAll(".pj, .desfile-pista img, .movil-pato").forEach(function (el) {
    el.addEventListener("click", function () {
      var img = el.tagName === "IMG" ? el : el.querySelector("img");
      if (!img || !img.animate) return;
      img.animate([
        { transform: "translateY(0) scale(1.15, .85)" },
        { transform: "translateY(-60px) scale(.9, 1.12) rotate(-12deg)", offset: 0.4 },
        { transform: "translateY(0) scale(1.1, .9) rotate(360deg)", offset: 0.85 },
        { transform: "translateY(0) scale(1, 1) rotate(360deg)" }
      ], { duration: 700, easing: "cubic-bezier(.3,0,.6,1)" });
    });
  });
})();
