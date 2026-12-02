# Pocketbook

**Finanças pessoais com alegria.** Um PWA pensado para o celular, para quem mora no Brasil e recebe
em dólar: anote gastos, guarde dinheiro, acompanhe cada dólar da Deel até a Husky e o banco, e
aprenda finanças com os seus próprios números, sem culpa e sem julgamento.

Roda num Mac em casa, acessível só pela Tailscale, com um servidor MCP para a sua IA ler e anotar
dados por você.

> **Situação:** começo do desenvolvimento. As etapas 0 a 3 de 11 (fundação, núcleo do dinheiro, casca do app e lançamentos)
> estão prontas. Veja o [roadmap](docs/roadmap.md) (em inglês). English version:
> [README.md](README.md).

## O que o MVP vai fazer

- **Anotar um gasto em segundos** pelo celular: teclado que preenche os centavos primeiro e os
  lugares recentes como atalhos.
- **Cartão de crédito do jeito brasileiro:** faturas com fechamento e vencimento, compras
  parceladas distribuídas pelas faturas.
- **Raio-X do câmbio:** em cada conversão de USD para BRL, a cotação efetiva contra a PTAX e quanto
  ficou em taxas, IOF e spread, mais o acumulado do ano.
- **Planejar:** orçamento mensal por categoria, metas, gastos recorrentes e assinaturas.
- **Aprender no caminho:** balões de glossário para CDI, Selic, IPCA, CET, IOF e companhia, o
  "como chegamos nesse número?" em cada métrica, simuladores, lições curtas e descobertas.
- **Sua IA como visita cuidadosa:** pelo servidor MCP, Claude, Codex ou outra IA lança um extrato
  por você, com pré-visualização, sem duplicar, com histórico e botão de desfazer.
- Português (padrão) e inglês, modo claro e escuro, acessível, com animações fluidas que respeitam
  a preferência de movimento reduzido.

Nada no Pocketbook é recomendação de investimento.

## Começando

Requisitos: Docker (OrbStack ou Docker Desktop) e pnpm 12
([instalação](https://pnpm.io/installation)). O pnpm baixa sozinho a versão certa do Node.js (26)
para o projeto.

```bash
pnpm run bootstrap   # .env, dependências, banco local com dados fictícios, navegadores de teste
pnpm dev             # http://localhost:3210
pnpm check           # lint, tipos, testes, varredura de segredos, e2e
```

## Documentação (em inglês)

- [AGENTS.md](AGENTS.md): como contribuir (pessoas e IAs), comandos, convenções, regras de dinheiro,
  glossário PT → EN.
- [docs/product.md](docs/product.md): visão do produto.
- [docs/design.md](docs/design.md): direção visual, telas, fluxos, textos e movimento.
- [docs/decisions/](docs/decisions/): decisões de arquitetura (ADRs).
- [docs/roadmap.md](docs/roadmap.md): etapas e situação.

## Licença

Ainda sem licença escolhida; por enquanto, todos os direitos reservados.
