# CHRONO DECK

To-do app dengan dua gagasan inti: **fokus satu kartu** dan **energi mental sebagai mata uang**.

Aplikasi ini tidak menampilkan daftar panjang. Tugas disusun sebagai tumpukan kartu (deck), diselesaikan satu per satu, dan dibebani biaya stamina supaya kamu berhenti menjadwalkan lebih banyak daripada kapasitas otak.

## Tiga mode

| Mode | Gagasan |
| --- | --- |
| **Focus Deck** | Satu kartu aktif, kartu berikutnya mengintip di belakang. Timer 15/25/45 menit menempel di kartu. Selesai = kartu terlempar dari deck. |
| **Gravity Orbit** | Tugas dipetakan melingkar. Urgent ditarik ke inti (ring dalam), rutin mengambang di ring luar. Tugas berumur >48 jam memudar — penanda pembusukan. |
| **Stamina** | Batas energi harian (80/120/160 EP). Setiap tugas berbobot 15/35/60 EP. Mendekati batas = peringatan burnout. |

## Detail gaya

- **Tactile brutalist**: hard drop-shadow 4-6px, border tegas, tanpa gradient dekoratif.
- **Tiga tema**: `cyber` (pitch black + amber), `paper` (off-white + terracotta), `sage` (forest + emerald). Tema disimpan di localStorage.
- **Tipografi**: Space Grotesk (display), Plus Jakarta Sans (body), JetBrains Mono (metadata), Instrument Serif (judul editoral).
- **Suara prosedural**: Web Audio API, tanpa file audio. Klik, geser kartu, dan chord saat tugas selesai.
- **Parsing cepat**: `Kirim laporan #kerja @urgent ⚡high !besok`

## Shortcut

`Space` timer · `→` kartu berikutnya · `Enter` selesaikan · `Esc` tutup modal

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run preview
```

Data tersimpan di localStorage (`chrono_deck_tasks_v1`, `chrono_deck_stats_v1`, `chrono_deck_theme_v1`).

## Stack

React 19 + TypeScript · Vite · Tailwind CSS v4 · Framer Motion · canvas-confetti · lucide-react · Web Audio API
