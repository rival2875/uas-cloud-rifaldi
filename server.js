const { initializeApp, cert } = require('firebase-admin/app');
const { getDatabase } = require('firebase-admin/database');
const express = require('express');

// 1. Memanggil file sertifikat kunci (.json)
const serviceAccount = require('./serviceAccountKey.json');

// 2. Inisialisasi Firebase Admin (Gaya Baru)
initializeApp({
  credential: cert(serviceAccount),
  databaseURL: "https://uas-komputasiawan-rifaldi-default-rtdb.firebaseio.com/" // <-- Pastikan URL database kamu sudah benar di sini
});

const db = getDatabase();
const app = express();
app.use(express.json());

// Referensi ke node 'books'
const refBooks = db.ref('books');

// =======================================================
// [POST] - MENAMBAH DATA BUKU BARU
// =======================================================
app.post('/api/books', (req, res) => {
  const { title, author, isbn, penerbit } = req.body;

  if (!title || !author || !isbn || !penerbit) {
    return res.status(400).json({ message: "Semua field wajib diisi!" });
  }

  const newBook = {
    title: String(title),
    author: String(author),
    isbn: String(isbn),
    penerbit: String(penerbit)
  };

  const newBookRef = refBooks.push();
  newBookRef.set(newBook, (error) => {
    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(201).json({ id: newBookRef.key, ...newBook });
    }
  });
});

// =======================================================
// [GET] - MENGAMBIL SEMUA DATA BUKU
// =======================================================
app.get('/api/books', (req, res) => {
  refBooks.once('value', (snapshot) => {
    const data = snapshot.val();
    if (!data) return res.status(200).json([]);
    
    const booksArray = Object.keys(data).map(key => ({
      id: key,
      ...data[key]
    }));
    res.status(200).json(booksArray);
  }, (error) => {
    res.status(500).json({ error: error.message });
  });
});

// =======================================================
// [PUT] - MENGUBAH DATA BUKU BERDASARKAN ID
// =======================================================
app.put('/api/books/:id', (req, res) => {
  const bookId = req.params.id;
  const { title, author, isbn, penerbit } = req.body;

  if (!title || !author || !isbn || !penerbit) {
    return res.status(400).json({ message: "Semua field wajib diisi!" });
  }

  const updatedBook = {
    title: String(title),
    author: String(author),
    isbn: String(isbn),
    penerbit: String(penerbit)
  };

  refBooks.child(bookId).once('value', (snapshot) => {
    if (!snapshot.exists()) {
      return res.status(404).json({ message: "Buku tidak ditemukan!" });
    }

    refBooks.child(bookId).set(updatedBook, (error) => {
      if (error) {
        res.status(500).json({ error: error.message });
      } else {
        res.status(200).json({ id: bookId, ...updatedBook });
      }
    });
  });
});

// =======================================================
// [DELETE] - MENGHAPUS DATA BUKU BERDASARKAN ID
// =======================================================
app.delete('/api/books/:id', (req, res) => {
  const bookId = req.params.id;

  refBooks.child(bookId).once('value', (snapshot) => {
    if (!snapshot.exists()) {
      return res.status(404).json({ message: "Buku tidak ditemukan!" });
    }

    refBooks.child(bookId).remove((error) => {
      if (error) {
        res.status(500).json({ error: error.message });
      } else {
        res.status(200).json({ message: `Buku dengan ID ${bookId} berhasil dihapus` });
      }
    });git add . && git commit -m "update code" && git push origin main
  });
});

// Jalankan server di port 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server sedang berjalan di http://localhost:${PORT}`);
});