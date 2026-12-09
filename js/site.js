/* Grana da Gente JP - recursos de acessibilidade e menu.
   Funciona sem internet depois de carregado e sem cadastro. */
(function () {
  var html = document.documentElement;
  html.classList.add('js');

  function guardar(chave, valor) { try { localStorage.setItem(chave, valor); } catch (e) {} }
  function ler(chave) { try { return localStorage.getItem(chave); } catch (e) { return null; } }

  /* Tamanho do texto: 0 a 3 */
  var nivel = parseInt(ler('gg-texto') || '0', 10);
  function aplicarTexto() {
    html.classList.remove('texto-1', 'texto-2', 'texto-3');
    if (nivel > 0) html.classList.add('texto-' + nivel);
    guardar('gg-texto', String(nivel));
  }
  aplicarTexto();

  /* Alto contraste */
  if (ler('gg-contraste') === '1') html.classList.add('contraste');

  document.addEventListener('DOMContentLoaded', function () {
    var mais = document.getElementById('texto-mais');
    var menos = document.getElementById('texto-menos');
    var contraste = document.getElementById('botao-contraste');
    var ouvir = document.getElementById('botao-ouvir');
    var menuBotao = document.getElementById('botao-menu');
    var menu = document.getElementById('menu');
    var aviso = document.getElementById('aviso-acesso');

    function avisar(texto) { if (aviso) { aviso.textContent = ''; setTimeout(function () { aviso.textContent = texto; }, 50); } }

    if (mais) mais.addEventListener('click', function () {
      if (nivel < 3) { nivel++; aplicarTexto(); avisar('Letra maior'); } else { avisar('A letra já está no tamanho máximo'); }
    });
    if (menos) menos.addEventListener('click', function () {
      if (nivel > 0) { nivel--; aplicarTexto(); avisar('Letra menor'); } else { avisar('A letra já está no tamanho normal'); }
    });
    if (contraste) {
      contraste.setAttribute('aria-pressed', html.classList.contains('contraste') ? 'true' : 'false');
      contraste.addEventListener('click', function () {
        var ligado = html.classList.toggle('contraste');
        contraste.setAttribute('aria-pressed', ligado ? 'true' : 'false');
        guardar('gg-contraste', ligado ? '1' : '0');
        avisar(ligado ? 'Alto contraste ligado' : 'Alto contraste desligado');
      });
    }

    /* Menu no celular */
    if (menuBotao && menu) {
      menu.classList.add('fechado');
      menuBotao.addEventListener('click', function () {
        var aberto = menu.classList.toggle('fechado') === false;
        menuBotao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
        if (aberto) { var a = menu.querySelector('a'); if (a) a.focus(); }
      });
    }

    /* Ouvir a página com a voz do próprio celular (sem gastar internet) */
    if (ouvir) {
      if (!('speechSynthesis' in window)) { ouvir.hidden = true; return; }
      var falando = false;
      function parar() {
        window.speechSynthesis.cancel(); falando = false;
        ouvir.setAttribute('aria-pressed', 'false'); ouvir.textContent = '🔊 Ouvir';
      }
      function vozBrasil() {
        var vozes = window.speechSynthesis.getVoices();
        for (var i = 0; i < vozes.length; i++) if (/pt[-_]BR/i.test(vozes[i].lang)) return vozes[i];
        for (var j = 0; j < vozes.length; j++) if (/^pt/i.test(vozes[j].lang)) return vozes[j];
        return null;
      }
      function textoParaLer() {
        var main = document.getElementById('conteudo');
        var copia = main.cloneNode(true);
        copia.querySelectorAll('script, style, .nao-ler, [aria-hidden="true"], input, select, button').forEach(function (n) { n.remove(); });
        return copia.innerText.replace(/\s+\n/g, '\n');
      }
      ouvir.addEventListener('click', function () {
        if (falando) { parar(); return; }
        var partes = textoParaLer().replace(/([.!?:])\s+/g, '$1\n').split(/\n+/).filter(function (t) { return t.trim().length; });
        var voz = vozBrasil();
        falando = true; ouvir.setAttribute('aria-pressed', 'true'); ouvir.textContent = '⏹ Parar';
        partes.forEach(function (parte, i) {
          var fala = new SpeechSynthesisUtterance(parte);
          fala.lang = 'pt-BR'; fala.rate = 0.95;
          if (voz) fala.voice = voz;
          if (i === partes.length - 1) fala.onend = parar;
          window.speechSynthesis.speak(fala);
        });
      });
      window.addEventListener('pagehide', function () { window.speechSynthesis.cancel(); });
    }

    /* Botões de imprimir */
    document.querySelectorAll('[data-imprimir]').forEach(function (b) {
      b.addEventListener('click', function () { window.print(); });
    });
  });
})();
