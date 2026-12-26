
"use strict";

// Alamat API
const API_SERVIS = "servis_api.php";
const API_KENDARAAN = "kendaraan_api.php";

// Elemen HTML
const form = document.getElementById("formEditServis");
const selectKendaraan = document.getElementById("namaKendaraan");
const pesanTidakDitemukan = document.getElementById("pesanTidakDitemukan");

const inputJarak = document.getElementById("jarakTempuh");
const inputTanggal = document.getElementById("tanggalServis");
const inputBiaya = document.getElementById("biaya");
const inputJenis = document.getElementById("jenisServis");
const inputBerikutnya = document.getElementById("servisSelanjutnya");
const inputBengkel = document.getElementById("namaBengkel");
const inputCatatan = document.getElementById("catatan");

const parameter = new URLSearchParams(window.location.search);
const idURL = parameter.get("id") || parameter.get("edit");

let servisAsli = null;
let dataKendaraan = [];

// Mengambil data dari API
async function ambilData(url) {
  const response = await fetch(url);
  const hasil = await response.json();

  if (!response.ok) {
    throw new Error(hasil.message || hasil.pesan || "Gagal mengambil data.");
  }

  return hasil;
}

// Mengubah tanggal menjadi format YYYY-MM-DD
function keTanggalInput(value) {
  if (!value) return "";

  const teks = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(teks)) {
    return teks;
  }

  return "";
}

// Menentukan jenis kendaraan
function jenisKendaraan(item) {
  const jenis = String(
    item.jenis_kendaraan || item.jenis || ""
  ).toLowerCase();

  if (jenis.includes("motor")) return "Motor";
  if (jenis.includes("mobil")) return "Mobil";

  return "Mobil";
}

// Menampilkan ringkasan kendaraan
function tampilkanRingkasan(item) {
  const tipe = jenisKendaraan(item);

  document.getElementById("ringkasanNama").textContent =
    item.nama_kendaraan || item.kendaraan || "-";

  document.getElementById("ringkasanPlat").textContent =
    item.nomor_polisi || item.plat || "-";

  document.getElementById("ringkasanTahun").textContent =
    item.tahun || "-";

  document.getElementById("vehiclePhoto").textContent =
    tipe === "Motor" ? "🏍️" : "🚘";

  document.getElementById("ikonBadge").textContent =
    tipe === "Motor" ? "🏍️" : "🚘";

  document.getElementById("teksBadge").textContent = tipe;
}

// Mengambil daftar kendaraan dari database
async function tampilkanPilihanKendaraan() {
  const hasil = await ambilData(API_KENDARAAN);

  if (!hasil.status) {
    throw new Error(hasil.pesan || "Gagal mengambil kendaraan.");
  }

  dataKendaraan = hasil.data || [];

  selectKendaraan.replaceChildren();

  const pilihanAwal = document.createElement("option");
  pilihanAwal.value = "";
  pilihanAwal.textContent = "Pilih kendaraan";
  selectKendaraan.appendChild(pilihanAwal);

  dataKendaraan.forEach(item => {
    const option = document.createElement("option");

    option.value = String(item.id);
    option.textContent =
      `${item.nama} — ${item.plat}`;

    selectKendaraan.appendChild(option);
  });
}

// Mengambil data servis berdasarkan ID dari database
async function cariServis() {
  if (!idURL) {
    throw new Error("ID servis tidak ditemukan pada alamat halaman.");
  }

  const hasil = await ambilData(API_SERVIS);

  if (!hasil.success) {
    throw new Error(hasil.message || "Gagal mengambil data servis.");
  }

  const semuaServis = hasil.data || [];

  servisAsli = semuaServis.find(
    item => String(item.id) === String(idURL)
  );

  if (!servisAsli) {
    throw new Error("Data servis tidak ditemukan.");
  }
}

// Mengisi form dengan data dari database
function isiForm(item) {
  const kendaraan = dataKendaraan.find(
    k => String(k.id) === String(item.kendaraan_id)
  );

  if (kendaraan) {
    selectKendaraan.value = String(kendaraan.id);
    tampilkanRingkasan(kendaraan);
  } else {
    tampilkanRingkasan(item);
  }

  inputJarak.value = item.kilometer ?? "";
  inputTanggal.value = keTanggalInput(item.tanggal_servis);
  inputBiaya.value = item.biaya ?? "";
  inputJenis.value = item.jenis_servis || "";

  inputBerikutnya.value = keTanggalInput(
    item.servis_selanjutnya
  );

  inputBengkel.value = item.nama_bengkel || "";
  inputCatatan.value = item.catatan || "";

  document.getElementById("jumlahKarakter").textContent =
    inputCatatan.value.length;
}

