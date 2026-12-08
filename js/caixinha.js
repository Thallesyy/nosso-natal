/* =====================================================================
   caixinha.js: a caixinha de música do globo toca "Noite Feliz"
   (melodia de 1818, domínio público). O som é feito aqui mesmo, nota por nota,
   e vira um arquivo .wav na memória, que toca no <audio> da página
   (assim toca mesmo com o iPhone no silencioso).

   A partitura está em NOITE_FELIZ: cada compasso tem 3 tempos.
   [nota, tempos]. Se uma nota estiver errada, é só trocar aqui.
   ===================================================================== */
F.NOITE_FELIZ = {
  bpm: 80,
  // a melodia (uma oitava acima do escrito, como numa caixinha)
  melodia: [
    [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['D5', 2], ['D5', 1]], [['B4', 3]],
    [['C5', 2], ['C5', 1]], [['G4', 3]],
    [['A4', 2], ['A4', 1]], [['C5', 1.5], ['B4', 0.5], ['A4', 1]],
    [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['A4', 2], ['A4', 1]], [['C5', 1.5], ['B4', 0.5], ['A4', 1]],
    [['G4', 1.5], ['A4', 0.5], ['G4', 1]], [['E4', 3]],
    [['D5', 2], ['D5', 1]], [['F5', 1.5], ['D5', 0.5], ['B4', 1]],
    [['C5', 3]], [['E5', 3]],
    [['C5', 1], ['G4', 1], ['E4', 1]], [['G4', 1.5], ['F4', 0.5], ['D4', 1]],
    [['C4', 3]], [['-', 3]]
  ],
  // o acorde de cada compasso (o baixinho que acompanha)
  acordes: ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C']
};

