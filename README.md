# Esporte+Vida Benefícios

Site estático (HTML, CSS e JS puros) do clube de benefícios Esporte+Vida, da PX7 Negócios Ltda.

- `site/` é o que vai ao ar (a Vercel publica só essa pasta).
- `api/r.js` é o link de parceiro: `/r/<codigo>` abre o WhatsApp com `#ref-<codigo>`. Código fora do padrão (2 a 40 letras, números ou hífen) cai em `#site`.
- `tools/legal.py` gera `regulamento.html`, `privacidade.html` e `404.html` a partir das páginas originais (precisa da pasta `_origem/`, que fica fora do repositório).
- `tools/shots.py` tira prints de revisão.
- Fonte: Poppins. Título 600, botão 500, corpo 400, subtítulo 300.
- Trocou CSS ou JS: subir o `?v=` no HTML. Trocou imagem: nome novo.
