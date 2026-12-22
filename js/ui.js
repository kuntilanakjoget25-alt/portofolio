/* Antarmuka: bahasa, tema, muncul saat scroll, angka, kartu balik, lightbox, keycap, kartu miring */
(function () {
  var d = document;
  var b = d.body;
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer:fine)").matches;
  var lang = "id";
  var D = window.I18N;
  function $(i) {
    return d.getElementById(i);
  }
  /* bahasa */
  function setLang(l) {
    lang = l;
    d.documentElement.lang = l;
    var w = d.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    var n;
    var a = [];
    while (n = w.nextNode()) {
      a.push(n);
    }
    a.forEach(function (n) {
      var o = n._o || n.nodeValue;
      var k = o.trim();
      if (!Object.prototype.hasOwnProperty.call(D, k)) {
        return;
      }
      n._o = o;
      n.nodeValue = l === "en" ? o.replace(k, D[k]) : o;
    });
    $("lg").textContent = l === "en" ? "ID" : "EN";
    try {
      localStorage.setItem("lang", l);
    }
    catch (e) {
    }
  }
  $("lg").onclick = function () {
    setLang(lang === "id" ? "en" : "id");
  };
  try {
    if (localStorage.getItem("lang") === "en") {
      setLang("en");
    }
  }
  catch (e) {
  }
  /* tema (bawaan: gelap) */
  try {
    var sv = localStorage.getItem("theme");
    if (sv) {
      d.documentElement.setAttribute("data-theme", sv);
    }
  }
  catch (e) {
  }
  $("tg").onclick = function () {
    var r = d.documentElement;
    var n = r.getAttribute("data-theme") === "dark" ? "light" : "dark";
    r.setAttribute("data-theme", n);
    try {
      localStorage.setItem("theme", n);
    }
    catch (e) {
    }
  };
  /* muncul saat scroll */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: .12 });
  d.querySelectorAll(".rv").forEach(function (e) {
    io.observe(e);
  });
  /* angka */
  function count(el) {
    var to = +el.dataset.count;
    var p = +el.dataset.pad || 1;
    var t0 = performance.now();
    if (rm) {
      el.textContent = String(to).padStart(p, "0");
      return;
    }
    (function f(n) {
      var k = Math.min((n - t0) / 1400, 1);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))).padStart(p, "0");
      if (k < 1) {
        requestAnimationFrame(f);
      }
    })(t0);
  }
  setTimeout(function () {
    d.querySelectorAll("[data-count]").forEach(count);
  }, 500);
  /* kartu sertifikat: balik 3D */
  d.querySelectorAll(".fc").forEach(function (c) {
    function tg() {
      var f = c.classList.toggle("flip");
      c.setAttribute("aria-pressed", f);
    }
    c.addEventListener("click", function (e) {
      if (e.target.closest("[data-zoom-src]")) {
        return;
      }
      tg();
    });
    c.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        tg();
      }
    });
  });
  var lb = $("lb");
  var li = lb.querySelector("img");
  d.addEventListener("click", function (e) {
    var z = e.target.closest("[data-zoom],[data-zoom-src]");
    if (z) {
      li.src = z.dataset.zoomSrc || z.src;
      li.alt = z.alt || "";
      lb.hidden = false;
      return;
    }
    if (!lb.hidden) {
      lb.hidden = true;
    }
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      lb.hidden = true;
    }
  });
  /* keycap keahlian */
  d.querySelectorAll(".key").forEach(function (k) {
    k.addEventListener("click", function () {
      k.classList.add("dn");
      setTimeout(function () {
        k.classList.remove("dn");
      }, 160);
    });
  });
  /* kartu proyek miring 3D */
  if (fine && !rm) {
    d.querySelectorAll(".tilt").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5;
        var y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = "rotateX(" + (-y * 9) + "deg) rotateY(" + (x * 11) + "deg) translateY(-4px)";
      });
      c.addEventListener("pointerleave", function () {
        c.style.transform = "";
      });
    });
  }

  /* prototype Figma: dimuat hanya saat tombol diklik */
  d.querySelectorAll(".emb-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = $(btn.dataset.target),
        open = btn.getAttribute("aria-expanded") === "true";
      if (!open && !box.querySelector("iframe")) {
        var f = d.createElement("iframe");
        f.src = btn.dataset.embed;
        f.title = "Prototype Figma";
        f.loading = "lazy";
        f.allowFullscreen = true;
        box.insertBefore(f, box.firstChild);
      }
      box.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
    });
  });
})();
/* menu HP */
(function () {
  var t = document.querySelector(".top");
  var m = document.getElementById("mn");
  function set(o) {
    t.classList.toggle("open", o);
    m.setAttribute("aria-expanded", o);
  }
  m.addEventListener("click", function () {
    set(!t.classList.contains("open"));
  });
  document.addEventListener("click", function (e) {
    if (e.target !== m) {
      set(false);
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      set(false);
    }
  });
})();
