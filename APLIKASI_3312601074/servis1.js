
"use strict";

// ---------- KONFIGURASI API ----------

const API_SERVIS = "servis_api.php";
const KEY_DETAIL_SERVIS = "servisku_detail_servis";

const daftarServis = document.getElementById("daftarServis");
const cariServis = document.getElementById("cariServis");
const pesanKosong = document.getElementById("pesanKosong");
const urutkanServis = document.getElementById("urutkanServis");
const tombolFilter = document.querySelectorAll(".filter-button");

let semuaServis = [];
let filterAktif = "semua";

// ---------- MENGAMBIL DATA DARI MYSQL ----------

async function ambilSemuaServis() {
  daftarServis.replaceChildren();

  pesanKosong.hidden = false;
  pesanKosong.textContent = "Memuat riwayat servis...";

  try {
    const response = await fetch(API_SERVIS, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Gagal menghubungi server.");
    }

    const hasil = await response.json();

    if (!hasil.success) {
      throw new Error(hasil.message || "Gagal mengambil data servis.");
    }

    semuaServis = Array.isArray(hasil.data)
      ? hasil.data
      : [];

    tampilkanServis();

  } catch (error) {
    console.error("Gagal mengambil data servis:", error);

    semuaServis = [];
    daftarServis.replaceChildren();

    pesanKosong.hidden = false;
    pesanKosong.textContent =
      "Riwayat servis gagal dimuat. Periksa koneksi database dan PHP API.";
  }
}

// ---------- MEMBACA DATA SERVIS ----------

function nilai(item, properti, defaultValue = "") {
  for (const key of properti) {
    const value = item?.[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return String(value).trim();
    }
  }

  return defaultValue;
}

function namaServis(item) {
  return nilai(item, [
    "jenis_servis",
    "jenis",
    "jenisServis",
    "jenis_service",
    "serviceType",
    "type",
    "layanan"
  ], "Servis");
}

function namaKendaraanServis(item) {
  return nilai(item, [
    "kendaraan",
    "namaKendaraan",
    "nama_kendaraan",
    "vehicle",
    "nama"
  ], "Kendaraan");
}

function tanggalServis(item) {
  return nilai(item, [
    "tanggal_servis",
    "tanggal",
    "tanggalServis",
    "date"
  ], "-");
}

function biayaServis(item) {
  const mentah =
    item?.biaya ??
    item?.harga ??
    item?.cost ??
    item?.totalBiaya;

  const angka = Number(mentah ?? 0);

  return Number.isFinite(angka) ? angka : 0;
}

function idServis(item) {
  return item?.id ?? item?._id ?? item?.uuid ?? null;
}

function platServis(item) {
  return nilai(item, [
    "plat",
    "nomor_polisi",
    "nomorPlat",
    "nomor_plat",
    "no_plat"
  ]);
}

// ---------- JENIS KENDARAAN ----------

function jenisKendaraanDariNama(nama) {
  const n = nama.toLowerCase();

  if (
    /\b(beat|scoopy|vario|supra|mio|nmax|pcx|motor|scooter)\b/.test(n)
  ) {
    return "motor";
  }

  return "mobil";
}

function jenisKendaraanServis(item) {
  const jenis = nilai(item, [
    "jenis_kendaraan",
    "jenisKendaraan",
    "jenis",
    "tipe_kendaraan",
    "kategoriKendaraan"
  ]).toLowerCase();

  if (jenis.includes("motor") || jenis.includes("roda dua")) {
    return "motor";
  }

  if (jenis.includes("mobil") || jenis.includes("roda empat")) {
    return "mobil";
  }

  return jenisKendaraanDariNama(namaKendaraanServis(item));
}

// ---------- FORMAT TANGGAL DAN BIAYA ----------

function tanggalISO(teks) {
  if (!teks || teks === "-") return "";

  const t = String(teks).trim();

  // Format dari MySQL: YYYY-MM-DD
  const cocokISO = t.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (cocokISO) {
    return `${cocokISO[1]}-${cocokISO[2]}-${cocokISO[3]}`;
  }

  const bulan = {
    januari: "01",
    februari: "02",
    maret: "03",
    april: "04",
    mei: "05",
    juni: "06",
    juli: "07",
    agustus: "08",
    september: "09",
    oktober: "10",
    november: "11",
    desember: "12"
  };

  const cocokIndonesia = t.match(
    /^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/
  );

  if (cocokIndonesia) {
    const m = bulan[cocokIndonesia[2].toLowerCase()];

    if (m) {
      return `${cocokIndonesia[3]}-${m}-${cocokIndonesia[1].padStart(2, "0")}`;
    }
  }

  return "";
}

