/* Pemutar musik (lagu bawaan synth + pilih file sendiri) */
(function () {
  var d = document;
  function $(i) {
    return d.getElementById(i);
  }
  var pl = $("player");
  var pb = $("pp");
  var vol = $("vol");
  var tt = $("ttl");
  var au = new Audio();
  var ac;
  var syn = null;
  var playing = false;
  var mode = "synth";
  au.loop = true;
  au.volume = .6;
  if (pl.dataset.src) {
    au.src = pl.dataset.src;
    mode = "file";
    tt.textContent = pl.dataset.title || "Lagu";
  }
  var notes = [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2];
  var bass = [0, -3, -5, -2];
  function tone(f, t, len, type, g, dest) {
    var o = ac.createOscillator();
    var e = ac.createGain();
    o.type = type;
    o.frequency.value = f;
    e.gain.setValueAtTime(g, t);
    e.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(e);
    e.connect(dest);
    o.start(t);
    o.stop(t + len + .05);
  }
  function startSynth() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    var i = 0;
    var m = ac.createGain();
    m.gain.value = vol.value / 100 * .35;
    m.connect(ac.destination);
    syn = { m: m, t: setInterval(function () {
        var t = ac.currentTime;
        tone(220 * Math.pow(2, notes[i % 16] / 12), t, .22, "triangle", .5, m);
        if (i % 4 === 0) {
          tone(110 * Math.pow(2, bass[(i >> 2) % 4] / 12), t, .9, "sine", .9, m);
        }
        i++;
      }, 230) };
  }
  function ui() {
    pl.classList.toggle("on", playing);
    pb.textContent = playing ? "❚❚" : "▶";
    pb.setAttribute("aria-label", playing ? "Pause" : "Play");
  }
  function play() {
    if (mode === "file") {
      au.play().catch(function () {
      });
    }
    else {
      startSynth();
    }
    playing = true;
    ui();
  }
  function stop() {
    if (mode === "file") {
      au.pause();
    }
    else if (syn) {
      clearInterval(syn.t);
      syn.m.disconnect();
      syn = null;
    }
    playing = false;
    ui();
  }
  pb.onclick = function () {
    playing ? stop() : play();
  };
  vol.oninput = function () {
    au.volume = vol.value / 100;
    if (syn) {
      syn.m.gain.value = vol.value / 100 * .35;
    }
  };
  $("file").onchange = function (e) {
    var f = e.target.files[0];
    if (!f) {
      return;
    }
    if (playing) {
      stop();
    }
    au.src = URL.createObjectURL(f);
    mode = "file";
    tt.textContent = f.name;
    play();
  };
})();
