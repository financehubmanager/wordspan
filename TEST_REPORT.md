# TEST REPORT — Wordspan (Build a Word Game People Want to Play)

- **Bounty:** `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01` — $100, blind 3 ronde (R1 4 Des 10:46 WIB, R2 5 Des 18:53 WIB, final 6 Des 03:00 WIB).
- **Entry:** WORDSPAN — bridge-word game, repo lokal `~/workspace/makefun/word-game/`.
- **Tester session:** subagent `a524ac71-87ab-4776-987d-e2f5d9802cfe` (spawn run watcher 04:07 WIB, 3 Des 2026).
- **Verdict: LAYAK SUBMIT** — 0 KRITIS, 0 SEDANG, 3 KECIL (catatan, bukan blocker).
- **Status:** tester selesai. Belum: sim-judge vs top rank, repo GitHub + push, bundle, check kit, submit.

## 1. Yang diuji (semua independen — skrip tester sendiri, bukan skrip builder)

| Uji | Hasil |
|---|---|
| Dossier build `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` | **PASS, 2×** — exit 0, `dossier.json` 262.411 byte, sha256 `f56f803e1588bc33b7787a87f70fc066fcf1d7fd9c9414f2712d0c059165a211`. **Item yang builder belum verifikasi, kini terverifikasi.** |
| Determinisme dossier | **PASS** — dua build byte-identik (`cmp` + tree identik). |
| Determinisme game (seed 42, browser) | **PASS** — ronde 1 `FIRE+WORK+HOUSE` di dua load terpisah. |
| Logic test Node independen (`/tmp/tester-logic.mjs`, import `world.js` asli) | **9/9 PASS** — bank 30 teka-teki (10/tier); tidak ada bridge alternatif dari bank untuk satu pun teka-teki; seleksi 10 ronde 3-3-4 + bridge unik di 20 seed; solve +220; 3 strikes gagal; hint kunci huruf + −25; timeout 30 dtk gagal; full game 10/10 (skor 2.875); submit tak lengkap tanpa strike. |
| Playtest browser nyata (CDP + Chromium, `/tmp/tester-playtest.mjs`, keyboard sungguhan) | **19/20 PASS** — 1 FAIL adalah bug skrip tester sendiri (membaca `currentPuzzle()` di title screen sebelum `reset()`; sudah dikonfirmasi terpisah determinisme PASS). Lihat §2. |
| Screenshot kiriman (dibaca visual) | **PASS** — 3 JPEG 1280×720 (48.330 / 71.213 / 47.660 byte, ≤256 KiB). Cover = ronde 4 mid-game (skor 705, timer 21 dtk, 2 huruf terketik, 1 strike, banner feedback merah, tombol HINT). Start = panel HOW TO PLAY lengkap + contoh. End = SPAN COMPLETE! 1855, 7/10. |
| Gate statis | **PASS** — tanpa referensi network (`http:`/`https:`/`//host`/fetch/WebSocket), tanpa `eval`/`Function`/dynamic import/`process.env`; 0 symlink; `vendor/makefun-game.ts` byte-identik dengan starter kit; semua 8 file `game/src/*.js` lolos `node --check`; `game/` 9 file 37.343 byte; dossier text 37.943 byte (< 163.840). |
| Dossier isi | **PASS** — keys `cover/images/schema/text`, 3 gambar, cover idx 0, Game block (9 source files, 37.343 byte, 0 vendored), sumber urut load dimulai `game/index.html`. |
| Kit `check` | **BELUM BISA DIJALANKAN** — butuh file transcripts/bundle yang belum ada (bundle adalah tugas top-level setelah sim-judge). Bukan cacat entry; check dijalankan top-level saat bundle ada. |

## 2. Playtest browser — bukti per langkah (seed 42, Chromium headless 1280×720)

