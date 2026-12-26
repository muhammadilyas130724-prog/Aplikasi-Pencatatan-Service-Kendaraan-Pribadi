<?php
include "koneksi.php";

$query = mysqli_query($conn, "SELECT * FROM kendaraan");

if (!$query) {
    die("Query gagal: " . mysqli_error($conn));
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Data Kendaraan</title>
</head>
<body>

<h2>Data Kendaraan</h2>

<table border="1" cellpadding="10" cellspacing="0">
    <tr>
        <th>ID</th>
        <th>Nama Kendaraan</th>
        <th>Jenis</th>
        <th>Merk</th>
        <th>Model</th>
        <th>Nomor Polisi</th>
        <th>Tahun</th>
        <th>Warna</th>
    </tr>

    <?php while ($data = mysqli_fetch_assoc($query)) { ?>
    <tr>
        <td><?= $data['id']; ?></td>
        <td><?= $data['nama_kendaraan']; ?></td>
        <td><?= $data['jenis']; ?></td>
        <td><?= $data['merk']; ?></td>
        <td><?= $data['model']; ?></td>
        <td><?= $data['nomor_polisi']; ?></td>
        <td><?= $data['tahun']; ?></td>
        <td><?= $data['warna']; ?></td>
    </tr>
    <?php } ?>

</table>

</body>
</html>