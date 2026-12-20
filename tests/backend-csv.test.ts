import { describe, expect, it } from 'vitest';
import { escapeCsvValue, toCsv } from '../api/_lib/csv';

describe('CSV export helpers', () => {
  it('escapes commas, quotes, and newlines', () => {
    expect(escapeCsvValue('plain')).toBe('plain');
    expect(escapeCsvValue('a,b')).toBe('"a,b"');
    expect(escapeCsvValue('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvValue('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvValue(null)).toBe('');
    expect(escapeCsvValue(42)).toBe('42');
  });

  it('builds a header and rows with CRLF endings', () => {
    const csv = toCsv(['Date', 'Project'], [['2026-12-17', 'EarthScape'], ['2026-12-16', 'A, B']]);
    expect(csv).toBe('Date,Project\r\n2026-12-17,EarthScape\r\n2026-12-16,"A, B"\r\n');
  });
});
