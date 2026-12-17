import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './passwordHash';

describe('passwordHash', () => {
  it('confere a senha certa e recusa a errada', async () => {
    const stored = await hashPassword('segredo', 1_000);

    expect(await verifyPassword('segredo', stored)).toBe(true);
    expect(await verifyPassword('outra', stored)).toBe(false);
  });

  it('não repete o sal, então o mesmo texto gera hashes diferentes', async () => {
    const first = await hashPassword('segredo', 1_000);
    const second = await hashPassword('segredo', 1_000);

    expect(first.salt).not.toBe(second.salt);
    expect(first.hash).not.toBe(second.hash);
  });

  it('recusa uma derivação fora do intervalo aceito', async () => {
    const stored = await hashPassword('segredo', 1_000);

    expect(await verifyPassword('segredo', { ...stored, iterations: 1 })).toBe(false);
    await expect(hashPassword('segredo', 1)).rejects.toThrow(/proteger a senha/);
  });
});
