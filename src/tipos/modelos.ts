export type TipoUsuario = 'medico' | 'paciente';

export type VinculoStatus = 'nenhum' | 'pendente' | 'aceito' | 'recusado';

export type StatusDose = 'tomado' | 'perdido';

export type StatusCardMedicamento = 'pendente' | 'agora' | 'tomado' | 'perdido';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string;
  tipo: TipoUsuario;
  crm: string | null;
  especialidade: string | null;
  medicoVinculadoId: number | null;
  vinculoStatus: VinculoStatus;
}

export interface Alarme {
  id: number;
  usuarioId: number;
  horario: string; // "HH:mm"
  nomeRemedio: string;
  icone: string;
  cor: string;
  fotoUri: string | null;
  ativo: boolean;
}

export interface RegistroDose {
  id: number;
  usuarioId: number;
  alarmeId: number;
  status: StatusDose;
  timestamp: number;
}

export interface AtividadeDoseMedica extends RegistroDose {
  pacienteNome: string;
  remedioNome: string | null;
}

export interface ResumoDosesMedico {
  total: number;
  tomadas: number;
}
