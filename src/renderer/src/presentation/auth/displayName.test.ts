import { describe, expect, it } from 'vitest';
import { firstName, initials } from './displayName';

describe('displayName', () => {
  it('usa o primeiro nome e as iniciais do primeiro e do último', () => {
    expect(firstName('  Gabriel Novaes ')).toBe('Gabriel');
    expect(initials('Gabriel Novaes')).toBe('GN');
    expect(initials('Ana Paula Silva')).toBe('AS');
    expect(initials('Ana')).toBe('A');
  });
});
