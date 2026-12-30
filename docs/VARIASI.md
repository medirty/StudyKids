# Matriks Variasi Explore dan Challenge

Dibuat 2026-12-16 dari pemindaian kode `src/toys/` (bukan dari mencoba satu per satu). Sel bertanda `?` belum diperiksa. Perbarui file ini di commit yang sama setiap kali Explore atau Challenge sebuah mainan dibuat atau diubah.

## 1. Temuan

- Kit UI hanya punya tiga bentuk: **pilih kartu** (`choiceCards`), **seret ke kotak** (`dragSort`), **susun ubin** (`tiles`). Karena itu mainan baru mudah terasa sama.
- Challenge paling sering berupa **pilih kartu**: Math 11 dari 19 mainan memakai kartu pilihan, Science 4 dari 8, dan English 4 dari 7 (hitungan dari impor kit di kode).
- Science dan English hampir tidak punya cabang per kelas. Itu wajar karena mainannya hanya satu kelas. Pada mainan dengan banyak kelas, GP, Count20, Treasure Map, Money Shop, dan Place Value sudah punya Explore yang beda per kelas.
- Mode main kelas 2 (2026-12-29): Measure It, Counting Jar, Place Value, Number Line, Money Shop, Patterns, Fraction Pizza, Angles, Chance Spinner, Tick-Tock Time, Graph Builder, Mirror & Move, Times Tables, Share & Group, Shape Spotter, Time Trip, Treasure Map. Bentuk Explore dan Challenge tetap, hanya adegan mengikuti layar (Patterns "Pairs": slider diganti keranjang yang digeser di dalam gambar).
- Mode main kelas 3 gelombang 3 (2026-12-30): Share & Group, Big Multiply, Shape Spotter, Time Trip, Treasure Map, Measure It. Bentuk Explore dan Challenge tetap, hanya adegan mengikuti layar (Shape Spotter: slider diganti titik sudut yang diseret; Measure It: empat tab "break" jadi satu tab "Break").
- Mainan GP adalah contoh terbaik: Explore dan Challenge **beda bentuk** di tiap kelas (Question Quest, Source Sleuth, dan Whose View? sudah). Revisi 2026-12-16: Challenge GP kini beda di setiap sel mainan x kelas dan antar mainan di kelas yang sama (kelas 1: centang, seret, kartu; kelas 2: kartu, centang, seret; kelas 3: susun kata, kartu, seret/centang).

- 2026-12-30: Math kelas 3 Counting Jar, Place Value, Number Line, Money Shop, Patterns, Fraction Pizza pindah ke mode main (`grade3.ts`, `grade3Challenge.ts` di folder masing-masing); bentuk Explore dan Challenge tetap.
- 2026-12-30: Math kelas 3 Angles, Chance Spinner, Tick-Tock Time, Graph Builder, Mirror & Move, Times Tables pindah ke mode main dengan cara yang sama; bentuk tetap.
- 2026-12-30: Area & Perimeter dan Cause Chain, My Planet, Question Quest, Source Sleuth, Team Up kelas 3 pindah ke mode main dengan cara yang sama; bentuk tetap. Tombol 🔊 di dalam adegan GP dihapus (ketuk gambar cerita, seperti kelas 1-2).
- 2026-12-30: Whose View?, Art Detective, Mood Board, Pattern Maker kelas 3 pindah ke mode main dengan cara yang sama; bentuk tetap. Tombol 🔊 di Explore dihapus (ketuk gambar).

## 2. Katalog bentuk interaksi

**Sudah ada di kit** (`src/ui/kit/`)
| Kode | Bentuk | Dipakai untuk |
|---|---|---|
| PK | Pilih satu kartu atau balon | memilih jawaban |
| SD | Seret atau ketuk item ke kotak | mengelompokkan |
| UB | Ketuk ubin menjadi barisan | menyusun kata, urutan, kalimat |

