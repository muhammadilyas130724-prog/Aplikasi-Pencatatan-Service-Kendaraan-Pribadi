<?php
include "koneksi.php";

if (isset($_POST['simpan'])) {

    $nama = $_POST['nama_kendaraan'];
    $jenis = $_POST['jenis'];
    $merk = $_POST['merk'];
    $model = $_POST['model'];
    $nomor = $_POST['nomor_polisi'];
    $tahun = $_POST['tahun'];
    $warna = $_POST['warna'];

    $query = "INSERT INTO kendaraan 
    (nama_kendaraan, jenis, merk, model, nomor_polisi, tahun, warna)
    VALUES 
    ('$nama', '$jenis', '$merk', '$model', '$nomor', '$tahun', '$warna')";

    if (mysqli_query($conn, $query)) {
        echo "Data kendaraan berhasil ditambahkan!";
        echo "<br><a href='tes_data.php'>Lihat Data Kendaraan</a>";
    } else {
        echo "Gagal menambahkan data: " . mysqli_error($conn);
    }
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Tambah Kendaraan</title>
</head>
<body>

<h2>Tambah Data Kendaraan</h2>

<form method="POST">

    <label>Nama Kendaraan:</label><br>
    <input type="text" name="nama_kendaraan" required><br><br>

    <label>Jenis Kendaraan:</label><br>
    <select name="jenis" required>
        <option value="">Pilih Jenis</option>
        <option value="Mobil">Mobil</option>
        <option value="Motor">Motor</option>
    </select><br><br>

    <label>Merk:</label><br>
    <input type="text" name="merk" required><br><br>

    <label>Model:</label><br>
    <input type="text" name="model" required><br><br>

    <label>Nomor Polisi:</label><br>
    <input type="text" name="nomor_polisi" required><br><br>

    <label>Tahun:</label><br>
    <input type="number" name="tahun" required><br><br>

    <label>Warna:</label><br>
    <input type="text" name="warna" required><br><br>

    <button type="submit" name="simpan">Simpan Data</button>

</form>

</body>
</html>