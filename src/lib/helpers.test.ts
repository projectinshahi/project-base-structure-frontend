import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';
import { safeNextPath } from './navigation';
import { getCountries, isE164, normalizePhone, parsePhone } from './phone';

describe('safeNextPath', () => {
  it('allows same-origin paths and refuses everything else', () => {
    expect(safeNextPath('/users?page=2#top', '/d')).toBe('/users?page=2#top');
    for (const bad of [
      null,
      '',
      'users',
      '//evil.example',
      '/\\evil.example',
      '/x/..//evil.example/login',
      '/.//evil.example',
      'https://evil.example',
      'javascript:alert(1)',
    ]) {
      expect(safeNextPath(bad, '/d')).toBe('/d');
    }
  });
});

describe('toCsv', () => {
  it('quotes, escapes and neutralizes spreadsheet formulas', () => {
    const csv = toCsv(
      [
        { name: 'Ada, "the first"', note: '=HYPERLINK("x")', count: -3 },
        { name: 'Line\nbreak', note: null, count: 0 },
      ],
      [
        { header: 'Name', value: (r) => r.name },
        { header: 'Note', value: (r) => r.note },
        { header: 'Count', value: (r) => r.count },
      ],
    );
    expect(csv).toBe(
      'Name,Note,Count\r\n"Ada, ""the first""","\'=HYPERLINK(""x"")",-3\r\n"Line\nbreak",,0',
    );
  });
});

describe('phone numbers', () => {
  it('normalizes, validates and splits E.164 numbers', () => {
    expect(normalizePhone('+49 (30) 123-4567')).toBe('+49301234567');
    expect(isE164('+49301234567')).toBe(true);
    expect(isE164('+0123456789')).toBe(false);
    expect(isE164('+1234')).toBe(false);
    expect(parsePhone('+49301234567')).toMatchObject({
      country: { code: 'DE' },
      national: '301234567',
    });
    expect(parsePhone('+14155550123').country?.code).toBe('US');
    expect(parsePhone('+3546123456').country?.code).toBe('IS');
    expect(getCountries().length).toBeGreaterThan(200);
  });
});
