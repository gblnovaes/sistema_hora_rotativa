# Prompts de implementação — Nexora

Execute no Cursor (modo Agent), **um arquivo por vez, nesta ordem**, com commit ao fim de cada etapa.

| Ordem | Arquivo                        | O que entrega                                            |
| ----- | ------------------------------ | -------------------------------------------------------- |
| 1     | `01-marca-e-tema.md`           | Tokens, tema MUI, logotipo, componentes de domínio, docs |
| 2     | `02-tela-acesso.md`            | Tela de Acesso (UsersPage) no novo design                |
| 3     | `03-colaboradores-destaque.md` | Tela "Ver tudo" dos colaboradores em destaque            |

Referências: `docs/design-system/tokens.json` (valores claro/escuro), `docs/design-system/brand/` (logotipos) e o canvas "Nexora — UI das telas" no claude.ai (telas Dashboard, Escala, Colaboradores, Equilíbrio, Acesso, Ver tudo).

Regras comuns: Windows/PowerShell, TDD, Clean Architecture + MVVM, commits em inglês no padrão conventional commits (um por etapa), sem Co-Authored-By, `npm run verify` antes de cada commit, sem cor/raio/espaçamento literal em .tsx.
