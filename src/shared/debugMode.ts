/**
 * O item Diagnóstico só aparece com o modo debug ligado.
 * No dev e na produção o padrão é oculto. `HORA_ROTATIVA_DEBUG=1`
 * (ou `true` / `on`) liga; qualquer outro valor mantém oculto.
 * A chave `hora-rotativa.debug` no renderer (`1` ou `0`) ganha dessa flag.
 */

export const DEBUG_MODE_STORAGE_KEY = 'hora-rotativa.debug';

export function parseDebugFlag(flag: string | null | undefined): boolean | null {
  if (flag === null || flag === undefined) {
    return null;
  }
  const normalized = flag.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'on') {
    return true;
  }
  if (normalized === '0' || normalized === 'false' || normalized === 'off') {
    return false;
  }
  return null;
}

/** Sem flag explícita de ligado, o modo debug fica desligado no dev e na produção. */
export function resolveDebugMode(envFlag: string | undefined): boolean {
  return parseDebugFlag(envFlag) === true;
}

/** Preferência salva no renderer ganha do valor calculado no processo main. */
export function isDiagnosticsVisible(
  stored: string | null | undefined,
  envEnabled: boolean,
): boolean {
  const preference = parseDebugFlag(stored);
  if (preference !== null) {
    return preference;
  }
  return envEnabled;
}
