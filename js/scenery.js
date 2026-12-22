/* Pemandangan latar: bintang, pegunungan, menara, paralaks scroll */
(function () {
  var d = document;
  var de = d.documentElement;
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lite = matchMedia("(pointer: coarse), (max-width: 700px)").matches;
  var still = rm || lite;
  /* variabel scroll untuk paralaks */
  var tk = false;
  function sv() {
    tk = false;
    var y = scrollY;
    var dh = Math.max(1, de.scrollHeight - innerHeight);
    de.style.setProperty("--sy", y);
    de.style.setProperty("--p", (y / dh).toFixed(4));
  }
  if (!lite) addEventListener("scroll", function () {
    if (!tk) {
      tk = true;
      requestAnimationFrame(sv);
    }
  }, { passive: true });
  sv();
  /* pegunungan */
  function ridge(seed, amp, base) {
    var pts = [];
    var n = 56;
    for (var i = 0; i <= n; i++) {
      var x = i / n * 1440;
      var y = base - amp * (.55 * (1 - Math.abs(Math.sin(i * .33 + seed))) + .3 * (1 - Math.abs(Math.sin(i * .9 + seed * 1.7))) + .15 * (.5 + .5 * Math.sin(i * 2.3 + seed)));
      pts.push([x, y]);
    }
    return pts;
  }
  function mk(el, seed, amp, base) {
    var pts = ridge(seed, amp, base);
    var ns = "http://www.w3.org/2000/svg";
    var p = d.createElementNS(ns, "path");
    p.setAttribute("class", "rp");
    p.setAttribute("d", "M0 400L" + pts.map(function (q) {
      return q[0].toFixed(0) + " " + q[1].toFixed(0);
    }).join("L") + "L1440 400Z");
    el.appendChild(p);
    return pts;
  }
  mk(d.querySelector(".m3"), 1.3, 200, 300);
  var p2 = mk(d.querySelector(".m2"), 4.1, 150, 345);
  mk(d.querySelector(".m1"), 7.7, 80, 392);
  /* menara telekomunikasi dengan lampu merah berkedip */
  (function () {
    var ns = "http://www.w3.org/2000/svg";
    var svg = d.querySelector(".m2");
    var i = Math.round(.64 * 56);
    var x = p2[i][0];
    var y = p2[i][1] + 6;
    var hh = 150;
    var g = d.createElementNS(ns, "g");
    g.setAttribute("class", "tw");
    var s = "M" + (x - 16) + " " + y + "L" + (x - 3) + " " + (y - hh) + "M" + (x + 16) + " " + y + "L" + (x + 3) + " " + (y - hh) + "M" + x + " " + (y - hh) + "L" + x + " " + (y - hh - 26);
    for (var k = 0; k < 6; k++) {
      var f = k / 6;
      var yy = y - f * hh;
      var w = 16 - 13 * f;
      var yn = y - (k + 1) / 6 * hh;
      var wn = 16 - 13 * ((k + 1) / 6);
      s += "M" + (x - w) + " " + yy + "L" + (x + wn) + " " + yn + "M" + (x + w) + " " + yy + "L" + (x - wn) + " " + yn;
    }
    var pa = d.createElementNS(ns, "path");
    pa.setAttribute("d", s);
    g.appendChild(pa);
    var c = d.createElementNS(ns, "circle");
    c.setAttribute("cx", x);
    c.setAttribute("cy", y - hh - 28);
    c.setAttribute("r", 4);
    c.setAttribute("class", "bl");
    g.appendChild(c);
    svg.appendChild(g);
  })();
  var cv = d.getElementById("stars");
  var cx = cv.getContext("2d");
  var W;
  var H;
  var st = [];
  var sh = null;
  var nextSh = 3000;
  function size() {
    W = cv.width = innerWidth;
    H = cv.height = innerHeight;
    st = [];
    var n = Math.round(W * H / 6500);
    for (var i = 0; i < n; i++) {
      st.push({
        x: Math.random() * W, y: Math.random() * H * .85, r: Math.random() * 1.3 + .4, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.6
      });
    }
  }
  size();
  addEventListener("resize", function () {
    if (still && innerWidth === W) {
      return;
    }
    size();
    if (still) {
      paint(0);
    }
  });
  function paint(now) {
    cx.clearRect(0, 0, W, H);
    var t = now / 1000;
    for (var i = 0; i < st.length; i++) {
      var s = st[i];
      var a = still ? .7 : .3 + .7 * Math.abs(Math.sin(t * s.sp + s.ph));
      cx.fillStyle = "rgba(222,234,255," + a.toFixed(2) + ")";
      cx.fillRect(s.x, s.y, s.r, s.r);
    }
    if (!still) {
      if (!sh && now > nextSh) {
        sh = {
          x: Math.random() * W * .7 + W * .2, y: Math.random() * H * .3, t: now
        };
        nextSh = now + 6000 + Math.random() * 6000;
      }
      if (sh) {
        var q = (now - sh.t) / 900;
        if (q > 1) {
          sh = null;
        }
        else {
          var x = sh.x + q * 420;
          var y = sh.y + q * 210;
          var g = cx.createLinearGradient(x, y, x - 110, y - 55);
          g.addColorStop(0, "rgba(255,255,255," + (1 - q).toFixed(2) + ")");
          g.addColorStop(1, "rgba(255,255,255,0)");
          cx.strokeStyle = g;
          cx.lineWidth = 2;
          cx.beginPath();
          cx.moveTo(x, y);
          cx.lineTo(x - 110, y - 55);
          cx.stroke();
        }
      }
    }
    if (!still) {
      requestAnimationFrame(paint);
    }
  }
  requestAnimationFrame(paint);
})();
