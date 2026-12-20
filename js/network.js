/* Mainan: bangun jaringan (node, link, paket data) */
(function () {
  var d = document;
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(i) {
    return d.getElementById(i);
  }
  var cv = $("net");
  var cx = cv.getContext("2d");
  var W;
  var H;
  var nodes = [];
  var links = [];
  var pk = [];
  var drag = null;
  var vis = false;
  var fr = 0;
  function size() {
    var r = cv.getBoundingClientRect();
    var k = devicePixelRatio || 1;
    W = r.width;
    H = r.height;
    cv.width = W * k;
    cv.height = H * k;
    cx.setTransform(k, 0, 0, k, 0, 0);
  }
  function has(a, c) {
    return links.some(function (l) {
      return (l[0] === a && l[1] === c) || (l[0] === c && l[1] === a);
    });
  }
  function link(i) {
    nodes.map(function (n, j) {
      return { j: j, d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) };
    }).filter(function (o) {
      return o.j !== i;
    }).sort(function (a, c) {
      return a.d - c.d;
    }).slice(0, 2).forEach(function (o) {
      if (!has(i, o.j)) {
        links.push([i, o.j]);
      }
    });
  }
  function add(x, y) {
    if (nodes.length >= 24) {
      return;
    }
    nodes.push({
      x: x, y: y, p: 0
    });
    link(nodes.length - 1);
  }
  function seed() {
    nodes = [];
    links = [];
    pk = [];
    [[.1, .5], [.28, .24], [.3, .74], [.52, .46], [.74, .2], [.84, .68]].forEach(function (p) {
      add(p[0] * W, p[1] * H);
    });
  }
  size();
  seed();
  addEventListener("resize", size);
  function hit(x, y) {
    for (var i = nodes.length - 1; i >= 0; i--) {
      if (Math.hypot(nodes[i].x - x, nodes[i].y - y) < 18) {
        return i;
      }
    }
    return -1;
  }
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  cv.addEventListener("pointerdown", function (e) {
    var p = pos(e);
    var i = hit(p[0], p[1]);
    if (i >= 0) {
      drag = i;
      cv.setPointerCapture(e.pointerId);
    }
    else {
      add(p[0], p[1]);
    }
  });
  cv.addEventListener("pointermove", function (e) {
    var p = pos(e);
    if (drag !== null) {
      nodes[drag].x = Math.max(14, Math.min(W - 14, p[0]));
      nodes[drag].y = Math.max(14, Math.min(H - 14, p[1]));
    }
    else {
      cv.style.cursor = hit(p[0], p[1]) >= 0 ? "grab" : "crosshair";
    }
  });
  cv.addEventListener("pointerup", function () {
    drag = null;
  });
  $("send").onclick = function () {
    for (var i = 0; i < 10 && links.length; i++) {
      pk.push({
        l: Math.random() * links.length | 0, t: 0, s: .008 + Math.random() * .012, r: Math.random() < .5
      });
    }
  };
  $("rst").onclick = function () {
    size();
    seed();
  };
  new IntersectionObserver(function (e) {
    vis = e[0].isIntersecting;
  }).observe(cv);
  (function loop() {
    requestAnimationFrame(loop);
    if (!vis) {
      return;
    }
    fr++;
    var cs = getComputedStyle(d.documentElement);
    var ink = cs.getPropertyValue("--ink").trim();
    var acc = cs.getPropertyValue("--acc").trim();
    var out = cs.getPropertyValue("--out").trim();
    var mute = cs.getPropertyValue("--mute").trim();
    cx.clearRect(0, 0, W, H);
    if (!rm && links.length && pk.length < 26 && Math.random() < .05) {
      pk.push({
        l: Math.random() * links.length | 0, t: 0, s: .006 + Math.random() * .01, r: Math.random() < .5
      });
    }
    cx.lineWidth = 3;
    cx.strokeStyle = mute;
    cx.globalAlpha = .7;
    links.forEach(function (l) {
      var a = nodes[l[0]];
      var c = nodes[l[1]];
      cx.beginPath();
      cx.moveTo(a.x, a.y);
      cx.lineTo(c.x, c.y);
      cx.stroke();
    });
    cx.globalAlpha = 1;
    pk = pk.filter(function (p) {
      var l = links[p.l];
      if (!l) {
        return false;
      }
      p.t += p.s;
      if (p.t >= 1) {
        nodes[p.r ? l[0] : l[1]].p = 1;
        return false;
      }
      var a = nodes[p.r ? l[1] : l[0]];
      var c = nodes[p.r ? l[0] : l[1]];
      cx.shadowColor = acc;
      cx.shadowBlur = 14;
      cx.fillStyle = acc;
      cx.beginPath();
      cx.arc(a.x + (c.x - a.x) * p.t, a.y + (c.y - a.y) * p.t, 6, 0, 6.3);
      cx.fill();
      cx.shadowBlur = 0;
      return true;
    });
    cx.font = "11px 'IBM Plex Mono',monospace";
    nodes.forEach(function (n, i) {
      if (n.p > 0) {
        cx.strokeStyle = acc;
        cx.lineWidth = 3;
        cx.globalAlpha = n.p;
        cx.beginPath();
        cx.arc(n.x, n.y, 14 + 20 * (1 - n.p), 0, 6.3);
        cx.stroke();
        cx.globalAlpha = 1;
        n.p -= .04;
      }
      var g = cx.createRadialGradient(n.x - 4, n.y - 5, 2, n.x, n.y, 14);
      g.addColorStop(0, "#C9D6F5");
      g.addColorStop(1, "#3A5BB5");
      cx.beginPath();
      cx.arc(n.x, n.y, 13, 0, 6.3);
      cx.fillStyle = g;
      cx.fill();
      cx.lineWidth = 3;
      cx.strokeStyle = out;
      cx.stroke();
      cx.fillStyle = "#fff";
      cx.beginPath();
      cx.arc(n.x - 4, n.y - 5, 3, 0, 6.3);
      cx.fill();
      cx.fillStyle = ink;
      cx.fillText("N" + String(i + 1).padStart(2, "0"), n.x + 18, n.y + 4);
    });
    if (fr % 8 === 0) {
      $("nn").textContent = nodes.length;
      $("nl").textContent = links.length;
      $("np").textContent = pk.length;
    }
  })();
})();
