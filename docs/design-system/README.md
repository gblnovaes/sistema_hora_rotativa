# Design System

Dashboard corporativo: sidebar fixa + topbar, grade de 8px, tipografia sóbria, foco em
densidade de informação e legibilidade. Tema claro e escuro, trocados sem recarregar a página.

A fonte única de verdade são os tokens em
`src/renderer/src/presentation/theme/tokens.ts`, consumidos pelo tema MUI em `theme.ts`.
Componentes não usam cor, raio ou espaçamento literal.

## Cores

Cada modo tem superfície, tinta, marca, primária, âmbar, pares semânticos (texto/fundo),
domínio (fundo / texto / marca) e heatmap de 1 a 4.

### Claro

| Token                                            | Valor                                                                                                      |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| page / card / sunken                             | `#f4f6fa` / `#ffffff` / `#e9edf4`                                                                          |
| line / lineStrong                                | `#dde2ec` / `#7d8799`                                                                                      |
| ink / inkMuted / inkSubtle                       | `#14213d` / `#4a5568` / `#5f6b7e`                                                                          |
| brand / onBrand                                  | `#17305a` / `#ffffff`                                                                                      |
| sidebar / onSidebar / onSidebarMuted             | `#17305a` / `#ffffff` / `#b9c6e4`                                                                          |
| sidebarHover                                     | `#ffffff1f`                                                                                                |
| sidebarActive / onSidebarActive                  | `#ffffff` / `#17305a`                                                                                      |
| primary / primaryHover / primarySoft / onPrimary | `#2f55c8` / `#2342a6` / `#e4eafb` / `#ffffff`                                                              |
| focusRing                                        | `#2f55c8`                                                                                                  |
| amber / onAmber                                  | `#e8a13b` / `#1b1405`                                                                                      |
| success / warning / danger / info                | `#187a52` sobre `#ddf3e8`, `#7a4e00` sobre `#fcebc8`, `#b3261e` sobre `#fbe1de`, `#14607f` sobre `#dceff7` |
| work                                             | `#e4eafb` / `#1f3c96` / `#2f55c8`                                                                          |
| restFixed                                        | `#e6e9f0` / `#3f495c` / `#7d8799`                                                                          |
| restRotating                                     | `#fcebc8` / `#6b4300` / `#b87400`                                                                          |
| vacation                                         | `#d9eef5` / `#124f67` / `#2f7f9f`                                                                          |
| inss                                             | `#f5dfe5` / `#7a2d44` / `#8d3d52`                                                                          |
| heat 1–4                                         | `#e4eafb` `#b9c7f3` `#6f8ae0` `#2f55c8`                                                                    |

### Escuro

| Token                                            | Valor                                                                                                      |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| page / card / sunken                             | `#0e1526` / `#151e33` / `#0a1020`                                                                          |
| line / lineStrong                                | `#26304a` / `#5d6b88`                                                                                      |
| ink / inkMuted / inkSubtle                       | `#eaf0fb` / `#a9b4ca` / `#8f9bb3`                                                                          |
| brand / onBrand                                  | `#3b5ea8` / `#ffffff`                                                                                      |
| sidebar / onSidebar / onSidebarMuted             | `#101c38` / `#eaf0fb` / `#a9b4ca`                                                                          |
| sidebarHover                                     | `#ffffff14`                                                                                                |
| sidebarActive / onSidebarActive                  | `#e6ecfb` / `#17305a`                                                                                      |
| primary / primaryHover / primarySoft / onPrimary | `#8fa8f5` / `#b0c1fa` / `#1b2a55` / `#0e1526`                                                              |
| focusRing                                        | `#8fa8f5`                                                                                                  |
| amber / onAmber                                  | `#e8a13b` / `#1b1405`                                                                                      |
| success / warning / danger / info                | `#6fd3a3` sobre `#123a2b`, `#f2c46b` sobre `#3f2e0c`, `#ff9b92` sobre `#4a1b1a`, `#7ccbe8` sobre `#11364a` |
| work                                             | `#1d2b5a` / `#b6c6fa` / `#8fa8f5`                                                                          |
| restFixed                                        | `#252d40` / `#c5ccda` / `#8f9bb3`                                                                          |
| restRotating                                     | `#4a3510` / `#f7d58e` / `#e8a13b`                                                                          |
| vacation                                         | `#12394a` / `#a9dcee` / `#5db6d6`                                                                          |
| inss                                             | `#4a1f2d` / `#f2bfcd` / `#d4748d`                                                                          |
| heat 1–4                                         | `#1b2a55` `#2b4283` `#4c66b8` `#8fa8f5`                                                                    |

`onBrand` é `#ffffff` nos dois modos. No escuro, `onSidebar` acompanha `ink` (`#eaf0fb`) e
`onSidebarActive` permanece `#17305a`. O par âmbar se repete. `sidebarHover` é uma velatura
sobre a sidebar. O texto do heatmap 1–3 é `ink`; o nível 4 usa `onPrimary`. Contagem zero usa
`sunken`, fora da escala.

