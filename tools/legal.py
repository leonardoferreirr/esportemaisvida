"""Gera regulamento.html, privacidade.html e 404.html no visual novo, com o texto original intacto."""
import re, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
idx = (raiz/'site/index.html').read_text(encoding='utf-8')
sprite_ids = ['i-wa','i-email','i-insta','i-seta']
simbolos = '\n    '.join(re.search(r'<symbol id="%s".*?</symbol>' % s, idx, re.S).group(0) for s in sprite_ids)
rodape = idx[idx.index('<footer class="rodape escuro">'):idx.index('</footer>')+9]
assert 'regulamento' in rodape
WA = 'https://wa.me/5531989388483?text=Ol%C3%A1!%20Quero%20conhecer%20o%20Esporte%2BVida.%20%23site'

def pagina(titulo, desc, caminho, miolo, indexar=True):
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titulo}</title>
<meta name="description" content="{desc}">
{'<link rel="canonical" href="https://esportemaisvida.com.br' + caminho + '">' if indexar else '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#0B2027">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/poppins-600.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="/assets/css/site.css?v=4">
<script src="/assets/js/site.js?v=4" defer></script>
</head>
<body class="pagina-texto">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    {simbolos}
  </defs>
</svg>

<header class="topo topo--fixo" data-topo>
  <div class="topo__barra">
    <a class="topo__logo" href="/" aria-label="Esporte+Vida Benefícios, ir ao início">
      <img src="/assets/img/logo-claro.svg" alt="" width="158" height="40">
    </a>
    <nav class="topo__nav" aria-label="Principal">
      <a href="/#como-funciona">Como funciona</a>
      <a href="/#beneficios">Benefícios</a>
      <a href="/#planos">Planos</a>
      <a href="/#duvidas">Dúvidas</a>
    </nav>
    <a class="btn btn--ouro btn--p" href="{WA}" target="_blank" rel="noopener noreferrer">
      <svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg><span>Assinar</span>
    </a>
  </div>
</header>

<main id="conteudo">
{miolo}
</main>

{rodape}
</body>
</html>
'''

for nome in ['regulamento', 'privacidade']:
    h = (raiz/f'_origem/{nome}.html').read_text(encoding='utf-8')
    titulo = re.search(r'<title>(.*?)</title>', h).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)"', h).group(1)
    a = h[h.index('<article'):h.index('</article>')+10]
    a = re.sub(r'\s+class="[^"]*"', '', a).replace('<!-- -->', '')
    h1 = re.search(r'<h1>(.*?)</h1>', a).group(1)
    versao = re.search(r'</h1><p>(.*?)</p>', a).group(1)
    corpo = a[a.index('</h1><p>' + versao + '</p>') + len('</h1><p>' + versao + '</p>'):a.rindex('</article>')]
    corpo = corpo.replace('<nav aria-label="Nesta página"><p>Nesta página</p>', '<nav class="indice" aria-label="Nesta página"><p class="indice__titulo">Nesta página</p>')
    texto_orig = re.sub(r'<[^>]+>', ' ', a); texto_novo = re.sub(r'<[^>]+>', ' ', h1 + ' ' + versao + ' ' + corpo)
    assert ' '.join(texto_orig.split()) == ' '.join(texto_novo.split()), nome
    miolo = f'''<section class="texto-topo escuro">
  <div class="caixa">
    <h1>{h1}</h1>
    <p class="texto-topo__versao">{versao}</p>
  </div>
</section>
<div class="texto-corpo creme">
  <div class="caixa">
    <article class="legal">{corpo}</article>
  </div>
</div>'''
    (raiz/f'site/{nome}.html').write_text(pagina(titulo, desc, '/' + nome, miolo), encoding='utf-8')
    print(nome, 'ok', len(corpo))

miolo404 = f'''<section class="texto-topo texto-topo--404 escuro">
  <div class="caixa">
    <p class="texto-topo__codigo">404</p>
    <h1>Essa página não existe.</h1>
    <p class="texto-topo__versao">O link pode ter mudado. O médico 24h, os descontos e a assistência funeral continuam aqui.</p>
    <div class="texto-topo__acoes">
      <a class="btn btn--ouro" href="/"><span>Voltar ao início</span><svg class="ic" aria-hidden="true"><use href="#i-seta"/></svg></a>
      <a class="btn btn--vidro" href="{WA}" target="_blank" rel="noopener noreferrer"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg><span>Falar no WhatsApp</span></a>
    </div>
  </div>
</section>'''
(raiz/'site/404.html').write_text(pagina('Página não encontrada · Esporte+Vida Benefícios', 'Página não encontrada.', '/404', miolo404, indexar=False), encoding='utf-8')
print('404 ok')
