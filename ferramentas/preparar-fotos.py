# Copia pra fotos/ e videos/ só o que aparece no textos.js e refaz o fotos.js.
#   python ferramentas/preparar-fotos.py
# Os nomes (f032, v21...) vêm do ferramentas/origem.json, que diz de qual arquivo
# da pasta "fotos 2" cada um saiu.
import json, os, re, shutil
from PIL import Image, ImageOps

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(AQUI)
ORIGEM = json.load(open(os.path.join(AQUI, 'origem.json'), encoding='utf-8'))
PASTA = os.path.join(os.path.dirname(SITE), 'fotos 2')
# fotos que vieram de lado: quantos graus girar no sentido do relógio (90, 180 ou 270)
GIRAR = {'f211': 90, 'f213': 90}

texto = open(os.path.join(SITE, 'textos.js'), encoding='utf-8').read()
usados = sorted(set(re.findall(r"'([fv]\d{3})'", texto)))
os.makedirs(os.path.join(SITE, 'fotos'), exist_ok=True)
os.makedirs(os.path.join(SITE, 'videos'), exist_ok=True)

midia = {}
for nome in usados:
    if nome not in ORIGEM:
        print('não existe no origem.json:', nome); continue
    org = os.path.join(PASTA, ORIGEM[nome])
    if nome[0] == 'f':
        dest = os.path.join(SITE, 'fotos', nome + '.jpg')
        if not os.path.exists(dest) or (nome in GIRAR and os.path.exists(org)):
            if not os.path.exists(org): print('falta o original:', ORIGEM[nome]); continue
            im = ImageOps.exif_transpose(Image.open(org)).convert('RGB')
            if nome in GIRAR: im = im.rotate(-GIRAR[nome], expand=True)
            im.thumbnail((1200, 1200), Image.LANCZOS)
            im.save(dest, quality=80, optimize=True, progressive=True)
        im = Image.open(dest)
        midia[nome] = {'w': im.width, 'h': im.height}
    else:
        dest = os.path.join(SITE, 'videos', nome + '.mp4')
        if not os.path.exists(dest):
            if not os.path.exists(org): print('falta o original:', ORIGEM[nome]); continue
            shutil.copyfile(org, dest)
        midia[nome] = {'video': True}

# apaga o que não é mais usado
for pasta, ext in (('fotos', '.jpg'), ('videos', '.mp4')):
    for f in os.listdir(os.path.join(SITE, pasta)):
        if f.endswith(ext) and f[:-len(ext)] not in midia:
            os.remove(os.path.join(SITE, pasta, f)); print('apagado (não usado):', f)

with open(os.path.join(SITE, 'fotos.js'), 'w', encoding='utf-8') as s:
    s.write('/* gerado por ferramentas/preparar-fotos.py: não edite na mão */\n')
    s.write('window.MIDIA = ' + json.dumps(midia, separators=(',', ':')) + ';\n')
n = sum(1 for m in midia.values() if 'w' in m)
print(n, 'fotos e', len(midia) - n, 'vídeos')
