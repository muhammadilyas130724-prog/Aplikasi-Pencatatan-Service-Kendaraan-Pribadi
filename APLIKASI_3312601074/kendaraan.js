
"use strict";

// ---------- KONFIGURASI API ----------

const API_KENDARAAN = "kendaraan_api.php";
const KEY_DETAIL = "servisku_detail_kendaraan";

const daftarKendaraan = document.getElementById("daftarKendaraan");
const inputCari = document.getElementById("cariKendaraan");
const pesanKosong = document.getElementById("pesanKosong");
const selectUrut = document.getElementById("urutkanKendaraan");
const tombolFilter = document.querySelectorAll(".filter-button");

const btnTambahKendaraan = document.getElementById("btnTambahKendaraan");
const modalKendaraan = document.getElementById("modalKendaraan");
const formKendaraan = document.getElementById("formKendaraan");
const btnTutupModal = document.getElementById("btnTutupModal");
const btnBatalKendaraan = document.getElementById("btnBatalKendaraan");

let semuaKendaraan = [];
let filterAktif = "semua";

// ---------- KOMUNIKASI DENGAN PHP API ----------

async function kirimPermintaan(url, opsi = {}) {
  try {
    const response = await fetch(url, {
      ...opsi,
      headers: {
        "Content-Type": "application/json",
        ...(opsi.headers || {})
      }
    });

    const hasil = await response.json();

    if (!response.ok || hasil.success === false) {
      throw new Error(
        hasil.message || hasil.pesan || "Permintaan gagal diproses."
      );
    }

    return hasil;

  } catch (error) {
    console.error("Kesalahan API:", error);
    throw error;
  }
}

// Mengambil seluruh kendaraan dari database.
async function ambilKendaraan() {
  daftarKendaraan.innerHTML = "";
  pesanKosong.hidden = false;
  pesanKosong.textContent = "Memuat data kendaraan...";

  try {
    const hasil = await kirimPermintaan(API_KENDARAAN, {
      method: "GET"
    });

    // Menyesuaikan beberapa kemungkinan bentuk respons PHP.
    if (Array.isArray(hasil)) {
      semuaKendaraan = hasil;
    } else if (Array.isArray(hasil.data)) {
      semuaKendaraan = hasil.data;
    } else if (Array.isArray(hasil.kendaraan)) {
      semuaKendaraan = hasil.kendaraan;
    } else {
      semuaKendaraan = [];
    }

    tampilkanKendaraan();

  } catch (error) {
    console.error("Gagal mengambil kendaraan:", error);

    semuaKendaraan = [];
    daftarKendaraan.replaceChildren();

    pesanKosong.hidden = false;
    pesanKosong.textContent =
      "Data kendaraan gagal dimuat. Periksa koneksi database dan PHP API.";
  }
}

// ---------- MEMBACA DATA ----------

function ambilNilai(item, daftarProperti, nilaiDefault = "-") {
  for (const properti of daftarProperti) {
    const nilai = item?.[properti];

    if (
      nilai !== undefined &&
      nilai !== null &&
      String(nilai).trim() !== ""
    ) {
      return String(nilai).trim();
    }
  }

  return nilaiDefault;
}

function namaKendaraan(item) {
  return ambilNilai(item, [
    "nama",
    "namaKendaraan",
    "nama_kendaraan",
    "kendaraan",
    "merekModel",
    "merek_model",
    "vehicle"
  ], "Kendaraan");
}

function platKendaraan(item) {
  return ambilNilai(item, [
    "plat",
    "nomorPlat",
    "nomor_plat",
    "noPlat",
    "no_plat",
    "nomorPolisi",
    "nomor_polisi"
  ]);
}

function tahunKendaraan(item) {
  return ambilNilai(item, [
    "tahun",
    "tahunProduksi",
    "tahun_produksi"
  ]);
}

function jenisKendaraan(item) {
  const jenis = ambilNilai(item, [
    "jenis",
    "tipe",
    "jenisKendaraan",
    "jenis_kendaraan",
    "kategori",
    "type"
  ], "").toLowerCase();

  const nama = namaKendaraan(item).toLowerCase();

  if (
    jenis.includes("motor") ||
    jenis.includes("roda dua") ||
    jenis.includes("scooter") ||
    jenis.includes("bike") ||
    /\b(beat|scoopy|vario|supra|mio|nmax|pcx)\b/.test(nama)
  ) {
    return "motor";
  }

  if (
    jenis.includes("mobil") ||
    jenis.includes("roda empat") ||
    jenis.includes("car")
  ) {
    return "mobil";
  }

  return "mobil";
}

