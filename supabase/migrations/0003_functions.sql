-- Fungsi bantu: otomatis memperbarui kolom updated_at.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['organisasi','anggota','transaksi','kegiatan','opname','rekening','transfer','pengajuan','iuran']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;

-- Fase 2: RPC untuk login Anggota (nama + NIM + kode organisasi) akan ditambahkan di sini / Edge Function member-login.
