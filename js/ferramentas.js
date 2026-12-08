/* =====================================================================
   ferramentas.js: o que o globo precisa a mais do que o base.js do filme.
   - Construtor.geo: junta qualquer geometria pronta (esfera, cone, toro...)
   - matBrilho: a luz falsa do base.js + o reflexo do quarto (vidro, louça, ouro)
   - o "quarto" refletido (F.U.uEnv): um desenho borrado das luzes em volta
   ===================================================================== */

// junta uma geometria pronta do three, já posicionada pela matriz m, com uma cor
F.Construtor.prototype.geo = function (g, m, cor) {
  var gg = g.index ? g.toNonIndexed() : g.clone();
  if (m) gg.applyMatrix4(m);
  var p = gg.attributes.position.array, n = gg.attributes.normal.array;
  for (var i = 0; i < p.length; i += 3) {
    this.p.push(p[i], p[i + 1], p[i + 2]); this.n.push(n[i], n[i + 1], n[i + 2]); this.c.push(cor[0], cor[1], cor[2]);
  }
  gg.dispose();
  return this;
};
// esfera (ou elipse) na posição x,y,z
F.Construtor.prototype.esfera = function (x, y, z, r, cor, op) {
  op = op || {};
  var g = new THREE.SphereGeometry(r, op.seg || 14, op.segV || 10, 0, Math.PI * 2, 0, op.meia ? Math.PI / 2 : Math.PI);
  var m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(op.rx || 0, op.ry || 0, op.rz || 0)),
    new THREE.Vector3(op.sx || 1, op.sy || 1, op.sz || 1));
  this.geo(g, m, cor); g.dispose();
  return this;
};
// cilindro entre dois pontos (braço, poste torto)
F.Construtor.prototype.haste = function (a, b, r0, r1, cor, lados) {
  var A = new THREE.Vector3().fromArray(a), B = new THREE.Vector3().fromArray(b);
  var d = B.clone().sub(A), L = d.length();
  var g = new THREE.CylinderGeometry(r1, r0, L, lados || 8, 1, false);
  var q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  var m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
  this.geo(g, m, cor); g.dispose();
  return this;
};

/* o desenho do quarto em volta, pra refletir no vidro, nas bolas e na louça.
   É um panorama (equirretangular) borrado: luzinhas quentes, a janela fria e a árvore. */
F.U.uEnv = { value: null };
F.desenharQuarto = function () {
  var W = 512, H = 256, c = F.canvas(W, H), x = c.getContext('2d');
  var g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a0c18'); g.addColorStop(0.45, '#2a1222'); g.addColorStop(0.55, '#3a1a2a'); g.addColorStop(1, '#120810');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // u = ângulo em volta (atan(z,x)), v = altura. A janela fica atrás do globo (z negativo)
  function mancha(u, v, r, cor, a) {
    var gg = x.createRadialGradient(u * W, (1 - v) * H, 0, u * W, (1 - v) * H, r);
    gg.addColorStop(0, cor.replace('A', a)); gg.addColorStop(1, cor.replace('A', 0));
    x.fillStyle = gg; x.fillRect(u * W - r, (1 - v) * H - r, r * 2, r * 2);
  }
  // a janela (fria, lilás-azulada), atrás e um pouco à esquerda
  x.save(); x.filter = 'blur(3px)';
  x.fillStyle = 'rgba(150,150,215,0.85)'; x.fillRect(W * 0.20, H * 0.20, W * 0.09, H * 0.26);
  x.fillStyle = 'rgba(30,20,40,0.9)'; x.fillRect(W * 0.243, H * 0.20, W * 0.006, H * 0.26); x.fillRect(W * 0.20, H * 0.32, W * 0.09, H * 0.012);
  x.restore();
  mancha(0.245, 0.67, 60, 'rgba(140,140,220,A)', 0.35);
  // a árvore rosa com luzinhas (atrás à direita)
  mancha(0.36, 0.55, 70, 'rgba(255,150,190,A)', 0.45);
  // o varal de luzinhas, dando a volta no quarto
  // (poucas e macias: no vidro elas viram um anel de pontinhos, e pontinho demais fica serrilhado)
  var s = F.sorteio(7);
  for (var i = 0; i < 26; i++) {
    var u = (i + s() * 0.4) / 26, v = 0.75 + 0.02 * Math.sin(u * Math.PI * 6);
    mancha(u, v, 8 + s() * 4, s() < 0.3 ? 'rgba(255,160,200,A)' : 'rgba(255,214,160,A)', 0.45);
  }
  // uma luz quente forte (o abajur) à frente e à direita: é ela que faz o brilho principal no vidro
  mancha(0.62, 0.62, 26, 'rgba(255,236,215,A)', 1.0);
  mancha(0.62, 0.62, 80, 'rgba(255,190,170,A)', 0.35);
  // o teto um pouco mais claro e o chão escuro
  mancha(0.5, 1.0, 260, 'rgba(90,50,80,A)', 0.35);
  var t = F.texturaCanvas(c, { semMip: true });
  t.wrapS = THREE.RepeatWrapping;
  return t;
};

/* material com luz falsa + reflexo do quarto. Usa a mesma luz do base.js (até 4 pontos por ambiente)
   op: { amb, reflexo: 0..1 (quanto reflete), metal: 0..1 (ouro: o reflexo pega a cor), brilho: 0..1,
         mapa: textura com alfa (letras), transparente: bool } */