**Sudah ada di dalam mainan tertentu** (bisa dipakai ulang bila dipindah ke kit, tanya Bimo dulu)
| Kode | Bentuk | Contoh |
|---|---|---|
| KP | Ketik angka lewat keypad | Multiply, Big Multiply, Share Group |
| SV | Ketuk bagian gambar SVG (pilih bagian) | Skeleton, Body Senses, Grow Plant |
| JR | Putar atau seret jarum | Clock |
| SL | Geser slider | Count20 (toples), Push Pull, Shadows |
| GR | Kotak atau ten-frame yang bisa diketuk | Count20, Area Perimeter, Fractions |
| ST | Tombol + dan − per kolom | Place Value, Count20 kelas 3 |
| WK | Jalan di peta dengan tombol | Treasure Map |
| GB | Geser penanda di garis bilangan | Number Line (Explore dan Challenge) |
| FL | Kilas cepat lalu tebak | Count20 kelas 1 |
| DR | Taruh koin atau uang di nampan | Money Shop |

**Belum ada, kandidat** (boleh diusulkan ke Bimo; jangan dibuat tanpa persetujuan karena menambah kit)
- Urutkan: seret baris untuk mengubah urutan (pakai logika UB).
- Cocokkan pasangan: ketuk kiri lalu kanan (Source Sleuth kelas 3 sudah punya versi sendiri).
- Isi bagian kosong pada gambar atau kalimat (satu bagian, pilihan di bawah).
- Benar atau tidak: dua tombol besar untuk satu pernyataan, dengan gambar.
- Balik kartu (memori): cari pasangan.
- Letakkan penanda pada gambar atau peta.

## 3. Matriks per mainan

Kolom Beda/kelas: **ya** = Explore atau Challenge beda bentuk antar kelas, **tidak** = hanya isi soal yang beda, **1 kelas** = hanya satu kelas.

