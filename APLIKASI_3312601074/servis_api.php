
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "koneksi.php";

mysqli_set_charset($conn, "utf8mb4");

function kirimJSON($success, $message = "", $data = null, $status = 200) {
    http_response_code($status);

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$method = $_SERVER["REQUEST_METHOD"];

$input = json_decode(file_get_contents("php://input"), true);

if (!is_array($input)) {
    $input = [];
}

// ---------- GET: AMBIL RIWAYAT SERVIS ----------

if ($method === "GET") {

    $sql = "
        SELECT
            s.id,
            s.kendaraan_id,
            s.tanggal_servis,
            s.jenis_servis,
            s.nama_bengkel,
            s.biaya,
            s.kilometer,
            s.catatan,
            s.servis_selanjutnya,
            s.created_at,

            k.nama_kendaraan AS kendaraan,
            k.nomor_polisi AS plat,
            k.tahun,
            k.jenis AS jenis_kendaraan,
            k.merk AS merek

        FROM servis s

        LEFT JOIN kendaraan k
            ON s.kendaraan_id = k.id

        ORDER BY s.tanggal_servis DESC, s.id DESC
    ";

    $result = mysqli_query($conn, $sql);

    if (!$result) {
        kirimJSON(false, "Gagal mengambil data servis: " . mysqli_error($conn), null, 500);
    }

    $data = [];

    while ($row = mysqli_fetch_assoc($result)) {
        $data[] = $row;
    }

    kirimJSON(true, "Data servis berhasil diambil.", $data);
}

// ---------- POST: TAMBAH SERVIS ----------

if ($method === "POST") {

    $kendaraan_id = (int) ($input["kendaraan_id"] ?? 0);
    $tanggal = trim($input["tanggal"] ?? $input["tanggal_servis"] ?? "");
    $jenis = trim($input["jenis"] ?? $input["jenis_servis"] ?? "");
    $nama_bengkel = trim($input["nama_bengkel"] ?? "");
    $biaya = (float) ($input["biaya"] ?? 0);

    $kilometerInput = $input["kilometer"] ?? null;
    $kilometer = ($kilometerInput === "" || $kilometerInput === null)
        ? null
        : (int) $kilometerInput;

    $catatan = trim($input["catatan"] ?? "");

    $selanjutnyaInput =
        $input["servis_selanjutnya"] ?? $input["servisSelanjutnya"] ?? null;

    $servis_selanjutnya =
        ($selanjutnyaInput === "" || $selanjutnyaInput === null)
        ? null
        : $selanjutnyaInput;

    if ($kendaraan_id <= 0 || $tanggal === "" || $jenis === "") {
        kirimJSON(false, "Kendaraan, tanggal, dan jenis servis wajib diisi.", null, 400);
    }

    // Pastikan kendaraan memang tersedia.
    $cek = mysqli_prepare($conn, "SELECT id FROM kendaraan WHERE id = ?");

    mysqli_stmt_bind_param($cek, "i", $kendaraan_id);
    mysqli_stmt_execute($cek);

    $hasilCek = mysqli_stmt_get_result($cek);

    if (mysqli_num_rows($hasilCek) === 0) {
        kirimJSON(false, "Kendaraan tidak ditemukan.", null, 404);
    }

    $sql = "
        INSERT INTO servis (
            kendaraan_id,
            tanggal_servis,
            jenis_servis,
            nama_bengkel,
            biaya,
            kilometer,
            catatan,
            servis_selanjutnya
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "isssdiss",
        $kendaraan_id,
        $tanggal,
        $jenis,
        $nama_bengkel,
        $biaya,
        $kilometer,
        $catatan,
        $servis_selanjutnya
    );

    if (mysqli_stmt_execute($stmt)) {
        kirimJSON(true, "Servis berhasil ditambahkan.", [
            "id" => mysqli_insert_id($conn)
        ], 201);
    }

    kirimJSON(false, "Gagal menambahkan servis: " . mysqli_stmt_error($stmt), null, 500);
}

// ---------- PUT: EDIT SERVIS ----------

if ($method === "PUT") {

    $id = (int) ($input["id"] ?? 0);
    $kendaraan_id = (int) ($input["kendaraan_id"] ?? 0);
    $tanggal = trim($input["tanggal"] ?? $input["tanggal_servis"] ?? "");
    $jenis = trim($input["jenis"] ?? $input["jenis_servis"] ?? "");
    $nama_bengkel = trim($input["nama_bengkel"] ?? "");
    $biaya = (float) ($input["biaya"] ?? 0);

    $kilometerInput = $input["kilometer"] ?? null;
    $kilometer = ($kilometerInput === "" || $kilometerInput === null)
        ? null
        : (int) $kilometerInput;

    $catatan = trim($input["catatan"] ?? "");

    $selanjutnyaInput =
        $input["servis_selanjutnya"] ?? $input["servisSelanjutnya"] ?? null;

    $servis_selanjutnya =
        ($selanjutnyaInput === "" || $selanjutnyaInput === null)
        ? null
        : $selanjutnyaInput;

    if (
        $id <= 0 ||
        $kendaraan_id <= 0 ||
        $tanggal === "" ||
        $jenis === ""
    ) {
        kirimJSON(false, "Data servis belum lengkap.", null, 400);
    }

    $sql = "
        UPDATE servis
        SET
            kendaraan_id = ?,
            tanggal_servis = ?,
            jenis_servis = ?,
            nama_bengkel = ?,
            biaya = ?,
            kilometer = ?,
            catatan = ?,
            servis_selanjutnya = ?
        WHERE id = ?
    ";

    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param(
        $stmt,
        "isssdissi",
        $kendaraan_id,
        $tanggal,
        $jenis,
        $nama_bengkel,
        $biaya,
        $kilometer,
        $catatan,
        $servis_selanjutnya,
        $id
    );

    if (mysqli_stmt_execute($stmt)) {
        if (mysqli_stmt_affected_rows($stmt) >= 0) {
            kirimJSON(true, "Data servis berhasil diperbarui.");
        }
    }

    kirimJSON(false, "Gagal memperbarui servis: " . mysqli_stmt_error($stmt), null, 500);
}

// ---------- DELETE: HAPUS SERVIS ----------

if ($method === "DELETE") {

    $id = (int) ($input["id"] ?? 0);

    if ($id <= 0) {
        kirimJSON(false, "ID servis tidak valid.", null, 400);
    }

    $stmt = mysqli_prepare(
        $conn,
        "DELETE FROM servis WHERE id = ?"
    );

    mysqli_stmt_bind_param($stmt, "i", $id);

    if (mysqli_stmt_execute($stmt)) {

        if (mysqli_stmt_affected_rows($stmt) > 0) {
            kirimJSON(true, "Servis berhasil dihapus.");
        }

        kirimJSON(false, "Data servis tidak ditemukan.", null, 404);
    }

    kirimJSON(false, "Gagal menghapus servis: " . mysqli_stmt_error($stmt), null, 500);
}

// ---------- METHOD TIDAK DIDUKUNG ----------

header("Allow: GET, POST, PUT, DELETE");

kirimJSON(false, "Metode permintaan tidak didukung.", null, 405);

?>
