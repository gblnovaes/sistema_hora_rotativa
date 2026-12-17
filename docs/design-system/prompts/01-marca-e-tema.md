# Prompt 1 — Marca, tema e componentes

Implemente a identidade visual do Nexora no projeto, seguindo o design system em docs/design-system/ (README.md, tokens.json e brand/). Antes de mexer em qualquer coisa, leia: docs/design-system/README.md, docs/architecture/, src/renderer/src/presentation/theme/tokens.ts, theme.ts, layout/AppShell.tsx, auth/LoginPage.tsx, components/ e package.json (config do electron-builder).

## Regras de trabalho

- Windows/PowerShell nos comandos. TDD onde houver lógica (tokens, ViewModels). Clean Architecture e MVVM: tema e componentes ficam em presentation/; nenhuma dependência nova em domain/ ou application/.
- Um commit por etapa, em inglês, conventional commits, curto e sem ambiguidade (ex.: `feat(theme): add Nexora color tokens`). Sem Co-Authored-By.
- No fim de cada etapa rode `npm run verify`. Só siga se passar.
- Nunca use cor, raio ou espaçamento literal em componentes: tudo vem de tokens.ts via tema MUI.

## Etapa 1 — Tokens (tokens.ts)

Use docs/design-system/tokens.json como fonte dos valores (claro e escuro), mantendo a estrutura e os nomes exportados quando possível (se renomear, ajuste os usos). Crie testes de contraste (WCAG AA) para os pares texto/fundo.

Resumo claro: page #F4F6FA | card #FFFFFF | sunken #E9EDF4 | line #DDE2EC | ink #14213D | brand/sidebar #17305A | primary #2F55C8 (hover #2342A6, soft #E4EAFB) | amber #E8A13B.
Status (texto/fundo): success #187A52/#DDF3E8 | warning #7A4E00/#FCEBC8 | danger #B3261E/#FBE1DE | info #14607F/#DCEFF7.
Domínio (bg/fg/mark): work #E4EAFB/#1F3C96/#2F55C8 | restFixed #E6E9F0/#3F495C/#7D8799 | restRotating #FCEBC8/#6B4300/#B87400 | vacation #D9EEF5/#124F67/#2F7F9F | inss #F5DFE5/#7A2D44/#8D3D52.
Heatmap 1–4: #E4EAFB #B9C7F3 #6F8AE0 #2F55C8.
Escuro: page #0E1526 | card #151E33 | sidebar #101C38 | primary #8FA8F5 | demais valores no tokens.json.
Espaçamento 4/8/12/16/24/32/48. Raios xs 4, sm 8, md 14, lg 20, pill 999.
Tipografia: display = Manrope (títulos 24/700, KPI 32/800, tabular-nums); texto = Inter (14/20). Instale `@fontsource/manrope` e `@fontsource/inter` e importe no renderer (app offline; sem Google Fonts via link).

## Etapa 2 — Tema MUI (theme.ts)

buildTheme(mode) a partir dos tokens: palette primary/success/warning/error/info, background.default = page, paper = card, text.primary/secondary = ink/inkMuted, shape.borderRadius = 14. Overrides: Button (sem caixa-alta, raio sm, altura 40), TextField (raio sm, borda lineStrong), Card/Paper (raio md, borda line 1px), Table (cabeçalho sunken, overline 11px), Chip, Alert (com ícone). Foco visível: outline 2px focusRing, offset 2px. Respeite prefers-reduced-motion.

## Etapa 3 — Logotipo e ícone

- Copie docs/design-system/brand/*.svg para src/renderer/src/assets/brand/ (app-icon para build/ ou resources/, conforme o electron-builder; ajuste `icon` e gere .ico).
- Crie presentation/components/BrandLogo.tsx (variant 'horizontal' | 'mark', tone 'light' | 'reverse', height), aria-label "Nexora".
- AppShell.tsx (~linha 178): tile (mark-reverse) + "NEXORA" (Manrope 800, letter-spacing .04em) + "GESTÃO CORPORATIVA" (10px, .14em, onSidebarMuted).
- LoginPage.tsx (~linha 73): painel esquerdo sidebar com logo reverse e a frase "Folgas justas, escala sem planilha."; formulário à direita.
- index.html: <title>Nexora</title> e favicon com nexora-mark.svg.

## Etapa 4 — Componentes de domínio (presentation/components/)

Com teste (Vitest + Testing Library), sem lógica de negócio fora do ViewModel:

- RestBadge (work | restFixed | restRotating | vacation | inss): cor + marcador de forma + rótulo em português.
- StatusBadge (success | warning | danger | info | neutral): sempre ícone + palavra.
- KpiCard (label, value, footer).
- WeekGrid: linhas = colaboradores, colunas Seg–Dom; célula "8h24" / "Folga" / "Rotativa" (borda tracejada âmbar); role="grid", gridcell com aria-label, setas.
- HeatmapEquilibrio: escala heat-1..4, número na célula, texto ink (onPrimary no nível 4).
  Aplique nas telas existentes (Dashboard, Escala, Colaboradores, Equilíbrio) sem alterar ViewModels nem contratos IPC.

## Etapa 5 — Documentação

Atualize docs/design-system/README.md com tokens finais, logotipo (variantes e regras) e lista de componentes.

## Critérios de aceite

- Tema claro e escuro, troca sem recarregar.
- Zero cores literais em .tsx (busque "#" e "rgb(").
- Contraste AA nos pares definidos (teste automatizado).
- `npm run verify` e `npm run build` passam.
- Cada etapa em commit separado.
  Ao terminar, liste o que mudou por etapa e qualquer divergência.
