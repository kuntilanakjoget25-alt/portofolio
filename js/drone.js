/* Drone 3D realistis dengan WebGL murni (tanpa library) */
(function () {
  var stage = document.getElementById("stage");
  var cv = document.getElementById("gl");
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = cv.getContext("webgl", { antialias: true, alpha: true }) || cv.getContext("experimental-webgl");
  if (!gl) {
    stage.classList.add("nogl");
    document.body.classList.add("nogl");
    return;
  }
  var lite = matchMedia("(pointer: coarse), (max-width: 700px)").matches;
  var PI = Math.PI;
  var sin = Math.sin;
  var cos = Math.cos;
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var i = 0; i < 4; i++) {
      for (var j = 0; j < 4; j++) {
        var s = 0;
        for (var k = 0; k < 4; k++) {
          s += a[k * 4 + j] * b[i * 4 + k];
        }
        o[i * 4 + j] = s;
      }
    }
    return o;
  }
  function I() {
    var m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }
  function T(x, y, z) {
    var m = I();
    m[12] = x;
    m[13] = y;
    m[14] = z;
    return m;
  }
  function S(s) {
    var m = I();
    m[0] = m[5] = m[10] = s;
    return m;
  }
  function RY(a) {
    var m = I();
    var c = cos(a);
    var s = sin(a);
    m[0] = c;
    m[2] = -s;
    m[8] = s;
    m[10] = c;
    return m;
  }
  function RX(a) {
    var m = I();
    var c = cos(a);
    var s = sin(a);
    m[5] = c;
    m[6] = s;
    m[9] = -s;
    m[10] = c;
    return m;
  }
  function RZ(a) {
    var m = I();
    var c = cos(a);
    var s = sin(a);
    m[0] = c;
    m[1] = s;
    m[4] = -s;
    m[5] = c;
    return m;
  }
  function persp(f, a, n, fa) {
    var t = 1 / Math.tan(f / 2);
    var m = new Float32Array(16);
    m[0] = t / a;
    m[5] = t;
    m[10] = (fa + n) / (n - fa);
    m[11] = -1;
    m[14] = 2 * fa * n / (n - fa);
    return m;
  }
  /* geometri */
  function finish(P, Ix, wrap) {
    var N = new Array(P.length).fill(0);
    for (var t = 0; t < Ix.length; t += 3) {
      var a = Ix[t] * 3;
      var b = Ix[t + 1] * 3;
      var c = Ix[t + 2] * 3;
      var ux = P[b] - P[a];
      var uy = P[b + 1] - P[a + 1];
      var uz = P[b + 2] - P[a + 2];
      var vx = P[c] - P[a];
      var vy = P[c + 1] - P[a + 1];
      var vz = P[c + 2] - P[a + 2];
      var nx = uy * vz - uz * vy;
      var ny = uz * vx - ux * vz;
      var nz = ux * vy - uy * vx;
      [a, b, c].forEach(function (q) {
        N[q] += nx;
        N[q + 1] += ny;
        N[q + 2] += nz;
      });
    }
    if (wrap) {
      var rows = wrap.rows;
      var cols = wrap.cols;
      for (var r = 0; r < rows; r++) {
        var a = (r * cols) * 3;
        var b = (r * cols + cols - 1) * 3;
        for (var k = 0; k < 3; k++) {
          var s = N[a + k] + N[b + k];
          N[a + k] = N[b + k] = s;
        }
      }
    }
    for (var q = 0; q < N.length; q += 3) {
      var l = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1;
      N[q] /= l;
      N[q + 1] /= l;
      N[q + 2] /= l;
    }
    var m = {
      n: Ix.length, p: gl.createBuffer(), nb: gl.createBuffer(), ib: gl.createBuffer()
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.nb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(N), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(Ix), gl.STATIC_DRAW);
    return m;
  }
  function grid(nu, nv, f, wrap) {
    var P = [];
    var Ix = [];
    for (var i = 0; i <= nu; i++) {
      for (var j = 0; j <= nv; j++) {
        var q = f(i / nu, j / nv);
        P.push(q[0], q[1], q[2]);
      }
    }
    for (i = 0; i < nu; i++) {
      for (j = 0; j < nv; j++) {
        var a = i * (nv + 1) + j;
        var b = a + 1;
        var c = a + nv + 1;
        var d = c + 1;
        Ix.push(a, c, b, b, c, d);
      }
    }
    return finish(P, Ix, wrap ? { rows: nu + 1, cols: nv + 1 } : null);
  }
  function sp(x, e) {
    return (x < 0 ? -1 : 1) * Math.pow(Math.abs(x), e);
  }
  function sq(a, b, c, e1, e2, nu, nv) {
    return grid(nu || 24, nv || 40, function (u, v) {
      var ph = (u - .5) * PI;
      var th = v * 2 * PI;
      var cp = cos(ph);
      var sph = sin(ph);
      return [a * sp(cp, e1) * sp(cos(th), e2), b * sp(sph, e1), c * sp(cp, e1) * sp(sin(th), e2)];
    }, true);
  }
  function lathe(pr, seg) {
    var n = pr.length - 1;
    return grid(n, seg || 36, function (u, v) {
      var p = pr[Math.round(u * n)];
      var th = v * 2 * PI;
      return [p[0] * cos(th), p[1], p[0] * sin(th)];
    }, true);
  }
  function cyl(r, h, bev) {
    bev = bev || 0;
    return lathe([[0, -h], [r - bev, -h], [r, -h + bev], [r, -h + bev], [r, h - bev], [r, h - bev], [r - bev, h], [0, h]]);
  }
  function blade() {
    return grid(10, 8, function (u, v) {
      var w = .09 * (1 - .5 * u);
      var tw = .38 * (1 - u) + .1;
      var x = .03 + .43 * u;
      var cc = (v - .5) * w;
      return [x, cc * sin(tw) + .012 * Math.sin(v * PI), cc * cos(tw)];
    }, false);
  }
  function disc(r) {
    return grid(1, 40, function (u, v) {
      var th = v * 2 * PI;
      return [u * r * cos(th), 0, u * r * sin(th)];
    }, true);
  }
  /* shader */
  function sh(t, s) {
    var o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
      throw gl.getShaderInfoLog(o);
    }
    return o;
  }
  var VS = "attribute vec3 aP;attribute vec3 aN;uniform mat4 uM,uV,uPr;uniform vec2 uOff;uniform float uR2;varying vec3 vP,vN;varying vec2 vL;void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vL=aP.xz/uR2;vec4 g=uPr*uV*w;g.xy+=uOff*g.w;gl_Position=g;}";
  var FS = "precision highp float;varying vec3 vP,vN;varying vec2 vL;uniform vec3 uBase,uEm;uniform float uMetal,uShin,uAlpha,uCam;uniform int uMode;" +
    "void main(){float r=length(vL);if(uMode==2){float a=smoothstep(1.,.8,r)*.09+smoothstep(.98,.92,r)*smoothstep(.78,.9,r)*.2;a*=uAlpha;gl_FragColor=vec4(uBase*a,a);return;}" +
    "if(uMode==3){float a=smoothstep(1.,0.,r);a=a*a*.55*uAlpha;gl_FragColor=vec4(0.,0.,0.,a);return;}" +
    "vec3 N=normalize(vN);vec3 V=normalize(vec3(0.,0.,uCam)-vP);if(dot(N,V)<0.)N=-N;" +
    "vec3 L1=normalize(vec3(-.55,.85,.65)),L2=normalize(vec3(.85,.35,-.55)),L3=normalize(vec3(.3,-.4,.9));" +
    "float d1=max(dot(N,L1),0.),d2=max(dot(N,L2),0.),d3=max(dot(N,L3),0.);" +
    "vec3 B=pow(uBase,vec3(2.2));vec3 amb=mix(vec3(.004,.005,.012),vec3(.035,.045,.085),N.y*.5+.5);" +
    "vec3 col=B*(amb*6.+vec3(1.,.96,.9)*d1*3.2+vec3(.35,.55,1.)*d2*2.4+vec3(.1,.2,.3)*d3*.8);" +
    "vec3 H1=normalize(L1+V),H2=normalize(L2+V);float s1=pow(max(dot(N,H1),0.),uShin),s2=pow(max(dot(N,H2),0.),uShin*.7);" +
    "vec3 R=reflect(-V,N);vec3 env=mix(vec3(.01,.015,.03),vec3(.3,.4,.62),smoothstep(-.3,.9,R.y));env+=vec3(1.,.97,.9)*pow(max(dot(R,L1),0.),50.)*1.3;env+=vec3(.4,.6,1.)*pow(max(dot(R,L2),0.),36.)*.9;" +
    "float fr=pow(1.-max(dot(N,V),0.),4.);float mk=mix(.35,1.,uMetal);" +
    "col+=(vec3(1.)*s1*.8+vec3(.5,.7,1.)*s2*.6)*mk;col+=env*mix(.04,.5,uMetal)*(.35+fr*1.4)*mix(vec3(1.),uBase*2.2,uMetal);col+=uEm*.9+fr*vec3(.2,.35,.7)*.05;" +
    "col=col/(1.+col*.6);col=pow(col,vec3(.4545));gl_FragColor=vec4(col,1.);}";
  var pr;
  try {
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      throw 1;
    }
  }
  catch (e) {
    stage.classList.add("nogl");
    document.body.classList.add("nogl");
    return;
  }
  gl.useProgram(pr);
  var U = {};
  ["uM", "uV", "uPr", "uOff", "uR2", "uBase", "uEm", "uMetal", "uShin", "uAlpha", "uCam", "uMode"].forEach(function (n) {
    U[n] = gl.getUniformLocation(pr, n);
  });
  var aP = gl.getAttribLocation(pr, "aP");
  var aN = gl.getAttribLocation(pr, "aN");
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  var parts = [];
  var blades = [];
  var discs = [];
  function add(m, mat, c, metal, shin, em) {
    parts.push({
      m: m, mat: mat, c: c, metal: metal, shin: shin, em: em || [0, 0, 0]
    });
  }
  var shell = sq(.44, .13, .54, .5, .62);
  var cover = sq(.3, .075, .4, .7, .75, 18, 32);
  var belly = sq(.28, .09, .34, .5, .5, 16, 28);
  var ball = sq(.1, .1, .1, 1, 1, 16, 28);
  var arm = sq(.46, .032, .05, .45, .45, 10, 20);
  var lens = cyl(.055, .05, .008);
  var glass = cyl(.042, .008, 0);
  var led = sq(.05, .012, .02, .4, .4, 6, 10);
  var motor = cyl(.09, .05, .012);
  var cap = cyl(.07, .012, .006);
  var ring = cyl(.094, .01, 0);
  var hub = cyl(.03, .022, .005);
  var leg = cyl(.014, .09, .004);
  var foot = cyl(.03, .008, .004);
  add(shell, T(0, .02, 0), [.13, .15, .2], .55, 70);
  add(cover, T(0, .12, -.02), [.17, .2, .27], .7, 110);
  add(belly, T(0, -.1, -.02), [.07, .08, .1], .4, 40);
  add(ball, T(0, -.06, .5), [.05, .055, .07], .6, 60);
  add(lens, mul(T(0, -.06, .58), RX(PI / 2)), [.03, .03, .035], .8, 80);
  add(glass, mul(T(0, -.06, .63), RX(PI / 2)), [.02, .04, .09], .95, 240, [.0, .02, .05]);
  [-1, 1].forEach(function (s) {
    add(led, T(s * .15, .01, .51), [.3, .8, 1], 0, 10, [.2, .9, 1.3]);
    add(led, T(s * .15, .01, -.53), [1, .25, .2], 0, 10, [1.3, .2, .1]);
  });
  var motors = [];
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (p, k) {
    var sx = p[0];
    var sz = p[1];
    var mx = sx * .64;
    var mz = sz * .62;
    var front = sz > 0;
    add(arm, mul(T(sx * .32, .025, sz * .31), RY(Math.atan2(-mz, mx))), [.09, .1, .13], .45, 40);
    add(motor, T(mx, .05, mz), [.16, .18, .23], .85, 90);
    add(cap, T(mx, .1, mz), [.5, .53, .6], .9, 120);
    add(ring, T(mx, .012, mz), [.1, .1, .1], 0, 10, front ? [.15, .85, 1.2] : [1.2, .22, .12]);
    add(hub, T(mx, .135, mz), [.55, .58, .65], .9, 100);
    [[sx * .2, -.05, sz * .2]].forEach(function (l) {
    });
    add(leg, T(sx * .3, -.1, sz * .3), [.05, .05, .06], .3, 30);
    add(foot, T(sx * .3, -.2, sz * .3), [.04, .04, .05], .2, 20);
    motors.push({
      x: mx, z: mz, dir: (k === 0 || k === 3) ? 1 : -1
    });
  });
  var B = blade();
  var D = disc(.46);
  var SH = disc(1);
  var W;
  var Hh;
  var cw;
  var ch;
  var t0 = performance.now();
  var last = t0;
  var mxp = 0;
  var myp = 0;
  var ymx = 0;
  var ymy = 0;
  var idle = false;
  function resize() {
    cw = innerWidth;
    ch = innerHeight;
    var k = Math.min(devicePixelRatio || 1, lite ? 1 : 1.5);
    W = Math.round(cw * k);
    Hh = Math.round(ch * k);
    cv.width = W;
    cv.height = Hh;
    gl.viewport(0, 0, W, Hh);
  }
  resize();
  addEventListener("resize", function () {
    resize();
    if (rm) {
      frame(performance.now());
    }
  });
  addEventListener("pointermove", function (e) {
    mxp = e.clientX / innerWidth - .5;
    myp = e.clientY / innerHeight - .5;
  });
  function draw(m, mat, o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p);
    gl.enableVertexAttribArray(aP);
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.nb);
    gl.enableVertexAttribArray(aN);
    gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    gl.uniformMatrix4fv(U.uM, false, mat);
    gl.uniform1i(U.uMode, o.mode || 0);
    gl.uniform3fv(U.uBase, o.c);
    gl.uniform3fv(U.uEm, o.em || [0, 0, 0]);
    gl.uniform1f(U.uMetal, o.metal || 0);
    gl.uniform1f(U.uShin, o.shin || 30);
    gl.uniform1f(U.uAlpha, o.a == null ? 1 : o.a);
    gl.uniform1f(U.uR2, o.r2 || 1);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
  function frame(now) {
    if (!rm) {
      requestAnimationFrame(frame);
    }
    if (lite && now - last < 30) {
      return;
    }
    var t = (now - t0) / 1000;
    var dt = Math.min(.05, Math.max(.001, (now - last) / 1000));
    last = now;
    var asp = cw / ch;
    var R = 4.1;
    var halfH = R * Math.tan(.35);
    var halfW = halfH * asp;
    var rc = stage.getBoundingClientRect();
    var narrow = cw < 700;
    /* hemat tenaga: jangan menggambar kalau hero sudah di luar layar */
    if (rc.bottom < -300 || rc.top > ch + 300) {
      if (!idle) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        idle = true;
      }
      return;
    }
    idle = false;
    var ax = (rc.left + rc.width * (narrow ? .3 : .27)) / cw * 2 - 1;
    var ay = 1 - (rc.top + rc.height * (narrow ? .62 : .58)) / ch * 2;
    ymx += (mxp - ymx) * .06;
    ymy += (myp - ymy) * .06;
    var sizePx = Math.min(440, cw * (narrow ? .78 : .33));
    var s = sizePx * (2 * halfH / ch) / 2.2;
    var yaw = -.62 + ymx * 1.1 + (rm ? 0 : sin(t * .45) * .28);
    var pitch = .4 + ymy * .15;
    var roll = 0;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.uniformMatrix4fv(U.uPr, false, persp(.7, asp, .1, 30));
    gl.uniformMatrix4fv(U.uV, false, T(0, 0, -R));
    gl.uniform1f(U.uCam, R);
    gl.uniform2f(U.uOff, 0, 0);
    var root = mul(T(ax * halfW, ay * halfH, 0), mul(S(s), mul(RX(pitch), mul(RY(yaw), RZ(roll)))));
    var bob = rm ? 0 : .045 * sin(t * 1.9);
    var g = mul(root, mul(T(0, bob, 0), mul(RX(rm ? 0 : sin(t * 1.3) * .035), RZ(rm ? 0 : cos(t * 1.1) * .035))));
    parts.forEach(function (q) {
      draw(q.m, mul(g, q.mat), q);
    });
    motors.forEach(function (mo) {
      var ang = rm ? 0 : t * 38 * mo.dir;
      for (var i = 0; i < 2; i++) {
        draw(B, mul(g, mul(T(mo.x, .158, mo.z), RY(ang + i * PI))), {
          c: [.1, .11, .14], metal: .25, shin: 35
        });
      }
    });
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    draw(SH, mul(root, T(0, -.62 + bob * .3, 0)), {
      mode: 3, c: [0, 0, 0], a: rm ? .9 : .8 + .2 * sin(t * 1.9), r2: 1
    });
    motors.forEach(function (mo) {
      draw(D, mul(g, T(mo.x, .16, mo.z)), {
        mode: 2, c: [.8, .9, 1], a: 1, r2: .46
      });
    });
    gl.depthMask(true);
  }
  if (rm) {
    addEventListener("scroll", function () {
      frame(performance.now());
    }, { passive: true });
  }
  requestAnimationFrame(frame);
})();
