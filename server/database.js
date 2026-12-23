import mysql from 'mysql2/promise';

const SELECT_ONLY_PATTERN = /^\s*select\b/i;

export function assertSelectOnly(sql) {
  if (!SELECT_ONLY_PATTERN.test(sql)) throw new Error('Hanya query SELECT yang diizinkan.');
}

export function createReadOnlyDatabase(databaseConfig) {
  const pool = mysql.createPool({
    ...databaseConfig,
    dateStrings: true, // tanggal tetap string WIB seperti tersimpan, tidak bergeser zona waktu
    timezone: '+07:00',
    connectionLimit: 3,
  });
  // setiap koneksi baru dikunci hanya-baca di sisi MySQL
  pool.pool.on('connection', (connection) => connection.query('SET SESSION TRANSACTION READ ONLY'));

  return {
    async runSelect(sql, params = []) {
      assertSelectOnly(sql);
      const [rows] = await pool.query(sql, params);
      return rows;
    },
    // dipakai tes saja: membuktikan MySQL menolak penulisan walau penjaga SELECT dilewati
    rawQueryForTest: (sql, params = []) => pool.query(sql, params),
    close: () => pool.end(),
  };
}
