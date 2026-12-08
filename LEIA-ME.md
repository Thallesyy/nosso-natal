# o nosso primeiro Natal (o globo de neve)

Site 3D de presente pra Nicolly, pro **primeiro Natal do namoro (25/12/2026)**. É um globo de neve
de verdade em cima de uma mesa rosa, num quarto à noite: a janela com neve caindo lá fora, a árvore
rosa e as luzinhas atrás, tudo fora de foco como numa foto de perto.

Dentro do globo: uma casinha rosa, a árvore de Natal com luzinhas, um poste de luz e **os dois
bonequinhos de mãos dadas** (ela de casaco rosa e gorro creme, ele de casaco escuro e cachecol rosa).
Na base de louça rosa tem uma plaquinha dourada ("o nosso primeiro Natal · Thales & Nicolly · 2026")
e, atrás, a chavinha da caixinha de música com cabo de coração.

## Como funciona

1. Ela abre o site e toca em **"abrir o presente"**. A câmera chega perto, o globo dá uma sacudida
   e a caixinha começa a tocar "Noite Feliz".
2. **Toca no globo** (ou sacode o celular, ou o botão "sacudir"): a neve e o glitter sobem e giram
   no globo inteiro e vão caindo devagar (uns 15 segundos).
3. Depois de cada sacudida forte, **uma lembrança sai do globo** numa polaroid, com legenda. Pode ser
   foto ou vídeo (o vídeo começa mudo; tem um botão de som no canto). Toca na polaroid pra guardar.
4. Depois de 8 lembranças, aparece **a cartinha**. Daí em diante ela fica num botão.
5. O botão **"todas as lembranças"** abre o álbum com todas (52: 47 fotos e 5 vídeos).
6. Arrastar o dedo gira em volta do globo; **dois dedos** chegam mais perto (pra ver os bonequinhos).

A frase de cima muda sozinha com a data do celular: "faltam 17 dias...", "hoje é véspera...",
"feliz Natal, meu amor" (no dia 25) e "o nosso primeiro Natal" (depois).

## Onde mexer

**Tudo que é texto está no `textos.js`** (são rascunhos meus, pode mudar à vontade):

| O quê | Onde no `textos.js` |
|---|---|
| Título, frases da data, plaquinha da base, dicas, nomes dos botões | `TEXTOS` |
| Depois de quantas lembranças a cartinha aparece | `CARTA_DEPOIS` |
| A cartinha (título, parágrafos, assinatura) | `CARTA` |
| As lembranças, na ordem em que saem do globo, com as legendas | `LEMBRANCAS` |
| A música (deixe `null` pra caixinha tocar "Noite Feliz"; ou ponha o caminho de um .mp3) | `MUSICA` |

Cada lembrança é `{ foto: 'f106', legenda: '...' }` ou `{ video: 'v031', legenda: '...' }`.
Pode tirar `legenda` (fica só a foto). `foco: 0.2` sobe o corte da foto (0 = topo, 1 = embaixo).

> **As legendas são chute meu pela cara da foto.** Não liguei nenhuma foto a uma data, pra não
> errar de novo (só a da aliança eu tenho certeza). Confere e troca o que não for assim.

**Depois de trocar, pôr ou tirar uma foto ou um vídeo, rode** (com o Python que tem o Pillow):

    python ferramentas/preparar-fotos.py

Ele lê o `textos.js`, copia pra `fotos/` e `videos/` só o que aparece lá (foto com o lado maior em
1200 px), apaga o que não é mais usado e refaz o `fotos.js`. Os nomes (`f106`, `v031`...) estão no
`ferramentas/origem.json`, que diz de qual arquivo da pasta `fotos 2` cada um saiu. Se uma foto
vier de lado, ponha o nome dela no `GIRAR` lá no começo do `preparar-fotos.py`.

**A caixinha de música** é feita na hora, nota por nota (não tem arquivo de música). A partitura
está no começo do `js/caixinha.js` (`NOITE_FELIZ`); cada compasso tem 3 tempos, e o próprio site
avisa no console se algum compasso não somar 3. "Noite Feliz" é de 1818 (domínio público).

## Os arquivos

- `index.html`: a página (abertura, toques, polaroid, cartinha, álbum, versão simples).
- `js/globo.js`: o globo (base, plaquinha, chavinha, a cena de dentro, a neve e o vidro).
- `js/sala.js`: o quarto em volta (parede, janela, árvore, luzinhas, mesa, bolinhas, presente).
- `js/caixinha.js`: a música. `js/ferramentas.js` e `js/base.js`: peças comuns do 3D.
- `textos.js`, `fotos.js` (gerado), `fotos/`, `videos/`, `ferramentas/`.

## Testar

No navegador do app (ou `python -m http.server 8110` aqui dentro) e abra `http://localhost:8110`.

- `?simples=1`: a versão sem 3D (a cartinha e todas as lembranças numa página). Ela também aparece
  sozinha se o celular não conseguir abrir o 3D ou se o 3D cair duas vezes.
- `?data=2026-12-25`: finge outra data (pra ver as frases do dia 24, 25 e depois).
- `?diag=1`: mostra quadros por segundo, se o sensor de movimento funcionou e o estado da música.
- `?teste=1`: modo de teste (não anda sozinho; use `window.__natal` no console). **Não deixe
  aberto assim**, parece que travou.

## O que não deu pra testar

Não testei num iPhone de verdade. As partes que mais precisam ser conferidas lá:

- **Sacudir o celular:** o iPhone pede permissão pro sensor de movimento no toque de "abrir o
  presente". Se ela negar, tocar no globo e o botão "sacudir" continuam funcionando.
- **A caixinha de música:** o som é feito no próprio celular. Confira se toca e se a melodia está
  certa de ouvido (eu não consigo ouvir).
- **Os vídeos dentro da polaroid** e o botão de som deles.
- O desempenho: aqui rodou com 22 chamadas de desenho e 37 mil triângulos; se ficar pesado, o site
  baixa a resolução sozinho.

**No ar:** https://nosso-natal-eight.vercel.app/ (Vercel) · **Repositório:** Thallesyy/nosso-natal
Pra publicar de novo depois de mudar algo: `vercel deploy --prod` aqui dentro.