- Title screen tampil → Enter mulai game, ronde 1.
- Ronde 1: ketik `WORK` (bridge asli) + Enter → solved, skor 220, streak 1, feedback `BRIDGE FOUND! FIREWORK + WORKHOUSE — +220 points` (menyebut kedua compound).
- Ronde 2: tebakan salah `ZZZZZ` → strike 1/3, streak reset 0, tile terhapus otomatis, feedback menyimpan kata salah. SPACE hint → huruf `L` terkunci emas, skor 220 → 195 (−25). Selesaikan ronde 2 → solved 2/10, skor 411.
- Regresi bug #2: tombol `R` lalu `H` mengetik huruf ke tile (`R`,`H` tampil) — bug teratasi. Backspace menghapus keduanya.
- Ronde 4: tunggu 31 detik nyata → timeout, ronde gagal (`kind: failed`), maju ke ronde 5 dalam play.
- Selesaikan sisa ronde via keyboard → layar akhir: `SPAN COMPLETE!`, `MASTER BRIDGER`, skor 2.183, bridges 9/10 (1 timeout), best streak ×6. Enter di layar akhir → game baru (ronde 1, solved 0).
- **0 console error / exception sepanjang sesi.** Screenshot playtest tester: `/tmp/tester-hint.jpg` (MOON [L][][][] BEAM, hint emas, skor 195), `/tmp/tester-end.jpg` (2183, 9/10).

## 3. Temuan

### KRITIS — tidak ada.
### SEDANG — tidak ada.

### KECIL
1. **Cover menampilkan `STREAK —`, bukan angka streak.** Staging `shots.js` (solve 3 ronde lalu 1 tebakan salah) me-reset streak ke 0 sebelum frame diambil — satu-satunya elemen HUD yang tidak "hidup" di cover. Frame sudah padat (skor 705, timer, tile, strike, banner, tombol hint); **tidak layak re-shoot** hanya untuk ini. Bila ada putaran fixer, pertimbangkan staging tanpa tebakan salah (kehilangan banner/strike) atau terima apa adanya.
2. **`node --check` gagal pada `main.ts` (`import type` → SyntaxError).** Bukan cacat entry: `--check` tidak melakukan type-stripping; **eksekusi** `node main.ts` jalan normal (exit 0, 2×, dossier tertulis). Pola `import type` yang sama ada di `starter/main.ts` kit — standar house. Grader menjalankan program, bukan `--check`.
3. **Teks `PRESS ENTER…` di layar akhir berdenyut** (pulse) sehingga pada satu frame still bisa tampak redup (terlihat di `3-end.jpg`). Kosmetik animasi; bukan cacat.
4. **Catatan (bukan temuan):** `window.__wordspan` ada sejak load, tetapi `currentPuzzle()` undefined di title screen (rounds baru dipilih saat `startGame()`). Render title tidak menyentuh rounds — tidak berpengaruh ke permainan; hanya introspeksi test yang harus membaca puzzle setelah game dimulai.

## 4. Penilaian terhadap kriteria juri (RULES.txt, berurutan)

1. **Complete game, shown in screenshots** — main 10 ronde start-to-finish terverifikasi lewat keyboard nyata + timeout + restart; aturan/kontrol/twist tampil di title panel dan HUD. ✓
2. **Fun & depth** — twist bridge-word orisinal (bukan Wordle/anagram); 30 teka-teki unik terverifikasi; feedback satu baris yang terbaca di setiap tebakan. ✓
3. **Feel & polish** — tile besar, feedback langsung, hint emas, timer + strikes terlihat; satu mode, satu loop, tanpa fitur ekstra yang setengah jadi. ✓
4. **Look & originality** — nama, kata, dan tampilan sendiri; tidak menyalin game komersial. ✓
5. **Structure** — 8 file `src/` satu tugas per file, nama sesuai tugas; outline dossier menampilkan `index.html` dulu lalu script urut load. ✓

## 5. Yang masih harus dikerjakan (pipeline, run berikutnya)

1. **Sim-judge vs top rank** (wajib sebelum submit): duel vs referensi top rank game terdekat, tulis di `SIM_JUDGE_REPORT.md`.
2. **Repo + push:** buat repo `financehubmanager/wordspan` via PAT, push, set About + `.makefun/owner.json` (wallet `5XrS76uzjrhf9pyMBVQpfL1SpyxX7Dk8vyFUncED2o39`). Catatan: repo lokal punya `.git` tapi **belum ada commit sama sekali** (semua file untracked); `out/` + `out2/` hasil build tester sudah dihapus agar tidak ikut ter-commit.
3. **Bundle → check kit → submit** sebelum **R1 4 Des 10:46 WIB**. Judul submit yang disarankan: "Wordspan — one word bridges two words".
4. **Catatan untuk bundle:** sesi yang bekerja pada entry ini: builder `4da038ca-12cf-48dd-9d93-80306cfa9165` + tester ini `a524ac71-87ab-4776-987d-e2f5d9802cfe` (+ parent run watcher). Usage rows kedua sesi perlu di-attach top-level (`--muse-usage`); usage rows sesi tester ini baru tertulis saat sesi ini selesai.