F.matBrilho = function (op) {
  var a = op.amb;
  var u = {
    uAmb: a.uAmb, uAmbBaixo: a.uAmbBaixo, uLp: a.uLp, uLc: a.uLc, uLk: a.uLk,
    uNevoa: F.U.uNevoa, uNevoaD: F.U.uNevoaD, uEnv: F.U.uEnv,
    uReflexo: { value: op.reflexo === undefined ? 0.4 : op.reflexo }, uMetal: { value: op.metal || 0 },
    uBrilho: { value: op.brilho === undefined ? 0.6 : op.brilho }, uMapa: { value: op.mapa || null }
  };
  var def = {};
  if (op.mapa) def.MAPA = 1;
  return new THREE.ShaderMaterial({
    uniforms: u, defines: def,
    vertexShader: [
      'attribute vec3 cor; varying vec3 vW; varying vec3 vN; varying vec3 vCor; varying float vProf; varying vec2 vUv;',
      'void main(){',
      '  vec4 pl = vec4(position, 1.0); vec3 nl = normal;',
      '  #ifdef USE_INSTANCING',
      '    pl = instanceMatrix * pl; nl = mat3(instanceMatrix) * nl;',
      '  #endif',
      '  vec4 wp = modelMatrix * pl; vW = wp.xyz; vN = mat3(modelMatrix) * nl; vCor = cor; vUv = uv;',
      '  vec4 mv = viewMatrix * wp; vProf = -mv.z; gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uAmb; uniform vec3 uAmbBaixo; uniform vec3 uLp[4]; uniform vec3 uLc[4]; uniform float uLk[4];',
      'uniform vec3 uNevoa; uniform float uNevoaD; uniform sampler2D uEnv; uniform float uReflexo; uniform float uMetal; uniform float uBrilho;',
      '#ifdef MAPA', 'uniform sampler2D uMapa;', '#endif',
      'varying vec3 vW; varying vec3 vN; varying vec3 vCor; varying float vProf; varying vec2 vUv;',
      'vec2 eq(vec3 d){ return vec2(atan(d.z, d.x) * 0.15915 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31831 + 0.5); }',
      'void main(){',
      '  vec3 n = normalize(vN); vec3 ver = normalize(cameraPosition - vW);',
      '  vec3 base = vCor; float alfa = 1.0;',
      '  #ifdef MAPA',
      '    vec4 m = texture2D(uMapa, vUv); base = m.rgb; alfa = m.a;',
      '  #endif',
      '  vec3 luz = mix(uAmbBaixo, uAmb, n.y * 0.5 + 0.5), esp = vec3(0.0);',
      '  for (int i = 0; i < 4; i++){',
      '    vec3 d = uLp[i] - vW; float d2 = dot(d, d); vec3 dn = d * inversesqrt(d2 + 0.0001);',
      '    float at = 1.0 / (1.0 + uLk[i] * d2);',
      '    luz += uLc[i] * (max(dot(n, dn) * 0.8 + 0.2, 0.0) * at);',
      '    vec3 h = normalize(dn + ver);',
      '    esp += uLc[i] * (pow(max(dot(n, h), 0.0), 60.0) * at);',
      '  }',
      '  float fr = pow(1.0 - max(dot(n, ver), 0.0), 4.0);',
      '  vec3 env = texture2D(uEnv, eq(reflect(-ver, n))).rgb;',
      '  vec3 refl = env * mix(vec3(0.25 + 0.75 * fr), base * 1.6, uMetal) * uReflexo;',
      '  vec3 col = base * luz * (1.0 - uMetal * 0.7) + refl * 2.2 + esp * uBrilho * mix(vec3(1.0), base, uMetal);',
      '  col = mix(col, uNevoa, 1.0 - exp(-uNevoaD * vProf));',
      '  gl_FragColor = vec4(col, alfa);',
      '}'
    ].join('\n'),
    transparent: !!op.transparente, depthWrite: !op.transparente,
    polygonOffset: !!op.transparente, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  });
};

/* manchas de luz desfocadas (bokeh): as luzinhas do fundo, fora de foco */
F.bokeh = function (lista) {
  var n = lista.length;
  var g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  var centro = new Float32Array(n * 3), dados = new Float32Array(n * 2), cor = new Float32Array(n * 3);
  lista.forEach(function (L, i) {
    centro.set([L.x, L.y, L.z], i * 3); dados.set([L.tam, L.fase || 0], i * 2); cor.set(L.cor, i * 3);
  });
  g.setAttribute('centro', new THREE.InstancedBufferAttribute(centro, 3));
  g.setAttribute('dados', new THREE.InstancedBufferAttribute(dados, 2));
  g.setAttribute('cor', new THREE.InstancedBufferAttribute(cor, 3));
  g.instanceCount = n;
  var m = new THREE.ShaderMaterial({
    uniforms: { uTempo: F.U.uTempo, uForca: { value: 1 } },
    vertexShader: [
      'attribute vec3 centro; attribute vec2 dados; attribute vec3 cor; uniform float uTempo; uniform float uForca;',
      'varying vec2 vUv; varying vec3 vCor;',
      'void main(){',
      '  vUv = position.xy;',
      '  float b = 0.72 + 0.28 * sin(uTempo * (0.5 + fract(dados.y * 7.1)) + dados.y * 31.0);',
      '  vCor = cor * b * uForca;',
      '  vec4 mv = modelViewMatrix * vec4(centro, 1.0); mv.xy += position.xy * dados.x;',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec2 vUv; varying vec3 vCor;',
      'void main(){',
      '  float d = length(vUv);',
      '  float disco = 1.0 - smoothstep(0.82, 1.0, d);',
      '  float borda = smoothstep(0.55, 0.92, d) * disco;',
      '  gl_FragColor = vec4(vCor * (disco * 0.75 + borda * 0.35), 1.0);',
      '}'
    ].join('\n'),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  });
  var malha = new THREE.Mesh(g, m);
  malha.frustumCulled = false;
  return malha;
};