function merekKendaraan(item) {
  const merek = ambilNilai(item, ["merek", "brand"], "");

  if (merek) return merek;

  const nama = namaKendaraan(item);
  const kata = nama.split(" ");

  return kata.length > 1 ? kata[0] : nama;
}

function idKendaraan(item) {
  return item?.id ?? item?._id ?? item?.uuid ?? null;
}

// ---------- IKON SVG ----------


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

function ikonEdit() {
  return `
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 20H4V4H14"/>
      <path d="M15 5L19 9L10 18L6 19L7 15Z"/>
      <path d="M17 3L21 7"/>
    </svg>`;
}

function ikonHapus() {
  return `
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 6H21"/>
      <path d="M8 6V3H16V6"/>
      <path d="M5 6L6.5 21H17.5L19 6"/>
      <path d="M10 10V17M14 10V17"/>
    </svg>`;
}

// ---------- MEMBUAT TOMBOL ----------

function buatTombol(label, className, icon, aksi) {
  const tombol = document.createElement("button");

  tombol.type = "button";
  tombol.className = `action-button ${className}`;
  tombol.setAttribute("aria-label", label);
  tombol.innerHTML = `${icon}<span>${label}</span>`;

  tombol.addEventListener("click", aksi);

  return tombol;
}

// ---------- MEMBUAT KARTU KENDARAAN ----------

function buatKartu(item) {
  const jenis = jenisKendaraan(item);

  const kartu = document.createElement("article");
  kartu.className = "vehicle-card";

  const gambar = document.createElement("div");
  gambar.className = "vehicle-picture";
  gambar.innerHTML = jenis === "motor" ? ikonMotor() : ikonMobil();

  const info = document.createElement("div");
  info.className = "vehicle-info";

  const nama = document.createElement("h2");
  nama.className = "vehicle-name";
  nama.textContent = namaKendaraan(item);

  const detail = document.createElement("div");
  detail.className = "vehicle-details";

  const plat = document.createElement("span");
  plat.className = "detail-item";
  plat.innerHTML = '<span class="detail-symbol">▣</span>';
  plat.appendChild(
    document.createTextNode(` ${platKendaraan(item)}`)
  );

  const tahun = document.createElement("span");
  tahun.className = "detail-item";
  tahun.innerHTML = '<span class="detail-symbol">▦</span>';
  tahun.appendChild(
    document.createTextNode(` Tahun ${tahunKendaraan(item)}`)
  );

  detail.append(plat, tahun);

  const tags = document.createElement("div");
  tags.className = "vehicle-tags";

  const tagJenis = document.createElement("span");
  tagJenis.className =
    `tag ${jenis === "motor" ? "tag-motor" : "tag-car"}`;
  tagJenis.textContent = jenis === "motor" ? "Motor" : "Mobil";

  const tagMerek = document.createElement("span");
  tagMerek.className = "tag";
  tagMerek.textContent = merekKendaraan(item);

  tags.append(tagJenis, tagMerek);

  info.append(nama, detail, tags);

  const aksi = document.createElement("div");
  aksi.className = "vehicle-actions";

  aksi.appendChild(
    buatTombol("Edit", "edit-button", ikonEdit(), () => {
      editKendaraan(item);
    })
  );

  aksi.appendChild(
    buatTombol("Hapus", "delete-button", ikonHapus(), () => {
      hapusKendaraan(item);
    })
  );

  const panah = document.createElement("button");
  panah.type = "button";
  panah.className = "detail-button";
  panah.textContent = "›";
  panah.title = "Lihat detail kendaraan";
  panah.setAttribute(
    "aria-label",
    `Detail ${namaKendaraan(item)}`
  );

  panah.addEventListener("click", () => bukaDetail(item));

  kartu.append(gambar, info, aksi, panah);

  return kartu;
}

// ---------- MENAMPILKAN KENDARAAN ----------