### Math
| Mainan | Kelas | Explore | Challenge | Beda/kelas |
|---|---|---|---|---|
| Count20 | 1-3 | adegan pop-up. 1: ketuk petak, buka kotak, ketuk toples (segenggam lima). 2: karung dan apel ke peti, kunang-kunang ke lingkaran, ketuk toples per pita. 3: ketuk angka lalu balok muncul, seret isi toples | dimainkan di adegan. 1: petik apel dari pohon, lihat lalu tiru di petak, pilih toples kecil yang mirip. 2: rangkai gerbong kereta, kura-kura loncat di daun angka, geser pin di meteran. 3: seret balok ke alas, tumpuk toples kecil setinggi toples besar. Kelas 1 mode main (mockup `phase2-mode-main-count20.html`): bentuk sama, adegan mengikuti layar | ya (mockup `phase2-count20-popup.html`) |
| Place Value | 1-3 | adegan pop-up. 1: ikat sedotan jadi satu puluhan, menara bebek, antrean di kolam. 2: pecah puluhan, nilai angka, kura-kura ke puluhan terdekat. 3: robot nama bilangan, buka ratusan, bola di bukit | dimainkan di adegan. 1: geser pagar, urutkan bebek, ketuk teman urutan ke-n. 2: pecah puluhan, tanda di layang-layang, kirim surat. 3: susun pelat angka, pecahkan balon, gulirkan bola, tanda di layang-layang. Kelas 1 mode main (mockup `phase2-mode-main-placevalue.html`): bentuk sama, adegan mengikuti layar | ya (mockup `phase2-placevalue-popup.html`) |
| Place Value | 4-6 | ST | ST (bangun) dan PK (kuis) | ya |
| Number Line | 1-6 | 1: geser katak, trik katak. 2: ketuk ikan, jembatan tumbuh. 3: ketuk lompatan, roket bergerak | 1: geser katak. 2: susun papan 10 dan 1 (bangun jembatan). 3: ketuk lompatan sampai ke planet, roket bergerak tapi angkanya baru muncul saat Check (permintaan Bimo) | 1-3 ya (Bimo 2026-12-25, mockup `phase2-numberline-games.html`); pop-up kelas 1-3 dipasang 2026-12-26 (`scenes.ts`): kelas 2 kucing menghitung jembatan, kelas 3 Check mengulang lompatan; kelas 1 Explore dan Challenge sama-sama geser (pengecualian aturan 5); angka Explore acak tiap dibuka; mockup mode main kelas 1 `phase2-mode-main-numberline.html` (bentuk sama, tata letak layar penuh), menunggu Bimo |
| Fractions | 1-3 | adegan pop-up. 1: potong tengah atau pinggir, bagi stroberi, satukan setengah. 2: lipat kertas, kelereng ke 4 mangkuk, dua batang cokelat. 3: pizza besar-kecil, kelereng merah, jumlah di cokelat, tambah teman | dimainkan di adegan: ketuk gambar pizza, pindahkan stroberi atau kelereng, warnai potongan atau batang, plus dan minus | ya (mockup `phase2-fractions-popup.html`); dipasang 2026-12-26 (`scenes.ts`) |
| Fractions | 4-6 | GR (pizza) | GR (pizza) dan KP | ? |
| Multiply | 2-4 | 2: tambah atau ambil kotak kue (toko roti). 3: cokelat diputar, dipatahkan, ditambah baris. 4: titik dengan alat swap, split, angka ketiga | 2: GR (isi nampan, ketuk atau seret) lalu KP. 3: ST (kunci angka 3 roda, peti cokelat). 4: KP | ya (2-3, mockup `phase2-multiply-games.html`). Mockup pop-up `phase2-multiply-popup.html` (2026-12-26, dipasang): gambar adalah tombolnya, Explore 3 punya tab Rows, Turn, Break |
| Big Multiply | 3 | pecah puluhan dan satuan. Mockup pop-up `phase2-bigmultiply-popup.html` (dipasang 2026-12-26, `scenes.ts`): tambah kotak krayon, tarik puluhan dari satuan, ketuk ikatan sepuluh | pilih angka puluhan dan satuan, geser krayon di penggaris, tempel dua potongan jumlah | 1 kelas |
| Share Group | 2-3 | bagi rata, keluarga fakta | KP | ya. Mockup pop-up `phase2-sharegroup-popup.html` (disetujui dan dipasang 2026-12-26, `scenes.ts`; keypad tidak dipakai lagi): kelas 2 Explore bagi kue ke teman dan isi kantong, Challenge bagikan ke piring atau kemas lalu pilih angka; kelas 3 Explore perahu, rumah keluarga fakta, harta puluhan, Challenge tebak isi satu peti, tambah perahu, pilih angka rumah |
| Money Shop | 1-3 | DR; dua dompet; dua harga | DR | ya. Mockup pop-up `phase2-money-popup.html` disetujui dan dipasang 2026-12-26: Explore 1 celengan, 2 toko dan dua dompet, 3 dua mainan dan kembalian; Challenge gambar adalah tombolnya. Kelas 1 mode main (`moneyShop/grade1.ts`), bentuk Explore dan Challenge tetap |
| Clock | 1-4 | JR | PK dan JR. Usulan mockup pop-up `phase2-clock-popup.html` (kelas 1-3, disetujui Bimo, dipasang di `scenes.ts`, menunggu dicoba): Explore 1 ketuk gambar kegiatan, 2 geser jarum (bunga kelipatan lima) dan ketuk jendela digital, 3 geser di kolam past/to dan ketuk potongan seperempat; Challenge 1 putar jarum, 2 pilih jarum lalu ketuk angka, 3 tombol putar − / + | ya |
| Time Trip | 1 | hari, bulan, lama waktu (chip) | UB (urut hari/bulan), SD (cepat atau lama), sisanya PK | ya. Usulan mockup pop-up `phase2-timetrip-popup.html` (kelas 1-3, disetujui Bimo dan dipasang di `scenes.ts` 2026-12-26): Explore 1 My day, Week, Months, How long; 2 Units (tangga), Calendar, Between; 3 Units, Start-end (lompatan 15 menit), Bus, When?. Challenge gambar adalah tombolnya |
| Time Trip | 2 | satuan waktu, kalender | UB (urut satuan), ketuk tanggal di kalender, sisanya PK | ya |
| Time Trip | 3 | jadwal bus (ketuk sel), awal-lama-akhir | ketuk sel jadwal, ST (hitung maju 15 menit), SD (jam atau lama), sisanya PK | ya |
| Measure It | 1-3 | satu buku pop-up, satu tombol per pembahasan. Kelas 1: jungkat-jungkit, ulat, teko ikan, banding dua benda, tiga teko, rak alat (mode main: adegan mengikuti layar, gambar jadi tombol; teman dan alat terbang ke tempatnya, ulat diberi daun, keran dan ember untuk teko). Kelas 2: penggaris Hoho, banding, massa, tabung skala, seberapa besar, tangga. Kelas 3: pecah 1 kg/l/m/km, tabung skala, rak alat, seberapa besar, tangga, pita. Tanpa kartu penjelasan di bawah adegan | semua soal dimainkan di adegan (gambar adalah tombolnya): jungkat-jungkit (kelas 1 mode main: teman di langit diketuk lalu terbang ke papan), kereta (ST; kelas 1 mode main: gerbong cadangan menambah, gerbong belakang melepas), teko (kelas 1: keran dan ember), pilih dan beri alat (kelas 1: alat terbang ke benda), gergaji jembatan (SL), takaran ml, pesanan Panda (DR), ketuk benda, papan nama, tabung skala, penggaris, tangga, pita | ya |
| Shapes | 1-3 | adegan pop-up. 1: kura-kura keliling sisi, benda jadi bangun ruang, gelinding di lereng. 2: nomor di tiap sudut, kolam lingkaran, bagian kubus. 3: tarik sudut, cap sisi datar | dimainkan di adegan. 1: bagian robot, bangun di rak. 2: hitung sudut, ketuk kolam, benda ke bangun. 3: kotak regular/irregular, jejak sisi datar, geser sudut | ya (mockup `phase2-shapes-popup.html`); dipasang (`scenes.ts`) |
| Shapes | 4-6 | ketuk bentuk, panel | PK | ? |
| Angles | 2-3 | adegan pop-up. 2: kura-kura berputar di kolam, jam dan panah arah. 3: mulut buaya sebagai sudut, siku kuning dicoba ke benda | dimainkan di adegan. 2: ketuk gambar besar putaran, panah arah, benda yang dilihat, ketuk kura-kura untuk memutar. 3: ketuk gambar sudut, buka mulut buaya (seret), ketuk semua benda bersiku | ya (mockup `phase2-angles-popup.html`) |
| Mirror Move | 1-3 | adegan pop-up. 1: putar balok ke lubang. 2: lipat kertas, kincir, katak di kolam. 3: cat lalu lipat, taruh tongkat cermin di petak | dimainkan di adegan. 1: papan It fits / No fit, ketuk kotak. 2: papan Yes/No, sakelar dua garis, ketuk petak kolam, hitung putaran kincir (− / +). 3: warnai separuh yang hilang, pilih garis simetri di petak | ya (mockup `phase2-mirror-popup.html`, kelas 3 `phase2-mirror-grade3.html`) |
| Treasure Map | 1-3 | WK; kelas 1 ketuk dua benda (mode main, `grade1.ts`). Pop-up `phase2-treasuremap-popup.html` dipasang 2026-12-26 (`scenes.ts`): 1 Above/below (ketuk jejak, kucing loncat), Between, The map; 2 Walk (ketuk petak sebelah), Move card (panah lalu Go); 3 Compass (ketuk U/S/T/B, perahu berlayar), Where is it? | gambar adalah tombolnya: 1 ketuk benda, taruh kucing di petak, papan kata; 2 ketuk tujuan, susun gerak dengan panah, papan kata; 3 ketuk benda, gambar jalur di petak, ketuk kompas, susun gerak | ya |
| Patterns | 1-3 | adegan pop-up. 1: penari berpasangan, katak loncat dua batu, untai manik. 2: geser jemuran kaus kaki, cap lalu Repeat, kanguru loncat 2/5/10. 3: ketuk digit, lift naik turun, kotak bintang, menara tumbuh | dimainkan di adegan. 1: ketuk gambar untuk gerbong, kotak genap/ganjil, batu, balon. 2: bendera, kotak pos, tiket, kereta angka, papan aturan. 3: nyalakan lampu, susun angka dengan puluhan/satuan (− / +), buat aturan, bangun menara, kartu angka | ya (mockup `phase2-patterns-popup.html`); dipasang (`scenes.ts`). Kelas 1 mode main (mockup `phase2-mode-main-patterns.html`, `grade1.ts`): bentuk sama, adegan mengikuti layar; Explore Pairs mengetuk teman di pintu, Repeat memilih keranjang |
| Graph Builder | 1-3 | adegan pop-up. 1: menara balok, keranjang warna. 2: stiker (balik ke tabel), rumah dua arah. 3: turus lalu kota batang, anak masuk lingkaran atau tabel | dimainkan di adegan. 1: ketuk menara, bangun menara. 2: ketuk stiker lebih, ketuk baris, ketuk angka, pilih tabel, ketuk kotak rumah. 3: ketuk angka dari gedung, ketuk anak, buat turus | ya (mockup `phase2-graph-popup.html`) |
| Chance Spinner | 2-3 | adegan pop-up. 2: cat roda, drum atau kantong kejutan. 3: geser untuk will atau might, lempar dadu, putar dan isi toples | dimainkan di adegan. 2: ketuk papan regular/random, balon warna, bola, toples, angka. 3: ketuk anak tangga will/might, cat roda sendiri, toples, angka | ya (mockup `phase2-chance-popup.html`) |
| Area Perimeter | 3 | GR. Mockup pop-up `phase2-area-popup.html` (disetujui 2026-12-26, dipasang): kura-kura membangun pagar, tanam rumput per baris, bentuk bebas, regangkan kebun | PK. Mockup: ketuk papan kata atau angka di adegan, atau ketuk kebun yang cocok | 1 kelas |

