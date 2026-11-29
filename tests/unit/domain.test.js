import { describe, it, expect, beforeEach } from 'vitest';
import '../../src/core/config/constants.js';
import '../../src/core/store.js';
import { tot } from '../../src/core/domain.js';

describe('tot (saldo kas)', () => {
  beforeEach(() => {
    S.tx = [
      { id: 'a', tgl: '2026-07-01', j: 'masuk', kat: 'Donasi', ket: '', jml: 500000 },
      { id: 'b', tgl: '2026-07-02', j: 'keluar', kat: 'Konsumsi', ket: '', jml: 120000 },
      { id: 'c', tgl: '2026-07-03', j: 'keluar', kat: 'Konsumsi', ket: '', jml: 99999, void: true },
    ];
  });
  it('menghitung masuk, keluar, saldo dan mengabaikan transaksi batal', () => {
    expect(tot()).toEqual({ i: 500000, o: 120000, s: 380000 });
  });
});
