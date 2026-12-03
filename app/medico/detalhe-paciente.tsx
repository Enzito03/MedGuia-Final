import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow } from '../../src/componentes/InterfaceComum';
import { AlarmFormModal } from '../../src/componentes/ModalFormularioAlarme';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { AlarmService } from '../../src/servicos/ServicoAlarme';
import { Alarme } from '../../src/tipos/modelos';

export default function DoctorPatientDetailScreen() {
  const { pal, selectedPatientForDoctor } = useApp();
  const router = useRouter();
  const [alarmes, setAlarmes] = useState<Alarme[]>([]);
  const [showModal, setShowModal] = useState(false);

  const loadAlarmes = useCallback(async () => {
    if (!selectedPatientForDoctor) return;
    const list = await MedGuiaRepository.getAlarmesForUser(
      selectedPatientForDoctor.id
    );
    setAlarmes(list);
  }, [selectedPatientForDoctor]);

  useFocusEffect(
    useCallback(() => {
      loadAlarmes();
    }, [loadAlarmes])
  );

  if (!selectedPatientForDoctor) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow
          pal={pal}
          title={selectedPatientForDoctor.nome}
          onBack={() => router.back()}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setShowModal(true)}
          style={[styles.addBtn, { backgroundColor: pal.accentDoc }]}
        >
          <Text style={styles.addBtnText}>
            + Adicionar Alarme para o Paciente
          </Text>
        </TouchableOpacity>

        <Text style={[styles.sectionLabel, { color: pal.textMuted }]}>
          ALARMES CADASTRADOS
        </Text>

        {alarmes.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 38 }}>⏰</Text>
            <Text style={{ color: pal.textMuted, marginTop: 10, textAlign: 'center' }}>
              Nenhum alarme para este paciente.
            </Text>
          </View>
        ) : (
          <FlatList
            data={alarmes}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ gap: 8, paddingBottom: 20 }}
            renderItem={({ item: alarme }) => (
              <View
                style={[
                  styles.alarmCard,
                  {
                    backgroundColor: pal.surface,
                    borderColor: alarme.cor || pal.accentDoc,
                  },
                ]}
              >
                <Text style={{ fontSize: 24 }}>{alarme.icone}</Text>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text
                    style={{ fontWeight: '700', color: pal.text, fontSize: 14 }}
                  >
                    {alarme.nomeRemedio}
                  </Text>
                  <Text style={{ color: pal.textMuted, fontSize: 12 }}>
                    {alarme.horario}
                  </Text>
                </View>
              </View>
            )}
          />
        )}

        <AlarmFormModal
          visible={showModal}
          title={`Adicionar Alarme - ${selectedPatientForDoctor.nome}`}
          accentColor={pal.accentDoc}
          accentBg={pal.accentDocBg}
          pal={pal}
          usuarioId={selectedPatientForDoctor.id}
          onClose={() => setShowModal(false)}
          onSaved={async (newAlarm) => {
            await AlarmService.scheduleAlarm(newAlarm);
            await loadAlarmes();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  addBtn: {
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 14,
    marginBottom: 8,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alarmCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
});
