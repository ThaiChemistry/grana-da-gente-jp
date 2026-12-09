# Grana da Gente JP: site

Site educativo de finanças familiares para famílias de baixa renda e jovens de João Pessoa (PB). Projeto de Thainara Guedes de Almeida para o edital Conta que Soma (co.liga).

Feito só com HTML, CSS e JavaScript, sem cadastro, sem banco de dados e sem custo. Pode ser publicado de graça no GitHub Pages.

## Passo a passo para publicar no GitHub Pages

Leva uns 15 minutos. Dá para fazer pelo computador (mais fácil) ou pelo navegador do celular, na versão para computador.

### 1. Crie uma conta no GitHub

1. Entre em https://github.com/signup.
2. Coloque seu e-mail, crie uma senha e escolha um nome de usuário. Esse nome vai aparecer no endereço do site. Exemplo: se o usuário for `granadagentejp`, o site fica em `https://granadagentejp.github.io/...`.
3. Confirme o código que chega no seu e-mail.

### 2. Crie o repositório (a "pasta" do site)

1. Já logada, clique no **+** no canto de cima e depois em **New repository**.
2. Em **Repository name**, escreva: `site` (ou outro nome curto, sem espaço e sem acento).
3. Deixe marcado **Public**. O GitHub Pages grátis só funciona com repositório público.
4. Clique em **Create repository**.

### 3. Envie os arquivos

1. Baixe e descompacte o arquivo `grana-da-gente-site.zip` no computador.
2. Na página do repositório que você criou, clique no link **uploading an existing file**.
3. Abra a pasta descompactada, selecione **tudo o que está dentro dela** (os arquivos `.html`, o `README.md` e as pastas `css` e `js`) e arraste para a página do GitHub.
4. Espere carregar e clique no botão verde **Commit changes**.

Confira: na lista de arquivos do repositório, o `index.html` precisa aparecer logo na primeira tela, e não dentro de outra pasta.

### 4. Ligue o GitHub Pages

1. No repositório, clique em **Settings** (Configurações).
2. No menu da esquerda, clique em **Pages**.
3. Em **Build and deployment**, no campo **Source**, deixe **Deploy from a branch**.
4. Em **Branch**, escolha **main** e a pasta **/ (root)**. Clique em **Save**.
5. Espere de 1 a 5 minutos e atualize a página. Vai aparecer: **Your site is live at** com o endereço do site.

O endereço fica assim: `https://SEU-USUARIO.github.io/site/`

Coloque esse endereço no projeto do edital, na bio do TikTok e na descrição do YouTube.

## Como mudar o site depois

Todo texto pode ser mudado direto no GitHub, sem instalar nada:

1. Abra o repositório e clique no arquivo que quer mudar (por exemplo, `conteudos.html`).
2. Clique no ícone de **lápis** (Edit this file).
3. Mude o texto. Cuidado para não apagar os sinais `<` e `>`.
4. Clique em **Commit changes**. O site atualiza sozinho em 1 ou 2 minutos.

### Colocar o link de um vídeo ou episódio

No arquivo `conteudos.html`, procure (Ctrl+F) por `VÍDEO 1` ou `EPISÓDIO 1`. Logo abaixo tem uma linha assim:

```html
<p><span class="selo embreve">Em breve</span> <a href="https://www.tiktok.com/@financacomthai" ...
```

1. Troque o endereço entre aspas depois de `href=` pelo link do vídeo.
2. Apague `<span class="selo embreve">Em breve</span>`.
3. Na linha "A transcrição aparece aqui...", cole o texto falado no vídeo.

### O que é cada arquivo

| Arquivo | Página |
| --- | --- |
| `index.html` | Início (Comece aqui) |
| `casa.html` | Organize a casa: orçamento, anotação de 7 dias, renda que muda |
| `negocio.html` | Meu negócio: separar contas, preço de venda, lucro, MEI |
| `juros.html` | Fuja dos juros: à vista ou parcelado, cartão |
| `divida.html` | Saia da dívida: passo a passo, lista de dívidas, onde ter ajuda em JP |
| `guardar.html` | Guarde dinheiro: reserva e desafio de 30 dias |
| `boatos.html` | Boato ou verdade? |
| `conteudos.html` | Os 10 vídeos e 4 podcasts |
| `educadores.html` | Roteiro para EJA e CRAS, juros simples e compostos |
| `acessibilidade.html` | Recursos de acessibilidade |
| `modelo-anotacao.html`, `modelo-orcamento.html` | Modelos para imprimir |
| `css/estilo.css` | Cores e aparência |
| `js/site.js` | Botões de letra, contraste, ouvir e menu |
| `js/ferramentas.js` | Calculadoras |

### Revisar todo ano

Alguns valores mudam e precisam ser conferidos (estão marcados no site com "conferido em dezembro de 2026"):

- Valor do DAS e limite do MEI (`negocio.html`)
- Endereços e telefones do Procon-JP e do Procon-PB (`divida.html`)
- Programas de renegociação, como o Desenrola (`divida.html`)

## Contador de visitas (opcional)

Para medir visitas sem coletar dados pessoais, dá para usar o GoatCounter, que é gratuito para projetos sem fins lucrativos: crie uma conta em https://www.goatcounter.com e cole a linha de código que ele mostra antes do `</body>` de cada página.

## Acessibilidade

- Segue WCAG 2.1 nível AA e o eMAG: contraste alto (testado), navegação por teclado, link "Pular para o conteúdo", formulários com rótulos e avisos para leitores de tela.
- Botões para aumentar a letra, alto contraste e ouvir a página (voz do próprio celular).
- Tradutor de Libras VLibras, do governo federal.
- Páginas leves: o site todo tem menos de 200 KB, sem fotos nem fontes baixadas.
- As calculadoras guardam os números só no celular da pessoa (localStorage). Nada é enviado pela internet.

## Licença

Conteúdo sob licença Creative Commons BY 4.0.
