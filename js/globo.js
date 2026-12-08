/* =====================================================================
   globo.js: o globo de neve.
   - a base de louça rosa com os frisos dourados e a plaquinha
   - o vidro (reflexo do quarto + brilho na borda)
   - dentro: o montinho de neve, a casinha rosa, a árvore, os dois bonequinhos e o poste
   - a neve e o glitter, que giram quando sacode e assentam devagar
   - a chavinha da caixinha de música (com o cabo em forma de coração), atrás
   Tudo em volta do centro do vidro: F.GLOBO.c
   ===================================================================== */
F.GLOBO = { c: new THREE.Vector3(0, 1.32, 0), R: 1.0, chaoY: -0.565, chaoR: 0.82 };

// a altura do montinho de neve (em relação ao centro do vidro)
F.chaoNeve = function (x, z) {
  var r = Math.sqrt(x * x + z * z) / F.GLOBO.chaoR;
  if (r >= 1) return F.GLOBO.chaoY;
  var cup = Math.pow(1 - r * r, 1.3);
  return F.GLOBO.chaoY + 0.1 * cup + 0.008 * Math.sin(x * 23 + 1.3) * Math.sin(z * 19 + 0.4) * cup;
};

F.globo = function (ctx) {
  var G = F.GLOBO, C = G.c;
  var grupo = new THREE.Group();          // tudo do globo (balança junto quando sacode)
  var pivo = new THREE.Group();           // o ponto de apoio na mesa
  pivo.add(grupo);
  var dentro = new THREE.Group();         // a cena de dentro (gira quando a caixinha toca)
  dentro.position.copy(C); grupo.add(dentro);
  var amb = ctx.ambSala, ambD = F.ambiente();

  /* ---------- a base ---------- */
  var ROSA = [0.93, 0.58, 0.69], OURO = [0.86, 0.64, 0.36], CREME = [0.98, 0.9, 0.84];
  var perfil = [
    // [raio, altura, ouro?]
    [0.0, 0.0, 1], [1.06, 0.0, 1], [1.10, 0.015, 1], [1.11, 0.04, 1], [1.09, 0.065, 1], [1.04, 0.08, 1],
    [1.0, 0.1, 0], [0.985, 0.14, 0], [0.978, 0.25, 0], [0.98, 0.34, 0], [0.99, 0.355, 0],
    [1.03, 0.375, 1], [1.045, 0.40, 1], [1.03, 0.425, 1], [0.99, 0.44, 1],
    [0.95, 0.47, 0], [0.90, 0.52, 0], [0.87, 0.58, 0], [0.855, 0.65, 0], [0.86, 0.69, 0],
    [0.875, 0.705, 1], [0.872, 0.725, 1], [0.845, 0.737, 1], [0.79, 0.737, 1]
  ];
  var cbRosa = new F.Construtor(), cbOuro = new F.Construtor();
  // cada trecho do perfil vira um anel (as partes douradas vão pro material de ouro)
  for (var i = 0; i < perfil.length - 1; i++) {
    var a = perfil[i], b = perfil[i + 1], ouro = a[2] && b[2];
    var pts = [new THREE.Vector2(a[0], a[1]), new THREE.Vector2(b[0], b[1])];
    var lg = new THREE.LatheGeometry(pts, 72);
    lg.computeVertexNormals();
    (ouro ? cbOuro : cbRosa).geo(lg, null, ouro ? OURO : ROSA); lg.dispose();
  }
  // normais lisas: refaz juntando por posição (o torno em pedaços deixa quina entre os anéis)
  function suavizar(cb) {
    var g = cb.geometria(); g.deleteAttribute('normal');
    var p = g.attributes.position.array, mapa = {}, n = new Float32Array(p.length);
    var tmp = g.clone(); tmp.computeVertexNormals();
    var tn = tmp.attributes.normal.array;
    for (var k = 0; k < p.length; k += 3) {
      var ch = Math.round(p[k] * 500) + ',' + Math.round(p[k + 1] * 500) + ',' + Math.round(p[k + 2] * 500);
      var m = mapa[ch] || (mapa[ch] = [0, 0, 0]); m[0] += tn[k]; m[1] += tn[k + 1]; m[2] += tn[k + 2];
    }
    for (k = 0; k < p.length; k += 3) {
      var c2 = mapa[Math.round(p[k] * 500) + ',' + Math.round(p[k + 1] * 500) + ',' + Math.round(p[k + 2] * 500)];
      var l = Math.hypot(c2[0], c2[1], c2[2]) || 1; n[k] = c2[0] / l; n[k + 1] = c2[1] / l; n[k + 2] = c2[2] / l;
    }
    tmp.dispose();
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
    return g;
  }
  grupo.add(new THREE.Mesh(suavizar(cbRosa), F.matBrilho({ amb: amb, reflexo: 0.42, brilho: 0.7 })));
  var matOuro = F.matBrilho({ amb: amb, reflexo: 0.9, metal: 1, brilho: 1.2 });
  grupo.add(new THREE.Mesh(suavizar(cbOuro), matOuro));

  // a plaquinha com o texto (um pedaço de cilindro na frente da base)
  (function () {
    var c = F.canvas(1024, 192), x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#e8c07a'; x.shadowColor = 'rgba(90,40,30,0.55)'; x.shadowOffsetY = 2; x.shadowBlur = 2;
    x.font = 'italic 600 64px ' + F.FONTE_TITULO; x.fillText(TEXTOS.placa1, 512, 70);
    x.font = '34px ' + F.FONTE_LETRA; F.espacado(x, TEXTOS.placa2.toUpperCase(), 512, 142, 7);
    x.strokeStyle = 'rgba(232,192,122,0.8)'; x.lineWidth = 2; x.shadowBlur = 0;
    x.beginPath(); x.moveTo(300, 112); x.lineTo(724, 112); x.stroke();
    var t = F.texturaCanvas(c, { solta: true });
    var g = new THREE.CylinderGeometry(0.986, 0.986, 0.19, 48, 1, true, -0.95, 1.9);
    var cb = new F.Construtor(); var gg = g.toNonIndexed();
    var m = new THREE.Mesh(gg, F.matBrilho({ amb: amb, reflexo: 0.8, metal: 1, brilho: 1, mapa: t, transparente: true }));
    // o construtor não guarda uv: aqui a geometria vai direto (com cor branca só pra ter o atributo)
    var cores = new Float32Array(gg.attributes.position.count * 3).fill(1);
    gg.setAttribute('cor', new THREE.BufferAttribute(cores, 3));
    m.position.y = 0.245; m.renderOrder = 2;
    grupo.add(m); g.dispose(); cb = null;
  })();

  /* ---------- a chavinha (cabo de coração), atrás da base ---------- */
  var chave = new THREE.Group();
  (function () {
    var cb = new F.Construtor();
    cb.haste([0, 0, 0], [0, 0, -0.16], 0.022, 0.022, OURO, 10);
    var s = new THREE.Shape();
    s.moveTo(0, -0.11);
    s.bezierCurveTo(-0.02, -0.07, -0.13, -0.03, -0.12, 0.04);
    s.bezierCurveTo(-0.11, 0.10, -0.03, 0.11, 0, 0.05);
    s.bezierCurveTo(0.03, 0.11, 0.11, 0.10, 0.12, 0.04);
    s.bezierCurveTo(0.13, -0.03, 0.02, -0.07, 0, -0.11);
    var furo = new THREE.Path(); furo.absarc(0, 0.01, 0.03, 0, Math.PI * 2, true); s.holes.push(furo);
    var eg = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 16 });
    var m = new THREE.Matrix4().makeTranslation(0, 0.11, -0.19);
    cb.geo(eg, m, OURO); eg.dispose();
    chave.add(cb.malha(matOuro));
  })();
  chave.position.set(0, 0.24, -0.975);
  grupo.add(chave);

  /* ---------- dentro do globo ---------- */
  var chaoY = function (x, z) { return F.chaoNeve(x, z); };
  // o montinho de neve
  (function () {
    var seg = 56, aneis = 18, pos = [], nor = [], cor = [], idx = [];
    for (var r = 0; r <= aneis; r++) {
      for (var s = 0; s <= seg; s++) {
        var rr = r / aneis * G.chaoR, an = s / seg * Math.PI * 2;
        var x = Math.cos(an) * rr, z = Math.sin(an) * rr;
        pos.push(x, chaoY(x, z), z);
        var e = 0.004, nx = chaoY(x - e, z) - chaoY(x + e, z), nz = chaoY(x, z - e) - chaoY(x, z + e), l = Math.hypot(nx, 2 * e, nz);
        nor.push(nx / l, 2 * e / l, nz / l);
        cor.push(0.97, 0.96, 1.0);
      }
    }
    for (r = 0; r < aneis; r++) for (s = 0; s < seg; s++) {
      var a = r * (seg + 1) + s, b = a + seg + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);  // virado pra cima (senão o montinho some visto de cima)
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('cor', new THREE.Float32BufferAttribute(cor, 3));
    g.setIndex(idx);
    // os pontinhos que brilham na neve
    var pad = F.padrao(128, function (x, t) {
      var sr = F.sorteio(3);
      for (var i = 0; i < 90; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.4 + sr() * 0.6) + ')'; x.fillRect(sr() * t, sr() * t, 1.5, 1.5); }
    });
    dentro.add(new THREE.Mesh(g, F.matLuz({ amb: ambD, padrao: pad, padraoEscala: 6, padraoForca: 0.25 })));
  })();

  var cbD = new F.Construtor();     // as coisas de dentro que recebem luz
  var cbPuro = new F.Construtor();  // as que acendem sozinhas (janelas, lanterna)
  var brilhos = new F.Brilhos();

  // a casinha rosa (atrás, à esquerda)
  (function () {
    var hx = -0.2, hz = -0.26, w = 0.17, d = 0.13, h = 0.21, y0 = chaoY(hx, hz) - 0.03;
    var PAREDE = [0.96, 0.66, 0.77], RODAPE = [0.9, 0.55, 0.66], NEVE = [0.97, 0.97, 1.0], TELHA = [0.78, 0.42, 0.55];
    cbD.caixa(hx - w, y0, hz - d, hx + w, y0 + h, hz + d, PAREDE);
    cbD.caixa(hx - w - 0.006, y0, hz - d - 0.006, hx + w + 0.006, y0 + 0.035, hz + d + 0.006, RODAPE);
    // telhado de duas águas (o cume corre em x), com neve em cima
    var yt = y0 + h, cume = yt + 0.12, o = 0.035;
    var A = [hx - w - o, yt - 0.015, hz + d + o], B = [hx + w + o, yt - 0.015, hz + d + o], Cc = [hx + w + o, cume, hz], D = [hx - w - o, cume, hz];
    cbD.quad(A, B, Cc, D, NEVE);
    var A2 = [hx + w + o, yt - 0.015, hz - d - o], B2 = [hx - w - o, yt - 0.015, hz - d - o];
    cbD.quad(A2, B2, D, Cc, NEVE);
    // a espessura do telhado (a telha aparece na borda)
    cbD.quad([hx - w - o, yt - 0.04, hz + d + o], [hx + w + o, yt - 0.04, hz + d + o], B, A, TELHA);
    // as empenas (triângulos dos lados)
    cbD.quad([hx - w, yt, hz + d], [hx - w, cume - 0.01, hz], [hx - w, yt, hz - d], [hx - w, yt, hz - d], PAREDE);
    cbD.quad([hx + w, yt, hz - d], [hx + w, cume - 0.01, hz], [hx + w, yt, hz + d], [hx + w, yt, hz + d], PAREDE);
    // chaminé
    cbD.caixa(hx + 0.08, cume - 0.06, hz - 0.05, hx + 0.13, cume + 0.05, hz - 0.0, [0.74, 0.44, 0.52]);
    cbD.caixa(hx + 0.075, cume + 0.05, hz - 0.055, hx + 0.135, cume + 0.065, hz + 0.005, NEVE);
    // porta creme com guirlanda
    var zf = hz + d + 0.002;
    cbD.caixa(hx - 0.035, y0 + 0.03, zf - 0.004, hx + 0.035, y0 + 0.135, zf + 0.004, CREME);
    var tor = new THREE.TorusGeometry(0.017, 0.006, 6, 14);
    cbD.geo(tor, new THREE.Matrix4().makeTranslation(hx, y0 + 0.108, zf + 0.007), [0.16, 0.38, 0.26]); tor.dispose();
    cbD.esfera(hx, y0 + 0.091, zf + 0.012, 0.006, [0.9, 0.2, 0.3]);
    // janelas acesas (frente e lados)
    var JAN = [1.0, 0.78, 0.48];
    [[-0.1, 0.12], [0.1, 0.12]].forEach(function (j) {
      var x0 = hx + j[0] - 0.03, x1 = hx + j[0] + 0.03, ya = y0 + j[1] - 0.035, yb = y0 + j[1] + 0.035;
      cbPuro.quad([x0, ya, zf + 0.001], [x1, ya, zf + 0.001], [x1, yb, zf + 0.001], [x0, yb, zf + 0.001], JAN);
      cbD.caixa(x0 - 0.008, ya - 0.012, zf - 0.002, x1 + 0.008, ya - 0.004, zf + 0.012, NEVE);
      cbD.caixa((x0 + x1) / 2 - 0.003, ya, zf, (x0 + x1) / 2 + 0.003, yb, zf + 0.004, CREME);
      brilhos.quad(hx + j[0], y0 + j[1], zf + 0.03, 0.09, 0, 0, 0, 0.09, 0, [0.5, 0.33, 0.18], 0);
    });
    var xl = hx + w + 0.001;
    cbPuro.quad([xl, y0 + 0.08, hz + 0.04], [xl, y0 + 0.08, hz - 0.04], [xl, y0 + 0.15, hz - 0.04], [xl, y0 + 0.15, hz + 0.04], JAN);
    brilhos.quad(xl + 0.03, y0 + 0.115, hz, 0, 0, 0.08, 0, 0.08, 0, [0.4, 0.26, 0.15], 0);
    ambD.luz(0, hx, y0 + 0.12, hz + d + 0.08, 0.55, 0.36, 0.2, 40);
  })();

  // a árvore (atrás, à direita)
  var luzesArvore = [];
  (function () {
    var tx = 0.33, tz = -0.1, y0 = chaoY(tx, tz) - 0.01, VERDE = [0.12, 0.30, 0.22], VERDE2 = [0.16, 0.38, 0.27];
    cbD.cilindro(tx, y0 - 0.02, y0 + 0.06, tz, 0.022, 0.018, 8, [0.32, 0.2, 0.14]);
    var andares = [[0.165, 0.04, 0.17], [0.135, 0.13, 0.15], [0.10, 0.22, 0.13], [0.066, 0.30, 0.12]];
    andares.forEach(function (an, k) {
      var cg = new THREE.ConeGeometry(an[0], an[2], 18, 1, true);
      cbD.geo(cg, new THREE.Matrix4().makeTranslation(tx, y0 + an[1] + an[2] / 2, tz), k % 2 ? VERDE2 : VERDE); cg.dispose();
      // a beiradinha de neve em cada andar
      var tg = new THREE.TorusGeometry(an[0] * 0.92, 0.008, 5, 22);
      cbD.geo(tg, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(tx, y0 + an[1] + 0.008, tz), [0.95, 0.95, 1.0]); tg.dispose();
    });
    var s = F.sorteio(11), CORES = [[0.95, 0.45, 0.62], [0.9, 0.7, 0.35], [0.98, 0.85, 0.9]];
    for (var i = 0; i < 16; i++) {
      var hh = 0.05 + s() * 0.3, raio = 0.165 * (1 - hh / 0.43) + 0.006, an2 = s() * Math.PI * 2;
      cbD.esfera(tx + Math.cos(an2) * raio, y0 + hh, tz + Math.sin(an2) * raio, 0.011, CORES[i % 3], { seg: 8, segV: 6 });
    }
    for (i = 0; i < 34; i++) {
      var u = i / 34, h2 = 0.05 + u * 0.34, r2 = 0.17 * (1 - h2 / 0.43) + 0.008, a2 = u * Math.PI * 2 * 4.2;
      luzesArvore.push({ x: tx + Math.cos(a2) * r2, y: y0 + h2, z: tz + Math.sin(a2) * r2, tam: 0.032, cor: i % 3 ? [1.0, 0.78, 0.5] : [1.0, 0.5, 0.7], fase: s(), pisca: 1 });
    }
    // a estrela
    var st = new THREE.Shape();
    for (i = 0; i < 10; i++) { var r3 = i % 2 ? 0.018 : 0.042, a3 = i / 10 * Math.PI * 2 + Math.PI / 2; st[i ? 'lineTo' : 'moveTo'](Math.cos(a3) * r3, Math.sin(a3) * r3); }
    var eg = new THREE.ExtrudeGeometry(st, { depth: 0.01, bevelEnabled: false });
    cbD.geo(eg, new THREE.Matrix4().makeTranslation(tx, y0 + 0.455, tz - 0.005), [1.0, 0.82, 0.45]); eg.dispose();
    luzesArvore.push({ x: tx, y: y0 + 0.455, z: tz + 0.02, tam: 0.16, cor: [0.55, 0.42, 0.22], fase: 0.3, pisca: 0.4 });
    // presentinhos embaixo
    cbD.caixa(tx - 0.12, y0, tz + 0.06, tx - 0.06, y0 + 0.05, tz + 0.12, [0.95, 0.6, 0.72]);
    cbD.caixa(tx - 0.094, y0, tz + 0.055, tx - 0.086, y0 + 0.054, tz + 0.125, CREME);
    cbD.caixa(tx + 0.07, y0, tz + 0.08, tx + 0.12, y0 + 0.04, tz + 0.13, CREME);
    cbD.caixa(tx + 0.091, y0, tz + 0.075, tx + 0.099, y0 + 0.044, tz + 0.135, [0.95, 0.55, 0.68]);
    ambD.luz(1, tx, y0 + 0.22, tz + 0.12, 0.45, 0.3, 0.32, 30);
  })();

  // os dois bonequinhos, de mãos dadas, na frente
  (function () {
    function boneco(x, z, op) {
      var y0 = chaoY(x, z) - 0.01, h = op.alto;
      // casaco (um cone cortado) e botinhas
      cbD.cilindro(x, y0, y0 + 0.025, z, op.r * 0.9, op.r * 0.9, 14, [0.22, 0.16, 0.16]);
      cbD.cilindro(x, y0 + 0.02, y0 + h * 0.62, z, op.r, op.r * 0.72, 16, op.casaco);
      cbD.esfera(x, y0 + h * 0.62, z, op.r * 0.72, op.casaco, { meia: true, seg: 16 });
      // cabeça
      var yc = y0 + h * 0.62 + op.cabeca * 0.95;
      cbD.esfera(x, yc, z, op.cabeca, op.pele, { seg: 18, segV: 12 });
      // cabelo
      if (op.cabeloLongo) {
        cbD.esfera(x, yc + 0.006, z - 0.006, op.cabeca * 1.09, op.cabelo, { seg: 16, segV: 10, meia: true });
        cbD.caixa(x - op.cabeca * 0.95, yc - op.cabeca * 1.6, z - op.cabeca * 1.0, x + op.cabeca * 0.95, yc + 0.004, z - op.cabeca * 0.2, op.cabelo);
      } else {
        cbD.esfera(x, yc + 0.008, z - 0.004, op.cabeca * 1.06, op.cabelo, { seg: 16, segV: 10, meia: true });
      }
      // gorro ou não
      if (op.gorro) {
        cbD.esfera(x, yc + 0.012, z - 0.003, op.cabeca * 1.1, op.gorro, { seg: 16, segV: 8, meia: true, sy: 0.95 });
        cbD.esfera(x, yc + op.cabeca * 1.12, z - 0.003, op.cabeca * 0.38, op.pompom, { seg: 10, segV: 8 });
      }
      // cachecol
      var tor = new THREE.TorusGeometry(op.r * 0.68, 0.011, 8, 18);
      cbD.geo(tor, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y0 + h * 0.62 + 0.004, z), op.cachecol); tor.dispose();
      cbD.caixa(x + 0.012, y0 + h * 0.42, z + op.r * 0.6, x + 0.03, y0 + h * 0.62, z + op.r * 0.72, op.cachecol);
      // rostinho: olhos e bochechas
      var f = z + op.cabeca * 0.93;
      cbD.esfera(x - op.cabeca * 0.36, yc + 0.004, f, 0.0045, [0.06, 0.04, 0.05], { seg: 6, segV: 4 });
      cbD.esfera(x + op.cabeca * 0.36, yc + 0.004, f, 0.0045, [0.06, 0.04, 0.05], { seg: 6, segV: 4 });
      cbD.esfera(x - op.cabeca * 0.55, yc - 0.012, f - 0.006, 0.008, op.bochecha, { seg: 6, segV: 4, sz: 0.4 });
      cbD.esfera(x + op.cabeca * 0.55, yc - 0.012, f - 0.006, 0.008, op.bochecha, { seg: 6, segV: 4, sz: 0.4 });
      return { x: x, z: z, y0: y0, ombro: y0 + h * 0.55, r: op.r };
    }
    var ela = boneco(-0.04, 0.34, { alto: 0.2, r: 0.05, casaco: [0.95, 0.55, 0.68], pele: [0.95, 0.78, 0.68], cabelo: [0.24, 0.14, 0.1],
      cabeloLongo: true, gorro: [0.97, 0.92, 0.86], pompom: [0.98, 0.7, 0.8], cachecol: [0.98, 0.93, 0.88], cabeca: 0.042, bochecha: [0.98, 0.55, 0.6] });
    var ele = boneco(0.1, 0.32, { alto: 0.225, r: 0.054, casaco: [0.2, 0.19, 0.24], pele: [0.5, 0.33, 0.24], cabelo: [0.07, 0.05, 0.05],
      cachecol: [0.95, 0.52, 0.66], cabeca: 0.044, bochecha: [0.75, 0.38, 0.38] });
    // os braços que se encontram (mãos dadas)
    var mao = [(ela.x + ele.x) / 2, ela.y0 + 0.07, (ela.z + ele.z) / 2 + 0.03];
    cbD.haste([ela.x + ela.r * 0.6, ela.ombro, ela.z + 0.005], mao, 0.012, 0.01, [0.95, 0.55, 0.68], 8);
    cbD.haste([ele.x - ele.r * 0.6, ele.ombro, ele.z + 0.005], mao, 0.013, 0.01, [0.2, 0.19, 0.24], 8);
    cbD.esfera(mao[0], mao[1], mao[2], 0.014, [0.85, 0.62, 0.52], { seg: 8, segV: 6 });
    // os outros braços, junto do corpo
    cbD.haste([ela.x - ela.r * 0.6, ela.ombro, ela.z], [ela.x - ela.r * 0.95, ela.y0 + 0.07, ela.z + 0.01], 0.012, 0.01, [0.95, 0.55, 0.68], 8);
    cbD.haste([ele.x + ele.r * 0.6, ele.ombro, ele.z], [ele.x + ele.r * 0.95, ele.y0 + 0.07, ele.z + 0.01], 0.013, 0.01, [0.2, 0.19, 0.24], 8);
  })();

  // o poste de luz (na frente, à esquerda)
  (function () {
    var px = -0.46, pz = 0.17, y0 = chaoY(px, pz) - 0.01, FERRO = [0.16, 0.12, 0.15];
    cbD.cilindro(px, y0, y0 + 0.03, pz, 0.022, 0.016, 10, FERRO);
    cbD.cilindro(px, y0 + 0.03, y0 + 0.3, pz, 0.008, 0.008, 8, FERRO);
    cbD.caixa(px - 0.028, y0 + 0.30, pz - 0.028, px + 0.028, y0 + 0.307, pz + 0.028, FERRO);
    cbPuro.caixa(px - 0.022, y0 + 0.307, pz - 0.022, px + 0.022, y0 + 0.365, pz + 0.022, [1.0, 0.85, 0.6]);
    var tp = new THREE.ConeGeometry(0.038, 0.035, 4, 1);
    cbD.geo(tp, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(px, y0 + 0.382, pz), FERRO); tp.dispose();
    cbD.caixa(px - 0.03, y0 + 0.398, pz - 0.03, px + 0.03, y0 + 0.405, pz + 0.03, [0.96, 0.96, 1.0]);
    brilhos.quad(px, y0 + 0.335, pz, 0.12, 0, 0, 0, 0.12, 0, [0.55, 0.42, 0.25], 0);
    ambD.luz(2, px, y0 + 0.33, pz, 0.5, 0.38, 0.22, 26);
  })();

  var matDentro = F.matLuz({ amb: ambD, brilho: 0.25 });
  dentro.add(cbD.malha(matDentro));
  dentro.add(cbPuro.malha(F.matPuro()));
  var mBrilhos = brilhos.malha(); dentro.add(mBrilhos);
  var mLuzes = F.lampadas(luzesArvore, { modo: 1, vel: 0.6 }); dentro.add(mLuzes);
  // a luz de fora que entra no vidro (o abajur, à direita e na frente)
  ambD.uAmb.value.setRGB(0.5, 0.46, 0.6); ambD.uAmbBaixo.value.setRGB(0.32, 0.24, 0.3);

  /* ---------- a neve e o glitter ---------- */
  var NN = 460, NG = 140, N = NN + NG;
  var neve = (function () {
    var g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    var pos = new Float32Array(N * 3), dados = new Float32Array(N * 4), vel = new Float32Array(N * 3), parado = new Uint8Array(N);
    var s = F.sorteio(5);
    for (var i = 0; i < N; i++) {
      var r = Math.sqrt(s()) * 0.8, a = s() * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
      pos[i * 3] = x; pos[i * 3 + 2] = z; pos[i * 3 + 1] = chaoY(x, z) + 0.006 + s() * 0.006;
      parado[i] = 1;
      var gl = i >= NN;
      // tam, tipo (0 neve, 1 glitter), fase, cor do glitter
      dados.set([gl ? 0.011 + s() * 0.008 : 0.011 + s() * 0.012, gl ? 1 : 0, s(), Math.floor(s() * 3)], i * 4);
    }
    var aPos = new THREE.InstancedBufferAttribute(pos, 3); aPos.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('centro', aPos);
    g.setAttribute('dados', new THREE.InstancedBufferAttribute(dados, 4));
    // pousado: 1 = já assentou no chão (aí o floco fica menor e mais apagado, pra virar parte do montinho)
    var pousado = new Float32Array(N); pousado.fill(1);
    var aPou = new THREE.InstancedBufferAttribute(pousado, 1); aPou.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('pousado', aPou);
    g.instanceCount = N;
    var m = new THREE.ShaderMaterial({
      uniforms: { uTempo: F.U.uTempo, uLuz: { value: new THREE.Color(1, 0.95, 0.97) } },
      vertexShader: [
        'attribute vec3 centro; attribute vec4 dados; attribute float pousado; uniform float uTempo; uniform vec3 uLuz;',
        'varying vec2 vUv; varying vec3 vCor; varying float vTipo; varying float vA;',
        'void main(){',
        '  vUv = position.xy; vTipo = dados.y; vA = dados.y > 0.5 ? 1.0 : 1.0 - pousado * 0.45;',
        '  vec3 cg = dados.w < 0.5 ? vec3(1.0, 0.55, 0.75) : (dados.w < 1.5 ? vec3(1.0, 0.82, 0.5) : vec3(0.95, 0.95, 1.0));',
        // o glitter pisca quando vira pro lado da luz
        '  float pisca = pow(0.5 + 0.5 * sin(uTempo * (2.0 + dados.z * 5.0) + dados.z * 60.0), 10.0);',
        '  vCor = dados.y > 0.5 ? cg * (0.45 + 2.6 * pisca) : uLuz;',
        '  vec4 mv = modelViewMatrix * vec4(centro, 1.0);',
        '  float t = dados.x * (dados.y > 0.5 ? 0.8 + 0.5 * pisca : 1.0 - pousado * 0.5);',
        '  mv.xy += position.xy * t;',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv; varying vec3 vCor; varying float vTipo; varying float vA;',
        'void main(){',
        '  float d = length(vUv);',
        '  float floco = 1.0 - smoothstep(0.35, 1.0, d);',
        '  float pt = max(1.0 - smoothstep(0.0, 0.18, abs(vUv.x)) , 1.0 - smoothstep(0.0, 0.18, abs(vUv.y))) * (1.0 - smoothstep(0.3, 1.0, d));',
        '  float a = vTipo > 0.5 ? max(1.0 - smoothstep(0.15, 0.6, d), pt * 0.9) : floco * 0.92;',
        '  gl_FragColor = vec4(vCor, a * vA);',
        '}'
      ].join('\n'),
      transparent: true, depthWrite: false
    });
    var malha = new THREE.Mesh(g, m);
    malha.frustumCulled = false; malha.renderOrder = 3;
    malha.position.copy(C);
    grupo.add(malha);
    return { malha: malha, pos: pos, vel: vel, parado: parado, dados: dados, attr: aPos, pousado: pousado, attrPou: aPou };
  })();

  // a água: depois de sacudir ela gira e mexe, e vai acalmando
  var agua = { forca: 0, eixo: new THREE.Vector3(0, 1, 0), giro: 0, empurra: new THREE.Vector3(), t: 0 };
  function sacudir(forca, dx, dy) {
    forca = F.clamp(forca, 0, 1.6);
    agua.forca = Math.min(2.2, agua.forca * 0.5 + forca);
    agua.giro = (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.6);
    agua.empurra.set(dx || (Math.random() * 2 - 1), dy || (0.6 + Math.random() * 0.4), (Math.random() * 2 - 1) * 0.5).normalize();
    // o globo balança
    balanco.vx += (dx || (Math.random() * 2 - 1)) * 0.5 * forca;
    balanco.vz += (Math.random() * 2 - 1) * 0.35 * forca;
    for (var i = 0; i < N; i++) {
      var f = forca * (0.5 + Math.random() * 0.8);
      if (neve.parado[i] && Math.random() < 0.35 + forca * 0.45) {
        neve.parado[i] = 0;
        neve.vel[i * 3] += agua.empurra.x * f * 0.8 + (Math.random() - 0.5) * 1.2 * f;
        neve.vel[i * 3 + 1] += (1.0 + Math.random() * 2.2) * f;
        neve.vel[i * 3 + 2] += agua.empurra.z * f * 0.8 + (Math.random() - 0.5) * 1.2 * f;
      } else if (!neve.parado[i]) {
        neve.vel[i * 3] += (Math.random() - 0.5) * 1.4 * f;
        neve.vel[i * 3 + 1] += (Math.random() - 0.25) * 1.6 * f;
        neve.vel[i * 3 + 2] += (Math.random() - 0.5) * 1.4 * f;
      }
    }
  }
  var Rin = 0.93;
  function passoNeve(dt, giroCena) {
    agua.t += dt;
    agua.forca *= Math.exp(-dt / 2.6);
    var A = agua.forca, t = agua.t, P = neve.pos, V = neve.vel;
    var arrasto = 1 - Math.exp(-dt * 1.6);
    for (var i = 0; i < N; i++) {
      var k = i * 3;
      if (neve.parado[i]) continue;
      var x = P[k], y = P[k + 1], z = P[k + 2], gl = i >= NN;
      // a correnteza: um redemoinho em volta do eixo de cima + uma mexida
      var wx = -z * agua.giro * A * 0.9 + Math.sin(y * 4.1 + t * 1.3 + i * 0.01) * A * 0.25;
      var wz = x * agua.giro * A * 0.9 + Math.cos(x * 3.7 - t * 1.1) * A * 0.25;
      // a água mexida segura a neve no meio por um tempo (cada floco num ritmo)
      var wy = Math.sin(x * 3.3 + z * 2.9 + t * 0.9 + i * 0.37) * A * 0.45 + A * 0.25 * (0.2 - y);
      // a caixinha girando arrasta a água bem de leve
      wx += -z * giroCena * 0.25; wz += x * giroCena * 0.25;
      var cai = gl ? -0.085 : -0.045 - neve.dados[i * 4] * 1.2;
      // um balancinho de folha caindo
      var ba = Math.sin(t * (0.8 + (i % 7) * 0.1) + i) * 0.02;
      V[k] += (wx + ba - V[k]) * arrasto;
      V[k + 1] += (wy + cai - V[k + 1]) * arrasto;
      V[k + 2] += (wz - V[k + 2]) * arrasto;
      x += V[k] * dt; y += V[k + 1] * dt; z += V[k + 2] * dt;
      // o vidro
      var d2 = x * x + y * y + z * z;
      if (d2 > Rin * Rin) {
        var d = Math.sqrt(d2), nx = x / d, ny = y / d, nz = z / d;
        x = nx * Rin; y = ny * Rin; z = nz * Rin;
        var vn = V[k] * nx + V[k + 1] * ny + V[k + 2] * nz;
        if (vn > 0) { V[k] -= vn * nx * 1.5; V[k + 1] -= vn * ny * 1.5; V[k + 2] -= vn * nz * 1.5; }
      }
      // o chão: assenta
      var ch = chaoY(x, z) + 0.006;
      if (y < ch) {
        y = ch + Math.random() * 0.004;
        if (A < 0.25) { neve.parado[i] = 1; V[k] = V[k + 1] = V[k + 2] = 0; }
        else V[k + 1] = Math.abs(V[k + 1]) * 0.3;
      }
      P[k] = x; P[k + 1] = y; P[k + 2] = z;
    }
    neve.attr.needsUpdate = true;
    // os flocos que pousam vão encolhendo devagar
    var Pz = neve.pousado, ap = 1 - Math.exp(-dt * 2.5), mudou = false;
    for (i = 0; i < N; i++) {
      var alvoP = neve.parado[i];
      if (Pz[i] !== alvoP) { Pz[i] += (alvoP - Pz[i]) * ap; if (Math.abs(alvoP - Pz[i]) < 0.01) Pz[i] = alvoP; mudou = true; }
    }
    if (mudou) neve.attrPou.needsUpdate = true;
  }
  function quantosNoAr() { var n = 0; for (var i = 0; i < N; i++) if (!neve.parado[i]) n++; return n; }

  /* ---------- o vidro ---------- */
  var vidroU = { uEnv: F.U.uEnv, uForca: { value: 1 }, uLado: { value: 1 }, uLuzDentro: { value: new THREE.Color(0.5, 0.35, 0.3) } };
  function matVidro(lado) {
    return new THREE.ShaderMaterial({
      uniforms: { uEnv: F.U.uEnv, uForca: vidroU.uForca, uLado: { value: lado }, uLuzDentro: vidroU.uLuzDentro },
      vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: [
        'uniform sampler2D uEnv; uniform float uForca; uniform float uLado; uniform vec3 uLuzDentro;',
        'varying vec3 vW; varying vec3 vN;',
        'vec2 eq(vec3 d){ return vec2(atan(d.z, d.x) * 0.15915 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31831 + 0.5); }',
        'void main(){',
        '  vec3 n = normalize(vN) * uLado; vec3 v = normalize(cameraPosition - vW);',
        '  float c = clamp(dot(n, v), 0.0, 1.0);',
        '  float fr = 0.03 + 0.97 * pow(1.0 - c, 5.0);',
        '  vec3 r = reflect(-v, n);',
        '  vec3 env = texture2D(uEnv, eq(r)).rgb;',
        // os brilhos fortes (a lâmpada e a janela) viram pontos de luz nítidos no vidro
        '  vec3 L1 = normalize(vec3(0.55, 0.55, 0.62)); vec3 L2 = normalize(vec3(-0.7, 0.45, -0.55));',
        '  float esp = pow(max(dot(r, L1), 0.0), 900.0) * 6.0 + pow(max(dot(r, L1), 0.0), 60.0) * 0.25;',
        '  esp += pow(max(dot(r, L2), 0.0), 500.0) * 1.6;',
        '  float borda = pow(1.0 - c, 2.2);',
        '  vec3 col = env * (0.18 + 1.9 * fr) + vec3(1.0, 0.96, 0.98) * esp + uLuzDentro * borda * 0.25;',
        '  float a = clamp(fr * 1.1 + 0.035 + borda * 0.22, 0.0, 0.92);',
        '  gl_FragColor = vec4(col * uForca, a);',
        '}'
      ].join('\n'),
      transparent: true, depthWrite: false, side: lado > 0 ? THREE.FrontSide : THREE.BackSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
    });
  }
  var esf = new THREE.SphereGeometry(G.R, 72, 54);
  var vidroAtras = new THREE.Mesh(esf, matVidro(-1)); vidroAtras.position.copy(C); vidroAtras.renderOrder = 1;
  var vidroFrente = new THREE.Mesh(esf, matVidro(1)); vidroFrente.position.copy(C); vidroFrente.renderOrder = 10;
  vidroAtras.material.uniforms.uForca = { value: 0.45 };
  grupo.add(vidroAtras); grupo.add(vidroFrente);

  /* ---------- balanço e caixinha ---------- */
  var balanco = { x: 0, z: 0, vx: 0, vz: 0 };
  var corda = 0, chaveAng = 0, giroCena = 0, angCena = 0;
  var _v = new THREE.Vector3();
  function atualizar(dt, tocando) {
    // mola: o globo balança e volta pro lugar
    var k = 70, amort = 7;
    balanco.vx += (-k * balanco.x - amort * balanco.vx) * dt; balanco.vz += (-k * balanco.z - amort * balanco.vz) * dt;
    balanco.x += balanco.vx * dt; balanco.z += balanco.vz * dt;
    pivo.rotation.set(balanco.z * 0.06, 0, -balanco.x * 0.06);
    // a caixinha: a cena de dentro gira devagar e a chavinha também
    giroCena += ((tocando ? 0.16 : 0) - giroCena) * Math.min(1, dt * 1.2);
    angCena += giroCena * dt; dentro.rotation.y = angCena;
    if (corda > 0) { chaveAng += corda * dt * 9; corda = Math.max(0, corda - dt * 1.6); }
    if (tocando) chaveAng -= dt * 0.9;
    chave.rotation.z = chaveAng;
    passoNeve(Math.min(dt, 0.05), giroCena);
    // as luzes de dentro vão com a cena quando ela gira (o shader usa posição no mundo)
    dentro.updateMatrixWorld();
    for (var i = 0; i < 3; i++) {
      var L = luzLocal[i]; _v.set(L[0], L[1], L[2]).applyMatrix4(dentro.matrixWorld);
      ambD.uLp.value[i].copy(_v);
    }
  }
  pivo.updateMatrixWorld(true);
  var luzLocal = [0, 1, 2].map(function (i) { var p = ambD.uLp.value[i]; return [p.x, p.y, p.z]; });
  // a luz de fora (o abajur), fixa no mundo
  ambD.luz(3, 2.6, 3.2, 3.0, 0.75, 0.62, 0.58, 0.02);

  return {
    grupo: pivo, ambDentro: ambD, neve: neve, agua: agua, vidro: [vidroAtras, vidroFrente], chave: chave,
    sacudir: sacudir, atualizar: atualizar, quantosNoAr: quantosNoAr,
    darCorda: function () { corda = 1.6; },
    // o globo na tela (pra saber se tocaram nele)
    esfera: new THREE.Sphere(C.clone(), G.R)
  };
};