### English
| Mainan | Kelas | Explore | Challenge |
|---|---|---|---|
| Sound Builder | 1 | ketuk huruf, dengar bunyi | UB |
| Tricky Words | 1 | ketuk kata, dengar | PK |
| Sentence Fixer | 1 | ? | ? (bentuk sendiri) |
| Word Sorter | 3 | ketuk kata | SD |
| Past Tense | 3 | UB | UB dan PK |
| Affix Lab | 3 | ? | PK |
| Story Time | 3 | baca cerita | PK |

### Science
| Mainan | Kelas | Explore | Challenge |
|---|---|---|---|
| Alive or Not | 1 | ? | SD |
| Materials | 1 | ? | SD |
| Body Senses | 1 | SV | SV (ketuk bagian) |
| Push Pull | 1 | SL | PK + SL |
| Magnets | 3 | seret atau ketuk | seret atau ketuk ke kotak |
| Shadows | 3 | SL | PK + UB |
| Skeleton | 3 | SV | SV |
| Grow Plant | 3 | SV | PK + SV |

### Global Perspectives
| Mainan | Kelas | Explore | Challenge |
|---|---|---|---|
| Question Quest | 1 | pop-up: kucing bicara lewat gambar, ketuk gambar ? atau titik, yang bertanya dijawab | ketuk 2 dari 4 teman yang bertanya (suara membacakan) |
| Question Quest | 2 | pop-up: pilih gambar topik lalu ketuk balon pertanyaan (balon jadi hati) | PK (satu kartu: pertanyaan yang cocok topik) |
| Question Quest | 3 | pop-up: ketuk kata tanya, lalu gambar panjang jawaban (satu atau deretan manik) | UB |
| Source Sleuth | 1 | pop-up: buka buku, atau ketuk orang yang sedang bekerja (tanpa benar/salah) | ketuk gambar lalu rak atau orang (Look it up atau Ask someone) |
| Source Sleuth | 2 | pop-up: nyalakan tiga sakelar, pesan lucu tentang gajah jadi beres | ketuk 2 gambar sumber tepercaya dari 4 |
| Source Sleuth | 3 | pop-up: geser website ke atas buku; pot disiram dan difoto, teman berubah cerita | PK (satu kartu bergambar) |
| Whose View? | 1 | pop-up: Rain dan Bell (ketuk tiga teman, lihat cerita masing-masing), Cake (ketuk cara potong) | PK (ketuk gambar: siapa yang bicara, atau mana yang adil) |
| Whose View? | 2 | pop-up: Fact or opinion (hitung kaki, dua teman, dua tanaman), Who is missing (ketuk kursi kosong) | SD (gambar ke Fact/Opinion, orang ke Spoke/Not asked) |
| Whose View? | 3 | pop-up: ketuk gambar topik, dua desa bergerak (sama atau beda) | ketuk 2 gambar: yang ada di kedua tempat, atau yang hanya ada di tempat berbintang (tanpa seret) |
| Cause Chain | 1 | pop-up: ganti cuaca lalu beri Kai barang; tiga kerja kecil di taman (ketuk, lihat akibatnya) | ketuk 2 gambar alasan baik dari 4 |
| Cause Chain | 2 | pop-up: rantai tumbuh tiap ketukan (awan atau matahari); taman pohon atau aspal | PK (ketuk satu gambar: apa yang terjadi, atau pilihan dan alasan terbaik); PK dipakai karena SD dan centang sudah dipakai dua mainan terakhir |
| Cause Chain | 3 | pop-up: lempar batu ke kolam (riak dekat lalu jauh); sambung pipa air (5, 50, 500 rumah) | UB (ketuk gambar berurutan ke rantai, atau dari menolong paling sedikit ke paling banyak) |
| My Planet | 1 | pop-up: ketuk kegiatan (lampu dan wajah tumbuh di buku Kai); bangun menara cepat atau pelan | SD (seret atau ketuk gambar ke dua tempat: Learned/Felt, atau Did well/Try differently) |
| My Planet | 2 | pop-up: ketuk teman lalu tempat memakainya; pohon belajar berbuah | ketuk 2 gambar dari 4 ke ransel |
| My Planet | 3 | pop-up: tiga petunjuk mengubah pikiran Kai; tiap aksi mengubah planet | PK (ketuk satu gambar: pandangan yang berubah, atau satu aksi untuk dunia) |
| Team Up | 1 | pop-up: beri bintang ke teman, poster bertambah; pilih cara berbagi katak | PK (ketuk satu gambar dari 3) |
| Team Up | 2 | pop-up: pilih pendengar dan nada, lihat wajahnya; semua bicara atau bergiliran saat membangun jembatan | SD (seret 4 gambar ke 2 kotak) |
| Team Up | 3 | pop-up: ide teman masuk poster; pilih ucapan ke kepala sekolah, taman berubah | pin 2 dari 4 gambar di papan tim |

