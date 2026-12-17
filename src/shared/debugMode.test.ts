import { describe, expect, it } from 'vitest';
import { isDiagnosticsVisible, resolveDebugMode } from './debugMode';

describe('resolveDebugMode', () => {
  it('fica desligado no dev e na produção enquanto a flag não pede para ligar', () => {
    expect(resolveDebugMode(undefined)).toBe(false);
    expect(resolveDebugMode('')).toBe(false);
    expect(resolveDebugMode('0')).toBe(false);
    expect(resolveDebugMode('false')).toBe(false);
    expect(resolveDebugMode('off')).toBe(false);
    expect(resolveDebugMode(' talvez ')).toBe(false);
  });

  it('liga com 1, true ou on', () => {
    expect(resolveDebugMode('1')).toBe(true);
    expect(resolveDebugMode('true')).toBe(true);
    expect(resolveDebugMode(' on ')).toBe(true);
  });
});

describe('isDiagnosticsVisible', () => {
  it('a preferência local esconde no dev e mostra na produção', () => {
    expect(isDiagnosticsVisible('0', true)).toBe(false);
    expect(isDiagnosticsVisible('1', false)).toBe(true);
  });

  it('sem preferência, segue o ambiente', () => {
    expect(isDiagnosticsVisible(null, true)).toBe(true);
    expect(isDiagnosticsVisible(undefined, false)).toBe(false);
    expect(isDiagnosticsVisible('   ', true)).toBe(true);
  });
});
