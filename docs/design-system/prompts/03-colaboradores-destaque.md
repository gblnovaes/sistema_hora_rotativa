# Prompt 3 — Colaboradores em destaque (Ver tudo)

Pré-requisito: Prompt 1 concluído.

Implemente a tela "Colaboradores em destaque — Ver tudo" e ligue o botão "Ver tudo" do card do Dashboard. Referência visual: artboard "Colaboradores em destaque · Ver tudo" do canvas de UI. Apenas presentation/; não altere domain/application nem contratos IPC.

Antes de codar, leia: pages/dashboard/DashboardPage.tsx, EmployeeList.tsx, dashboardViewData.ts (EmployeeSummary), employees/EmployeesPage.tsx (restSummary, labelOf, seleção de linha), employees/employeeDirectory.ts (EmployeeRecord, unitsOf, departmentOf), units/UnitCatalog, layout/AppShell.tsx (troca de páginas, ex.: page: 'employees') e layout/employeeSelection.ts.

Regras: TDD (ViewModel primeiro), Clean Architecture + MVVM, sem cor/raio/espaçamento literal, um commit em inglês: `feat(dashboard): add featured employees list page`. Sem Co-Authored-By. `npm run verify` antes.

Comportamento

1. Navegação: nova página no AppShell (ex.: page: 'featuredEmployees', sem item próprio no menu; "Dashboard" continua ativo). O "Ver tudo" do card "Colaboradores em destaque" chama onOpenFeaturedEmployees(); os "Ver tudo" de "Folgas da semana" e "Pendências" ficam como estão. Link "← Dashboard" volta.
2. Dados: FeaturedEmployeesViewModel lê de EmployeeDirectory.list() e UnitCatalog (não de dashboardMock). Linha: nome, matrícula, unidade principal (label do catálogo), departamento (departmentOf; "Vazio" em cinza itálico), horário (shift ou "—"), folgas (restSummary da unidade, em chips). Extraia restSummary/labelOf para módulo compartilhado em vez de duplicar.
3. Respeite o filtro de unidade do menu do topo (employeeSelection): pré-seleciona o filtro.
4. Filtros no ViewModel: unidade (Todas N | cada unidade com contagem), dia de folga (Qualquer dia | Seg..Dom), busca por nome ou matrícula (sem acento, sem diferenciar caixa). Ordenação por nome (asc/desc). Paginação de 10 em 10, "Mostrando X–Y de N".
5. Layout conforme o canvas: cabeçalho (h1 + "N colaboradores em M unidades · ordenados por nome" + "Exportar lista"), card com filtros, tabela e paginação. Unidade em badge (cor + texto). Linha focável/clicável (Enter): abre Colaboradores com aquele colaborador selecionado (mecanismo de seleção do EmployeesPage).
6. Exportar lista: CSV (UTF-8 com BOM, separador ;) da lista filtrada, pelo mecanismo de arquivo já usado no app.
7. Estados: carregando, vazio ("Nenhum colaborador encontrado" + "Limpar filtros") e erro. Acessibilidade: tabela com aria-label, th com aria-sort, paginação em nav com aria-current, botões com aria-label.
8. O card de 4 itens do dashboard passa a usar os 4 primeiros do ViewModel real, se hoje vem do dashboardMock.

Testes

- ViewModel: filtro por unidade e por dia de folga, busca com acento, ordenação, paginação (limites e página fora do intervalo), contagens por unidade, export CSV.
- Página: 10 linhas por página, troca de página, estado vazio com "Limpar filtros", Enter abre o colaborador.
  Ao final, liste arquivos alterados e divergências do canvas.