### Art & Design
| Mainan | Kelas | Explore | Challenge |
|---|---|---|---|
| Color Lab | 1 | adegan buku pop-up: ketuk dua pot, cat dituang dan diaduk, kupu-kupu muncul | ketuk percikan warna (campur dua warna jadi apa), atau tuang satu/dua pot untuk membuat warna kupu-kupu |
| Color Lab | 2 | adegan buku pop-up: pilih ikan warna, tetes putih atau hitam, ikan berubah nada (lima nada) | urutkan empat ikan dari terang atau gelap, atau tebak ikan setelah satu tetes putih/hitam |
| Line Texture | 1 | adegan buku pop-up: ketuk benda (penggaris, pelangi, laut, gunung, hujan, jalan), kepik berjalan dan garisnya muncul | ketuk jalur yang disebut lalu kepik menjalaninya, atau lihat kepik berjalan lalu ketuk nama garisnya |
| Line Texture | 2 | adegan buku pop-up: pilih stempel, ketuk bentuk batu, telur, landak, atau buaya sampai terisi | pilih stempel dan beri kulit pada benda (12 bentuk), atau seret/ketuk kertas bertanda ke benda yang rasanya sama |
| Pattern Maker | 2 | ketuk empat tempat, koper terbuka memperlihatkan pola dan satu petunjuk | dimainkan di adegan: SD (seret atau ketuk empat kain ke dua koper), atau PK (ketuk kain dari satu tempat) |
| Pattern Maker | 3 | adegan pop-up. Tab Print: pilih 2-3 balok cap lalu ketuk rol merah. Tab Shapes: ketuk gambar, bentuknya terpisah dan bernama | UB (cetak blok berikutnya, atau susun bentuk gambar dari atas ke bawah) |
| Mood Board | 1 | ketuk gambar (laut, ladang, angkasa, hutan) lalu ketuk pot cat: gambar berubah hangat (matahari, benda melompat) atau sejuk (bulan, benda berayun) | SD (seret warna ke matahari atau bulan, atau benda ke gambar tempatnya); kartu gambar. Bukan PK karena dua mainan Art kelas 1 sebelumnya PK |
| Mood Board | 2 | tab Plan: ketuk empat alat berurutan (Idea, Sketch, Colour, Show) dan gambar ikan jadi. Tab New ways: ikan yang sama dibuat ulang dengan clay, torn paper, printing | UB (taruh empat langkah di garis), atau PK (pilih 3 gambar dengan ide yang sama) |
| Mood Board | 3 | lab desain: ketuk satu hewan dan satu mesin sampai menyatu, lalu alat Bigger, Colour, Background pada sketsa | pilih 2 dari 4 gambar (dua ide yang digabung, atau dua perubahan yang membantu sketsa). Bentuk di dalam mainan, bukan UB karena Pattern Maker kelas 3 UB |
| Art Detective | 1 | pop-up: kaca pembesar ke 4 benda di ruangan; dua tangan mengubah batu, tanah liat, benang jadi karya | ketuk 2 dari 4 gambar (yang ada di lukisan, alasan membuat seni, karya buatan orang) |
| Art Detective | 2 | pop-up: tiga kaca ajaib (warna, garis, bentuk) pada satu lukisan, ketuk matahari jadi bulan; pilih alat dan lihat jenis karyanya jadi | ketuk satu benda di dalam lukisan (bentuk, benda yang mau diubah, jenis karya) |
| Art Detective | 3 | pop-up: slider mesin waktu; bintang dan ide mengubah lukisan teman | SD (seret 4 gambar ke 2 kotak) |

