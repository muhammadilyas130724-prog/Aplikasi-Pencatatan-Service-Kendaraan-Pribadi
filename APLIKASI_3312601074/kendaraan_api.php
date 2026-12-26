<?php
header("Content-Type: application/json; charset=UTF-8");

require_once "koneksi.php";

$conn->set_charset("utf8mb4");

// Membaca data JSON dari JavaScript
$data = json_decode(file_get_contents("php://input"), true);

$method = $_SERVER["REQUEST_METHOD"];

/* =========================
   GET: MENAMPILKAN KENDARAAN
========================= */
if ($method === "GET") {

    $sql = "SELECT * FROM kendaraan ORDER BY id DESC";
    $result = mysqli_query($conn, $sql);

    $kendaraan = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $kendaraan[] = [
            "id" => $row["id"],
            "nama" => $row["nama_kendaraan"],
            "plat" => $row["nomor_polisi"],
            "tahun" => $row["tahun"],
            "jenis" => $row["jenis"],
            "merek" => $row["merk"]
        ];
    }

    echo json_encode([
        "status" => true,
        "data" => $kendaraan
    ]);

    exit;
}


/* =========================
   POST: MENAMBAH KENDARAAN
========================= */
if ($method === "POST") {

    $nama = $data["nama"] ?? "";
    $plat = $data["plat"] ?? "";
    $tahun = $data["tahun"] ?? "";
    $jenis = $data["jenis"] ?? "";
    $merek = $data["merek"] ?? "";

    if (
        empty($nama) ||
        empty($plat) ||
        empty($tahun) ||
        empty($jenis) ||
        empty($merek)
    ) {
        echo json_encode([
            "status" => false,
            "pesan" => "Semua data kendaraan wajib diisi."
        ]);
        exit;
    }

    $sql = "INSERT INTO kendaraan
            (nama_kendaraan, jenis, merk, nomor_polisi, tahun)
            VALUES (?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssssi",
        $nama,
        $jenis,
        $merek,
        $plat,
        $tahun
    );

    if (mysqli_stmt_execute($stmt)) {

        echo json_encode([
            "status" => true,
            "pesan" => "Kendaraan berhasil ditambahkan.",
            "id" => mysqli_insert_id($conn)
        ]);

    } else {

        echo json_encode([
            "status" => false,
            "pesan" => "Gagal menambahkan kendaraan."
        ]);
    }

    exit;
}


/* =========================
   PUT: MENGEDIT KENDARAAN
========================= */
if ($method === "PUT") {

    $id = $data["id"] ?? "";
    $nama = $data["nama"] ?? "";
    $plat = $data["plat"] ?? "";
    $tahun = $data["tahun"] ?? "";
    $jenis = $data["jenis"] ?? "";
    $merek = $data["merek"] ?? "";

    if (
        empty($id) ||
        empty($nama) ||
        empty($plat) ||
        empty($tahun) ||
        empty($jenis)
    ) {
        echo json_encode([
            "status" => false,
            "pesan" => "Data kendaraan tidak lengkap."
        ]);
        exit;
    }

    $sql = "UPDATE kendaraan
            SET nama_kendaraan = ?,
                nomor_polisi = ?,
                tahun = ?,
                jenis = ?,
                merk = ?
            WHERE id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "ssissi",
        $nama,
        $plat,
        $tahun,
        $jenis,
        $merek,
        $id
    );

    if (mysqli_stmt_execute($stmt)) {

        echo json_encode([
            "status" => true,
            "pesan" => "Kendaraan berhasil diperbarui."
        ]);

    } else {

        echo json_encode([
            "status" => false,
            "pesan" => "Gagal memperbarui kendaraan."
        ]);
    }

    exit;
}


/* =========================
   DELETE: MENGHAPUS KENDARAAN
========================= */
if ($method === "DELETE") {

    $id = $data["id"] ?? "";

    if (empty($id)) {
        echo json_encode([
            "status" => false,
            "pesan" => "ID kendaraan tidak ditemukan."
        ]);
        exit;
    }

    $sql = "DELETE FROM kendaraan WHERE id = ?";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "i", $id);

    if (mysqli_stmt_execute($stmt)) {

        echo json_encode([
            "status" => true,
            "pesan" => "Kendaraan berhasil dihapus."
        ]);

    } else {

        echo json_encode([
            "status" => false,
            "pesan" => "Gagal menghapus kendaraan."
        ]);
    }

    exit;
}


/* =========================
   METHOD TIDAK DIDUKUNG
========================= */

echo json_encode([
    "status" => false,
    "pesan" => "Method tidak didukung."
]);

?>