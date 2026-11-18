// O rodapé precisa bater com o cartão CNPJ, porque a Meta cruza os dois na verificação da empresa.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ler = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const paginas = ['index.html', 'privacidade/index.html'];

for (const p of paginas) {
  test(`${p} mostra razão social, CNPJ e endereço do cartão CNPJ`, () => {
    const html = ler(p);
    assert.match(html, /Eduardo Henrique Mara Rodrigues Sociedade Individual de Advocacia/);
    assert.match(html, /61\.237\.692\/0001-80/);
    assert.match(html, /Djalma Dutra, 123A, São Sebastião/);
    assert.match(html, /CEP 55818-340/);
  });

  test(`${p} não tem mais o endereço antigo`, () => {
    const html = ler(p);
    assert.doesNotMatch(html, /55813-000/);
    assert.doesNotMatch(html, /São João/);
  });
}
