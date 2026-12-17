/** Primeiro nome, para o "Olá". */
export function firstName(name: string): string {
  const [first] = name.trim().split(/\s+/);
  return first !== undefined && first.length > 0 ? first : 'você';
}

/** Iniciais do primeiro e do último nome. Um nome só usa a primeira letra. */
export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  const first = parts[0]?.charAt(0) ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? '') : '';
  const value = `${first}${last}`.toLocaleUpperCase('pt-BR');
  return value.length > 0 ? value : '?';
}
