import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbPromise) return dbPromise;

  const initialization = initializeDatabase();
  dbPromise = initialization;
  void initialization.catch(() => {
    if (dbPromise === initialization) dbPromise = null;
  });
  return initialization;
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('medguia_database.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;

    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL,
      senha TEXT NOT NULL,
      tipo TEXT NOT NULL,
      crm TEXT,
      especialidade TEXT,
      medicoVinculadoId INTEGER,
      vinculoStatus TEXT NOT NULL DEFAULT 'nenhum'
    );

    CREATE TABLE IF NOT EXISTS sessao_medico (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      usuarioId INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alarmes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuarioId INTEGER NOT NULL,
      horario TEXT NOT NULL,
      nomeRemedio TEXT NOT NULL,
      icone TEXT NOT NULL,
      cor TEXT NOT NULL DEFAULT '#2F7DD1',
      fotoUri TEXT,
      ativo INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS registro_doses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuarioId INTEGER NOT NULL,
      alarmeId INTEGER NOT NULL,
      status TEXT NOT NULL,
      timestamp INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_alarmes_usuario_horario
      ON alarmes (usuarioId, horario);
    CREATE INDEX IF NOT EXISTS idx_registro_doses_usuario_timestamp
      ON registro_doses (usuarioId, timestamp);
    CREATE INDEX IF NOT EXISTS idx_registro_doses_alarme_timestamp
      ON registro_doses (alarmeId, timestamp);
  `);

  return db;
}