function tampilkanKendaraan() {
  const kata = inputCari.value.trim().toLowerCase();

  let hasil = semuaKendaraan.filter((item) => {
    const teks = [
      namaKendaraan(item),
      platKendaraan(item),
      tahunKendaraan(item),
      jenisKendaraan(item),
      merekKendaraan(item)
    ].join(" ").toLowerCase();

    const cocokCari = teks.includes(kata);

    const cocokFilter =
      filterAktif === "semua" ||
      jenisKendaraan(item) === filterAktif;

    return cocokCari && cocokFilter;
  });

  if (selectUrut.value === "nama") {
    hasil.sort((a, b) =>
      namaKendaraan(a).localeCompare(namaKendaraan(b), "id")
    );
  } else if (selectUrut.value === "terlama") {
    hasil.reverse();
  }

  daftarKendaraan.replaceChildren();

  hasil.forEach((item) => {
    daftarKendaraan.appendChild(buatKartu(item));
  });

  pesanKosong.hidden = hasil.length > 0;

  pesanKosong.textContent = semuaKendaraan.length === 0
    ? "Belum ada kendaraan. Silakan tambah kendaraan terlebih dahulu."
    : "Kendaraan tidak ditemukan. Coba kata kunci atau filter lain.";
}

// ---------- TAMBAH KENDARAAN ----------

function bukaFormKendaraan() {
  modalKendaraan.hidden = false;
  document.body.style.overflow = "hidden";

  document.getElementById("namaKendaraan").focus();
}

function tutupFormKendaraan() {
  modalKendaraan.hidden = true;
  document.body.style.overflow = "";

  formKendaraan.reset();
  btnTambahKendaraan.focus();
}

btnTambahKendaraan.addEventListener("click", bukaFormKendaraan);

btnBatalKendaraan.addEventListener("click", tutupFormKendaraan);
btnTutupModal.addEventListener("click", tutupFormKendaraan);

modalKendaraan.addEventListener("click", function (event) {
  if (event.target === modalKendaraan) {
    tutupFormKendaraan();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !modalKendaraan.hidden) {
    tutupFormKendaraan();
  }
});

formKendaraan.addEventListener("submit", async function (event) {
  event.preventDefault();

  const nama = document.getElementById("namaKendaraan").value.trim();
  const plat = document.getElementById("platKendaraan").value.trim();
  const tahun = document.getElementById("tahunKendaraan").value;
  const jenis = document.getElementById("jenisKendaraan").value;
  const merek = document.getElementById("merekKendaraan").value.trim();

  if (!nama || !plat || !tahun || !jenis || !merek) {
    alert("Mohon lengkapi semua data kendaraan.");
    return;
  }

  const tahunAngka = Number(tahun);

  if (
    !Number.isInteger(tahunAngka) ||
    tahunAngka < 1900 ||
    tahunAngka > 2100
  ) {
    alert("Tahun kendaraan tidak valid.");
    return;
  }

  const tombolSimpan = formKendaraan.querySelector(
    'button[type="submit"]'
  );

  tombolSimpan.disabled = true;

  try {
    await kirimPermintaan(API_KENDARAAN, {
      method: "POST",
      body: JSON.stringify({
        nama: nama,
        plat: plat.toUpperCase(),
        tahun: tahunAngka,
        jenis: jenis,
        merek: merek
      })
    });

    alert("Kendaraan berhasil ditambahkan.");

    tutupFormKendaraan();
    inputCari.value = "";
    filterAktif = "semua";
    selectUrut.value = "terbaru";

    tombolFilter.forEach((tombol) => {
      tombol.classList.toggle(
        "active",
        tombol.dataset.filter === "semua"
      );
    });

    await ambilKendaraan();

  } catch (error) {
    alert("Kendaraan gagal ditambahkan: " + error.message);

  } finally {
    tombolSimpan.disabled = false;
  }
});

// ---------- EDIT KENDARAAN ----------

