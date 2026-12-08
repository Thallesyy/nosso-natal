/* =====================================================================
   OS TEXTOS DO GLOBO: são rascunhos, pode mudar à vontade.
   Depois de trocar uma FOTO ou um VÍDEO aqui, rode:
       python ferramentas/preparar-fotos.py
   Os nomes (f032, v021...) estão no ferramentas/origem.json, que diz de qual
   arquivo da pasta "fotos 2" cada um saiu.
   ===================================================================== */

var TEXTOS = {
  titulo: 'o nosso primeiro Natal',
  sub: 'um globo de neve pra Nicolly',
  botao: 'abrir o presente',
  // a frase de cima muda sozinha com a data do celular
  faltam: 'faltam {n} dias pro nosso primeiro Natal',
  falta1: 'falta 1 dia pro nosso primeiro Natal',
  vespera: 'hoje é véspera do nosso primeiro Natal',
  natal: 'feliz Natal, meu amor',
  depois: 'o nosso primeiro Natal',
  // a plaquinha dourada na base do globo
  placa1: 'o nosso primeiro Natal',
  placa2: 'Thales & Nicolly · 2026',
  // dicas
  dicaSacudir: 'sacode o celular',
  dicaTocar: 'toca no globo pra sacudir',
  dicaGirar: 'arrasta pra girar, e com dois dedos chega mais perto',
  dicaFechar: 'toca pra guardar de volta',
  botaoSacudir: 'sacudir',
  botaoMusica: 'caixinha de música',
  botaoAlbum: 'todas as lembranças',
  botaoCarta: 'a cartinha',
  album: 'todas as nossas lembranças'
};

/* A cartinha aparece depois de tantas sacudidas (e fica num botão depois disso) */
var CARTA_DEPOIS = 8;
var CARTA = {
  titulo: 'Feliz Natal, meu amor',
  texto: [
    'Esse é o nosso primeiro Natal juntos, e eu queria te dar uma coisa que coubesse na palma da mão e, ao mesmo tempo, coubesse o nosso ano inteiro.',
    'Então eu fiz esse globo. Cada vez que você sacode, cai uma lembrança nossa. Tem dia bonito, tem dia bobo, tem foto tremida, e eu amo todas, porque em todas você está do meu lado.',
    'Obrigado por esse ano. Por cada abraço, cada risada e por me deixar te amar do meu jeito.',
    'Que esse seja o primeiro de muitos Natais.'
  ],
  assinatura: 'com todo o meu amor,\nThales'
};

/* As lembranças: cada sacudida traz a próxima.
   - foto ou video: o nome (f032, v021...)
   - legenda: o que aparece escrito embaixo (pode deixar sem)
   - foco: onde cortar a foto, de 0 (em cima) a 1 (embaixo). O padrão é 0.35 */
var LEMBRANCAS = [
  { foto: 'f106', legenda: 'um abraço seu resolve qualquer dia.' },
  { foto: 'f144', legenda: 'lembra do comecinho?' },
  { foto: 'f032', legenda: 'esse sorriso.' },
  { foto: 'f143' },
  { foto: 'f034', legenda: 'um beijo roubado.' },
  { foto: 'f132', legenda: 'o dia do filme do Michael.' },
  { video: 'v030', legenda: 'nós.' },
  { foto: 'f173', legenda: 'a nossa aliança.' },
  { foto: 'f177', legenda: 'brilha mais que qualquer pisca-pisca.' },
  { foto: 'f164', legenda: 'pertinho é o meu lugar favorito.' },
  { foto: 'f003', legenda: 'você.' },
  { foto: 'f213', legenda: 'a gente não é normal, e ainda bem.' },
  { foto: 'f211', legenda: 'rindo de nada, que é o melhor jeito.' },
  { video: 'v031' },
  { foto: 'f222', legenda: 'nós e o espelho: uma história de amor.' },
  { foto: 'f039' },
  { foto: 'f193', legenda: 'e todos os filmes depois daquele.' },
  { foto: 'f297', legenda: 'não existe um ângulo em que você não fique linda.' },
  { foto: 'f257', legenda: 'os nossos rolês.' },
  { foto: 'f163' },
  { foto: 'f259', legenda: 'eu fazendo graça pra você rir.' },
  { video: 'v044' },
  { foto: 'f405', legenda: 'domingo de sol com você.' },
  { foto: 'f408' },
  { foto: 'f029', legenda: 'linda em qualquer lugar.' },
  { foto: 'f100' },
  { foto: 'f454', legenda: 'até escovar os dentes fica divertido.' },
  { foto: 'f421', legenda: 'o sol, você e eu.' },
  { video: 'v010', legenda: 'esses filtros...' },
  { foto: 'f383', legenda: 'de óculos e tudo.' },
  { foto: 'f151' },
  { foto: 'f070' },
  { foto: 'f410', legenda: 'olha a gente.' },
  { foto: 'f192' },
  { foto: 'f030', legenda: 'e eu, o cara mais sortudo do mundo.' },
  { foto: 'f218' },
  { video: 'v021' },
  { foto: 'f412' },
  { foto: 'f180' },
  { foto: 'f429', legenda: 'palhaçada oficial.' },
  { foto: 'f393' },
  { foto: 'f214' },
  { foto: 'f239' },
  { foto: 'f416' },
  { foto: 'f377' },
  { foto: 'f077' },
  { foto: 'f423' },
  { video: 'v024' },
  { foto: 'f260' },
  { foto: 'f317' },
  { foto: 'f395' },
  { foto: 'f436' },
  { foto: 'f279' },
  { foto: 'f375' },
  { foto: 'f447' },
  { foto: 'f444', legenda: 'e agora, o nosso primeiro Natal.' },
  { foto: 'f442', legenda: 'o primeiro de muitos.' }
];

/* A música. null = a caixinha de música toca "Noite Feliz" (feita pelo próprio site).
   Pra usar uma música de verdade, ponha o arquivo em musicas/ e escreva o nome: 'musicas/xxx.mp3' */
var MUSICA = null;