// Jika pilihan kendaraan diganti, perbarui ringkasannya
selectKendaraan.addEventListener("change", () => {
  const kendaraan = dataKendaraan.find(
    item => String(item.id) === selectKendaraan.value
  );

  if (kendaraan) {
    tampilkanRingkasan(kendaraan);
  }
});

// Penghitung karakter catatan
inputCatatan.addEventListener("input", () => {
  document.getElementById("jumlahKarakter").textContent =
    inputCatatan.value.length;
});

// Kembali ke halaman Detail Servis
function kembaliKeDetail() {
  window.location.href =
    `detailservis.html?id=${encodeURIComponent(idURL)}`;
}

document.getElementById("btnBatal").addEventListener("click", () => {
  kembaliKeDetail();
});

document.getElementById("linkKembali").addEventListener("click", event => {
  event.preventDefault();
  kembaliKeDetail();
});

// Menyimpan perubahan ke database
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!servisAsli) {
    alert("Data servis tidak ditemukan.");
    return;
  }

  const kendaraanDipilih = dataKendaraan.find(
    item => String(item.id) === selectKendaraan.value
  );

  if (!kendaraanDipilih) {
    alert("Silakan pilih kendaraan.");
    selectKendaraan.focus();
    return;
  }

  const tanggal = inputTanggal.value;
  const tanggalBerikutnya = inputBerikutnya.value;
  const jarak = Number(inputJarak.value);
  const biaya = Number(inputBiaya.value);

  if (!tanggal || !inputJenis.value || !inputBengkel.value.trim()) {
    alert("Silakan lengkapi semua data yang wajib diisi.");
    return;
  }

  if (
    !Number.isFinite(jarak) ||
    jarak < 0 ||
    !Number.isFinite(biaya) ||
    biaya < 0
  ) {
    alert("Jarak tempuh dan biaya harus berupa angka nol atau lebih.");
    return;
  }

  if (tanggalBerikutnya && tanggalBerikutnya < tanggal) {
    alert("Tanggal servis selanjutnya tidak boleh sebelum tanggal servis.");
    inputBerikutnya.focus();
    return;
  }

  const dataDiperbarui = {
    id: Number(servisAsli.id),
    kendaraan_id: Number(kendaraanDipilih.id),
    tanggal: tanggal,
    jenis: inputJenis.value,
    nama_bengkel: inputBengkel.value.trim(),
    biaya: biaya,
    kilometer: jarak,
    catatan: inputCatatan.value.trim(),
    servis_selanjutnya: tanggalBerikutnya || null
  };

  const tombolSimpan = form.querySelector(
    'button[type="submit"]'
  );

  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "Menyimpan...";

  try {
    const response = await fetch(API_SERVIS, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(dataDiperbarui)
    });

    const hasil = await response.json();

    if (!response.ok || !hasil.success) {
      throw new Error(
        hasil.message || "Gagal memperbarui data servis."
      );
    }

    alert("Data servis berhasil diperbarui!");

    window.location.href =
      `detailservis.html?id=${encodeURIComponent(servisAsli.id)}`;

  } catch (error) {
    console.error("Gagal memperbarui servis:", error);
    alert(error.message || "Terjadi kesalahan saat menyimpan perubahan.");

    tombolSimpan.disabled = false;
    tombolSimpan.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3h12l4 4v14H3V3z"/>
        <path d="M7 3v6h10V3M7 21v-8h10v8"/>
      </svg>
      Simpan Perubahan
    `;
  }
});

// Inisialisasi halaman
async function mulaiEdit() {
  try {
    await cariServis();
    await tampilkanPilihanKendaraan();

    isiForm(servisAsli);

    form.hidden = false;
    document.querySelector(".vehicle-summary").hidden = false;
    pesanTidakDitemukan.hidden = true;

  } catch (error) {
    console.error("Gagal membuka halaman edit:", error);

    form.hidden = true;
    document.querySelector(".vehicle-summary").hidden = true;
    pesanTidakDitemukan.hidden = false;
  }
}

mulaiEdit();
