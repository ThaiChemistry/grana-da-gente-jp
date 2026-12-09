/* Grana da Gente JP - calculadoras simples.
   Tudo é calculado no próprio celular. Nada é enviado pela internet. */
(function () {
  var reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function R(v) { return reais.format(isFinite(v) ? v : 0); }
  function pct(v, casas) { return (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: casas === undefined ? 1 : casas }) + '%'; }

  /* Aceita "1.234,56", "50,5", "50.5", "R$ 20" */
  function num(valor) {
    if (valor === null || valor === undefined) return 0;
    var t = String(valor).replace(/R\$|\s/g, '');
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    var n = parseFloat(t);
    return isFinite(n) ? n : 0;
  }
  function campo(form, nome) { return num(form.elements[nome] ? form.elements[nome].value : 0); }
  function guardar(chave, obj) { try { localStorage.setItem(chave, JSON.stringify(obj)); } catch (e) {} }
  function ler(chave) { try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; } }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  /* Lembra o que a pessoa digitou neste celular */
  function lembrarCampos(form, chave) {
    var salvo = ler(chave);
    if (salvo) Object.keys(salvo).forEach(function (k) { if (form.elements[k]) form.elements[k].value = salvo[k]; });
    form.addEventListener('input', function () {
      var dados = {};
      Array.prototype.forEach.call(form.elements, function (el) { if (el.name) dados[el.name] = el.value; });
      guardar(chave, dados);
    });
  }
  function ligar(id, chave, calcular) {
    var form = document.getElementById(id);
    if (!form) return;
    var saida = form.querySelector('.resultado');
    if (chave) lembrarCampos(form, chave);
    form.addEventListener('submit', function (e) { e.preventDefault(); saida.innerHTML = calcular(form); saida.focus(); });
    var limpar = form.querySelector('[data-limpar]');
    if (limpar) limpar.addEventListener('click', function () {
      form.reset(); saida.innerHTML = '';
      if (chave) { try { localStorage.removeItem(chave); } catch (e) {} }
    });
    if (chave && ler(chave)) saida.innerHTML = calcular(form);
  }

  /* 1. Orçamento da casa */
  ligar('calc-orcamento', 'gg-orcamento', function (f) {
    var entradas = ['salario', 'bico', 'beneficio', 'outras'].reduce(function (s, n) { return s + campo(f, n); }, 0);
    var nomes = ['aluguel', 'luz', 'agua', 'gas', 'feira', 'transporte', 'celular', 'saude', 'escola', 'dividas', 'outros'];
    var gastos = nomes.reduce(function (s, n) { return s + campo(f, n); }, 0);
    var sobra = entradas - gastos;
    var uso = entradas > 0 ? gastos / entradas : 0;
    var maior = nomes.map(function (n) { return { n: f.elements[n].dataset.rotulo, v: campo(f, n) }; }).sort(function (a, b) { return b.v - a.v; })[0];
    var h = '<p>Entra na casa: <strong>' + R(entradas) + '</strong><br>Sai da casa: <strong>' + R(gastos) + '</strong></p>';
    h += '<div class="barra' + (uso > 1 ? ' estourou' : '') + '" role="img" aria-label="Os gastos usam ' + pct(uso, 0) + ' do que entra"><div style="width:' + Math.min(uso, 1) * 100 + '%"></div></div>';
    if (entradas === 0 && gastos === 0) return '<p>Preencha pelo menos um valor para ver o resultado.</p>';
    if (sobra > 0) {
      h += '<span class="grande bom">Sobra ' + R(sobra) + ' no mês</span>';
      h += '<p>Boa! Separe uma parte dessa sobra logo quando o dinheiro chegar, antes de gastar. Mesmo ' + R(Math.max(5, Math.round(sobra * 0.1))) + ' por mês já começa sua reserva.</p>';
    } else if (sobra === 0) {
      h += '<span class="grande">Fica no zero a zero</span><p>Não sobra nada. Veja se algum gasto pode diminuir um pouco para começar uma reserva.</p>';
    } else {
      h += '<span class="grande ruim">Falta ' + R(-sobra) + ' no mês</span>';
      h += '<p>Os gastos estão maiores que a renda. Isso acontece com muita gente e tem saída. Comece olhando o maior gasto';
      if (maior && maior.v > 0) h += ' (<strong>' + esc(maior.n) + '</strong>: ' + R(maior.v) + ')';
      h += '. Se tem dívida, veja a página <a href="divida.html">Saia da dívida</a>.</p>';
    }
    return h;
  });

  /* 2. Renda que muda todo mês */
  ligar('calc-renda', 'gg-renda', function (f) {
    var meses = [1, 2, 3, 4, 5, 6].map(function (i) { return campo(f, 'm' + i); }).filter(function (v) { return v > 0; });
    if (meses.length < 2) return '<p>Coloque pelo menos 2 meses para comparar.</p>';
    var menor = Math.min.apply(null, meses), maior = Math.max.apply(null, meses);
    var media = meses.reduce(function (s, v) { return s + v; }, 0) / meses.length;
    return '<p>Mês mais fraco: <strong>' + R(menor) + '</strong><br>Mês mais forte: <strong>' + R(maior) + '</strong><br>Média: <strong>' + R(media) + '</strong></p>' +
      '<span class="grande">Planeje as contas fixas com ' + R(menor) + '</span>' +
      '<p>Quando o mês for melhor que isso, guarde a diferença. Exemplo: num mês de ' + R(maior) + ', guarde ' + R(maior - menor) + '. Esse dinheiro cobre os meses fracos.</p>';
  });

  /* 3. Preço de venda */
  ligar('calc-preco', 'gg-preco', function (f) {
    var unidades = campo(f, 'unidades');
    if (unidades <= 0) return '<p class="ruim">Diga quantas unidades a receita rende.</p>';
    var materiais = campo(f, 'ingredientes') + campo(f, 'gas') + campo(f, 'embalagem') + campo(f, 'outros');
    var trabalho = campo(f, 'horas') * campo(f, 'valorhora');
    var margem = campo(f, 'margem') / 100;
    var custoUn = materiais / unidades, trabUn = trabalho / unidades;
    var minimo = custoUn + trabUn;
    var sugerido = Math.ceil(minimo * (1 + margem) * 2) / 2;
    return '<p>Material por unidade: <strong>' + R(custoUn) + '</strong><br>Seu trabalho por unidade: <strong>' + R(trabUn) + '</strong></p>' +
      '<p>Preço mínimo (abaixo disso você perde): <strong>' + R(minimo) + '</strong></p>' +
      '<span class="grande">Preço sugerido: ' + R(sugerido) + '</span>' +
      '<p>A receita toda custa ' + R(materiais) + ' de material. Vendendo tudo pelo preço sugerido, entra ' + R(sugerido * unidades) + '.</p>' +
      '<p>Compare com o preço de quem vende perto de você. Se o seu ficou muito acima, veja se dá para comprar ingrediente mais barato no atacado ou fazer mais unidades por vez.</p>';
  });

  /* 4. Lucro do mês */
  ligar('calc-lucro', 'gg-lucro', function (f) {
    var vendas = campo(f, 'vendas');
    var custos = campo(f, 'compras') + campo(f, 'fixos') + campo(f, 'prolabore');
    var lucro = vendas - custos;
    var h = '<p>Vendeu: <strong>' + R(vendas) + '</strong> (isso é faturamento, não é lucro)<br>Gastou com o negócio, contando seu pagamento: <strong>' + R(custos) + '</strong></p>';
    if (lucro >= 0) h += '<span class="grande bom">Lucro de ' + R(lucro) + '</span><p>Deixe esse lucro no negócio como capital de giro ou reserva, e não misture com a conta da casa.</p>';
    else h += '<span class="grande ruim">Prejuízo de ' + R(-lucro) + '</span><p>O negócio não está se pagando. Revise o preço na calculadora acima e veja se algum custo pode cair.</p>';
    return h;
  });

  /* Juros embutidos: taxa mensal que faz as parcelas valerem o preço à vista */
  function taxaImplicita(avista, parcela, n, primeiraHoje) {
    if (parcela * n <= avista) return 0;
    function vp(i) {
      var s = 0;
      for (var k = 0; k < n; k++) s += parcela / Math.pow(1 + i, primeiraHoje ? k : k + 1);
      return s;
    }
    var lo = 0, hi = 1;
    for (var t = 0; t < 100; t++) { var m = (lo + hi) / 2; if (vp(m) > avista) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* 5. À vista ou parcelado */
  ligar('calc-parcelado', null, function (f) {
    var avista = campo(f, 'avista'), n = Math.round(campo(f, 'parcelas')), parcela = campo(f, 'parcela');
    var entrada = f.elements.entrada.value === 'sim';
    if (avista <= 0 || n <= 0 || parcela <= 0) return '<p class="ruim">Preencha o preço à vista, o número de parcelas e o valor de cada parcela.</p>';
    var total = n * parcela, dif = total - avista;
    var h = '<p>À vista: <strong>' + R(avista) + '</strong><br>Parcelado: ' + n + ' × ' + R(parcela) + ' = <strong>' + R(total) + '</strong></p>';
    if (dif <= 0.005) {
      h += '<span class="grande bom">Sem juros</span><p>O parcelado custa o mesmo que o à vista. Mesmo assim, só parcele se a parcela couber no orçamento de todos os meses.</p>';
      if (dif < -0.005) h += '<p>Atenção: o parcelado deu menor que o à vista. Confira se os valores estão certos.</p>';
    } else {
      var i = taxaImplicita(avista, parcela, n, entrada);
      h += '<span class="grande ruim">Você paga ' + R(dif) + ' a mais</span>';
      h += '<p>Isso dá ' + pct(dif / avista) + ' a mais que o preço à vista. Os juros escondidos nas parcelas são de cerca de <strong>' + pct(i, 2) + ' ao mês</strong>.</p>';
      h += '<p>Se der para juntar o dinheiro e comprar à vista, você economiza ' + R(dif) + '. Guardando ' + R(parcela) + ' por mês, você junta o valor à vista em ' + Math.ceil(avista / parcela) + ' meses.</p>';
    }
    return h;
  });

  /* 6. Cartão: pagar só o mínimo */
  ligar('calc-cartao', null, function (f) {
    var fatura = campo(f, 'fatura'), pago = campo(f, 'pago'), taxa = campo(f, 'taxa') / 100;
    if (fatura <= 0) return '<p class="ruim">Coloque o valor total da fatura.</p>';
    if (pago >= fatura) return '<span class="grande bom">Fatura paga inteira. Sem juros!</span>';
    var resto = fatura - pago;
    var juros1 = resto * taxa;
    var h = '<p>Ficam sem pagar: <strong>' + R(resto) + '</strong></p>';
    h += '<span class="grande ruim">Só de juros, no mês que vem: ' + R(juros1) + '</span>';
    h += '<p>Esses ' + R(resto) + ' viram ' + R(resto + juros1) + ' na próxima fatura, fora as compras novas, o IOF e outros encargos.</p>';
    var semLimite = resto * (Math.pow(1 + taxa, 12) - 1);
    h += '<p>Se essa dívida ficasse 12 meses rodando com essa taxa, os juros chegariam a ' + R(semLimite) + '. ';
    if (semLimite > resto) h += 'Pela lei, juros e encargos do rotativo e do parcelamento da fatura não podem passar do valor da dívida original, então o máximo seria ' + R(resto) + ' a mais. Mesmo assim, é dobrar a dívida.';
    h += '</p><p>Melhor caminho: se não der para pagar tudo, ligue para o banco e peça um parcelamento com juros menores, ou troque por um empréstimo mais barato. Compare o <strong>CET</strong> (custo total) antes de aceitar.</p>';
    return h;
  });

  /* 7. Lista de dívidas */
  (function () {
    var form = document.getElementById('form-dividas');
    if (!form) return;
    var lista = document.getElementById('lista-dividas');
    var dividas = ler('gg-dividas') || [];
    function desenhar() {
      guardar('gg-dividas', dividas);
      if (!dividas.length) { lista.innerHTML = '<p>Nenhuma dívida anotada ainda.</p>'; return; }
      var ordem = dividas.map(function (d, i) { d.i = i; return d; }).sort(function (a, b) {
        if (a.essencial !== b.essencial) return a.essencial ? -1 : 1;
        return b.juros - a.juros;
      });
      var total = dividas.reduce(function (s, d) { return s + d.valor; }, 0);
      var h = '<p>Total das dívidas: <strong>' + R(total) + '</strong>. A lista já está na ordem sugerida para negociar: primeiro as contas da casa (água, luz, aluguel), depois as de juros mais altos.</p>';
      h += '<div class="tabela-rolagem"><table><caption class="so-leitor">Suas dívidas em ordem de prioridade</caption><thead><tr><th scope="col">Ordem</th><th scope="col">Com quem</th><th scope="col">Quanto</th><th scope="col">Juros ao mês</th><th scope="col"><span class="so-leitor">Apagar</span></th></tr></thead><tbody>';
      ordem.forEach(function (d, k) {
        h += '<tr><td>' + (k + 1) + '</td><td>' + esc(d.nome) + (d.essencial ? ' <span class="selo">conta da casa</span>' : '') + '</td><td>' + R(d.valor) + '</td><td>' + (d.juros ? pct(d.juros / 100, 2) : 'não sei') + '</td>' +
          '<td><button type="button" class="botao secundario" data-apagar="' + d.i + '">Apagar <span class="so-leitor">' + esc(d.nome) + '</span></button></td></tr>';
      });
      lista.innerHTML = h + '</tbody></table></div>';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = form.elements.nome.value.trim() || 'Dívida';
      var valor = num(form.elements.valor.value);
      if (valor <= 0) { form.elements.valor.focus(); return; }
      dividas.push({ nome: nome, valor: valor, juros: num(form.elements.juros.value), essencial: form.elements.essencial.checked });
      form.reset(); desenhar(); form.elements.nome.focus();
      document.getElementById('aviso-dividas').textContent = nome + ' adicionada à lista.';
    });
    lista.addEventListener('click', function (e) {
      var b = e.target.closest('[data-apagar]');
      if (!b) return;
      dividas.splice(parseInt(b.dataset.apagar, 10), 1); desenhar();
      document.getElementById('aviso-dividas').textContent = 'Dívida apagada.';
    });
    desenhar();
  })();

  /* 8. Desafio de 30 dias */
  (function () {
    var caixa = document.getElementById('desafio');
    if (!caixa) return;
    var modo = document.getElementById('desafio-modo');
    var placar = document.getElementById('desafio-placar');
    var estado = ler('gg-desafio') || { modo: '1', dias: [] };
    modo.value = estado.modo;
    function valorDia(d) { return estado.modo === 'escada' ? d * 0.5 : num(estado.modo); }
    function desenhar() {
      guardar('gg-desafio', estado);
      var h = '', total = 0, meta = 0;
      for (var d = 1; d <= 30; d++) {
        var feito = estado.dias.indexOf(d) >= 0;
        meta += valorDia(d); if (feito) total += valorDia(d);
        h += '<button type="button" data-dia="' + d + '" aria-pressed="' + feito + '">Dia ' + d + '<br><span class="so-leitor">R$ </span>' + valorDia(d).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + '</button>';
      }
      caixa.innerHTML = h;
      placar.innerHTML = 'Você já guardou <strong>' + R(total) + '</strong> de ' + R(meta) + ' (' + estado.dias.length + ' de 30 dias).' +
        (estado.dias.length === 30 ? ' <strong>Desafio completo! Parabéns!</strong>' : '');
    }
    caixa.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dia]');
      if (!b) return;
      var d = parseInt(b.dataset.dia, 10), p = estado.dias.indexOf(d);
      if (p >= 0) estado.dias.splice(p, 1); else estado.dias.push(d);
      desenhar();
      var nova = caixa.querySelector('[data-dia="' + d + '"]'); if (nova) nova.focus();
    });
    modo.addEventListener('change', function () { estado.modo = modo.value; desenhar(); });
    var zerar = document.getElementById('desafio-zerar');
    if (zerar) zerar.addEventListener('click', function () { estado.dias = []; desenhar(); });
    desenhar();
  })();

  /* 9. Juros simples e compostos (para educadores) */
  ligar('calc-juros', null, function (f) {
    var c = campo(f, 'capital'), i = campo(f, 'taxa') / 100, n = Math.round(campo(f, 'meses'));
    if (c <= 0 || n <= 0) return '<p class="ruim">Preencha o valor e o número de meses.</p>';
    n = Math.min(n, 60);
    var h = '<div class="tabela-rolagem"><table><caption>Como a dívida (ou o dinheiro guardado) cresce</caption><thead><tr><th scope="col">Mês</th><th scope="col">Juros simples</th><th scope="col">Juros compostos</th></tr></thead><tbody>';
    for (var k = 1; k <= n; k++) h += '<tr><td>' + k + '</td><td>' + R(c * (1 + i * k)) + '</td><td>' + R(c * Math.pow(1 + i, k)) + '</td></tr>';
    h += '</tbody></table></div>';
    h += '<p>Fórmulas: simples M = C × (1 + i × n); compostos M = C × (1 + i)<sup>n</sup>. No mês ' + n + ', a diferença entre os dois é de ' + R(c * Math.pow(1 + i, n) - c * (1 + i * n)) + '.</p>';
    return h;
  });
})();
