# Relatório de bugs: Omni-Dash (http://localhost:5173)

**Data:** 08/12/2026 · **Ambiente:** Chromium (Playwright), Vite dev server · **Escopo:** Login, Dashboard, Security Logs, Profile, sessão e navegação

## Resumo

| ID | Título | Severidade |
|---|---|---|
| BUG-01 | Recarregar a página derruba a sessão | Alta |
| BUG-02 | Display Name salvo não é guardado nem usado em lugar nenhum | Alta |
| BUG-03 | Perfil aceita salvar o nome vazio | Média |
| BUG-04 | Dashboard diz "0 ameaças" mas o log tem um evento HIGH | Média |
| BUG-05 | A aplicação não tem rotas: URL fixa e o "voltar" sai do app | Média |
| BUG-06 | Layout quebra no celular (rolagem horizontal, conteúdo cortado) | Média |
| BUG-07 | Login sem limite de tentativas e credenciais mostradas na tela | Média (segurança) |
| BUG-08 | Depois do logout, o novo login reabre a última aba, e não o Dashboard | Baixa |
| BUG-09 | Mensagem de erro do login não some ao corrigir os campos | Baixa |
| BUG-10 | Usuário não aceita espaços extras e diferencia maiúsculas | Baixa |
| BUG-11 | Campos sem limite de tamanho (`maxlength`) | Baixa |
| BUG-12 | Severidades LOW e INFO têm a mesma aparência | Baixa |
| BUG-13 | Texto do botão de login mistura idiomas ("Entrar" numa interface em inglês) | Baixa |
| BUG-14 | Erro de texto "System Boot Sequential" e logs com datas fixas | Baixa |
| BUG-15 | Campos de login sem atributo `autocomplete` | Trivial |

---

## BUG-01: Recarregar a página derruba a sessão (Alta)

**Passos:**
1. Fazer login com `admin` / `password`.
2. Ir para "Security Logs".
3. Recarregar a página (F5).

**Esperado:** o usuário continua logado e na mesma tela.
**Obtido:** volta para a tela de login. A sessão existe só na memória do React (`useState`, em `App.jsx:213`), sem nada guardado no navegador ou no servidor.

## BUG-02: Display Name salvo não é guardado nem usado em lugar nenhum (Alta)

**Passos:**
1. Login → Profile.
2. Trocar "Display Name" para "Novo Nome" e clicar em "Update Profile". O botão mostra "Saved".
3. Ver o cabeçalho e depois ir para Dashboard e voltar para Profile.

**Esperado:** o cabeçalho mostra "Operator: Novo Nome" e o campo continua com o novo nome.
**Obtido:** o cabeçalho continua "Operator: admin" (texto fixo em `App.jsx:277`) e o campo volta para "Dazbo". `handleSave` só mostra o aviso "Saved" e não salva nada (`App.jsx:182-184`). O usuário recebe uma confirmação falsa de que salvou.

## BUG-03: Perfil aceita salvar o nome vazio (Média)

**Passos:** Profile → apagar todo o Display Name → clicar em "Update Profile".
**Esperado:** aparece um erro de validação e não salva.
**Obtido:** mostra "Saved" normalmente. O campo não tem `required` nem outra validação.

## BUG-04: Dashboard diz "0 ameaças" mas o log tem um evento HIGH (Média)

**Passos:** Login → ver o Dashboard ("Active Threats: 0", "Perimeter Secure", "Status: OPTIMAL") → abrir Security Logs.
**Esperado:** os números do Dashboard batem com os logs.
**Obtido:** existe um "Unauthorized Access Attempt" com severidade HIGH vindo de `IP 192.168.1.45`, mas o Dashboard diz que o perímetro está seguro. Os dois valores estão fixos no código, sem ligação entre si.

## BUG-05: A aplicação não tem rotas: URL fixa e o "voltar" sai do app (Média)

**Passos:**
1. Login → clicar em Security Logs e depois em Profile.
2. Ver a URL e clicar em "Voltar" no navegador.

**Esperado:** cada aba tem sua própria URL (ex.: `/logs`, `/profile`), o "voltar" vai para a aba anterior e dá para abrir uma aba direto por link ou favorito.
**Obtido:** a URL fica sempre `http://localhost:5173/` e o histórico não muda. O "voltar" (inclusive depois do logout) sai da aplicação; no teste ele foi para `about:blank`.
**Observação:** voltar depois do logout **não** reabre o dashboard, então dados autenticados não vazam.

## BUG-06: Layout quebra no celular (Média)

