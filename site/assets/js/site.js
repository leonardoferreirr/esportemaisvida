(() => {
  const d = document, w = window;
  const reduz = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- animações só rodam com a seção na tela ---------- */
  const animadas = d.querySelectorAll('[data-anima]');
  if ('IntersectionObserver' in w) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('rodando', e.isIntersecting)), { rootMargin: '120px 0px' });
    animadas.forEach(el => io.observe(el));
  } else animadas.forEach(el => el.classList.add('rodando'));

  /* ---------- revelação ao rolar ---------- */
  const vem = d.querySelectorAll('.vem, .bloqueio');
  const ioVem = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vista'); if (!reduz && e.target.classList.contains('bloqueio')) e.target.classList.add('treme'); ioVem.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  vem.forEach(el => ioVem.observe(el));

  /* ---------- contagem dos números ---------- */
  const formata = (v, casas) => v.toFixed(casas).replace('.', ',');
  const ioConta = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    ioConta.unobserve(e.target);
    const el = e.target, alvo = parseFloat(el.dataset.conta), casas = +(el.dataset.casas || 0);
    if (reduz) { el.textContent = formata(alvo, casas); return; }
    const t0 = performance.now(), dur = 1800;
    const passo = t => {
      const p = limita((t - t0) / dur, 0, 1), suave = 1 - Math.pow(1 - p, 4);
      el.textContent = formata(alvo * suave, casas);
      if (p < 1) requestAnimationFrame(passo);
    };
    el.textContent = formata(0, casas);
    requestAnimationFrame(passo);
  }), { threshold: .5 });
  d.querySelectorAll('[data-conta]').forEach(el => ioConta.observe(el));

  /* ---------- frase que acende palavra por palavra ---------- */
  const frase = d.querySelector('[data-frase]');
  let palavras = [];
  if (frase) {
    const quebra = no => {
      if (no.nodeType === 3) {
        const frag = d.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach(pedaco => {
          if (!pedaco) return;
          if (/^\s+$/.test(pedaco)) { frag.appendChild(d.createTextNode(pedaco)); return; }
          const s = d.createElement('span'); s.className = 'p'; s.textContent = pedaco; frag.appendChild(s);
        });
        no.replaceWith(frag);
      } else [...no.childNodes].forEach(quebra);
    };
    [...frase.childNodes].forEach(quebra);
    palavras = [...frase.querySelectorAll('.p')];
  }

  /* ---------- rolagem: cabeçalho, frase, linha dos passos, barra fixa ---------- */
  const topo = d.querySelector('[data-topo]');
  const passos = d.querySelector('[data-passos]');
  const barra = d.querySelector('[data-barra]');
  const hero = d.querySelector('.hero');
  const final = d.querySelector('[data-final]');
  let pedido = false;
  const quadro = () => {
    pedido = false;
    const y = w.scrollY, vh = w.innerHeight;
    topo.classList.toggle('solido', y > 24);
    if (palavras.length) {
      const r = frase.getBoundingClientRect();
      const p = reduz ? 1 : limita((vh * .88 - r.top) / (r.height + vh * .32), 0, 1);
      const n = palavras.length;
      palavras.forEach((s, i) => { s.style.setProperty('--o', (.14 + .86 * limita(p * n * 1.15 - i, 0, 1)).toFixed(3)); });
    }
    if (passos) {
      const r = passos.getBoundingClientRect();
      const p = reduz ? 1 : limita((vh * .72 - r.top) / (r.height * .75), 0, 1);
      passos.style.setProperty('--prog', p.toFixed(3));
    }
    if (barra) {
      const fimHero = hero.getBoundingClientRect().bottom < 80;
      const perto = final.getBoundingClientRect().top < vh * .8;
      barra.classList.toggle('on', fimHero && !perto);
    }
  };
  const aoRolar = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  w.addEventListener('scroll', aoRolar, { passive: true });
  w.addEventListener('resize', aoRolar, { passive: true });
  quadro();

  /* ---------- luz que segue o mouse nos cartões ---------- */
  if (fino) {
    d.querySelectorAll('[data-luz]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- botões magnéticos ---------- */
  if (fino && !reduz) {
    d.querySelectorAll('[data-ima]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = `translate3d(${(x * 10).toFixed(1)}px, ${(y * 8).toFixed(1)}px, 0)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }
  d.querySelectorAll('.hero .btn--ouro').forEach(b => b.classList.add('btn--brilha'));

  /* ---------- celular que acompanha o mouse ---------- */
  const palco = d.querySelector('[data-palco]');
  const cel = d.querySelector('.cel');
  const chips = [...d.querySelectorAll('[data-chip]')];
  if (fino && !reduz && palco && hero) {
    let alvoX = 0, alvoY = 0, x = 0, y = 0, rodando = false;
    const prof = [26, 18, 34];
    const anima = () => {
      x += (alvoX - x) * .08; y += (alvoY - y) * .08;
      cel.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      cel.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      chips.forEach((c, i) => { c.style.transform = `translate3d(${(x * prof[i]).toFixed(1)}px, ${(y * prof[i]).toFixed(1)}px, 0)`; });
      if (Math.abs(alvoX - x) > .001 || Math.abs(alvoY - y) > .001) requestAnimationFrame(anima); else rodando = false;
    };
    hero.addEventListener('pointermove', e => {
      const r = palco.getBoundingClientRect();
      alvoX = limita((e.clientX - (r.left + r.width / 2)) / (w.innerWidth / 2), -1, 1);
      alvoY = limita((e.clientY - (r.top + r.height / 2)) / (w.innerHeight / 2), -1, 1);
      if (!rodando) { rodando = true; requestAnimationFrame(anima); }
    });
    hero.addEventListener('pointerleave', () => { alvoX = 0; alvoY = 0; if (!rodando) { rodando = true; requestAnimationFrame(anima); } });
  }

  /* ---------- conversa no celular ---------- */
  const chat = d.querySelector('[data-chat]');
  if (chat && reduz) chips.forEach(c => c.classList.add('on'));
  if (chat && !reduz) {
    const corpo = chat.querySelector('[data-msgs]');
    const digitado = chat.querySelector('[data-digitado]');
    const campo = digitado.parentElement;
    const dica = chat.querySelector('[data-dica]');
    const enviar = chat.querySelector('[data-enviar]');
    const status = chat.querySelector('[data-status]');
    const roteiro = [
      { eu: 'Oi! Meu filho está com febre, consigo falar com um médico agora?' },
      { vida: 'Consegue sim! Com o Esporte+Vida você chama o médico por vídeo, 24h, sem agendar.', chip: 0, pensa: 1500 },
      { vida: 'O plano sai <strong>R$ 33,25/mês</strong> no anual à vista. Quer ativar agora? Leva uns 3 minutos.', chip: 1, pensa: 1700 },
      { eu: 'Quero!' },
      { vida: '<strong>Pagamento confirmado.</strong> Seu acesso ao app já está liberado.', classe: 'msg--ok', chip: 2, pensa: 2000 }
    ];
    let naTela = true, abaAberta = !d.hidden;
    const pode = () => naTela && abaAberta;
    new IntersectionObserver(es => { naTela = es[0].isIntersecting; }).observe(chat);
    d.addEventListener('visibilitychange', () => { abaAberta = !d.hidden; });
    const esperar = ms => new Promise(ok => {
      let falta = ms, antes = performance.now();
      const volta = () => {
        const agora = performance.now();
        if (pode()) falta -= agora - antes;
        antes = agora;
        if (falta <= 0) ok(); else setTimeout(volta, Math.min(120, Math.max(16, falta)));
      };
      setTimeout(volta, Math.min(120, ms));
    });
    const bolha = (quem, html, classe = '') => {
      const m = d.createElement('div');
      m.className = `msg msg--${quem} ${classe} entrando`.replace(/\s+/g, ' ');
      m.innerHTML = '<div class="msg__in"><p></p></div>';
      m.querySelector('p').innerHTML = html;
      corpo.appendChild(m);
      m.getBoundingClientRect();
      requestAnimationFrame(() => requestAnimationFrame(() => m.classList.remove('entrando')));
      return m;
    };
    const digitar = async texto => {
      dica.hidden = true; campo.classList.add('digitando');
      for (const ch of texto) {
        digitado.textContent += ch;
        await esperar(ch === ' ' ? 70 : 34 + Math.random() * 46);
        if (',?!.'.includes(ch)) await esperar(180);
      }
      enviar.classList.add('ativo');
      await esperar(420);
      enviar.classList.add('aperta');
      await esperar(150);
      enviar.classList.remove('aperta');
      digitado.textContent = ''; campo.classList.remove('digitando'); dica.hidden = false;
      const m = bolha('eu', texto.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])));
      await esperar(260);
      enviar.classList.remove('ativo');
      setTimeout(() => m.classList.add('lido'), 900);
    };
    const vidaFala = async (html, classe, pensa) => {
      status.textContent = 'digitando…'; status.classList.add('dig');
      const m = bolha('vida', '<b></b><b></b><b></b>', 'msg--dig');
      await esperar(pensa);
      const caixa = m.querySelector('.msg__in'), p = m.querySelector('p');
      const h0 = caixa.offsetHeight;
      m.classList.remove('msg--dig'); if (classe) m.classList.add(classe);
      p.innerHTML = html;
      const h1 = caixa.offsetHeight;
      if (caixa.animate) caixa.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.1,1)' });
      if (p.animate) p.animate([{ opacity: .2, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.5,.64,1)' });
      status.textContent = 'online agora'; status.classList.remove('dig');
    };
    const rodar = async () => {
      for (;;) {
        corpo.innerHTML = ''; corpo.classList.remove('some');
        chips.forEach(c => c.classList.remove('on'));
        await esperar(1100);
        for (const fala of roteiro) {
          if (fala.eu) { await esperar(450); await digitar(fala.eu); await esperar(650); }
          else {
            await vidaFala(fala.vida, fala.classe, fala.pensa);
            if (fala.chip != null) chips[fala.chip].classList.add('on');
            await esperar(1000);
          }
        }
        await esperar(4800);
        corpo.classList.add('some');
        chips.forEach(c => c.classList.remove('on'));
        await esperar(600);
      }
    };
    rodar();
  }

  /* ---------- cronômetro da videochamada ---------- */
  const crono = d.querySelector('[data-cronometro]');
  if (crono && !reduz) {
    const sec = crono.closest('[data-anima]'); let s = 0;
    setInterval(() => {
      if (!sec.classList.contains('rodando') || d.hidden) return;
      s = (s + 1) % 3600;
      crono.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
  }

  /* ---------- perguntas frequentes com abertura suave ---------- */
  d.querySelectorAll('.faq details').forEach(det => {
    const sum = det.querySelector('summary'), resp = det.querySelector('.faq__resp');
    sum.addEventListener('click', e => {
      if (reduz || !resp.animate) return;
      e.preventDefault();
      if (det.dataset.mexendo) return;
      det.dataset.mexendo = '1';
      if (det.open) {
        const h = resp.offsetHeight;
        det.classList.add('fechando');
        const a = resp.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' });
        det.querySelector('.faq__mais').style.transform = 'none';
        a.onfinish = () => { det.open = false; det.querySelector('.faq__mais').style.transform = ''; delete det.dataset.mexendo; };
      } else {
        det.open = true;
        const h = resp.offsetHeight;
        const a = resp.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.75,.1,1)' });
        a.onfinish = () => { delete det.dataset.mexendo; };
      }
    });
  });
})();
