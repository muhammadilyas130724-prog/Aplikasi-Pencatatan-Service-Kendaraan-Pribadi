<?php
header("Content-Type: application/json; charset=UTF-8");

include "koneksi.php";

mysqli_set_charset($conn, "utf8mb4");

function kirimJSON($success, $message, $data = null) {
    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ]);
    exit;
}
// MENGHAPUS DATA PROFIL
if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    // Mengambil satu data profil.
    $cek = mysqli_query(
        $conn,
        "SELECT id FROM pengguna ORDER BY id ASC LIMIT 1"
    );

    if (!$cek) {
        kirimJSON(false, "Gagal memeriksa data profil.");
    }

    $profil = mysqli_fetch_assoc($cek);

    if (!$profil) {
        kirimJSON(false, "Data profil tidak ditemukan.");
    }

    $id = (int) $profil["id"];

    // Menghapus hanya data dari tabel pengguna.
    $stmt = mysqli_prepare(
        $conn,
        "DELETE FROM pengguna WHERE id = ?"
    );

    if (!$stmt) {
        kirimJSON(false, "Gagal menyiapkan penghapusan profil.");
    }

    mysqli_stmt_bind_param($stmt, "i", $id);

    if (!mysqli_stmt_execute($stmt)) {
        mysqli_stmt_close($stmt);
        kirimJSON(false, "Profil gagal dihapus.");
    }

    mysqli_stmt_close($stmt);

    kirimJSON(true, "Profil berhasil dihapus.", null);
}
// MENGAMBIL DATA PROFIL
if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $query = mysqli_query(
        $conn,
        "SELECT id, nama, username, email, telepon
         FROM pengguna
         ORDER BY id ASC
         LIMIT 1"
    );

    if (!$query) {
        kirimJSON(false, "Gagal mengambil data profil.");
    }

    $data = mysqli_fetch_assoc($query);

    kirimJSON(true, "Data profil berhasil diambil.", $data);
}

// MENYIMPAN ATAU MEMPERBARUI PROFIL
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $input = json_decode(file_get_contents("php://input"), true);

    if (!is_array($input)) {
        kirimJSON(false, "Data yang dikirim tidak valid.");
    }

    $nama = trim($input["nama"] ?? "");
    $username = trim($input["username"] ?? "");
    $email = trim($input["email"] ?? "");
    $telepon = trim($input["telepon"] ?? "");

    if ($nama === "" || $username === "") {
        kirimJSON(false, "Nama dan username wajib diisi.");
    }

    if ($email !== "" && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        kirimJSON(false, "Format email tidak valid.");
    }

    // Memeriksa apakah profil sudah tersedia.
    $cek = mysqli_query(
        $conn,
        "SELECT id FROM pengguna ORDER BY id ASC LIMIT 1"
    );

    if (!$cek) {
        kirimJSON(false, "Gagal memeriksa data profil.");
    }

    $profilLama = mysqli_fetch_assoc($cek);

    if ($profilLama) {

        $id = (int) $profilLama["id"];

        $stmt = mysqli_prepare(
            $conn,
            "UPDATE pengguna
             SET nama = ?, username = ?, email = ?, telepon = ?
             WHERE id = ?"
        );

        if (!$stmt) {
            kirimJSON(false, "Gagal menyiapkan pembaruan profil.");
        }

        mysqli_stmt_bind_param(
            $stmt,
            "ssssi",
            $nama,
            $username,
            $email,
            $telepon,
            $id
        );

    } else {

        $stmt = mysqli_prepare(
            $conn,
            "INSERT INTO pengguna (nama, username, email, telepon)
             VALUES (?, ?, ?, ?)"
        );

        if (!$stmt) {
            kirimJSON(false, "Gagal menyiapkan penyimpanan profil.");
        }

        mysqli_stmt_bind_param(
            $stmt,
            "ssss",
            $nama,
            $username,
            $email,
            $telepon
        );
    }

    if (!mysqli_stmt_execute($stmt)) {
        mysqli_stmt_close($stmt);
        kirimJSON(false, "Profil gagal disimpan.");
    }

    if (!$profilLama) {
        $id = mysqli_insert_id($conn);
    }

    mysqli_stmt_close($stmt);

    // Mengambil kembali data profil terbaru.
    $stmt = mysqli_prepare(
        $conn,
        "SELECT id, nama, username, email, telepon
         FROM pengguna
         WHERE id = ?"
    );

    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);

    $hasil = mysqli_stmt_get_result($stmt);
    $data = mysqli_fetch_assoc($hasil);

    mysqli_stmt_close($stmt);

    kirimJSON(true, "Profil berhasil disimpan.", $data);
}

kirimJSON(false, "Metode permintaan tidak didukung.");
?>
