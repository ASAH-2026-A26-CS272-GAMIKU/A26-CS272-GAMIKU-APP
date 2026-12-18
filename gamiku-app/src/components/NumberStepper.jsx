import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

const bulatkan = (angka) => Number(angka.toFixed(2));

/**
 * Input angka dengan tombol kurang (−) dan tambah (+) di kiri-kanan,
 * tetapi nilainya tetap bisa diketik manual.
 *
 * - onChange selalu menerima angka (bukan string) yang sudah dibatasi min/max.
 * - Saat input dikosongkan, nilai dianggap `min` namun kolom tetap boleh
 *   kosong sampai pengguna selesai mengetik (tidak langsung berubah jadi 0).
 */
export default function NumberStepper({
  id,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  ariaLabel,
  disabled = false,
  inputClassName = '',
}) {
  // draft = teks mentah yang sedang diketik; null = tampilkan `value` dari parent.
  const [draft, setDraft] = useState(null);

  const nilai = Number(value) || 0;
  const tampil = draft ?? String(value ?? '');

  function batasi(angka) {
    const bawah = Math.max(min, angka);
    return max === undefined ? bawah : Math.min(max, bawah);
  }

  function ubahDenganTombol(arah) {
    setDraft(null);
    onChange(batasi(bulatkan(nilai + arah * step)));
  }

  function handleKetik(e) {
    const mentah = e.target.value;
    setDraft(mentah);

    if (mentah === '') {
      onChange(min);
      return;
    }

    const angka = Number(mentah);
    if (Number.isFinite(angka)) onChange(batasi(angka));
  }

  const tombolClass =
    'flex w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-orange-200 bg-orange-50/70 text-[#C82814] transition hover:bg-orange-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-orange-50/70';

  return (
    <div className="flex items-stretch gap-2">
      <button
        type="button"
        onClick={() => ubahDenganTombol(-1)}
        disabled={disabled || nilai <= min}
        aria-label={`Kurangi ${ariaLabel || 'nilai'}`}
        className={tombolClass}
      >
        <Minus className="h-4 w-4 stroke-[2.5]" />
      </button>

      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="any"
        min={min}
        max={max}
        value={tampil}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={handleKetik}
        onBlur={() => setDraft(null)}
        onFocus={(e) => e.target.select()}
        className={`min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-center text-sm font-bold tabular-nums text-stone-800 [appearance:textfield] focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15 disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${inputClassName}`}
      />

      <button
        type="button"
        onClick={() => ubahDenganTombol(1)}
        disabled={disabled || (max !== undefined && nilai >= max)}
        aria-label={`Tambah ${ariaLabel || 'nilai'}`}
        className={tombolClass}
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
      </button>
    </div>
  );
}