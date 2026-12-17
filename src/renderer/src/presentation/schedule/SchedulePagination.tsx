import { TablePagination } from '@mui/material';
import { SCHEDULE_PAGE_SIZES } from './schedulePage';

interface SchedulePaginationProps {
  readonly count: number;
  readonly page: number;
  readonly pageSize: number;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (pageSize: number) => void;
}

const PAGE_LABEL = {
  first: 'Primeira página',
  last: 'Última página',
  next: 'Próxima página',
  previous: 'Página anterior',
} as const;

/** Rodapé da grade: escolhe 10, 40 ou 100 colaboradores e troca de página. */
export function SchedulePagination({
  count,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: SchedulePaginationProps): JSX.Element {
  return (
    <TablePagination
      component="div"
      count={count}
      page={page}
      onPageChange={(_, next) => onPageChange(next)}
      rowsPerPage={pageSize}
      onRowsPerPageChange={(event) => onPageSizeChange(Number(event.target.value))}
      rowsPerPageOptions={[...SCHEDULE_PAGE_SIZES]}
      labelRowsPerPage="Itens por página"
      labelDisplayedRows={({ from, to, count: total }) => `${from}–${to} de ${total}`}
      getItemAriaLabel={(type) => PAGE_LABEL[type]}
      showFirstButton
      showLastButton
      sx={{
        borderTop: 1,
        borderColor: 'divider',
        '.MuiTablePagination-toolbar': {
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          minHeight: 52,
          px: 0,
        },
        '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
          m: 0,
        },
      }}
    />
  );
}
