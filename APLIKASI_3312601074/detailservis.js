
"use strict";

const API_SERVIS = "servis_api.php";

const detailCard = document.getElementById("detailCard");
const dataTidakDitemukan = document.getElementById("dataTidakDitemukan");

let servisTerpilih = null;

// Mengubah tanggal database menjadi format Indonesia.
function tanggalIndonesia(value) {
  if (!value) return "-";

  const teks = String(value).substring(0, 10);
  const cocok = teks.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!cocok) return teks;

  const bulan = [
    "Januari", "Februari", "Maret", "April",
    "Mei", "Juni", "Juli", "Agustus",
    "September", "Oktober", "November", "Desember"
  ];

  return `${Number(cocok[3])} ${bulan[Number(cocok[2]) - 1]} ${cocok[1]}`;
}

// Format biaya ke rupiah.
function formatRupiah(value) {
  const angka = Number(value ?? 0);

  return "Rp. " + (
    Number.isFinite(angka) ? angka : 0
  ).toLocaleString("id-ID");
}

// Format jarak tempuh.
function formatJarak(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return Number(value).toLocaleString("id-ID") + " km";
}

// Menentukan jenis kendaraan.
function tentukanJenisKendaraan(item) {
  const jenis = String(item.jenis_kendaraan || "").toLowerCase();

  if (jenis.includes("motor")) return "Motor";
  if (jenis.includes("mobil")) return "Mobil";

  return "Mobil";
}

// Mengisi teks ke elemen HTML.
function isiTeks(id, value) {
  const elemen = document.getElementById(id);

  if (elemen) {
    elemen.textContent = value ?? "-";
  }
}

// Mengambil ID dari URL.
function ambilIdURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// Mengambil data servis dari MySQL melalui API.
async function ambilDetailServis() {
  const id = ambilIdURL();

  if (!id) {
    tampilkanTidakDitemukan();
    return;
  }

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

    if (!hasil.success || !Array.isArray(hasil.data)) {
      throw new Error(hasil.message || "Data servis gagal diambil.");
    }

    servisTerpilih = hasil.data.find(
      item => String(item.id) === String(id)
    );

    if (!servisTerpilih) {
      tampilkanTidakDitemukan();
      return;
    }

    tampilkanDetail(servisTerpilih);

  } catch (error) {
    console.error("Gagal mengambil detail servis:", error);
    alert("Gagal mengambil data servis. Periksa koneksi database.");
    tampilkanTidakDitemukan();
  }
}

// Menampilkan detail servis.
function tampilkanDetail(item) {
  const tipe = tentukanJenisKendaraan(item);

  isiTeks("detailNamaKendaraan", item.kendaraan || "-");
  isiTeks("detailPlat", item.plat || "-");
  isiTeks("detailTahun", item.tahun || "-");

  isiTeks(
    "detailTanggal",
    tanggalIndonesia(item.tanggal_servis)
  );

  isiTeks(
    "detailTanggalBerikutnya",
    tanggalIndonesia(item.servis_selanjutnya)
  );

  isiTeks("detailJenisServis", item.jenis_servis || "-");
  isiTeks("detailBengkel", item.nama_bengkel || "-");

  isiTeks(
    "detailJarak",
    formatJarak(item.kilometer)
  );

  isiTeks(
    "detailBiaya",
    formatRupiah(item.biaya)
  );

  isiTeks("detailCatatan", item.catatan || "-");

  // Ikon kendaraan.
  const gambar = document.getElementById("vehicleImage");
  gambar.textContent = tipe === "Motor" ? "🏍️" : "🚘";

  isiTeks("badgeText", tipe);
  isiTeks("badgeIcon", tipe === "Motor" ? "🏍️" : "🚘");

  detailCard.hidden = false;
  dataTidakDitemukan.hidden = true;
}

// Menampilkan pesan jika data tidak ditemukan.
function tampilkanTidakDitemukan() {
  detailCard.hidden = true;
  dataTidakDitemukan.hidden = false;
}

// TOMBOL EDIT.
document.getElementById("btnEdit").addEventListener("click", () => {
  if (!servisTerpilih) return;

  try {
    // Menyimpan sementara data untuk halaman edit.
    localStorage.setItem(
      "servisku_edit_servis",
      JSON.stringify(servisTerpilih)
    );

    const tujuan = new URL("editdata.html", window.location.href);
    tujuan.searchParams.set("edit", servisTerpilih.id);

    window.location.href = tujuan.href;

  } catch (error) {
    console.error("Gagal menyiapkan data edit:", error);
    alert("Data servis tidak dapat dibuka untuk diedit.");
  }
});

// TOMBOL HAPUS.
document.getElementById("btnHapus").addEventListener("click", async () => {
  if (!servisTerpilih) return;

  const yakin = confirm(
    `Apakah kamu yakin ingin menghapus riwayat servis ${servisTerpilih.kendaraan}?`
  );

  if (!yakin) return;

  try {
    const response = await fetch(API_SERVIS, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id: Number(servisTerpilih.id)
      })
    });

    const hasil = await response.json();

    if (!response.ok || !hasil.success) {
      throw new Error(hasil.message || "Data gagal dihapus.");
    }

    localStorage.removeItem("servisku_edit_servis");

    alert("Riwayat servis berhasil dihapus.");

    window.location.href = "servis1.html";

  } catch (error) {
    console.error("Gagal menghapus servis:", error);
    alert(error.message || "Terjadi kesalahan saat menghapus data.");
  }
});

// Jalankan ketika halaman dibuka.
ambilDetailServis();
