const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// KONEKSI DATABASE
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_kampus'
});

db.connect((err) => {
    if (err) throw err;
    console.log('Database Connected!');
});

// 1. READ (GET)
app.get('/api/mahasiswa', (req, res) => {
    db.query('SELECT * FROM mahasiswa ORDER BY id DESC', (err, results) => {
        if (err) throw err;
        res.json(results);
    });
});

// 2. CREATE (POST) - Tambah Data
app.post('/api/mahasiswa', (req, res) => {
    const { nim, nama, jenis_kelamin, jurusan } = req.body;
    
    // Query Insert dengan 4 data
    const sql = 'INSERT INTO mahasiswa (nim, nama, jenis_kelamin, jurusan) VALUES (?,?,?,?)';
    
    db.query(sql, [nim, nama, jenis_kelamin, jurusan], (err, result) => {
        if (err) {
            // Cek error duplicate entry (NIM kembar)
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'NIM sudah terdaftar!' });
            }
            return res.status(500).json({ message: 'Gagal menyimpan data' });
        }
        res.json({ message: 'Data berhasil ditambahkan', id: result.insertId });
    });
});

// 3. UPDATE (PUT) - Edit Data
app.put('/api/mahasiswa/:id', (req, res) => {
    const id = req.params.id;
    const { nim, nama, jenis_kelamin, jurusan } = req.body;

    const sql = 'UPDATE mahasiswa SET nim=?, nama=?, jenis_kelamin=?, jurusan=? WHERE id=?';
    
    db.query(sql, [nim, nama, jenis_kelamin, jurusan, id], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'NIM sudah digunakan mahasiswa lain!' });
            }
            return res.status(500).json({ message: 'Gagal update data' });
        }
        res.json({ message: 'Data berhasil diupdate' });
    });
});

// 4. DELETE (DELETE) - Hapus Data
app.delete('/api/mahasiswa/:id', (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM mahasiswa WHERE id=?', [id], (err) => {
        if (err) throw err;
        res.json({ message: 'Data berhasil dihapus' });
    });
});

app.listen(3000, () => console.log('Server berjalan di port 3000'));