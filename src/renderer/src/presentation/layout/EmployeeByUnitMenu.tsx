import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { Autocomplete, Box, InputBase, MenuItem, Select, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import ApartmentIcon from '@mui/icons-material/Apartment';
import SearchIcon from '@mui/icons-material/Search';
import { LocalStorageEmployeeDirectory } from '@presentation/employees/LocalStorageEmployeeDirectory';
import type { EmployeeRecord } from '@presentation/employees/employeeDirectory';
import { LocalStorageUnitCatalog } from '@presentation/units/LocalStorageUnitCatalog';
import { BUILTIN_UNITS, type UnitRecord } from '@presentation/units/unitCatalog';
import { unitName } from '@presentation/schedule/scheduleLabels';
import { employeeMenuOptions, filterEmployeeMenu, selectionAfterUnitChange } from './employeeMenu';
import { employeeSelection, selectEmployee, selectUnit } from './employeeSelection';

function Pill({
  children,
  sx,
}: {
  readonly children: ReactNode;
  readonly sx?: SxProps<Theme>;
}): JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        bgcolor: 'background.paper',
        borderRadius: (theme) => `${theme.nexora.radius.pill}px`,
        px: 2,
        py: 0.75,
        boxShadow: (theme) => theme.nexora.shadow.pill,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

/** Menu do topo: escolhe a unidade e, nela, o colaborador. */
export function EmployeeByUnitMenu(): JSX.Element {
  const employee = useStore(employeeSelection, (state) => state.employee);
  const unitId = useStore(employeeSelection, (state) => state.unitId);
  const [people, setPeople] = useState<readonly EmployeeRecord[]>([]);
  const [catalog, setCatalog] = useState<readonly UnitRecord[]>(BUILTIN_UNITS);

  const load = useCallback(async (): Promise<void> => {
    const [listedPeople, listedUnits] = await Promise.all([
      new LocalStorageEmployeeDirectory(window.localStorage).list(),
      new LocalStorageUnitCatalog(window.localStorage).list(),
    ]);
    setPeople(listedPeople);
    setCatalog(listedUnits);
    const current = employeeSelection.getState().employee;
    if (current === null) {
      return;
    }
    const refreshed =
      employeeMenuOptions(listedPeople, listedUnits).find(
        (option) =>
          option.registration === current.registration && option.unitId === current.unitId,
      ) ?? null;
    if (
      refreshed === null ||
      refreshed.name !== current.name ||
      refreshed.unitName !== current.unitName
    ) {
      selectEmployee(refreshed);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const options = useMemo(() => employeeMenuOptions(people, catalog), [people, catalog]);
  const units = useMemo(() => {
    const choices = [...catalog];
    for (const option of options) {
      if (!choices.some((unit) => unit.id === option.unitId)) {
        choices.push({ id: option.unitId, name: option.unitName, locked: false });
      }
    }
    return choices;
  }, [catalog, options]);
  const visible = useMemo(() => filterEmployeeMenu(options, unitId, ''), [options, unitId]);
  const value =
    employee === null
      ? null
      : (visible.find(
          (option) =>
            option.registration === employee.registration && option.unitId === employee.unitId,
        ) ?? null);

  const changeUnit = (next: string | null): void => {
    const name =
      next === null ? null : (units.find((unit) => unit.id === next)?.name ?? unitName(next));
    selectUnit(next, name);
    selectEmployee(selectionAfterUnitChange(employeeSelection.getState().employee, next, options));
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        flex: '1 1 420px',
        minWidth: 0,
        maxWidth: 680,
      }}
    >
      <Pill sx={{ flex: '0 1 230px', minWidth: 168 }}>
        <ApartmentIcon sx={{ fontSize: 18, color: 'text.secondary', flexShrink: 0 }} />
        <Select
          value={unitId ?? ''}
          onChange={(event) => changeUnit(event.target.value === '' ? null : event.target.value)}
          displayEmpty
          variant="standard"
          disableUnderline
          SelectDisplayProps={{ 'aria-label': 'Unidade do colaborador' }}
          renderValue={(selected) =>
            selected === ''
              ? 'Todas as unidades'
              : (units.find((unit) => unit.id === selected)?.name ?? unitName(String(selected)))
          }
          sx={{
            fontSize: 14,
            flex: 1,
            minWidth: 0,
            '& .MuiSelect-select': { py: 0.25, pr: 3 },
          }}
        >
          <MenuItem value="">Todas as unidades</MenuItem>
          {units.map((unit) => (
            <MenuItem key={unit.id} value={unit.id}>
              {unit.name}
            </MenuItem>
          ))}
        </Select>
      </Pill>

      <Pill sx={{ flex: '1 1 240px', minWidth: 0 }}>
        <SearchIcon sx={{ fontSize: 18, color: 'text.secondary', flexShrink: 0 }} />
        <Autocomplete
          sx={{
            flex: 1,
            minWidth: 0,
            '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap', width: '100%' },
            '& .MuiAutocomplete-input': { width: '100% !important', minWidth: '0 !important' },
          }}
          options={visible}
          value={value}
          openOnFocus
          autoHighlight
          blurOnSelect
          groupBy={(option) => option.unitName}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(left, right) =>
            left.registration === right.registration && left.unitId === right.unitId
          }
          onOpen={() => void load()}
          onChange={(_event, option) => selectEmployee(option)}
          noOptionsText="Nenhum colaborador encontrado."
          clearText="Limpar colaborador"
          openText="Abrir colaboradores"
          closeText="Fechar colaboradores"
          filterOptions={(candidates, state) =>
            filterEmployeeMenu(candidates, null, state.inputValue)
          }
          ListboxProps={{
            sx: {
              '& .MuiAutocomplete-groupLabel': {
                fontWeight: 700,
                fontSize: 12,
                bgcolor: 'background.default',
                color: 'primary.main',
              },
            },
          }}
          componentsProps={{
            popper: { sx: { minWidth: 320 } },
            paper: {
              sx: {
                minWidth: 320,
                borderRadius: (theme) => `${theme.nexora.radius.md}px`,
                mt: 1,
                boxShadow: (theme) => theme.nexora.shadow.popover,
              },
            },
          }}
          renderOption={(props, option) => (
            <Box component="li" {...props} key={`${option.unitId}-${option.registration}`}>
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ fontSize: 14, fontWeight: 600 }}>
                  {option.name}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {`Matrícula ${option.registration}`}
                </Typography>
              </Box>
            </Box>
          )}
          renderInput={(params) => (
            <InputBase
              {...params.InputProps}
              inputProps={{
                ...params.inputProps,
                'aria-label': 'Buscar colaborador por unidade',
              }}
              placeholder="Buscar colaborador…"
              sx={{ fontSize: 14, flex: 1, minWidth: 0, width: '100%' }}
            />
          )}
        />
      </Pill>
    </Box>
  );
}