function editKendaraan(item) {
  document.getElementById("modalEditKendaraan")?.remove();

  const modal = document.createElement("div");
  modal.id = "modalEditKendaraan";
  modal.className = "edit-modal-overlay";

  modal.innerHTML = `
    <div class="edit-modal" role="dialog"
         aria-modal="true" aria-labelledby="judulEdit">

      <div class="edit-modal-header">
        <div>
          <h2 id="judulEdit">Edit Kendaraan</h2>
          <p>Perbarui informasi kendaraan kamu.</p>
        </div>

        <button type="button" class="close-modal"
                aria-label="Tutup">&times;</button>
      </div>

      <form id="formEditKendaraan">

        <label for="editNama">Nama Kendaraan</label>
        <input id="editNama" name="nama" required>

        <label for="editPlat">Nomor Plat</label>
        <input id="editPlat" name="plat" required>

        <label for="editTahun">Tahun Kendaraan</label>
        <input id="editTahun" name="tahun" type="number"
               min="1900" max="2100" required>

        <label for="editJenis">Jenis Kendaraan</label>
        <select id="editJenis" name="jenis" required>
          <option value="Mobil">Mobil</option>
          <option value="Motor">Motor</option>
        </select>

        <div class="edit-modal-actions">
          <button type="button" class="cancel-edit">Batal</button>
          <button type="submit" class="save-edit">
            Simpan Perubahan
          </button>
        </div>

      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const form = modal.querySelector("#formEditKendaraan");

  form.elements.nama.value = namaKendaraan(item);
  form.elements.plat.value = platKendaraan(item);
  form.elements.tahun.value =
    tahunKendaraan(item) === "-" ? "" : tahunKendaraan(item);

  form.elements.jenis.value =
    jenisKendaraan(item) === "motor" ? "Motor" : "Mobil";

  function tutupModal() {
    modal.remove();
  }

  modal.querySelector(".close-modal").addEventListener(
    "click",
    tutupModal
  );

  modal.querySelector(".cancel-edit").addEventListener(
    "click",
    tutupModal
  );

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      tutupModal();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = idKendaraan(item);

    if (id === null) {
      alert("ID kendaraan tidak ditemukan.");
      return;
    }

    const namaBaru = form.elements.nama.value.trim();
    const platBaru = form.elements.plat.value.trim();
    const tahunBaru = Number(form.elements.tahun.value);
    const jenisBaru = form.elements.jenis.value;

    if (!namaBaru || !platBaru || !tahunBaru) {
      alert("Semua kolom wajib diisi.");
      return;
    }

    if (
      !Number.isInteger(tahunBaru) ||
      tahunBaru < 1900 ||
      tahunBaru > 2100
    ) {
      alert("Masukkan tahun kendaraan yang valid.");
      return;
    }

    const tombolSimpan = form.querySelector(
      'button[type="submit"]'
    );

    tombolSimpan.disabled = true;

    try {
      await kirimPermintaan(API_KENDARAAN, {
        method: "PUT",
        body: JSON.stringify({
          id: id,
          nama: namaBaru,
          plat: platBaru.toUpperCase(),
          tahun: tahunBaru,
          jenis: jenisBaru,
          merek: merekKendaraan(item)
        })
      });

      alert("Data kendaraan berhasil diperbarui.");

      tutupModal();
      await ambilKendaraan();

    } catch (error) {
      alert("Data kendaraan gagal diperbarui: " + error.message);

    } finally {
      tombolSimpan.disabled = false;
    }
  });

  modal.querySelector("#editNama").focus();
}

// ---------- HAPUS KENDARAAN ----------

async function hapusKendaraan(item) {
  const id = idKendaraan(item);

  if (id === null) {
    alert("ID kendaraan tidak ditemukan.");
    return;
  }

  const yakin = confirm(
    `Apakah kamu yakin ingin menghapus kendaraan ${namaKendaraan(item)}?`
  );

  if (!yakin) return;

  try {
    await kirimPermintaan(API_KENDARAAN, {
      method: "DELETE",
      body: JSON.stringify({
        id: id
      })
    });

    alert("Kendaraan berhasil dihapus.");

    await ambilKendaraan();

  } catch (error) {
    alert("Kendaraan gagal dihapus: " + error.message);
  }
}

// ---------- DETAIL KENDARAAN ----------

function bukaDetail(item) {
  localStorage.setItem(KEY_DETAIL, JSON.stringify(item));

  const tujuan = new URL(
    "detailkendaraan.html",
    window.location.href
  );

  tujuan.searchParams.set("id", idKendaraan(item));

  window.location.href = tujuan.href;
}

// ---------- PENCARIAN, FILTER, DAN SORTING ----------

inputCari.addEventListener("input", tampilkanKendaraan);

selectUrut.addEventListener("change", tampilkanKendaraan);

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", () => {
    filterAktif = tombol.dataset.filter;

    tombolFilter.forEach((item) => {
      item.classList.toggle("active", item === tombol);
    });

    tampilkanKendaraan();
  });
});

// ---------- JALANKAN HALAMAN ----------

ambilKendaraan();
