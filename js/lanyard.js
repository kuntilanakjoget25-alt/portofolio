/* Kartu ID yang bisa ditarik (fisika bandul) */
(function () {
  var d = document;
  var lan = d.getElementById("lan");
  var idc = d.getElementById("idc");
  var stage = d.getElementById("stage");
  var strap = lan.querySelector(".strap");
  var hint = d.getElementById("pullhint");
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lite = matchMedia("(pointer: coarse), (max-width: 700px)").matches;
  var D0 = 0;
  var S0 = 84;
  var CH = 0;
  var x = 0;
  var y = 0;
  var vx = 0;
  var vy = 0;
  var drag = false;
  var gx = 0;
  var gy = 0;
  var px = 0;
  var py = 0;
  var last = performance.now();
  function measure() {
    strap.style.height = "";
    S0 = strap.offsetHeight;
    CH = idc.offsetHeight;
    D0 = S0 + 12 + CH / 2;
    x = 0;
    y = D0;
    vx = vy = 0;
  }
  function pv() {
    var r = stage.getBoundingClientRect();
    return { x: r.left + lan.offsetLeft + lan.offsetWidth / 2, y: r.top + lan.offsetTop };
  }
  measure();
  addEventListener("resize", measure);
  if (d.fonts && d.fonts.ready) {
    d.fonts.ready.then(measure);
  }
  function end() {
    if (!drag) {
      return;
    }
    drag = false;
    lan.classList.remove("drag");
  }
  idc.addEventListener("pointerdown", function (e) {
    var p = pv();
    px = e.clientX;
    py = e.clientY;
    gx = e.clientX - p.x - x;
    gy = e.clientY - p.y - y;
    drag = true;
    lan.classList.add("drag");
    try {
      idc.setPointerCapture(e.pointerId);
    }
    catch (_) {
    }
    if (hint) {
      hint.style.opacity = 0;
    }
    e.preventDefault();
  });
  addEventListener("pointermove", function (e) {
    if (drag) {
      px = e.clientX;
      py = e.clientY;
    }
  });
  idc.addEventListener("pointerup", end);
  idc.addEventListener("pointercancel", end);
  idc.addEventListener("lostpointercapture", end);
  function step(now) {
    requestAnimationFrame(step);
    var dt = Math.min(.033, (now - last) / 1000);
    last = now;
    if (dt <= 0) {
      return;
    }
    if (!drag && stage.getBoundingClientRect().bottom < 0) {
      return;
    }
    if (drag) {
      var p = pv();
      var tx = px - p.x - gx;
      var ty = py - p.y - gy;
      var m = Math.hypot(tx, ty);
      var mx = D0 * 1.6;
      if (m > mx) {
        tx *= mx / m;
        ty *= mx / m;
      }
      var f = Math.min(1, dt * 20);
      var nx = x + (tx - x) * f;
      var ny = y + (ty - y) * f;
      vx = (nx - x) / dt;
      vy = (ny - y) / dt;
      x = nx;
      y = ny;
    }
    else {
      for (var s = 0; s < 3; s++) {
        var h = dt / 3;
        var ax = 0;
        var ay = 1800;
        if (!rm && !lite) {
          ax += Math.sin(now / 900) * 55;
        }
        ax -= vx * (rm ? 5 : .5);
        ay -= vy * (rm ? 5 : .5);
        vx += ax * h;
        vy += ay * h;
        x += vx * h;
        y += vy * h;
        var dd = Math.hypot(x, y) || 1;
        if (dd > D0) {
          var nx = x / dd;
          var ny = y / dd;
          var k = Math.min(1, h * 16);
          var nd = dd + (D0 - dd) * k;
          x = nx * nd;
          y = ny * nd;
          var vr = vx * nx + vy * ny;
          if (vr > 0) {
            vx -= nx * vr;
            vy -= ny * vr;
          }
        }
      }
      var sp = Math.hypot(vx, vy);
      if (sp > 2600) {
        vx *= 2600 / sp;
        vy *= 2600 / sp;
      }
    }
    var dd2 = Math.hypot(x, y);
    var th = Math.atan2(x, y);
    strap.style.height = Math.max(30, dd2 - 12 - CH / 2) + "px";
    lan.style.transform = "rotate(" + (-th) + "rad)";
  }
  /* kartu miring 3D mengikuti kursor */
  addEventListener("pointermove", function (e) {
    if (rm) {
      return;
    }
    idc.style.setProperty("--ty", (e.clientX / innerWidth - .5) * 16 + "deg");
    idc.style.setProperty("--tx", -(e.clientY / innerHeight - .5) * 12 + "deg");
  });
  requestAnimationFrame(step);
})();
