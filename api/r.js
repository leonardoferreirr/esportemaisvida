// Link de parceiro: /r/<codigo> abre o WhatsApp com a mensagem marcada (#ref-<codigo>).
// Código inválido cai na mensagem padrão do site (#site).
module.exports = (req, res) => {
  const bruto = String((req.query && req.query.code) || '').toLowerCase();
  const tag = /^[a-z0-9-]{2,40}$/.test(bruto) ? 'ref-' + bruto : 'site';
  const texto = 'Olá! Quero conhecer o Esporte+Vida. #' + tag;
  res.statusCode = 302;
  res.setHeader('Location', 'https://wa.me/5531989388483?text=' + encodeURIComponent(texto));
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end();
};