function pecahTanggal(teks) {
  const iso = tanggalISO(teks);

  if (iso) {
    const [tahun, bulan, hari] = iso.split("-").map(Number);

    const namaBulan = [
      "Januari", "Februari", "Maret", "April",
      "Mei", "Juni", "Juli", "Agustus",
      "September", "Oktober", "November", "Desember"
    ];

    return {
      hari: String(hari),
      bulan: namaBulan[bulan - 1],
      tahun: String(tahun)
    };
  }

  return {
    hari: "—",
    bulan: teks || "-",
    tahun: ""
  };
}

function rupiah(angka) {
  return "Rp. " + angka.toLocaleString("id-ID");
}

// ---------- IKON KENDARAAN ----------


function ikonMobil() {
  return `
    <svg viewBox="0 0 100 70"
         xmlns="http://www.w3.org/2000/svg"
         fill="none"
         aria-hidden="true">

      <!-- Roda (digambar paling belakang, sebagian tertutup bodi) -->
      <g fill="#27364B">
        <rect x="21" y="48" width="14" height="15" rx="4"/>
        <rect x="65" y="48" width="14" height="15" rx="4"/>
      </g>

      <!-- Atap -->
      <path d="M28 36 L34 18 Q35 14 40 14 H60 Q65 14 66 18 L72 36 Z"
            fill="#0876C9"/>

      <!-- Kaca depan -->
      <path d="M37 31 L40 20 H60 L63 31 Z" fill="#EAF5FF"/>

      <!-- Bodi -->
      <rect x="15" y="32" width="70" height="24" rx="8" fill="#0876C9"/>

      <!-- Lampu depan -->
      <g fill="#EAF5FF">
        <rect x="21" y="38" width="14" height="6" rx="3"/>
        <rect x="65" y="38" width="14" height="6" rx="3"/>
      </g>

      <!-- Gril -->
      <rect x="41" y="43" width="18" height="5" rx="2.5" fill="#27364B"/>
    </svg>`;
}


function ikonMotor() {
  return `
    <svg viewBox="0 0 160 110"
         xmlns="http://www.w3.org/2000/svg"
         fill="none"
         stroke-linecap="round"
         stroke-linejoin="round"
         aria-hidden="true">

      <!-- Roda -->
      <g fill="#FFFFFF" stroke="#27364B" stroke-width="6">
        <circle cx="36" cy="80" r="16"/>
        <circle cx="124" cy="80" r="16"/>
      </g>
      <g fill="#2380D9">
        <circle cx="36" cy="80" r="4"/>
        <circle cx="124" cy="80" r="4"/>
      </g>

      <!-- Lengan ayun belakang -->
      <path d="M36 80 L60 64" stroke="#2380D9" stroke-width="6"/>

      <!-- Garpu depan -->
      <path d="M124 80 L107 38" stroke="#27364B" stroke-width="6"/>

      <!-- Mesin -->
      <rect x="58" y="58" width="36" height="20" rx="6" fill="#27364B"/>

      <!-- Tangki -->
      <path d="M68 52 Q72 38 92 38 L103 42 L96 58 L68 58 Z"
            fill="#2380D9" stroke="#27364B" stroke-width="3"/>

      <!-- Jok -->
      <path d="M38 50 Q52 44 70 46 L70 54 L40 56 Z" fill="#27364B"/>

      <!-- Setang -->
      <path d="M104 36 L116 33" stroke="#27364B" stroke-width="5"/>

      <!-- Lampu depan -->
      <circle cx="114" cy="43" r="4" fill="#D9EBFA"/>
    </svg>`;
}




function ikonServis(jenis) {
  const teks = jenis.toLowerCase();

  if (teks.includes("oli")) return "🛢";
  if (teks.includes("rem")) return "◉";
  if (teks.includes("ban")) return "◉";
  if (teks.includes("filter")) return "▤";
  if (teks.includes("mesin")) return "⚙";

  return "🔧";
}

// ---------- MEMBUAT ELEMEN HTML ----------

function elemen(tag, className, text) {
  const node = document.createElement(tag);

  if (className) {
    node.className = className;
  }

  if (text !== undefined) {
    node.textContent = text;
  }

  return node;
}

// ---------- MEMBUAT KARTU SERVIS ----------

