# Prompt 2 — Tela de Acesso

Pré-requisito: Prompt 1 concluído (tema, StatusBadge).

Adeque a tela de Acesso ao novo design do Nexora, só na camada de apresentação.

Arquivo: src/renderer/src/presentation/auth/UsersPage.tsx (e PasswordField.tsx se precisar). Referência visual: artboards "Acesso" e "Acesso · editando (com erro)" do canvas de UI.

Regras

- Não altere AuthViewModel, account.ts, builtInAccounts.ts nem contratos IPC. A lógica de submit, edit, remove, canManageAccess e as mensagens de erro ficam idênticas.
- Sem cor, raio ou espaçamento literal. TDD: escreva/atualize os testes antes.
- Um commit, em inglês: `feat(auth): apply Nexora design to access page`. Sem Co-Authored-By. `npm run verify` antes.

Mudanças

1. Cabeçalho: h1 "Acesso" + subtítulo "Gerencie quem pode entrar no Nexora e com qual permissão."
2. Aviso fixo abaixo (Alert info, ícone de cadeado), título "Quem gerencia acessos", texto: "Só o master e a Jordana incluem, editam e removem quem entra. Os demais usam a plataforma e não criam usuário."
3. Card "Novo acesso"/"Editar acesso": grid de 12 colunas. Nome (8) + Login (4); Senha (6) + Confirmar senha (6). Olho de mostrar senha dentro do campo (InputAdornment). Rótulos acima, altura 40, foco visível. Botão primário "Adicionar"/"Salvar"; ao editar, também "Cancelar" (outlined).
4. Erros: Alert severity="error" com ícone no topo do formulário (role="alert"). Se for confirmação de senha, marque Confirmar senha com error + aria-invalid.
5. Tabela "Com acesso (N)": Nome | Login | Permissão | Ações. Nome com avatar de iniciais. Permissão em badge: Administrador = info + escudo; RH = neutro + usuário (StatusBadge; sempre ícone + texto). Linha em edição com fundo primarySoft.
6. Ações: IconButton circular para editar e remover. Remover desabilitado para a conta logada e para canManageAccess, com title "Conta de administração não pode ser removida" (aria-label "Editar/Remover <login>").
7. AppShell: seção "Configurações" com o item "Acesso", se ainda não existir, respeitando a visibilidade atual por permissão.

Testes (Vitest + Testing Library)

- Renderiza aviso, formulário e tabela com 3 contas.
- Senha e confirmação diferentes: alert aparece e Confirmar senha fica aria-invalid.
- Conta protegida e conta logada têm Remover desabilitado.
- Editar preenche o formulário, troca para "Salvar" e mostra "Cancelar".
  Ao final, liste arquivos alterados e divergências do canvas.