F.caixinha = (function () {
  // confere se cada compasso soma 3 tempos (pra pegar erro de digitação na partitura)
  function conferir(p) {
    var erros = [];
    p.melodia.forEach(function (c, i) {
      var s = c.reduce(function (a, n) { return a + n[1]; }, 0);
      if (Math.abs(s - 3) > 1e-6) erros.push('compasso ' + (i + 1) + ' soma ' + s);
    });
    if (p.acordes.length !== p.melodia.length) erros.push('acordes: ' + p.acordes.length + ' / compassos: ' + p.melodia.length);
    return erros;
  }

  /* Tudo que faz o som fica dentro desta função (sem usar nada de fora),
     porque ela também roda num "worker": em paralelo, sem travar a animação. */
  function sintetizar(p, vezes, taxa) {
    var NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    var ACORDE = { C: ['C3', 'G3', 'E4'], G: ['G2', 'D3', 'B3'], F: ['F2', 'C3', 'A3'] };
    function freq(nome) {
      var m = /^([A-G])(#|b)?(\d)$/.exec(nome);
      var semi = NOTAS[m[1]] + (m[2] === '#' ? 1 : (m[2] === 'b' ? -1 : 0)) + (parseInt(m[3], 10) + 1) * 12;
      return 440 * Math.pow(2, (semi - 69) / 12);
    }

    // a lista de notas: [tempo em segundos, frequência, volume]
    var lista = [], t = 0.25, total = p.melodia.length * vezes;
    for (var v = 0; v < vezes; v++) {
      p.melodia.forEach(function (comp, i) {
        var k = v * p.melodia.length + i;
        // no fim da última volta a corda vai acabando: o andamento cai devagar
        var falta = total - k, lento = falta <= 4 ? 1 + (4 - falta) * 0.12 : 1;
        var tempo = 60 / p.bpm * lento;
        var tc = t;
        comp.forEach(function (n) {
          if (n[0] !== '-') lista.push([tc, freq(n[0]) * 2, 0.55]);
          tc += n[1] * tempo;
        });
        var ac = ACORDE[p.acordes[i]];
        if (ac && i < p.melodia.length - 1) {
          lista.push([t, freq(ac[0]) * 2, 0.30]);
          lista.push([t + tempo, freq(ac[1]) * 2, 0.16]);
          lista.push([t + tempo * 2, freq(ac[2]) * 2, 0.13]);
        } else if (ac) lista.push([t, freq(ac[0]) * 2, 0.32]);
        t += 3 * tempo;
      });
    }
    var fim = t + 3.5;
    var x = new Float32Array(Math.ceil(fim * taxa));

    // som de uma lâmina de caixinha: a nota, uma quase igual (o "batimento"), a oitava e um "plim" metálico que some rápido
    lista.forEach(function (n) {
      var t0 = n[0], f = n[1], vol = n[2];
      var tau = Math.min(2.6, Math.max(0.55, 1.9 * Math.sqrt(523 / f)));
      var parciais = [[1, 1.0, tau], [1.0035, 0.28, tau * 0.9], [2.0, 0.16, tau * 0.38], [5.95, 0.07, 0.05]];
      var i0 = Math.floor(t0 * taxa), ataque = Math.floor(0.004 * taxa);
      parciais.forEach(function (pc) {
        var w = 2 * Math.PI * f * pc[0] / taxa;
        if (w >= Math.PI) return;
        // só até o som cair a ~1% (depois disso não se ouve)
        var dur = Math.min(x.length - i0, Math.floor(pc[2] * 4.6 * taxa));
        var k = 2 * Math.cos(w), y1 = 0, y2 = -Math.sin(w), a = pc[1] * vol, cai = Math.exp(-1 / (pc[2] * taxa)), env = 1;
        for (var i = 0; i < dur; i++) {
          var y = k * y1 - y2; y2 = y1; y1 = y;
          x[i0 + i] += y * a * env * (i < ataque ? i / ataque : 1);
          env *= cai;
        }
      });
    });

    // eco de sala (pra não soar seco): 4 pentes e 2 "passa-tudo", do jeito clássico
    var pentes = [1557, 1617, 1491, 1422].map(function (d) { return { b: new Float32Array(Math.round(d * taxa / 44100)), i: 0, f: 0 }; });
    var passa = [225, 556].map(function (d) { return { b: new Float32Array(Math.round(d * taxa / 44100)), i: 0 }; });
    var real = 0.84, amort = 0.25, n2, c, pico = 0;
    for (n2 = 0; n2 < x.length; n2++) {
      var e = x[n2] * 0.12, s = 0;
      for (c = 0; c < 4; c++) {
        var P = pentes[c], pv = P.b[P.i];
        P.f = pv * (1 - amort) + P.f * amort;
        P.b[P.i] = e + P.f * real; P.i = (P.i + 1) % P.b.length; s += pv;
      }
      for (c = 0; c < 2; c++) {
        var Q = passa[c], bv = Q.b[Q.i];
        Q.b[Q.i] = s + bv * 0.5; Q.i = (Q.i + 1) % Q.b.length; s = bv - s;
      }
      x[n2] = x[n2] + s * 0.5;
      var ab = x[n2] < 0 ? -x[n2] : x[n2]; if (ab > pico) pico = ab;
    }

    // vira um .wav (16 bits, mono)
    var g = pico > 0 ? 0.8 / pico : 1, N = x.length, buf = new ArrayBuffer(44 + N * 2), d = new DataView(buf);
    function txt(o, s2) { for (var q = 0; q < s2.length; q++) d.setUint8(o + q, s2.charCodeAt(q)); }
    txt(0, 'RIFF'); d.setUint32(4, 36 + N * 2, true); txt(8, 'WAVE'); txt(12, 'fmt ');
    d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, taxa, true); d.setUint32(28, taxa * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true);
    txt(36, 'data'); d.setUint32(40, N * 2, true);
    for (n2 = 0; n2 < N; n2++) {
      var vv = x[n2] * g; vv = vv / (1 + Math.abs(vv) * 0.15);
      d.setInt16(44 + n2 * 2, Math.max(-1, Math.min(1, vv)) * 32767, true);
    }
    return { wav: buf, dur: fim, pico: pico, notas: lista.length };
  }

  function embrulhar(r, erros, como) {
    return { url: URL.createObjectURL(new Blob([r.wav], { type: 'audio/wav' })), dur: r.dur, pico: r.pico, notas: r.notas, erros: erros, como: como };
  }
  var TAXA = 32000;

  return {
    conferir: conferir,
    // monta a música aqui mesmo (trava a tela um pouquinho)
    fazer: function (vezes) {
      var erros = conferir(F.NOITE_FELIZ);
      if (erros.length) console.warn('partitura:', erros.join('; '));
      return embrulhar(sintetizar(F.NOITE_FELIZ, vezes || 2, TAXA), erros, 'direto');
    },
    // monta a música em paralelo e chama pronto({ url, dur, pico, ... }) quando terminar
    fazerSemTravar: function (vezes, pronto) {
      var self = this, feito = false;
      function direto() { if (feito) return; feito = true; try { pronto(self.fazer(vezes)); } catch (e) { pronto(null, e); } }
      try {
        var erros = conferir(F.NOITE_FELIZ);
        var src = 'var sintetizar = ' + sintetizar.toString() + ';\n' +
          'onmessage = function (e) { var r = sintetizar(e.data.p, e.data.v, e.data.t); postMessage(r, [r.wav]); };';
        var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        var w = new Worker(url);
        w.onmessage = function (e) {
          if (feito) return; feito = true; w.terminate(); URL.revokeObjectURL(url);
          pronto(embrulhar(e.data, erros, 'worker'));
        };
        w.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); w.terminate(); direto(); };
        w.postMessage({ p: F.NOITE_FELIZ, v: vezes || 2, t: TAXA });
      } catch (e) { direto(); }
    }
  };
})();
