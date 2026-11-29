import { describe, it, expect } from 'vitest';
import '../../src/core/config/constants.js';
import { rp, fd } from '../../src/shared/utils/format.js';
import { tb } from '../../src/shared/utils/terbilang.js';

describe('format', () => {
  it('rp memformat rupiah', () => expect(rp(1500000)).toBe('Rp 1.500.000'));
  it('fd memformat tanggal Indonesia', () => expect(fd('2026-08-05')).toBe('5 Agu 2026'));
  it('tb menghasilkan terbilang', () => {
    expect(tb(0)).toBe('nol rupiah');
    expect(tb(150000)).toBe('seratus lima puluh ribu rupiah');
  });
});