function buatKartuServis(item) {
  const nama = namaKendaraanServis(item);
  const jenis = namaServis(item);
  const tanggal = pecahTanggal(tanggalServis(item));
  const tipe = jenisKendaraanServis(item);

  const kartu = elemen("article", "service-card");

  // TANGGAL
  const kotakTanggal = elemen("div", "service-date");

  kotakTanggal.append(
    elemen("span", "date-day", tanggal.hari),
    elemen(
      "span",
      "date-month",
      tanggal.tahun
        ? `${tanggal.bulan} ${tanggal.tahun}`
        : tanggal.bulan
    )
  );

  // GAMBAR KENDARAAN
  const gambar = elemen("div", "service-picture");

  gambar.innerHTML =
    tipe === "motor" ? ikonMotor() : ikonMobil();

  // INFORMASI KENDARAAN
  const infoKendaraan = elemen("div", "service-vehicle");

  infoKendaraan.appendChild(
    elemen("h2", "", nama)
  );

  const plat = platServis(item);

  if (plat) {
    infoKendaraan.appendChild(
      elemen("span", "service-plate", plat)
    );
  }

  const tag = elemen(
    "span",
    `vehicle-tag ${tipe === "motor" ? "motor" : ""}`,
    tipe === "motor" ? "Motor" : "Mobil"
  );

  infoKendaraan.appendChild(tag);

  // INFORMASI JENIS SERVIS
  const infoServis = elemen("div", "service-type");

  const ikon = elemen(
    "div",
    "service-type-icon",
    ikonServis(jenis)
  );

  ikon.setAttribute("aria-hidden", "true");

  const deskripsi = elemen("div", "service-type-info");

  deskripsi.appendChild(
    elemen("h3", "", jenis)
  );

  const catatan = nilai(item, [
    "catatan",
    "keterangan",
    "deskripsi",
    "notes"
  ]);

  if (catatan) {
    deskripsi.appendChild(
      elemen("p", "", catatan)
    );
  }

  infoServis.append(ikon, deskripsi);

  // BIAYA
  const biaya = elemen("div", "service-cost");

  biaya.appendChild(
    elemen("span", "", rupiah(biayaServis(item)))
  );

  // TOMBOL DETAIL
  const tombolDetail = elemen(
    "button",
    "detail-button",
    "›"
  );

  tombolDetail.type = "button";
  tombolDetail.title = "Lihat detail servis";

  tombolDetail.setAttribute(
    "aria-label",
    `Lihat detail servis ${nama} - ${jenis}`
  );

  tombolDetail.addEventListener("click", () => {
    bukaDetailServis(item);
  });

  kartu.append(
    kotakTanggal,
    gambar,
    infoKendaraan,
    infoServis,
    biaya,
    tombolDetail
  );

  return kartu;
}

// ---------- DETAIL SERVIS ----------

function bukaDetailServis(item) {
  localStorage.setItem(
    KEY_DETAIL_SERVIS,
    JSON.stringify(item)
  );

  const id = idServis(item);

  const tujuan = new URL(
    "detailservis.html",
    window.location.href
  );

  if (id !== null) {
    tujuan.searchParams.set("id", id);
  }

  window.location.href = tujuan.href;
}

// ---------- PENCARIAN, FILTER, SORTING ----------

function tampilkanServis() {
  const kata = cariServis.value.trim().toLowerCase();

  let hasil = semuaServis
    .filter((item) => {
      const teksCari = [
        namaKendaraanServis(item),
        namaServis(item),
        tanggalServis(item),
        platServis(item),
        nilai(item, ["catatan", "keterangan", "deskripsi"]),
        nilai(item, ["nama_bengkel"])
      ].join(" ").toLowerCase();

      const cocokKata = teksCari.includes(kata);

      const cocokFilter =
        filterAktif === "semua" ||
        jenisKendaraanServis(item) === filterAktif;

      return cocokKata && cocokFilter;
    });

  // URUTAN TERBARU
  if (urutkanServis.value === "terbaru") {
    hasil.sort((a, b) =>
      tanggalISO(tanggalServis(b)).localeCompare(
        tanggalISO(tanggalServis(a))
      )
    );
  }

  // URUTAN TERLAMA
  else if (urutkanServis.value === "terlama") {
    hasil.sort((a, b) =>
      tanggalISO(tanggalServis(a)).localeCompare(
        tanggalISO(tanggalServis(b))
      )
    );
  }

  // BIAYA TERTINGGI
  else if (urutkanServis.value === "biaya-tertinggi") {
    hasil.sort((a, b) =>
      biayaServis(b) - biayaServis(a)
    );
  }

  // BIAYA TERENDAH
  else if (urutkanServis.value === "biaya-terendah") {
    hasil.sort((a, b) =>
      biayaServis(a) - biayaServis(b)
    );
  }

  daftarServis.replaceChildren();

  hasil.forEach((item) => {
    daftarServis.appendChild(
      buatKartuServis(item)
    );
  });

  pesanKosong.hidden = hasil.length > 0;

  pesanKosong.textContent = semuaServis.length === 0
    ? "Belum ada riwayat servis. Silakan tambahkan servis terlebih dahulu."
    : "Riwayat servis tidak ditemukan. Coba kata kunci atau filter lain.";
}

// ---------- EVENT LISTENER ----------

cariServis.addEventListener(
  "input",
  tampilkanServis
);

urutkanServis.addEventListener(
  "change",
  tampilkanServis
);

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", () => {
    filterAktif = tombol.dataset.filter;

    tombolFilter.forEach((item) => {
      item.classList.toggle(
        "active",
        item === tombol
      );
    });

    tampilkanServis();
  });
});

// ---------- JALANKAN HALAMAN ----------

ambilSemuaServis();
