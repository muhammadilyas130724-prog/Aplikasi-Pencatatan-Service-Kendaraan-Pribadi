
"use strict";

const API_KENDARAAN = "kendaraan_api.php";
const API_SERVIS = "servis_api.php";

function formatTanggal(tanggal) {
  if (!tanggal || tanggal === "-") return "-";

  const teks = String(tanggal).trim();

  const cocok = teks.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!cocok) return teks;

  const bulan = [
    "Januari", "Februari", "Maret", "April",
    "Mei", "Juni", "Juli", "Agustus",
    "September", "Oktober", "November", "Desember"
  ];

  return `${Number(cocok[3])} ${bulan[Number(cocok[2]) - 1]} ${cocok[1]}`;
}

function ambilNamaKendaraan(item) {
  return item.kendaraan ||
    item.namaKendaraan ||
    item.nama_kendaraan ||
    "Kendaraan";
}

function ambilJenisServis(item) {
  return item.jenis_servis ||
    item.jenisServis ||
    item.jenis ||
    "Servis";
}

function ambilTanggal(item) {
  return item.tanggal_servis ||
    item.tanggalServis ||
    item.tanggal ||
    "";
}

function tanggalUntukUrutan(tanggal) {
  const teks = String(tanggal || "");
  const cocok = teks.match(/^(\d{4})-(\d{2})-(\d{2})/);

  return cocok ? `${cocok[1]}-${cocok[2]}-${cocok[3]}` : "";
}

function tampilkanStatistik(kendaraan, servis) {
  document.getElementById("totalKendaraan").textContent =
    kendaraan.length;

  document.getElementById("totalServis").textContent =
    servis.length;

  if (servis.length === 0) {
    document.getElementById("tanggalTerakhir").textContent =
      "Belum ada servis";

    document.getElementById("kendaraanTerakhir").textContent =
      "Belum ada riwayat servis";

    return;
  }

  const terurut = [...servis].sort((a, b) =>
    tanggalUntukUrutan(ambilTanggal(b)).localeCompare(
      tanggalUntukUrutan(ambilTanggal(a))
    )
  );

  const terakhir = terurut[0];

  document.getElementById("tanggalTerakhir").textContent =
    formatTanggal(ambilTanggal(terakhir));

  document.getElementById("kendaraanTerakhir").textContent =
    `${ambilNamaKendaraan(terakhir)} - ${ambilJenisServis(terakhir)}`;
}

function buatElemen(tag, className, isi) {
  const elemen = document.createElement(tag);

  if (className) elemen.className = className;
  if (isi !== undefined) elemen.textContent = isi;

  return elemen;
}

function tampilkanRiwayat(servis) {
  const tbody = document.getElementById("tabelRiwayat");

  tbody.replaceChildren();

  if (servis.length === 0) {
    const baris = buatElemen("tr");
    const kolom = buatElemen(
      "td",
      "empty-state",
      "Belum ada riwayat servis."
    );

    kolom.colSpan = 5;
    baris.appendChild(kolom);
    tbody.appendChild(baris);

    return;
  }

  const terbaru = [...servis]
    .sort((a, b) =>
      tanggalUntukUrutan(ambilTanggal(b)).localeCompare(
        tanggalUntukUrutan(ambilTanggal(a))
      )
    )
    .slice(0, 5);

  terbaru.forEach((item, index) => {
    const baris = document.createElement("tr");

    const nomor = buatElemen("td", "", String(index + 1));
    const kendaraan = buatElemen(
      "td",
      "",
      ambilNamaKendaraan(item)
    );

    const jenis = buatElemen(
      "td",
      "",
      ambilJenisServis(item)
    );

    const tanggal = buatElemen(
      "td",
      "",
      formatTanggal(ambilTanggal(item))
    );

    const aksi = document.createElement("td");
    const tombol = buatElemen("button", "action-button", "›");

    tombol.type = "button";
    tombol.title = "Lihat Detail Servis";
    tombol.setAttribute("aria-label", "Lihat detail servis");

    tombol.addEventListener("click", () => {
      bukaDetailServis(item);
    });

    aksi.appendChild(tombol);

    baris.append(nomor, kendaraan, jenis, tanggal, aksi);
    tbody.appendChild(baris);
  });
}

function bukaDetailServis(item) {
  const id = item.id;

  if (!id) {
    alert("ID servis tidak ditemukan.");
    return;
  }

  const tujuan = new URL("detailservis.html", window.location.href);

  tujuan.searchParams.set("id", String(id));

  window.location.href = tujuan.href;
}

function tampilkanGrafik(servis) {
  const donut = document.getElementById("donutChart");
  const legenda = document.getElementById("legendaServis");

  legenda.replaceChildren();

  document.getElementById("jumlahGrafik").textContent =
    servis.length;

  if (servis.length === 0) {
    donut.style.background = "#e8eef7";

    legenda.appendChild(
      buatElemen("p", "empty-chart", "Belum ada data servis.")
    );

    return;
  }

  const jumlah = {};

  servis.forEach(item => {
    const jenis = ambilJenisServis(item);

    jumlah[jenis] = (jumlah[jenis] || 0) + 1;
  });

  const warna = [
    "#247cf0",
    "#20aa7a",
    "#ffb820",
    "#8b6cf6",
    "#f06485",
    "#18a9c1"
  ];

  const kategori = Object.entries(jumlah)
    .sort((a, b) => b[1] - a[1]);

  let sudut = 0;

  const bagian = kategori.map(([jenis, total], index) => {
    const awal = sudut;

    sudut += (total / servis.length) * 360;

    return {
      jenis,
      total,
      warna: warna[index % warna.length],
      awal,
      akhir: sudut
    };
  });

  donut.style.background =
    "conic-gradient(" +
    bagian.map(item =>
      `${item.warna} ${item.awal}deg ${item.akhir}deg`
    ).join(", ") +
    ")";

  bagian.forEach(item => {
    const baris = buatElemen("div", "legend-item");
    const titik = buatElemen("span", "legend-dot");

    titik.style.backgroundColor = item.warna;

    const label = buatElemen(
      "span",
      "",
      `${item.jenis} (${item.total})`
    );

    baris.append(titik, label);
    legenda.appendChild(baris);
  });
}

async function muatDashboard() {
  try {
    const [responsKendaraan, responsServis] = await Promise.all([
      fetch(API_KENDARAAN),
      fetch(API_SERVIS)
    ]);

    if (!responsKendaraan.ok || !responsServis.ok) {
      throw new Error("Gagal menghubungi API.");
    }

    const hasilKendaraan = await responsKendaraan.json();
    const hasilServis = await responsServis.json();

    if (
      hasilKendaraan.status !== true ||
      hasilServis.success !== true
    ) {
      throw new Error(
        hasilKendaraan.pesan ||
        hasilServis.message ||
        "Gagal mengambil data database."
      );
    }

    const kendaraan = hasilKendaraan.data || [];
    const servis = hasilServis.data || [];

    tampilkanStatistik(kendaraan, servis);
    tampilkanRiwayat(servis);
    tampilkanGrafik(servis);

  } catch (error) {
    console.error("Gagal memuat Dashboard:", error);

    document.getElementById("totalKendaraan").textContent = "-";
    document.getElementById("totalServis").textContent = "-";

    document.getElementById("tanggalTerakhir").textContent =
      "Gagal memuat data";

    document.getElementById("kendaraanTerakhir").textContent =
      "Periksa koneksi database";

    tampilkanRiwayat([]);
    tampilkanGrafik([]);
  }
}

document.addEventListener("DOMContentLoaded", muatDashboard);
