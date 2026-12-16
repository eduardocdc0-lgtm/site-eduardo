// Página da campanha de pedido em análise: todo botão cai em Emanuele já dizendo que o pedido está parado.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { ehContato } = require("../js/conversao.js");

const raiz = path.join(__dirname, "..");
const arquivo = path.join(raiz, "pedido-em-analise", "index.html");
const html = fs.existsSync(arquivo) ? fs.readFileSync(arquivo, "utf8") : "";
const texto = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ");
const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
const zaps = links.filter((l) => l.includes("wa.me/"));

test("todo WhatsApp vai pra Emanuele e diz que o pedido está em análise", () => {
  assert.ok(zaps.length >= 6, `achei ${zaps.length}`);
  for (const l of zaps) {
    const u = new URL(l.replace(/&amp;/g, "&"));
    assert.equal(u.pathname, "/5581992819155");
    assert.match(u.searchParams.get("text"), /^Olá! Vim pelo site e (meu pedido|minha aposentadoria|meu BPC|meu auxílio-doença)\b.*em análise/);
    assert.ok(ehContato(l));
  }
});

test("a ligação e o telefone na tela são os mesmos da chamada do Google Ads", () => {
  assert.ok(links.includes("tel:+5581992819155"));
  assert.ok(texto.includes("(81) 99281-9155"));
  assert.doesNotMatch(html, /99930-?4526/);
});

test("tem a tag do Google Ads e o script da conversão", () => {
  assert.ok(html.includes("gtag/js?id=AW-16981875984"));
  assert.ok(html.includes('src="/js/conversao.js"'));
});

test("rodapé bate com o cartão CNPJ", () => {
  assert.match(html, /Eduardo Henrique Mara Rodrigues Sociedade Individual de Advocacia/);
  assert.match(html, /61\.237\.692\/0001-80/);
  assert.match(html, /CEP 55818-340/);
});

test("não promete resultado nem usa palavra vetada", () => {
  assert.ok(texto.trim().length > 0);
  assert.doesNotMatch(texto, /acelere|aceler[ae]|garant|especialista|gr[aá]tis|gratuit|\brecursos?\b|R\$|—|;/i);
});

test("imagem, script e âncora da página existem", () => {
  const arquivos = [...html.matchAll(/(?:src|href)="(\/(?!\/)[^"#?]+)"/g)].map((m) => m[1]);
  assert.ok(arquivos.length > 0);
  for (const a of arquivos) assert.ok(fs.existsSync(path.join(raiz, a)), a);
  for (const a of links.filter((l) => /^#./.test(l))) assert.ok(html.includes(`id="${a.slice(1)}"`), a);
});

test("a primeira dobra é a arte da campanha, clicável, e a segunda é o mandado de segurança", () => {
  const secoes = [...html.matchAll(/<section[\s\S]*?<\/section>/g)].map((m) => m[0]);
  assert.match(secoes[0], /<a href="https:\/\/wa\.me\/5581992819155[^>]*>\s*<img src="\/img\/pedido-em-analise\.webp"/);
  assert.match(secoes[1], /<h2>[^<]*mandado de segurança/);
  assert.match(secoes[1], /depende do seu direito/);
  assert.match(secoes[1], /o INSS é obrigado a analisar/);
  assert.match(secoes[1], /costuma ser de 30 dias/);
});

test("a terceira dobra é a nota do Google, com link pra conferir", () => {
  const secoes = [...html.matchAll(/<section[\s\S]*?<\/section>/g)].map((m) => m[0]);
  assert.match(secoes[2], /189 avaliações no Google/);
  assert.match(secoes[2], /href="https:\/\/www\.google\.com\/search/);
});
