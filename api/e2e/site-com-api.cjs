// Teste de ponta a ponta: o SITE ligado à API, no navegador, conferindo tudo no banco.
// Uso (na pasta api/):  npm run build && npm run test:site
// Precisa do PostgreSQL rodando (DATABASE_URL do .env) e do Chromium do Playwright:
//   npx playwright install chromium   (ou defina CHROMIUM_PATH com o caminho de um Chrome/Chromium)
// Atenção: ele recria os dados do banco (seed) antes de começar.
require('dotenv/config');
const path = require('path');
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const API_DIR = path.resolve(__dirname, '..'), SITE = path.resolve(__dirname, '../..');
const DB = process.env.DATABASE_URL;
const API = 'http://127.0.0.1:3399', B = 'http://127.0.0.1:8795/';
const sql = (q) => execSync(`psql "${DB}" -tAc "${q.replace(/"/g, '\\"')}"`).toString().trim();
let falhas = 0; const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✅ ' : '❌ ') + m); };
const env = { ...process.env, DATABASE_URL: DB, JWT_SEGREDO: 'segredo-teste-site', PORTA: '3399', ORIGENS_PERMITIDAS: '' };

(async () => {
  execSync('npx tsx prisma/seed.ts', { cwd: API_DIR, env, stdio: 'ignore' });
  let api = spawn('node', ['dist/server.js'], { cwd: API_DIR, env, stdio: 'ignore' });
  const site = spawn('python3', ['-m', 'http.server', '8795', '--bind', '127.0.0.1'], { cwd: SITE, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 1500));
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const ctx = await b.newContext({ viewport: { width: 1366, height: 860 }, locale: 'pt-BR' });
  await ctx.route(/fonts\.g|viacep/, r => r.request().url().includes('viacep')
    ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ logradouro: 'Avenida Paulista', bairro: 'Bela Vista', localidade: 'São Paulo', uf: 'SP' }), headers: { 'access-control-allow-origin': '*' } })
    : r.abort());
  const p = await ctx.newPage(); const erros = [];
  p.on('pageerror', e => erros.push(p.url().split('/').pop() + ': ' + e.message));
  const espera = (ms = 700) => p.waitForTimeout(ms);

  // 1) ligar o modo API pela URL
  await p.goto(B + `index.html?api=${API}`); await espera(1200);
  ok(await p.evaluate(() => Loja.modoApi()), 'modo API ligado com ?api=');
  ok(await p.locator('#trilho .produto').count() === 10, 'início mostra produtos vindos da API');
  sql("UPDATE \"Produto\" SET estoque = 0 WHERE id = 'colares-dourado-lumiere'");
  await p.goto(B + 'produto.html?id=colares-dourado-lumiere'); await espera();
  ok(await p.locator('#adicionar').isDisabled(), 'estoque zerado no banco aparece esgotado no site');
  sql("UPDATE \"Produto\" SET estoque = 5 WHERE id = 'colares-dourado-lumiere'");

  // 2) login errado e certo
  await p.goto(B + 'entrar.html'); await espera();
  await p.fill('#email', 'luiza@eclat.com'); await p.fill('#senha', 'errada'); await p.click('#formEntrar button[type=submit]'); await espera();
  ok((await p.locator('#erro-senha').innerText()).includes('incorretos'), 'senha errada: mensagem da API');
  await p.fill('#senha', '123456'); await p.click('#formEntrar button[type=submit]'); await espera(1200);
  ok(p.url().includes('conta.html'), 'login pela API leva para a conta');
  ok(await p.locator('.pedido').count() === 3, 'minha conta mostra os 3 pedidos do banco');

  // 3) favorito salvo no banco
  await p.goto(B + 'produto.html?id=aneis-dourado-calme'); await espera();
  await p.click('.coracao-grande'); await espera();
  ok(sql("SELECT count(*) FROM \"Favorito\" WHERE \"produtoId\" = 'aneis-dourado-calme'") === '1', 'favorito gravado no banco');

  // 4) compra: anel com aro e gravação, cupom e Pix
  const estoqueAntes = +sql("SELECT estoque FROM \"Produto\" WHERE id = 'aneis-dourado-calme'");
  await p.click('[data-aro="16"]');
  await p.click('#adicionar'); await espera(); await p.keyboard.press('Escape');
  await p.goto(B + 'sacola.html'); await espera();
  await p.fill('#cupom', 'eclat10'); await p.click('#formCupom button'); await espera(300);
  await p.goto(B + 'checkout.html'); await espera();
  await p.check('input[value=pix]'); await espera(200);
  const totalTela = await p.locator('#resumo .total strong').innerText();
  await p.click('#resumo button[type=submit]'); await espera(1800);
  ok((await p.locator('h1').innerText()).includes('Pedido confirmado'), 'pedido confirmado pela API');
  ok((await p.locator('main').innerText()).includes('EC10454'), 'número do pedido vem do servidor (EC10454)');
  const totalBanco = +sql("SELECT \"totalCentavos\" FROM \"Pedido\" WHERE id = 4");
  ok(totalTela.replace(/\D/g, '') === String(totalBanco), `total da tela igual ao do banco (${totalTela} = ${totalBanco})`);
  ok(+sql("SELECT estoque FROM \"Produto\" WHERE id = 'aneis-dourado-calme'") === estoqueAntes - 1, 'estoque baixou no banco');
  ok(sql("SELECT tamanho||'/'||\"cupomCodigo\"||'/'||status FROM \"ItemPedido\" i JOIN \"Pedido\" p ON p.id = i.\"pedidoId\" WHERE p.id = 4") === '16/ECLAT10/AGUARDANDO', 'aro, cupom e status gravados');

  // 5) estoque acabou entre a sacola e o checkout: o servidor recusa
  await p.goto(B + 'produto.html?id=brincos-dourado-calisson'); await espera();
  await p.click('#adicionar'); await espera(); await p.keyboard.press('Escape');
  sql("UPDATE \"Produto\" SET estoque = 0 WHERE id = 'brincos-dourado-calisson'");
  await p.goto(B + 'checkout.html'); await espera();
  await p.evaluate(() => { const l = JSON.parse(localStorage.eclat_produtos); l.find(x => x.id === 'brincos-dourado-calisson').estoque = 9; localStorage.eclat_produtos = JSON.stringify(l); });
  await p.check('input[value=pix]'); await p.click('#resumo button[type=submit]'); await espera(1500);
  ok((await p.locator('.aviso').last().innerText()).includes('esgotou'), 'servidor recusa quando o estoque acabou');
  ok(sql('SELECT count(*) FROM "Pedido"') === '4', 'nenhum pedido a mais foi criado');

  // 6) dados da conta
  await p.goto(B + 'conta.html#dados'); await espera();
  await p.click('[data-aba="dados"]'); await espera(300);
  await p.fill('#telefone', '(11) 91234-5678'); await p.click('#formDados button[type=submit]'); await espera();
  ok(sql("SELECT telefone FROM \"Usuario\" WHERE email = 'luiza@eclat.com'") === '(11) 91234-5678', 'telefone salvo no banco');
  await p.click('#sair'); await espera();
  ok(await p.evaluate(() => !localStorage.eclat_token), 'sair apaga o token');

  // 7) painel administrativo
  await p.goto(B + 'entrar.html'); await espera();
  await p.fill('#email', 'admin@eclat.com'); await p.fill('#senha', 'eclat2025'); await p.click('#formEntrar button[type=submit]'); await espera(1500);
  ok(p.url().includes('admin/index.html'), 'admin entra no painel pela API');
  ok(await p.locator('#restaurar').isHidden(), '"restaurar exemplo" escondido no modo API');
  await p.goto(B + 'admin/pedidos.html'); await espera(1200);
  ok(await p.locator('#linhas tr').count() === 4, 'painel lista os 4 pedidos do banco');
  await p.selectOption('#st-EC10454', 'aprovado'); await espera(1000);
  ok(sql('SELECT status FROM "Pedido" WHERE id = 4') === 'APROVADO', 'mudar status grava no banco');
  await p.selectOption('#st-EC10451', 'aguardando'); await espera(1000);
  ok((await p.locator('.aviso').last().innerText()).includes('Não dá para mudar'), 'mudança proibida mostra o erro da API');
  ok(sql('SELECT status FROM "Pedido" WHERE id = 1') === 'ENTREGUE', 'pedido entregue continua entregue');
  await p.goto(B + 'admin/estoque.html?categoria=aneis'); await espera(1200);
  const est = +sql("SELECT estoque FROM \"Produto\" WHERE id = 'aneis-dourado-calme'");
  await p.locator('tr[data-id="aneis-dourado-calme"] [data-delta="1"]').click(); await espera(1000);
  ok(+sql("SELECT estoque FROM \"Produto\" WHERE id = 'aneis-dourado-calme'") === est + 1, 'ajustar estoque +1 no banco');
  await p.click('#novo'); await p.fill('#pNome', 'Aurora Nova'); await p.fill('#pDesc', 'Anel de teste pela API'); await p.fill('#pPreco', '350,00'); await p.fill('#pEstoque', '4');
  await p.click('#formProduto button[type=submit]'); await espera(1200);
  ok(sql("SELECT \"precoCentavos\"||'/'||estoque FROM \"Produto\" WHERE nome = 'Aurora Nova'") === '35000/4', 'produto novo criado no banco');
  await p.locator('tr', { hasText: 'Aurora Nova' }).locator('[data-apagar]').click(); await espera(1000);
  ok(sql("SELECT ativo FROM \"Produto\" WHERE nome = 'Aurora Nova'") === 'f', 'remover desativa no banco');

  // 8) API fora do ar: volta ao modo demonstração com aviso
  api.kill(); await new Promise(r => setTimeout(r, 500));
  await p.goto(B + 'index.html'); await espera(1500);
  ok(await p.evaluate(() => !Loja.modoApi() && window.EclatApi.falhou), 'API fora do ar: modo demonstração nesta visita');
  ok((await p.locator('.aviso').last().innerText()).includes('Não foi possível conectar'), 'aviso de API indisponível');
  ok(await p.locator('#trilho .produto').count() === 10, 'loja continua funcionando');

  // 9) desligar pela URL
  await p.goto(B + 'index.html?api=off'); await espera(800);
  ok(await p.evaluate(() => !Loja.modoApi() && localStorage.eclat_api_url === 'off'), '?api=off volta ao modo demonstração (e fica salvo)');

  ok(!erros.length, 'sem erros de JavaScript: ' + erros.join(' | '));
  await b.close(); site.kill();
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTODOS OS TESTES PASSARAM');
  process.exit(falhas ? 1 : 0);
})();
