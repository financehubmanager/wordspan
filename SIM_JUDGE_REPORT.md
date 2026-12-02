# SIM-JUDGE REPORT — Build a Word Game People Want to Play

- **Bounty:** `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01` — $100, blind 3 ronde (R1 4 Des 10:46 WIB, R2 5 Des 18:53 WIB, final 6 Des 03:00 WIB).
- **Entry:** WORDSPAN — repo lokal `~/workspace/makefun/word-game/` (v1, tidak ada versi lama).
- **Tester verdict:** LAYAK SUBMIT (0 KRITIS, 0 SEDANG, 3 KECIL) — TEST_REPORT.md.
- **Sim-judge session:** subagent `b5be29cf-c4f8-4506-8ce4-287678397e79` (spawn run watcher 04:07 WIB, 3 Des 2026).
- **Model proxy:** **DeepSeek** (`deepseek/deepseek-v4.1-flash:free` via Sandbase) — **Gemini gagal 2× HTTP 429** (retry internal habis di kedua percobaan), jadi verdict ini dari provider fallback. Kalibrasi DeepSeek TIDAK mentransfer 1:1 dari Gemini (kalibrasi DeepSeek awal 2/2 arah benar, pasangan jarak jauh; bukan kalibrasi 3/3 penuh). DeepSeek di sini adalah opini fallback, bukan pengganti verdict Gemini — tapi Gemini tidak tersedia sama sekali malam ini, jadi ini satu-satunya verdict sim yang didapat.
- **Dossier:** dibangun ulang di sesi ini (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`) — dossier.json 262.467 byte, sha256 `f56f803e1588bc33b7787a87f70fc066fcf1d7fd9c9414f2712d0c059165a211`, **identik byte-per-byte dengan build tester** (determinisme terkonfirmasi ketiga kalinya). `out/` dihapus lagi setelah duel, seperti keadaan yang ditinggalkan tester.
- **Kriteria:** §76 `judge-briefs.md` (baru ditambahkan di sesi ini, dikutip verbatim dari RULES.txt — sebelumnya slug ini belum ada di digest).
- **Panggilan:** 2 (DeepSeek, 1 duel × 2 urutan) | token total: 12.511 (call1 6.028, call2 6.483). Gemini: 0 panggilan berhasil (2 percobaan, keduanya 429).

## Referensi TOP RANK (wajib, aturan 2 Des 2026)

- **SQUALL LINE — flight game FINAL #1** (`best-flight-game-20261126-0057`, kiencx): judge win rate **91,05% (42W-0L)**, hadiah $100 — `sim-judge/references/squall-line-top1.json` (4 screenshot + outline; sumber ditahan leaderboard). Bounty word game pertama; tidak ada final word game terpublikasi — ini referensi game tertutup terdekat (game vs game).
- **CATATAN KEJUJURAN (baca dulu sebelum angka):** SQUALL LINE adalah flight game, bukan word game. Kriteria k1 bounty ini ("complete WORD game") otomatis kalah oleh referensi yang bukan word game — jadi kemenangan di k1/k2/k4 sebagian adalah **gimme genre**, bukan bukti keunggulan mutlak. Sinyal yang bermakna dari duel ini adalah **k3 (feel & polish)** dan densitas keseluruhan — di situlah referensi top rank benar-benar menguji kita. k5 juga terpengaruh struktural (sumber SQUALL ditahan leaderboard, jadi tidak ada outline file untuk dinilai).

## Hasil duel: WORDSPAN vs SQUALL LINE #1

| Panggilan | Urutan | Pemenang | Margin | Kriteria penentu |
|---|---|---|---|---|
| call1 | WORDSPAN dulu | **WORDSPAN** | **+3** | k1 |
| call2 | SQUALL dulu | **WORDSPAN** | **+3** | k1 |
| **Rata-rata** | | **WORDSPAN** | **+3,0** | **k1** |

Per kriteria (dinormalisasi ke label WORDSPAN vs SQUALL — catatan: teks alasan call2 menukar label A/B, quirk DeepSeek yang tercatat; field `winner`/`margin` terstruktur konsisten di kedua panggilan):

| Kriteria | call1 | call2 | Catatan |
|---|---|---|---|
| k1 Complete word game | WORDSPAN | WORDSPAN | "A is a complete, playable word game... B is a polished flight game, not a word game." Gimme genre — SQUALL memang bukan word game. |
| k2 Fun & depth | WORDSPAN | WORDSPAN | Twist bridge-word terbaca + feedback tiap tebakan; depth SQUALL adalah depth flight-sim, bukan wordplay. Sebagian gimme genre. |
| k3 Feel & polish | **SQUALL** | **SQUALL** | "B is far denser and more polished in its interface and moment-to-moment feedback" / "A is far denser and more polished in HUD, feedback, and screen composition; B is clean but simple." **Satu-satunya kriteria yang kalah di kedua panggilan — dan satu-satunya sinyal yang tidak terinflasi genre.** |
| k4 Look & originality | WORDSPAN | WORDSPAN | Ide word-game orisinal + huruf/feedback terbaca; SQUALL orisinal tapi bukan word game. Sebagian gimme genre. |
| k5 Structure | WORDSPAN | WORDSPAN | Outline WORDSPAN 8 file satu tugas per file; sumber SQUALL ditahan → tidak bisa dikreditkan. Gimme struktural. |

Alasan verdict (call1): "A satisfies the primary criterion as a complete, self-contained word game with visible rules and feedback, while B is a highly polished flight game that does not meet the word-game requirement." (call2, setelah normalisasi label: sama — "B wins criterion 1 because it is the only complete word game... A's superior polish does not overcome the genre and playability requirement.")

## Verdict: WORTH SUBMIT

- **WORDSPAN menang duel vs referensi top rank (+3,0, dua arah, penentu k1).** Menurut aturan juri asli, k1 yang memutuskan kecuali kriteria berikutnya berbeda "jauh lebih besar" — DeepSeek menilai keunggulan polish SQUALL (k3) tidak cukup membalik k1. Tidak ada versi lama, jadi panel ini diagnostik vs top rank saja; tester sudah LAYAK SUBMIT.
- **Kejujuran skor:** margin +3,0 **terinflasi struktural** (k1/k2/k4 adalah gimme genre; k5 gimme sumber-ditahan). Skor ini BUKAN prediksi peringkat — jangan ditulis sebagai prediksi rank di laporan mana pun. Yang benar-benar diukur duel ini: (a) WORDSPAN memenuhi k1 secara penuh dan terbaca (game kata lengkap, aturan + kontrol + twist tampil di screenshot); (b) **gap polish/densitas vs #1 adalah nyata** — SQUALL menang k3 di kedua panggilan, dan cover SQUALL memuat puluhan sistem dalam satu frame sementara cover WORDSPAN memuat satu loop yang bersih tapi sederhana.
- **Mengapa bukan ITERASI LAGI:** gap k3 tidak bisa ditutup oleh perbaikan kecil yang konkret tanpa menambah mode/fitur — dan brief menempatkan polish pada "apa yang pemain lihat dan lakukan" DI ATAS "extra modes or a long feature list". Satu-satunya perbaikan k3 yang konkret dari tester (cover menampilkan `STREAK —` bukan angka) sudah dinilai tester **tidak layak re-shoot**. Menambah densitas artifisial (mode, sistem ekstra) justru melanggar prioritas brief dan berisiko merusak loop yang sudah terverifikasi 27/27 + 9/9 + playtest penuh. Gerbang tidak boleh membunuh entry yang sudah LAYAK SUBMIT menurut tester.
- **Saran fixer (bukan blocker, bila ada putaran fixer di masa depan):** bila cover di-shoot ulang karena alasan lain, stage tanpa tebakan salah agar STREAK menampilkan angka hidup (trade-off: kehilangan banner feedback + strike di frame — tester sudah menimbang ini dan memilih frame saat ini). Selain itu tidak ada perbaikan konkret dari duel ini.

## Batasan jujur

- Model proxy (DeepSeek) seleranya BERBEDA dari juri asli (GLM-5.3-flash). Sim mengukur "apakah entry mengalahkan referensi DI MATA MODEL INI", bukan rank asli.
- Referensi cross-genre (flight game vs word game): k1/k2/k4 terinflasi; sinyal bermakna hanya k3 + densitas.
- 4 anchor house tidak diketahui; dinamika playoff/Swiss tidak bisa disimulasikan; sampel kecil (1 duel, 2 panggilan).
- Gemini tidak tersedia (429 dua kali) — verdict ini hanya dari DeepSeek; bila Gemini kembali, duel ulang bisa dilakukan sebagai cross-check, bukan keharusan sebelum submit.

## Langkah berikutnya (pipeline)

1. Repo + push: buat repo `financehubmanager/wordspan` via PAT, push, set About + `.makefun/owner.json` (wallet `5XrS76uzjrhf9pyMBVQpfL1SpyxX7Dk8vyFUncED2o39`).
2. Bundle (sesi terkait: builder `4da038ca-12cf-48dd-9d93-80306cfa9165`, tester `a524ac71-87ab-4776-987d-e2f5d9802cfe`, sim-judge ini `b5be29cf-c4f8-4506-8ce4-287678397e79`) → check kit → submit sebelum **R1 4 Des 10:46 WIB**. Judul submit yang disarankan: "Wordspan — one word bridges two words".