O arquivo de origem anota 6.5:1 para `primary` sobre `page` no claro. O app mantém o hex
oficial; o teste exige AA (4.5:1).

Contraste mínimo **WCAG AA** (4.5:1) nos pares texto/fundo, coberto por
`tokens.contrast.test.ts`. A cor nunca é o único indicador: ícone, forma ou texto acompanham.

Gráficos de cobertura usam `primary` → `primaryHover`, com trilha `sunken`.

## Espaço, raio e tipo

- **Espaçamento:** 4 / 8 / 12 / 16 / 24 / 32 / 48. A unidade do `theme.spacing` do MUI continua 8,
  então 4px é `spacing(0.5)` e 48px é `spacing(6)`. O espaço entre ícone e texto é 4px.
- **Raio:** xs 4, sm 8, md 14, lg 20, pill 999. `shape.borderRadius` do MUI é 14.
- **Texto (Inter, com Segoe UI na pilha):** body 14/20/400, body strong 14/20/600, caption
  12/16/400, overline 11/16/600 com 0.08em.
- **Títulos (Manrope):** display 32/40/800 (login), h1 24/32/700 (título da página), h2
  20/28/700, h3 16/24/600. KPI 32/36/800 e KPI menor 20/24/700, com `tabular-nums`.
  As fontes vêm de `@fontsource` (o app é offline).
- **Wordmark:** "NEXORA" em Manrope 16/800, espaçamento 0.04em. "GESTÃO CORPORATIVA" em 10px,
  espaçamento 0.14em, cor `onSidebarMuted`.

Sombras de card e popover mudam com o modo. Login, saudação e pílula usam a mesma sombra nos
dois, porque esses três valores não estão no arquivo de tokens.

Foco visível: outline de 2px em `focusRing`, com offset de 2px. `prefers-reduced-motion`
zera transição e animação.

## Logotipo

Arquivos em `docs/design-system/brand/` e cópia em `src/renderer/src/assets/brand/`.
O componente `BrandLogo` escolhe o arquivo; não repinta o SVG.

| Variante                  | Uso                                                                              |
| ------------------------- | -------------------------------------------------------------------------------- |
| `nexora-logo.svg`         | Horizontal sobre fundo claro (`variant="horizontal"` `tone="light"`).            |
| `nexora-logo-reverse.svg` | Horizontal sobre a sidebar (`tone="reverse"`). Login.                            |
| `nexora-mark.svg`         | Símbolo sobre fundo claro. Favicon.                                              |
| `nexora-mark-reverse.svg` | Símbolo sobre a sidebar.                                                         |
| `nexora-logo-stacked.svg` | Marca empilhada. Não entra no componente; reservada a peças estreitas.           |
| `nexora-app-icon`         | Ícone da janela. `build/icon.ico` no Windows (`build.icon` do electron-builder). |

Regras: área de respiro de pelo menos a altura do símbolo; não distorcer; não trocar as cores
do arquivo; não aplicar sombra no desenho. `alt` e `aria-label` são "Nexora". A altura entra
pela prop `height`; a largura segue a proporção do arquivo.

No AppShell o símbolo é `mark` / `reverse` a 32px, ao lado do wordmark. No login o painel
escuro usa o horizontal `reverse` a 32px. O favicon é `nexora-mark.svg`.

## Componentes

Base MUI com o tema próprio, mais:

- `BrandLogo` — `horizontal` ou `mark`, `light` ou `reverse`, com `height`.
- `RestBadge` — trabalho e folga fixa (quadrado), folga rotativa (círculo), férias (losango),
  INSS (triângulo). Rótulos: Trabalho, Folga fixa, Folga rotativa, Férias, INSS. A célula pode
  trocar o texto.
- `StatusBadge` — success, warning, danger, info ou neutral, sempre ícone e palavra. Neutral
  usa `sunken` e `inkMuted`.
- `KpiCard` — rótulo, valor em Manrope 32/800 e rodapé.
- `WeekGrid` — colaboradores × Seg–Dom, `role="grid"`, `gridcell` com `aria-label` e setas.
  Trabalho mostra "8h24", folga fixa "Folga", rotativa "Rotativa" com borda tracejada âmbar.
- `HeatmapEquilibrio` — células heat 1–4 com o número dentro. Texto `ink` nos níveis 1–3,
  `onPrimary` no nível 4. Zero fica em `sunken`.

Telas que os usam: Dashboard (`KpiCard`, `StatusBadge`), Escala (`WeekGrid`, `RestBadge`),
Colaboradores (`StatusBadge`), Equilíbrio (`HeatmapEquilibrio`).

## Telas

1. Dashboard — KPIs e cobertura por dia.
2. Escala semanal — `WeekGrid`, gerar/regerar, troca manual com revalidação.
3. Colaboradores — CRUD e grupo (A/B).
4. Regras e cobertura — horas, almoço, cobertura mínima por dia.
5. Equilíbrio — heatmap de folgas por colaborador × dia.
6. Diagnóstico — logs, métricas e exportação.

## Acessibilidade

Navegação por teclado, foco visível, `aria-*` na grade de escala, contraste AA.
