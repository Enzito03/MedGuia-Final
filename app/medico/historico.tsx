import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow } from '../../src/componentes/InterfaceComum';
import { BottomNavDoctor } from '../../src/componentes/NavegacaoInferior';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { AtividadeDoseMedica } from '../../src/tipos/modelos';

export default function DoctorHistoryScreen() {
  const { pal, loggedInUser } = useApp();
  const router = useRouter();
  const [activities, setActivities] = useState<AtividadeDoseMedica[]>([]);
  const [loading, setLoading] = useState(true);
  const doctorId = loggedInUser?.tipo === 'medico' ? loggedInUser.id : null;

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;
      if (doctorId === null) {
        setActivities([]);
        setLoading(false);
        return () => {
          isCurrent = false;
        };
      }

      setLoading(true);
      setActivities([]);
      const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
      MedGuiaRepository.getAtividadesDosesMedico(doctorId, since, 100)
        .then((records) => {
          if (isCurrent) setActivities(records);
        })
        .catch((error: unknown) => {
          console.error('Não foi possível carregar o histórico de doses.', error);
          if (isCurrent) {
            Alert.alert(
              'Histórico indisponível',
              'Não foi possível carregar os registros dos pacientes.'
            );
          }
        })
        .finally(() => {
          if (isCurrent) setLoading(false);
        });

      return () => {
        isCurrent = false;
      };
    }, [doctorId])
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow
          pal={pal}
          title="Histórico"
          onBack={() => router.replace('/medico/inicio')}
        />
        <Text style={[styles.description, { color: pal.textMuted }]}>
          Até 100 registros dos últimos 30 dias dos pacientes vinculados.
        </Text>

        {loading ? (
          <View style={styles.center}>
            <Text style={{ color: pal.textMuted }}>Carregando histórico...</Text>
          </View>
        ) : (
          <FlatList
            data={activities}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={activities.length === 0 ? styles.emptyList : styles.list}
            ListEmptyComponent={
              <Text style={{ color: pal.textMuted, textAlign: 'center' }}>
                Nenhum registro de dose nos últimos 30 dias.
              </Text>
            }
            renderItem={({ item }) => {
              const date = new Date(item.timestamp).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              const taken = item.status === 'tomado';
              return (
                <View style={[styles.activity, { backgroundColor: pal.surface }]}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: taken ? pal.success : pal.danger },
                    ]}
                  />
                  <View style={styles.activityContent}>
                    <Text style={[styles.patient, { color: pal.text }]}>
                      {item.pacienteNome}
                    </Text>
                    <Text style={{ color: pal.textSecondary, marginTop: 3 }}>
                      {taken ? 'Dose confirmada' : 'Dose perdida'} ·{' '}
                      {item.remedioNome || 'Medicamento'}
                    </Text>
                    <Text style={{ color: pal.textMuted, fontSize: 12, marginTop: 3 }}>
                      {date}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
        )}

        <BottomNavDoctor pal={pal} active="historico" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  description: { fontSize: 13, marginBottom: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { gap: 8, paddingBottom: 16 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 14,
  },
  statusDot: { width: 9, height: 9, borderRadius: 5, marginRight: 12 },
  activityContent: { flex: 1 },
  patient: { fontSize: 14, fontWeight: '700' },
});
