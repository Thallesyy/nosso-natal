/* =====================================================================
   sala.js: o quarto em volta do globo, todo fora de foco (como numa foto de perto):
   a parede, a janela com neve caindo lá fora, a árvore rosa e o varal de luzinhas.
   Na frente: a mesa rosa, as bolinhas de Natal e o presente.
   ===================================================================== */
F.sala = function (ctx) {
  var grupo = new THREE.Group(), amb = ctx.ambSala;

  /* ---------- a parede (um cilindro em volta, desenhado no shader) ---------- */
  var parede = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 20, 96, 1, true), new THREE.ShaderMaterial({
    uniforms: { uTempo: F.U.uTempo, uLuz: { value: 1 } },
    vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: [
      'uniform float uTempo; uniform float uLuz; varying vec3 vP;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      // diferença de ângulo dando a volta certa (atan vai de -pi a pi)
      'float ang(float a, float c){ return mod(a - c + 3.14159265, 6.2831853) - 3.14159265; }',
      // caixa macia: tudo aqui atrás está fora de foco
      'float caixa(vec2 d, vec2 m, vec2 b){ vec2 q = abs(d) - m; return (1.0 - smoothstep(-b.x, b.x, q.x)) * (1.0 - smoothstep(-b.y, b.y, q.y)); }',
      'void main(){',
      '  float th = atan(vP.x, vP.z); float y = vP.y;',  // a altura no mundo (a mesa está em 0)
      // a parede: rosa escuro, um pouco mais clara no meio
      '  vec3 c = mix(vec3(0.075, 0.03, 0.052), vec3(0.15, 0.064, 0.10), smoothstep(0.5, 6.0, y) * (1.0 - smoothstep(9.0, 15.0, y)));',
      // a janela (atrás do globo, um pouco à esquerda): céu da noite e neve caindo, bem desfocados
      '  float jx = ang(th, -3.04);',
      '  vec2 d = vec2(jx * 12.0, y - 5.0);',  // em unidades do mundo, no plano da parede
      '  float jan = caixa(d, vec2(1.5, 1.6), vec2(0.35, 0.35));',
      '  float jan2 = caixa(d, vec2(1.85, 1.95), vec2(0.5, 0.5));',
      '  vec3 ceu = mix(vec3(0.30, 0.20, 0.40), vec3(0.11, 0.09, 0.22), smoothstep(-1.5, 1.8, d.y));',
      '  float nv = 0.0;',
      '  for (int k = 0; k < 3; k++){',
      '    float e = 2.2 + float(k) * 1.1;',
      '    vec2 q = vec2(d.x * e, (d.y + uTempo * (0.55 + float(k) * 0.3)) * e);',
      '    vec2 cel = floor(q); vec2 f = fract(q) - 0.5;',
      '    vec2 o = vec2(h(cel), h(cel + 7.0)) - 0.5;',
      '    nv += (1.0 - smoothstep(0.05, 0.36, length(f - o * 0.5))) * step(0.5, h(cel + 3.0)) * (0.6 - float(k) * 0.15);',
      '  }',
      '  ceu += nv * vec3(0.30, 0.27, 0.36);',
      // as divisões da janela (desfocadas)
      '  float cruz = max(1.0 - smoothstep(0.03, 0.32, abs(d.x)), 1.0 - smoothstep(0.03, 0.32, abs(d.y - 0.35)));',
      '  ceu = mix(ceu, vec3(0.12, 0.05, 0.09), cruz * 0.7);',
      '  c = mix(c, vec3(0.20, 0.10, 0.15), jan2 * 0.8);',  // o batente
      '  c = mix(c, ceu, jan);',
      // a luz fria da janela espalhando na parede
      '  c += vec3(0.05, 0.045, 0.10) * (1.0 - smoothstep(0.0, 5.5, length(d * vec2(0.7, 1.0))));',
      // a árvore rosa (atrás, à direita): um triângulo macio
      '  float ax = ang(th, 2.98) * 12.0, ay = (y - 0.8) / 6.4;',
      '  float arv = (1.0 - smoothstep(-0.5, 0.6, abs(ax) - (1.0 - ay) * 1.9)) * smoothstep(-0.05, 0.08, ay) * (1.0 - smoothstep(0.9, 1.05, ay));',
      '  c = mix(c, vec3(0.40, 0.16, 0.27), arv * 0.85);',
      '  c += vec3(0.30, 0.12, 0.18) * (1.0 - smoothstep(0.0, 5.0, length(vec2(ax, (ay - 0.4) * 6.4)))) * 0.4;',
      // um abajur quente (à direita, na frente): só o brilho
      '  float lx = ang(th, 0.9) * 12.0;',
      '  c += vec3(0.5, 0.3, 0.2) * pow(max(0.0, 1.0 - length(vec2(lx, y - 5.0)) / 9.0), 2.5) * 0.45;',
      '  gl_FragColor = vec4(c * uLuz, 1.0);',
      '}'
    ].join('\n'),
    side: THREE.BackSide, depthWrite: false
  }));
  parede.position.y = 6; parede.renderOrder = -5;
  grupo.add(parede);

  /* ---------- as luzinhas fora de foco ---------- */
  var luzes = [], s = F.sorteio(21);
  // o varal: arcos pendurados dando a volta no quarto
  for (var i = 0; i < 150; i++) {
    var u = i / 150, th = u * Math.PI * 2, gancho = (u * 14) % 1;
    var y = 6.9 - Math.sin(gancho * Math.PI) * 0.9;
    var r = 11.4;
    luzes.push({ x: Math.sin(th) * r, y: y, z: Math.cos(th) * r, tam: 0.3 + s() * 0.22, cor: s() < 0.3 ? [0.6, 0.25, 0.4] : [0.62, 0.44, 0.26], fase: s() });
  }
  // as luzes da árvore rosa
  for (i = 0; i < 70; i++) {
    var ay = s() * 0.95, larg = (1 - ay) * 0.16, ax = 2.98 + (s() * 2 - 1) * larg;
    luzes.push({ x: Math.sin(ax) * 11.2, y: 0.8 + ay * 6.4, z: Math.cos(ax) * 11.2, tam: 0.22 + s() * 0.2, cor: s() < 0.5 ? [0.65, 0.42, 0.28] : [0.6, 0.28, 0.42], fase: s() });
  }
  // umas manchas grandes bem desfocadas (luzes de perto, fora de foco)
  for (i = 0; i < 16; i++) {
    var a = s() * Math.PI * 2, rr = 6 + s() * 3;
    luzes.push({ x: Math.sin(a) * rr, y: 2.2 + s() * 4, z: Math.cos(a) * rr, tam: 0.6 + s() * 0.7, cor: s() < 0.4 ? [0.16, 0.06, 0.1] : [0.17, 0.11, 0.06], fase: s() });
  }
  var bokeh = F.bokeh(luzes); bokeh.renderOrder = -4;
  grupo.add(bokeh);

  /* ---------- a mesa ---------- */
  var pad = F.padrao(256, function (x, t) {
    // veios de madeira laqueada (bem suaves)
    var sr = F.sorteio(9);
    for (var k = 0; k < 60; k++) {
      var yy = sr() * t; x.strokeStyle = 'rgba(' + (sr() < 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.04 + sr() * 0.06) + ')';
      x.lineWidth = 1 + sr() * 3; x.beginPath(); x.moveTo(0, yy);
      for (var xx = 0; xx <= t; xx += 16) x.lineTo(xx, yy + Math.sin(xx * 0.03 + k) * 3);
      x.stroke();
    }
  });
  var cbM = new F.Construtor();
  var disco = new THREE.CircleGeometry(7, 64);
  cbM.geo(disco, new THREE.Matrix4().makeRotationX(-Math.PI / 2), [0.66, 0.36, 0.46]); disco.dispose();
  var mesa = cbM.malha(F.matBrilho({ amb: amb, reflexo: 0.5, brilho: 0.5 }));
  grupo.add(mesa);

  // a sombra macia embaixo do globo e o brilho dele refletido na mesa
  var sombras = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'varying vec2 vUv;',
      'void main(){',
      '  float d = length(vUv - 0.5) * 2.0;',
      '  float a = (1.0 - smoothstep(0.30, 0.42, d)) * 0.55 + (1.0 - smoothstep(0.3, 1.0, d)) * 0.35;',
      '  gl_FragColor = vec4(0.0, 0.0, 0.0, a);',
      '}'
    ].join('\n'),
    transparent: true, depthWrite: false
  }));
  sombras.rotation.x = -Math.PI / 2; sombras.position.y = 0.002; sombras.scale.set(5.6, 5.6, 1); sombras.renderOrder = -1;
  grupo.add(sombras);
  var reflexo = new F.Brilhos();
  reflexo.quad(0, 0.004, 1.3, 1.1, 0, 0, 0, 0, 0.7, [0.22, 0.14, 0.13], 0);
  var mReflexo = reflexo.malha(); mReflexo.renderOrder = -1;
  grupo.add(mReflexo);

  /* ---------- bolinhas de Natal e o presente ---------- */
  var cbB = new F.Construtor(), cbOuroP = new F.Construtor();
  function bola(x, z, r, cor) {
    cbB.esfera(x, r, z, r, cor, { seg: 32, segV: 22 });
    cbOuroP.cilindro(x, r * 1.9, r * 2.12, z, r * 0.22, r * 0.2, 12, [0.86, 0.64, 0.36]);
    var tor = new THREE.TorusGeometry(r * 0.09, r * 0.025, 6, 12);
    cbOuroP.geo(tor, new THREE.Matrix4().makeTranslation(x, r * 2.2, z), [0.86, 0.64, 0.36]); tor.dispose();
  }
  bola(-1.65, 0.55, 0.27, [0.93, 0.45, 0.62]);
  bola(-1.2, 1.15, 0.17, [0.96, 0.9, 0.86]);
  bola(1.6, 1.0, 0.15, [0.86, 0.64, 0.36]);
  bola(-2.3, -0.6, 0.22, [0.98, 0.72, 0.8]);
  grupo.add(cbB.malha(F.matBrilho({ amb: amb, reflexo: 1.0, brilho: 1.3 })));
  grupo.add(cbOuroP.malha(F.matBrilho({ amb: amb, reflexo: 0.9, metal: 1, brilho: 1.2 })));

  // o presente (rosa com fita creme), à direita e atrás
  (function () {
    var cb = new F.Construtor(), cbF = new F.Construtor();
    var px = 1.75, pz = -0.55, w = 0.32, h = 0.42, d = 0.28;
    cb.caixa(-w, 0, -d, w, h, d, [0.95, 0.66, 0.76]);
    cb.caixa(-w - 0.015, h - 0.07, -d - 0.015, w + 0.015, h + 0.01, d + 0.015, [0.95, 0.66, 0.76]);
    cbF.caixa(-0.05, 0, -d - 0.02, 0.05, h + 0.02, d + 0.02, [0.98, 0.92, 0.86]);
    cbF.caixa(-w - 0.02, 0, -0.05, w + 0.02, h + 0.02, 0.05, [0.98, 0.92, 0.86]);
    [-1, 1].forEach(function (lado) {
      var tg = new THREE.TorusGeometry(0.085, 0.028, 8, 20);
      var m = new THREE.Matrix4().compose(new THREE.Vector3(lado * 0.08, h + 0.07, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, lado * 0.5)), new THREE.Vector3(1, 0.75, 0.6));
      cbF.geo(tg, m, [0.98, 0.92, 0.86]); tg.dispose();
    });
    var gp = new THREE.Group();
    gp.add(cb.malha(F.matBrilho({ amb: amb, reflexo: 0.25, brilho: 0.4 })));
    gp.add(cbF.malha(F.matBrilho({ amb: amb, reflexo: 0.35, brilho: 0.8 })));
    gp.position.set(px, 0, pz); gp.rotation.y = -0.5;
    grupo.add(gp);
  })();

  // purpurina dourada espalhada na mesa
  var pur = [], s2 = F.sorteio(4);
  for (i = 0; i < 90; i++) {
    var a2 = s2() * Math.PI * 2, r2 = 1.25 + Math.pow(s2(), 0.7) * 2.6;
    pur.push({ x: Math.cos(a2) * r2, y: 0.01, z: Math.sin(a2) * r2, tam: 0.03 + s2() * 0.03, cor: s2() < 0.5 ? [0.9, 0.7, 0.4] : [0.95, 0.55, 0.7], fase: s2(), pisca: 1 });
  }
  var purpurina = F.lampadas(pur, { modo: 1, vel: 0.5 }); purpurina.renderOrder = 0;
  grupo.add(purpurina);

  // as luzes da sala: o abajur quente (frente-direita), a janela fria (atrás-esquerda), o brilho do globo
  amb.uAmb.value.setRGB(0.20, 0.13, 0.17); amb.uAmbBaixo.value.setRGB(0.06, 0.03, 0.05);
  amb.luz(0, 3.2, 3.6, 3.4, 1.15, 0.86, 0.72, 0.03);
  amb.luz(1, -3.0, 3.0, -4.0, 0.42, 0.42, 0.7, 0.03);
  amb.luz(2, 0, 1.3, 0.4, 0.35, 0.26, 0.22, 0.6);
  amb.luz(3, -3.5, 1.5, 2.5, 0.25, 0.12, 0.2, 0.05);

  return {
    grupo: grupo, parede: parede, bokeh: bokeh,
    luz: function (v) { parede.material.uniforms.uLuz.value = v; bokeh.material.uniforms.uForca.value = v; purpurina.material.uniforms.uForca.value = v; }
  };
};
