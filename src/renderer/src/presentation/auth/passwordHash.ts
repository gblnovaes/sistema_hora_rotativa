/** Senha guardada só como derivação. O texto digitado não fica no armazenamento. */
export interface PasswordHash {
  readonly salt: string;
  readonly hash: string;
  readonly iterations: number;
}

/** Abaixo disso a derivação é fraca demais para aceitar o que está gravado. */
export const MIN_ITERATIONS = 1_000;
export const MAX_ITERATIONS = 500_000;
export const DEFAULT_ITERATIONS = 120_000;

function subtleCrypto(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (subtle === undefined) {
    throw new Error('Não foi possível proteger a senha.');
  }
  return subtle;
}

function copyBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array | null {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  } catch {
    return null;
  }
}

function acceptedIterations(iterations: number): boolean {
  return (
    Number.isInteger(iterations) && iterations >= MIN_ITERATIONS && iterations <= MAX_ITERATIONS
  );
}

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await subtleCrypto().importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await subtleCrypto().deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: copyBuffer(salt), iterations },
    key,
    256,
  );
  return new Uint8Array(bits);
}

function sameBytes(left: Uint8Array, right: Uint8Array): boolean {
  const length = Math.max(left.length, right.length);
  let diff = left.length === right.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    diff |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return diff === 0;
}

export async function hashPassword(
  password: string,
  iterations: number = DEFAULT_ITERATIONS,
): Promise<PasswordHash> {
  if (!acceptedIterations(iterations)) {
    throw new Error('Não foi possível proteger a senha.');
  }
  const salt = new Uint8Array(16);
  globalThis.crypto.getRandomValues(salt);
  const hash = await derive(password, salt, iterations);
  return { salt: bytesToBase64(salt), hash: bytesToBase64(hash), iterations };
}

export async function verifyPassword(password: string, stored: PasswordHash): Promise<boolean> {
  if (!acceptedIterations(stored.iterations)) {
    return false;
  }
  const salt = base64ToBytes(stored.salt);
  const expected = base64ToBytes(stored.hash);
  if (salt === null || expected === null) {
    return false;
  }
  const actual = await derive(password, salt, stored.iterations);
  return sameBytes(actual, expected);
}
