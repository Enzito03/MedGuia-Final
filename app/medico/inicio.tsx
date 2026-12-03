import React, { useCallback, useState } from 'react';
import { Alert, View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { ActivityRow, StatCard } from '../../src/componentes/InterfaceComum';
import { BottomNavDoctor } from '../../src/componentes/NavegacaoInferior';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { AtividadeDoseMedica, ResumoDosesMedico } from '../../src/tipos/modelos';
import { calculateAdherencePercentage } from '../../src/servicos/CalculoAdesao';

export default function DoctorHomeScreen() {
  const { pal, loggedInUser, doctorPatients, notifRead, markNotifRead, logout } = useApp();
  const router = useRouter();
  const [doseSummary, setDoseSummary] = useState<ResumoDosesMedico>({
    total: 0,
    tomadas: 0,
  });
  const [activities, setActivities] = useState<AtividadeDoseMedica[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  const doctorName = loggedInUser?.nome || 'Médico';
  const doctorId = loggedInUser?.tipo === 'medico' ? loggedInUser.id : null;
  const pendingCount = doctorPatients.filter((p) => p.vinculoStatus === 'pendente').length;
  const adherencePercentage = calculateAdherencePercentage(
    doseSummary.total,
    doseSummary.tomadas
  );
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Bom dia,' : currentHour < 18 ? 'Boa tarde,' : 'Boa noite,';

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;
      if (doctorId === null) {
        setDoseSummary({ total: 0, tomadas: 0 });
        setActivities([]);
        setLoadingActivity(false);
        return () => {
          isCurrent = false;
        };
      }

      setLoadingActivity(true);
      setDoseSummary({ total: 0, tomadas: 0 });
      setActivities([]);
      const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
      Promise.all([
        MedGuiaRepository.getResumoDosesMedico(doctorId, since),
        MedGuiaRepository.getAtividadesDosesMedico(doctorId, since, 10),
      ])
        .then(([summary, recentActivities]) => {
          if (!isCurrent) return;
          setDoseSummary(summary);
          setActivities(recentActivities);
        })
        .catch((error: unknown) => {
          console.error('Não foi possível carregar a atividade médica.', error);
          if (isCurrent) {
            Alert.alert(
              'Atividade indisponível',
              'Não foi possível carregar os registros dos pacientes.'
            );
          }
        })
        .finally(() => {
          if (isCurrent) setLoadingActivity(false);
        });

      return () => {
        isCurrent = false;
      };
    }, [doctorId])
  );

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (error) {
      console.error('Não foi possível encerrar a sessão do médico.', error);
      Alert.alert('Falha ao sair', 'Não foi possível encerrar a sessão. Tente novamente.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={handleLogout} style={styles.iconBtn}>
            <Text style={{ fontSize: 20, color: pal.textSecondary }}>←</Text>
          </TouchableOpacity>

          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 12, color: pal.textMuted }}>{greeting}</Text>
            <Text style={{ fontWeight: '700', fontSize: 15, color: pal.text }}>
              {doctorName}
            </Text>
          </View>

          <TouchableOpacity onPress={markNotifRead} style={styles.iconBtn}>
            <Text style={{ fontSize: 19 }}>🔔</Text>
            {!notifRead && pendingCount > 0 && (
              <View style={[styles.badgeDot, { backgroundColor: pal.danger }]} />
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <StatCard pal={pal} label="Pacientes Pendentes" value={`${pendingCount}`} />
          <StatCard
            pal={pal}
            label="Tomadas/registradas · 30d"
            value={
              loadingActivity
                ? '…'
                : adherencePercentage === null
                  ? 'Sem dados'
                  : `${adherencePercentage}%`
            }
          />
        </View>

        <Text style={[styles.sectionLabel, { color: pal.textMuted }]}>
          ATIVIDADE RECENTE · ÚLTIMOS 30 DIAS
        </Text>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
        >
          {pendingCount > 0 && (
            <ActivityRow
              pal={pal}
              dotColor={pal.danger}
              text={`${pendingCount} paciente(s) aguardando aprovação de vínculo.`}
              danger
              onPress={() => router.push('/medico/pacientes')}
            />
          )}
          {loadingActivity ? (
            <Text style={{ color: pal.textMuted }}>Carregando registros...</Text>
          ) : activities.length === 0 ? (
            <Text style={{ color: pal.textMuted }}>
              Nenhuma dose registrada nos últimos 30 dias.
            </Text>
          ) : (
            activities.map((activity) => {
              const time = new Date(activity.timestamp).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              const action = activity.status === 'tomado' ? 'tomou' : 'dose perdida de';
              const remedy = activity.remedioNome || 'medicamento';
              return (
                <ActivityRow
                  key={activity.id}
                  pal={pal}
                  dotColor={activity.status === 'tomado' ? pal.success : pal.danger}
                  danger={activity.status === 'perdido'}
                  text={`${activity.pacienteNome} — ${action} ${remedy} (${time})`}
                />
              );
            })
          )}
        </ScrollView>

        <BottomNavDoctor pal={pal} active="inicio" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
  },
});
