# Spek Learning Experience Baru

> Rangkuman requirement, 6 Agustus 2026. Sumbernya hasil R&D + keputusan produk sepanjang Juli–Agustus.
>
> Yang belum diputuskan ditandai ⚠️ di bagian akhir.
>
> Salinan dari `spek-le-baru.md`. Dokumen yang sama juga ada di repo `malaka-dojo-ios` (`docs/learning-experience-baru.md`) — kalau salah satu diupdate, update dua-duanya.

---

## 1. Struktur konten

```
Course → Lesson → Skill
```

**Ga berubah** dari LE lama. Yang berubah cara masuknya, bukan taksonominya.

---

## 2. Dua entry point

| | Sequential | Akselerasi |
|---|---|---|
| Alur | Skill satu per satu, berurutan | Bebas, soal diambil adaptive engine sesuai mastery |
| Granularitas | 1 session per skill | Per session |
| Varian | — | Dua: campuran, dan speaking-only |
| Cara koreksi | 3 mode (pahe/basic/premium) | Selalu AI |
| Ngegate | Ya | Ga |

**Empat tombol practice per practice-type ga ada di LE baru.** Quick, Speaking, Writing, Vocab sebagai entry point terpisah cuma hidup di LE lama. Akselerasi itu penerus "adaptive" yang sekarang, cuma ganti nama dan dikelompokkan ulang.

---

## 3. Isi satu session sequential

1. **Baca notes** — materi skill itu
2. **5–8 butir soal campuran** — writing, speaking, quick dalam satu rangkaian
3. **Lolos minimum mastery** → skill berikutnya kebuka

Dari sisi user, tiga tipe soal itu harus kerasa satu rangkaian, bukan tiga latihan yang ditempel.

---

## 4. Review session

Muncul **tiap 3 skill** dan di **skill terakhir tiap lesson**.

- **Ngegate** — wajib lolos buat lanjut
- **Nyumbang ke mastery**
- Cuma bisa dikerjain lewat jalur sequential, ga bisa lewat akselerasi

Kalau skill terakhir lesson kebetulan juga kelipatan 3, **cuma muncul satu review**, bukan dua.

**Efek samping yang penting:** akselerasi bisa naikin mastery dan ngebuka skill, tapi ga bisa nyelesaiin review. Jadi user yang gebukin akselerasi paling jauh bisa lompat 3 skill, terus mentok di review.

---

## 5. Tiga mode koreksi

| Mode | Isi soal |
|---|---|
| Pahe | Algo semua |
| Basic | Campur algo + AI |
| Premium | AI semua |

**Mode nempel di entitlement sebagai batas atas, bukan sebagai satu nilai.** Paket nentuin mode apa aja yang boleh; user milih di dalamnya.

Aturan mode yang bisa dipake:

> **mode yang bisa dipake = mode yang dibolehin paket, dibatesin lagi sama mode yang disediain app**

User paket premium buka Tsel App → tetep dapet pahe, karena Tsel cuma nyediain itu. Orang yang sama buka web → dapet tiga-tiganya lagi.

Kalau hasilnya cuma satu mode, **pemilih mode ga ditampilin sama sekali.**

Mode dikunci ke session yang lagi jalan — ganti mode di tengah ga ngubah session yang berjalan, berlaku buat session berikutnya.

---

## 6. Grading

**Per butir soal**, bukan bulk per session.

Alasannya: dalam satu session tipe soalnya campur, dan tiap tipe punya engine beda. Engine dipilih dari kombinasi **tipe soal × mode**.

Yang milih engine itu **ZenBrain**, bukan kita. Kita ngirim butir + tipe + mode; ZenBrain yang mutusin.

⚠️ Yang **ga berubah**: credit tetep dipotong **per session** setelah grading kelar, bukan per butir. Grading per butir itu mekanisme nilai; satuan tagihan tetep session.

---

## 7. Mastery — ga berubah sama sekali

- Cara ngitung sama persis
- Mastery per practice type, diagregasi jadi overall
- Mastery vocab **ga ikut** agregasi overall (ini by design, bukan bug)
- Mastery per lesson dan skill tetep kebaca user
- Akselerasi dan sequential nyumbang ke angka yang sama

---

## 8. Koeksistensi dengan LE lama

**LE lama ga disunset.** Ada course pake LE baru, ada yang pake LE lama, hidup barengan di app yang sama.

Penanda tipe LE ada di level **course**, bukan subcourse atau skill. Satu course satu LE, ga campur di dalamnya.

| | LE lama | LE baru |
|---|---|---|
| Entry point | 4 tombol practice-type | Sequential + akselerasi |
| Grading | Bulk per session | Per butir |
| Unlock | Ga ada, semua bebas | Per skill |
| Mode | Ga kenal mode | 3 mode |

**Aturan buat engineer: ga ada kode lama yang dihapus.** Semua yang dibangun sifatnya nambah cabang, bukan ngganti.

---

## 9. Dua app, dua batasan

| | Web ZenLEAP | Tsel App |
|---|---|---|
| LE | Lama + baru | **Baru doang** |
| Mode | Semua | **Pahe doang** |
| Cara akses | Credit + program | Program doang |

Konsekuensi buat Tsel:
- Course LE lama **ga boleh muncul** di katalognya
- Pemilih mode ga pernah muncul
- Kata "credit" ga boleh muncul di mana pun, termasuk di payload

---

## 10. Aturan teknis yang ga boleh dilanggar

**App ga ngitung apa-apa.** Nilai, ambang batas, skill mana yang kebuka — semua dari server. Kalau app yang ngitung, gembok mastery bisa diakalin dari klien.

**Penolakan di server.** Item kekunci yang diakses langsung harus ditolak server, bukan cuma disembunyiin dari tampilan.

**Tiga sebab terkunci dibedain:** belum cukup mastery · belum lewat review · program habis. Tiga sebab beda, tiga langkah lanjutan beda. Kalau digabung, user yang programnya abis ngira dia kurang pinter.

**Konsep internal ga bocor ke app.** Tim, rombel, wallet, credit — ga muncul di tampilan maupun di payload.

**Course LE lama ga boleh berubah perilaku.** Ini regresi paling penting; banyak kode yang disentuh jadi gampang bocor.

---

## 11. ⚠️ Yang belum diputuskan

**Pahe bisa nge-grade writing dan speaking ga?**
Session sequential isinya butir campuran, tapi pahe cuma algo. Kalau algo ga bisa nilai writing/speaking, session pahe isinya quick doang — dan itu bentuk yang **beda mendasar** dari spek di bagian 3, bukan sekadar versi hemat. Ini paling mendesak karena desainnya lagi dikerjain.

**Tsel dapet akselerasi ga?**
Akselerasi selalu AI, Tsel pahe-only. Kalau ga dapet, user Tsel cuma punya satu jalur belajar tanpa cara ngasah bagian lemah di luar urutan.

**Minimum mastery buat lolos skill itu berapa, dan diukur di level apa?**
Mastery diukur per practice-type per subcourse. Skill ada di bawah subcourse. Jadi angka mana yang dipake buat mutusin lolos-ga-lolos satu skill? Ini pertanyaan ke Sabda/ZenBrain.

**Verdict unlock keluar dari sisi mana?**
ZenBrain megang angka mastery. Yang megang struktur skill dan urutan sequential siapa? Yang ga boleh: dua sistem sama-sama ngeluarin keputusan unlock.

**PM grup E udah tau soal tiga mode belum?**
Kontrak grading kita ngirim field mode. Kalau di sisi mereka belum ada logika yang bacanya, field itu cuma numpang lewat.
