// As páginas do BPC autista recebem o anúncio do Google. O telefone delas tem que ser o mesmo da extensão de chamada.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const NUMERO = "5581992819155";
const paginas = ["bpc-autista-negado/deficiencia/index.html", "bpc-autista-negado/renda/index.html"];

function el() {
  return {
    attrs: {},
    textContent: "",
    classList: { contains: () => false },
    querySelector: () => null,
    setAttribute(nome, valor) { this.attrs[nome] = valor; },
  };
}

// Roda o bloco de contato da própria página, do CONFIG até antes do FAQ.
function hidratar(html) {
  const bloco = html.match(/const CONFIG = [\s\S]*?(?=\/\* ===== c\))/)[0];
  const alvos = { "[data-wpp]": el(), "[data-phone-link]": el(), "[data-phone-text]": el() };
  const document = {
    querySelectorAll: (s) => (alvos[s] ? [alvos[s]] : []),
    getElementById: () => null,
  };
  vm.runInNewContext(bloco, { document });
  return alvos;
}

for (const p of paginas) {
  const html = fs.readFileSync(path.join(__dirname, "..", p), "utf8");

  test(`${p}: WhatsApp, ligação e telefone na tela vão pra Emanuele`, () => {
    const alvos = hidratar(html);
    assert.ok(alvos["[data-wpp]"].attrs.href.startsWith(`https://wa.me/${NUMERO}?text=`));
    assert.equal(alvos["[data-phone-link]"].attrs.href, `tel:+${NUMERO}`);
    assert.equal(alvos["[data-phone-text]"].textContent, "(81) 99281-9155");
    assert.ok(html.includes(`"telephone": "+${NUMERO}"`));
  });

  test(`${p}: a mensagem pronta já conta do filho autista`, () => {
    const texto = new URL(hidratar(html)["[data-wpp]"].attrs.href).searchParams.get("text");
    assert.ok(texto.startsWith("Olá! Vim pelo site e tenho um filho autista. "), texto);
  });

  test(`${p}: não sobrou o número do Operacional`, () => {
    assert.doesNotMatch(html, /99930-?4526/);
  });
}