## 4. Aturan variasi (wajib sebelum menulis atau mengubah Explore atau Challenge)

1. **Baca file ini dulu.** Pilih bentuk baru dari matriks, bukan dari kebiasaan.
2. **Antar mainan, mapel dan kelas yang sama:** bentuk Explore dan bentuk Challenge tidak boleh sama dengan dua mainan terakhir di mapel dan kelas itu.
3. **Dalam satu mainan, antar kelas:** Explore dan Challenge harus beda **bentuk** di tiap kelas, bukan hanya isi soalnya. Kalau mainan terlalu sederhana untuk itu, tulis alasannya di baris matriks.
4. **Pilih kartu (PK) dibatasi:** paling banyak sepertiga mainan Challenge dalam satu mapel dan kelas. Mapel yang sudah lewat batas tidak boleh menambah PK sebagai bentuk utama (Math tampaknya sudah lewat; hitung ulang per kelas saat mengisi sel `?`).
5. **Explore mengajarkan apa yang diminta Challenge** di kelas itu, dengan bentuk Explore yang beda dari bentuk Challenge (anak mencoba cara lain, lalu menjawab dengan cara yang ditanyakan).
6. **Bentuk baru** (di luar kolom "sudah ada") berarti kit baru. Lapor Bimo dulu, jangan langsung dibuat.
7. **Perbarui matriks di commit yang sama.** Tanpa itu, task belum selesai.
8. Aturan lama tetap berlaku: Challenge tidak membocorkan jawaban, tanggapan salah selalu lembut, teks Inggris pendek, tanpa menyalin soal Cambridge.

## 5. Pekerjaan lanjutan (usulan, belum dikerjakan)

- Science dan English: sebelum Fase 5, rancang bentuk per mainan dengan matriks ini.
- Kelas 4-6 ditunda, jangan diisi dulu.
