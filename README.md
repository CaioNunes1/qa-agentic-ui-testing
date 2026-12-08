# QA com IA agêntica: testes de UI com Claude Code + Playwright

Projeto de portfólio de **QA**. Testei a interface de uma aplicação web de três formas: com um agente de IA guiado por prompts em linguagem natural, com testes automatizados fixos e com teste exploratório.

> Este repositório é um fork de [derailed-dash/agentic-ui-testing](https://github.com/derailed-dash/agentic-ui-testing), criado por **Darren "Dazbo" Lester** para um codelab do Google. O codelab original usa Gemini CLI / Antigravity. Eu fiz o mesmo tutorial com **Claude Code** e acrescentei meus próprios testes e um relatório de bugs. O README original está em [README-original.md](README-original.md).

## Objetivo

Verificar na prática como um agente de IA pode testar uma interface, controlando um navegador de verdade, e comparar isso com a automação de testes tradicional.

A aplicação testada (`demo-app/`) é um dashboard React simples com login, cards de telemetria, logs de segurança e página de perfil.

## Ferramentas

| Ferramenta | Uso |
|---|---|
| **Claude Code** | Agente de IA que interpreta os prompts e conduz os testes |
| **Playwright MCP** | Dá ao agente controle do navegador (clicar, preencher, ler a página, tirar prints) |
| **Playwright CLI + skill** | Automação de navegador pelo terminal, usada pelo agente por meio de uma skill |
| **@playwright/test** | Framework dos testes automatizados fixos |
| **TypeScript** | Linguagem dos testes |

## O que eu fiz

### 1. Testes guiados por prompts em linguagem natural
Pedi ao agente, em português, coisas como: *"faça login como admin, verifique se o título é 'System Overview', tire um screenshot e leia a telemetria duas vezes com 3 segundos de intervalo"*. O agente navegou, validou o que foi pedido e devolveu os dados em tabela.

![Dashboard após o login](output/dashboard.png)

### 2. Testes automatizados fixos (`tests/`)
Cinco testes com `@playwright/test`. Eles usam seletores acessíveis (`getByRole`, `getByLabel`), sem seletores CSS frágeis:

- ✅ Login com sucesso
- ✅ Login com senha errada
- ✅ Logout
- ✅ Cards de telemetria aparecem no dashboard (2 testes)

### 3. Teste exploratório com relatório de bugs
Pedi ao agente que agisse como QA sênior e testasse casos de borda: campos vazios, caracteres especiais, XSS, textos longos, recarregar a página logado, botão "voltar" após o logout e tela de celular.

Resultado: **15 bugs**, cada um com passos para reproduzir, resultado esperado, resultado obtido e severidade.
📄 [output/relatorio-bugs-qa.md](output/relatorio-bugs-qa.md)

| Logs de segurança | Bug de layout no celular |
|---|---|
| ![Security Logs](output/security-logs.png) | ![Layout quebrado em 375px](output/qa-mobile-logs.png) |

## Aprendizado: IA flexível × script fixo

Durante o projeto, o texto do botão de login mudou de **"Initialize Connection"** para **"Entrar"**.

- **O agente de IA** percebeu a mudança pelo snapshot da página e continuou testando normalmente.
- **Os testes fixos** falharam todos, porque procuram o botão pelo nome antigo.

Deixei essa mudança no repositório de propósito, como demonstração. **Os 5 testes falham no estado atual.** Cada abordagem tem seu papel:

| | Teste guiado por IA | Teste com script fixo |
|---|---|---|
| Ponto forte | Flexível, se adapta à interface, ótimo para explorar e achar bugs | Repetível, rápido, barato, ideal para CI e regressão |
| Ponto fraco | Pode variar entre execuções e custa mais | Quebra quando a interface muda e precisa de manutenção |

Para ver os testes passarem, volte o texto do botão em `demo-app/src/App.jsx` para `Initialize Connection`.

## Como rodar (Windows)

**Pré-requisitos:** [Node.js](https://nodejs.org/) 20 ou mais recente e [Git](https://git-scm.com/download/win).

1. Clone o repositório e entre na pasta:
   ```powershell
   git clone https://github.com/CaioNunes1/qa-agentic-ui-testing.git
   cd qa-agentic-ui-testing
   ```
2. Instale as dependências dos testes e o navegador Chromium:
   ```powershell
   npm install
   npx playwright install chromium
   ```
3. Instale as dependências da aplicação:
   ```powershell
   cd demo-app
   npm install
   cd ..
   ```
4. Rode os testes. O Playwright sobe a aplicação sozinho em `http://localhost:5173`:
   ```powershell
   npx playwright test
   ```
5. Veja o relatório em HTML:
   ```powershell
   npx playwright show-report
   ```

Para abrir a aplicação manualmente: `cd demo-app` e depois `npm run dev`. Login: `admin` / `password`.

### Usando com o Claude Code (opcional)
Para repetir os testes guiados por IA, adicione o servidor Playwright MCP ao Claude Code:
```powershell
claude mcp add playwright npx @playwright/mcp@latest
```
Depois é só pedir em linguagem natural, por exemplo: *"acesse http://localhost:5173, faça login como admin e tire um screenshot do dashboard"*.

## Créditos

- Projeto original, aplicação de demonstração e codelab: **Darren "Dazbo" Lester**, em [derailed-dash/agentic-ui-testing](https://github.com/derailed-dash/agentic-ui-testing)
- [Codelab: Automated UI Testing with Antigravity CLI](https://codelabs.developers.google.com/agentic-ui-testing-with-antigravity-cli)
- Adaptação para Claude Code, testes automatizados e relatório de bugs: feitos por mim neste fork.
