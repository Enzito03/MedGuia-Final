import React from 'react';
import { usePathname } from 'expo-router';
import { useApp } from '../contexto/ContextoAplicacao';
import { BotaoNarrador } from './BotaoNarrador';

type NarrationState = Pick<
  ReturnType<typeof useApp>,
  | 'loggedInUser'
  | 'firstPatient'
  | 'alarmesList'
  | 'doctorPatients'
  | 'selectedPatientForDoctor'
>;

function buildNarration(
  pathname: string,
  { loggedInUser, firstPatient, alarmesList, doctorPatients, selectedPatientForDoctor }: NarrationState
) {
  const patientName = loggedInUser?.nome || 'paciente';
  const doctorName = loggedInUser?.nome || 'médico';
  const alarmSummary = alarmesList.length
    ? `Alarmes cadastrados: ${alarmesList
        .map((alarm) => `${alarm.nomeRemedio}, às ${alarm.horario}`)
        .join('; ')}.`
    : 'Nenhum alarme cadastrado.';

  switch (pathname.replace(/\/+$/, '') || '/') {
    case '/':
      return 'MedGuia. Quem está entrando? Selecione uma das opções abaixo para acessar o aplicativo. Sou médico. Acesso para profissionais. Sou paciente. Acesso para remédios e alarmes. Tema escuro. Alternar entre claro e escuro.';
    case '/medico/acesso':
      return 'Acesso do médico. Informe seu e-mail ou CRM e sua senha para entrar. Se ainda não tem uma conta, escolha Criar conta.';
    case '/medico/cadastro':
      return 'Criar conta de médico. Preencha nome completo, CRM, especialidade, e-mail, senha e confirmação de senha. Depois escolha Criar conta.';
    case '/medico/inicio': {
      const pendingCount = doctorPatients.filter(
        (patient) => patient.vinculoStatus === 'pendente'
      ).length;
      return `Início do médico ${doctorName}. ${pendingCount} paciente(s) aguardando aprovação. O indicador mostra a proporção de doses confirmadas entre os registros dos últimos 30 dias. Atividade recente e navegação para início, pacientes, histórico e perfil.`;
    }
    case '/medico/pacientes': {
      const pending = doctorPatients.filter(
        (patient) => patient.vinculoStatus === 'pendente'
      );
      const active = doctorPatients.filter(
        (patient) => patient.vinculoStatus === 'aceito'
      );
      const pendingText = pending.length
        ? `Pendentes de aprovação: ${pending.map((patient) => patient.nome).join(', ')}.`
        : 'Não há pacientes pendentes de aprovação.';
      const activeText = active.length
        ? `Pacientes ativos: ${active.map((patient) => patient.nome).join(', ')}.`
        : 'Não há pacientes ativos.';
      return `Gerenciar pacientes. ${pendingText} ${activeText} Selecione um paciente ativo para ver os alarmes.`;
    }
    case '/medico/detalhe-paciente':
      return selectedPatientForDoctor
        ? `Alarmes do paciente ${selectedPatientForDoctor.nome}. Use Adicionar Alarme para cadastrar um novo lembrete para este paciente.`
        : 'Detalhes do paciente. Selecione um paciente para consultar os alarmes.';
    case '/medico/historico':
      return 'Histórico. Esta funcionalidade está em desenvolvimento. Use a navegação inferior para acessar início, pacientes ou perfil.';
    case '/medico/perfil':
      return `Perfil do médico ${doctorName}. A tela de perfil está em desenvolvimento. Use Sair para encerrar a sessão.`;
    case '/paciente/acesso-rapido':
      return firstPatient
        ? `Acesso do paciente. ${firstPatient.nome}. Toque no botão com o ícone de pessoa para entrar como ${firstPatient.nome}. Ou toque em Entrar com outra conta.`
        : 'Acesso do paciente. Toque no botão com o ícone de pessoa para entrar com uma conta. Ou toque em Entrar com outra conta.';
    case '/paciente/acesso-sem-cadastro':
      return 'Acesso do paciente. Use o botão de mais para criar uma conta de paciente. Use voltar para retornar à tela anterior.';
    case '/paciente/acesso-com-cadastro':
      return 'Acesso do paciente. Informe seu e-mail e senha para entrar. Também é possível criar uma nova conta nesta tela.';
    case '/paciente/cadastro':
      return 'Criar conta de paciente. Preencha nome completo, e-mail, senha e confirmação de senha. Você pode vincular sua conta a um médico informando o CRM. O vínculo é opcional. Depois escolha Criar conta.';
    case '/paciente/inicio':
      return `Início do paciente ${patientName}. ${alarmSummary} Use a navegação inferior para acessar remédios, alarmes e perfil.`;
    case '/paciente/alarmes':
      return `Alarmes e remédios. ${alarmSummary} Use Adicionar Alarme para criar um lembrete.`;
    case '/paciente/perfil':
      return `Perfil do paciente ${patientName}. A tela de perfil está em desenvolvimento. Use Sair para encerrar a sessão.`;
    default:
      return 'MedGuia. Conteúdo desta tela.';
  }
}

export function NarradorGlobal() {
  const pathname = usePathname();
  const { pal, ...appState } = useApp();
  const texto = buildNarration(pathname, appState);

  return (
    <BotaoNarrador
      key={pathname}
      pal={pal}
      texto={texto}
      flutuante
    />
  );
}
