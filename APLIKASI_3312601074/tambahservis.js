
"use strict";

// Alamat API
const API_KENDARAAN = "kendaraan_api.php";
const API_SERVIS = "servis_api.php";

// Mengambil elemen HTML
const form = document.getElementById("formTambahServis");
const selectKendaraan = document.getElementById("namaKendaraan");
const inputJarak = document.getElementById("jarakTempuh");
const inputTanggal = document.getElementById("tanggalServis");
const inputBiaya = document.getElementById("biaya");
const inputJenis = document.getElementById("jenisServis");
const inputServisBerikutnya = document.getElementById("servisSelanjutnya");
const inputBengkel = document.getElementById("namaBengkel");
const inputCatatan = document.getElementById("catatan");
const jumlahKarakter = document.getElementById("jumlahKarakter");
const tombolBatal = document.getElementById("btnBatal");

// Format tanggal hari ini menggunakan waktu lokal.
function tanggalHariIni() {
    const sekarang = new Date();

    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const hari = String(sekarang.getDate()).padStart(2, "0");

    return `${tahun}-${bulan}-${hari}`;
}

// Mengambil data kendaraan dari database.
async function tampilkanPilihanKendaraan() {
    try {
        const response = await fetch(API_KENDARAAN);
        const hasil = await response.json();

        if (!response.ok || !hasil.status) {
            throw new Error(
                hasil.pesan || "Gagal mengambil data kendaraan."
            );
        }

        const kendaraan = hasil.data || [];

        selectKendaraan.replaceChildren();

        const pilihanAwal = document.createElement("option");
        pilihanAwal.value = "";

        pilihanAwal.textContent = kendaraan.length > 0
            ? "Pilih kendaraan Anda"
            : "Belum ada kendaraan tersimpan";

        selectKendaraan.appendChild(pilihanAwal);

        kendaraan.forEach((item) => {
            const option = document.createElement("option");

            // Value menggunakan ID kendaraan dari MySQL.
            option.value = item.id;

            option.textContent =
                `${item.nama} — ${item.plat}`;

            selectKendaraan.appendChild(option);
        });

    } catch (error) {
        console.error("Gagal mengambil kendaraan:", error);

        selectKendaraan.replaceChildren();

        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Gagal memuat kendaraan";

        selectKendaraan.appendChild(option);

        alert(
            "Data kendaraan gagal dimuat. Periksa koneksi database."
        );
    }
}

// Penghitung karakter catatan.
inputCatatan.addEventListener("input", () => {
    jumlahKarakter.textContent = inputCatatan.value.length;
});

// Tombol Batal.
tombolBatal.addEventListener("click", () => {
    window.location.href = "servis1.html";
});

// Atur batas tanggal servis.
inputTanggal.max = tanggalHariIni();

// Simpan data servis ke database.
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const kendaraanId = Number(selectKendaraan.value);

    const tanggal = inputTanggal.value;
    const tanggalBerikutnya = inputServisBerikutnya.value;

    const jarak = Number(inputJarak.value);
    const biaya = Number(inputBiaya.value);

    const jenis = inputJenis.value;
    const bengkel = inputBengkel.value.trim();
    const catatan = inputCatatan.value.trim();

    // Validasi kendaraan.
    if (!kendaraanId || kendaraanId <= 0) {
        alert("Silakan pilih kendaraan yang akan diservis.");
        selectKendaraan.focus();
        return;
    }

    // Validasi jarak tempuh.
    if (
        inputJarak.value === "" ||
        !Number.isFinite(jarak) ||
        jarak < 0
    ) {
        alert("Jarak tempuh harus berupa angka nol atau lebih.");
        inputJarak.focus();
        return;
    }

    // Validasi tanggal.
    if (!tanggal) {
        alert("Silakan isi tanggal servis.");
        inputTanggal.focus();
        return;
    }

    if (tanggal > tanggalHariIni()) {
        alert("Tanggal servis tidak boleh melebihi hari ini.");
        inputTanggal.focus();
        return;
    }

    // Validasi biaya.
    if (
        inputBiaya.value === "" ||
        !Number.isFinite(biaya) ||
        biaya < 0
    ) {
        alert("Biaya servis harus berupa angka nol atau lebih.");
        inputBiaya.focus();
        return;
    }

    // Validasi jenis servis.
    if (!jenis) {
        alert("Silakan pilih jenis servis.");
        inputJenis.focus();
        return;
    }

    // Validasi nama bengkel.
    if (!bengkel) {
        alert("Nama bengkel wajib diisi.");
        inputBengkel.focus();
        return;
    }

    // Validasi tanggal servis selanjutnya.
    if (tanggalBerikutnya && tanggalBerikutnya < tanggal) {
        alert(
            "Tanggal servis selanjutnya tidak boleh sebelum tanggal servis ini."
        );

        inputServisBerikutnya.focus();
        return;
    }

    // Data yang dikirim ke servis_api.php.
    const dataServis = {
        kendaraan_id: kendaraanId,
        tanggal: tanggal,
        jenis: jenis,
        nama_bengkel: bengkel,
        biaya: biaya,
        kilometer: jarak,
        catatan: catatan,
        servis_selanjutnya: tanggalBerikutnya || null
    };

    const tombolSimpan = form.querySelector(
        'button[type="submit"]'
    );

    try {
        tombolSimpan.disabled = true;
        tombolSimpan.textContent = "Menyimpan...";

        const response = await fetch(API_SERVIS, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(dataServis)
        });

        const hasil = await response.json();

        if (!response.ok || !hasil.success) {
            throw new Error(
                hasil.message || "Gagal menyimpan data servis."
            );
        }

        alert("Data servis berhasil disimpan ke database!");

        // Kembali ke halaman riwayat servis.
        window.location.href = "servis1.html";

    } catch (error) {
        console.error("Gagal menyimpan servis:", error);

        alert(
            error.message ||
            "Data servis gagal disimpan. Periksa koneksi database."
        );

        tombolSimpan.disabled = false;
        tombolSimpan.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 3h12l4 4v14H3V3z"/>
                <path d="M7 3v6h10V3M7 21v-8h10v8"/>
            </svg>
            Simpan Servis
        `;
    }
});

// Jalankan ketika halaman dibuka.
tampilkanPilihanKendaraan();