**Passos:** abrir em 375×667 (iPhone SE) → login → Security Logs.
**Esperado:** layout responsivo, com o menu lateral recolhido ou num menu tipo hambúrguer.
**Obtido:** o menu lateral ocupa quase metade da tela e a página fica com 709px de largura numa tela de 375px (rolagem horizontal). A tabela, o título e o selo "Operator" ficam cortados. Print: `output/qa-mobile-logs.png`.

## BUG-07: Login sem limite de tentativas e credenciais mostradas na tela (Média, segurança)

**Passos:** errar a senha 20 vezes seguidas e depois usar a senha correta.
**Esperado:** bloqueio temporário, captcha ou atraso progressivo depois de algumas falhas.
**Obtido:** nenhum limite; o login funciona na 21ª tentativa. Além disso:
- a tela de login mostra o usuário e a senha ("Hint: Use admin / password");
- os placeholders dos campos são as próprias credenciais;
- a verificação acontece só no navegador, com os valores escritos no código (`App.jsx:25`).

Se for só um app de demonstração, é aceitável, mas precisa ficar documentado.

## BUG-08: Depois do logout, o novo login reabre a última aba (Baixa)

**Passos:** Login → Profile → Exit Gateway → login de novo.
**Esperado:** abrir no Dashboard.
**Obtido:** abre direto em "Operator Profile". O estado `view` não é limpo no logout (`App.jsx:258`).

## BUG-09: Mensagem de erro do login não some ao corrigir os campos (Baixa)

**Passos:** errar a senha → ver "Invalid telemetry credentials." → digitar de novo no campo de usuário.
**Esperado:** a mensagem some quando o usuário começa a corrigir.
**Obtido:** a mensagem continua na tela até o próximo envio.

## BUG-10: Usuário não aceita espaços extras e diferencia maiúsculas (Baixa)

**Passos:** entrar com usuário `" admin "` (com espaços) ou `ADMIN`, e senha `password`.
**Esperado:** o usuário é normalizado (espaços removidos, maiúsculas ignoradas), como é comum em nomes de usuário.
**Obtido:** "Invalid telemetry credentials.". Erro comum quando o usuário cola o nome com espaço.

## BUG-11: Campos sem limite de tamanho (Baixa)

**Passos:** colar 10.000 caracteres nos campos de login e no Display Name.
**Esperado:** um `maxlength` razoável (ex.: 64 ou 128).
**Obtido:** o campo aceita tudo; a tela não quebra, mas não há nenhum limite.

## BUG-12: Severidades LOW e INFO têm a mesma aparência (Baixa)

**Passos:** abrir Security Logs.
**Esperado:** cada nível de severidade tem uma cor diferente.
**Obtido:** só HIGH é vermelho; LOW e INFO são do mesmo cinza (`App.jsx:157-158`).

## BUG-13: Texto do botão de login mistura idiomas (Baixa)

**Passos:** abrir a tela de login.
**Esperado:** todo o texto no mesmo idioma.
**Obtido:** o botão diz "Entrar" e o resto da interface está em inglês ("Operator Identification", "Secure Terminal Access"). Essa mudança foi feita durante o projeto e quebrou os 5 testes automatizados em `tests/`, que procuram o botão "Initialize Connection". Ela foi mantida de propósito como demonstração (veja a seção "Aprendizado" do README).

## BUG-14: Erro de texto e logs com datas fixas (Baixa)

- O evento "System Boot Sequential" deveria ser "System Boot Sequence".
- Todos os logs são de 25/02/2026 e estão fixos no código (`App.jsx:142-147`), então nunca mudam.

## BUG-15: Campos de login sem `autocomplete` (Trivial)

O Chrome avisa: *"Input elements should have autocomplete attributes (suggested: current-password)"*. Falta `autocomplete="username"` e `autocomplete="current-password"`, o que atrapalha gerenciadores de senha.

---

## O que funcionou (sem bugs)

| Caso | Resultado |
|---|---|
| Enviar o login com campos vazios | Bloqueado pela validação do navegador ("Preencha este campo.") ✅ |
| Usuário e senha só com espaços | Rejeitado com mensagem de erro ✅ |
| XSS/SQLi no login (`<script>alert(1)</script>' OR '1'='1`) | Rejeitado, nenhum script rodou ✅ |
| XSS no Display Name (`<img src=x onerror=alert(1)>`) | Mostrado como texto, nenhum script rodou ✅ |
| Acentos e emoji (`Ção 🚀`) | Aceitos e mostrados corretamente ✅ |
| Texto de 10.000 caracteres no desktop | Sem quebra de layout ✅ |
| Voltar no navegador depois do logout | Não reabre a área logada ✅ |
| Login, Security Logs e Profile no console | Sem erros nem avisos ✅ |
| Aviso "Saved" no perfil | Volta para "Update Profile" depois de cerca de 2s ✅ |
