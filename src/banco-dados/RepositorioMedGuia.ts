import { getDatabase } from './base-dados';
import {
  Alarme,
  AtividadeDoseMedica,
  RegistroDose,
  ResumoDosesMedico,
  StatusDose,
  Usuario,
  VinculoStatus,
} from '../tipos/modelos';

export class MedGuiaRepository {
  // ======================== USUÁRIOS ========================

  static async insertUsuario(usuario: Omit<Usuario, 'id'>): Promise<number> {
    const db = await getDatabase();
    const result = await db.runAsync(
      `INSERT INTO usuarios (nome, email, senha, tipo, crm, especialidade, medicoVinculadoId, vinculoStatus)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        usuario.nome,
        usuario.email,
        usuario.senha,
        usuario.tipo,
        usuario.crm,
        usuario.especialidade,
        usuario.medicoVinculadoId,
        usuario.vinculoStatus ?? 'nenhum',
      ]
    );
    return result.lastInsertRowId;
  }

  static async loginUsuario(emailOrCrm: string, senha: string): Promise<Usuario | null> {
    const db = await getDatabase();
    const cleaned = emailOrCrm.trim();
    const row = await db.getFirstAsync<Usuario>(
      `SELECT * FROM usuarios
       WHERE LOWER(TRIM(email)) = LOWER(?) OR TRIM(crm) = ?
       LIMIT 1`,
      [cleaned, cleaned]
    );
    if (row && row.senha === senha) {
      return row;
    }
    return null;
  }

  static async getUsuarioById(id: number): Promise<Usuario | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Usuario>(
      `SELECT * FROM usuarios WHERE id = ? LIMIT 1`,
      [id]
    );
    return row ?? null;
  }

  static async saveDoctorSession(usuarioId: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO sessao_medico (id, usuarioId)
       VALUES (1, ?)
       ON CONFLICT(id) DO UPDATE SET usuarioId = excluded.usuarioId`,
      [usuarioId]
    );
  }

  static async getSavedDoctorSession(): Promise<Usuario | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Usuario>(
      `SELECT usuarios.*
       FROM sessao_medico
       JOIN usuarios ON usuarios.id = sessao_medico.usuarioId
       WHERE sessao_medico.id = 1 AND usuarios.tipo = 'medico'
       LIMIT 1`
    );
    return row ?? null;
  }

  static async clearDoctorSession(): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM sessao_medico WHERE id = 1`);
  }

  static async getFirstPatient(): Promise<Usuario | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Usuario>(
      `SELECT * FROM usuarios WHERE tipo = 'paciente' ORDER BY id ASC LIMIT 1`
    );
    return row ?? null;
  }

  static async getMedicoByCrm(crm: string): Promise<Usuario | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Usuario>(
      `SELECT * FROM usuarios WHERE TRIM(crm) = TRIM(?) AND tipo = 'medico' LIMIT 1`,
      [crm]
    );
    return row ?? null;
  }

  static async getPatientsForDoctor(medicoId: number): Promise<Usuario[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Usuario>(
      `SELECT * FROM usuarios
       WHERE medicoVinculadoId = ?
       ORDER BY CASE WHEN vinculoStatus = 'pendente' THEN 0 ELSE 1 END, vinculoStatus ASC`,
      [medicoId]
    );
    return rows;
  }

  static async updateVinculoStatus(pacienteId: number, status: VinculoStatus): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE usuarios SET vinculoStatus = ? WHERE id = ?`,
      [status, pacienteId]
    );
  }

  // ======================== ALARMES ========================

  static async insertAlarme(alarme: Omit<Alarme, 'id'>): Promise<number> {
    const db = await getDatabase();
    const result = await db.runAsync(
      `INSERT INTO alarmes (usuarioId, horario, nomeRemedio, icone, cor, fotoUri, ativo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        alarme.usuarioId,
        alarme.horario,
        alarme.nomeRemedio,
        alarme.icone,
        alarme.cor,
        alarme.fotoUri,
        alarme.ativo ? 1 : 0,
      ]
    );
    return result.lastInsertRowId;
  }

  static async deleteAlarme(alarmeId: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM alarmes WHERE id = ?`, [alarmeId]);
  }

  static async getAlarmesForUser(usuarioId: number): Promise<Alarme[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Omit<Alarme, 'ativo'> & { ativo: number }>(
      `SELECT * FROM alarmes WHERE usuarioId = ? ORDER BY horario ASC`,
      [usuarioId]
    );
    return rows.map((r) => ({
      ...r,
      ativo: r.ativo === 1,
    }));
  }

  static async checkAlarmExistsByIconAndColor(
    usuarioId: number,
    icone: string,
    cor: string
  ): Promise<boolean> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ id: number }>(
      `SELECT id FROM alarmes WHERE usuarioId = ? AND icone = ? AND cor = ? LIMIT 1`,
      [usuarioId, icone, cor]
    );
    return row !== null;
  }

  // ======================== REGISTRO DE DOSES ========================

  static async insertRegistroDose(registro: {
    usuarioId: number;
    alarmeId: number;
    status: StatusDose;
    timestamp?: number;
  }): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO registro_doses (usuarioId, alarmeId, status, timestamp)
       VALUES (?, ?, ?, ?)`,
      [
        registro.usuarioId,
        registro.alarmeId,
        registro.status,
        registro.timestamp ?? Date.now(),
      ]
    );
  }

  static async getRegistrosForUser(usuarioId: number): Promise<RegistroDose[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<RegistroDose>(
      `SELECT * FROM registro_doses WHERE usuarioId = ? ORDER BY timestamp DESC`,
      [usuarioId]
    );
    return rows;
  }

  static async getResumoDosesMedico(
    medicoId: number,
    desde: number
  ): Promise<ResumoDosesMedico> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ResumoDosesMedico>(
      `SELECT
         COUNT(*) AS total,
         COALESCE(SUM(CASE WHEN r.status = 'tomado' THEN 1 ELSE 0 END), 0) AS tomadas
       FROM registro_doses r
       INNER JOIN usuarios u ON u.id = r.usuarioId
       WHERE u.medicoVinculadoId = ?
         AND u.vinculoStatus = 'aceito'
         AND r.timestamp >= ?`,
      [medicoId, desde]
    );
    return row ?? { total: 0, tomadas: 0 };
  }

  static async getAtividadesDosesMedico(
    medicoId: number,
    desde: number,
    limite = 20
  ): Promise<AtividadeDoseMedica[]> {
    const db = await getDatabase();
    return db.getAllAsync<AtividadeDoseMedica>(
      `SELECT
         r.id,
         r.usuarioId,
         r.alarmeId,
         r.status,
         r.timestamp,
         u.nome AS pacienteNome,
         a.nomeRemedio AS remedioNome
       FROM registro_doses r
       INNER JOIN usuarios u ON u.id = r.usuarioId
       LEFT JOIN alarmes a ON a.id = r.alarmeId
       WHERE u.medicoVinculadoId = ?
         AND u.vinculoStatus = 'aceito'
         AND r.timestamp >= ?
       ORDER BY r.timestamp DESC
       LIMIT ?`,
      [medicoId, desde, limite]
    );
  }
}
