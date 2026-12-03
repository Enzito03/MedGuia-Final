import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow } from '../../src/componentes/InterfaceComum';
import { BottomNavPatient } from '../../src/componentes/NavegacaoInferior';
import { AlarmFormModal } from '../../src/componentes/ModalFormularioAlarme';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { AlarmService } from '../../src/servicos/ServicoAlarme';
import { Alarme } from '../../src/tipos/modelos';

export default function PatientAlarmsScreen() {
  const { pal, loggedInUser, alarmesList, refreshPatientData } = useApp();
  const router = useRouter();

  const [showAddModal, setShowAddModal] = useState(false);
  const [alarmToDelete, setAlarmToDelete] = useState<Alarme | null>(null);

  useFocusEffect(
    useCallback(() => {
      refreshPatientData();
    }, [refreshPatientData])
  );

  const handleDeleteConfirm = async () => {
    if (!alarmToDelete) return;
    await AlarmService.cancelAlarmSchedules(alarmToDelete.id);
    await MedGuiaRepository.deleteAlarme(alarmToDelete.id);
    setAlarmToDelete(null);
    await refreshPatientData();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow
          pal={pal}
          title="Alarmes e Remédios"
          onBack={() => router.replace('/paciente/inicio')}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setShowAddModal(true)}
          style={[styles.addBtn, { backgroundColor: pal.accentPat }]}
        >
          <Text style={styles.addBtnText}>+ Adicionar Alarme</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionLabel, { color: pal.textMuted }]}>
          MEUS ALARMES
        </Text>

        {alarmesList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 38 }}>⏰</Text>
            <Text style={{ color: pal.textMuted, marginTop: 10 }}>
              Nenhum alarme configurado.
            </Text>
          </View>
        ) : (
          <FlatList
            data={alarmesList}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ gap: 8, paddingBottom: 20 }}
            renderItem={({ item: alarme }) => (
              <View
                style={[
                  styles.alarmCard,
                  {
                    backgroundColor: pal.surface,
                    borderColor: alarme.cor || pal.accentPat,
                  },
                ]}
              >
                {alarme.fotoUri && (
                  <Image
                    source={{ uri: alarme.fotoUri }}
                    style={styles.photo}
                  />
                )}
                <Text style={{ fontSize: 24 }}>{alarme.icone}</Text>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text
                    style={{
                      fontWeight: '700',
                      color: pal.text,
                      fontSize: 14,
                    }}
                  >
                    {alarme.nomeRemedio}
                  </Text>
                  <Text style={{ color: pal.textMuted, fontSize: 12 }}>
                    {alarme.horario}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setAlarmToDelete(alarme)}
                  hitSlop={10}
                >
                  <Text
                    style={{
                      color: pal.danger,
                      fontSize: 18,
                      fontWeight: '700',
                    }}
                  >
                    ✕
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}

        <BottomNavPatient pal={pal} active="alarmes" />
      </View>

      {/* Modal de Novo Alarme */}
      {loggedInUser && (
        <AlarmFormModal
          visible={showAddModal}
          title="Novo Alarme"
          accentColor={pal.accentPat}
          accentBg={pal.accentPatBg}
          pal={pal}
          usuarioId={loggedInUser.id}
          onClose={() => setShowAddModal(false)}
          onSaved={async (newAlarm) => {
            await AlarmService.scheduleAlarm(newAlarm);
            await refreshPatientData();
          }}
        />
      )}

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        visible={alarmToDelete !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setAlarmToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: pal.surface, borderColor: pal.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: pal.text }]}>
              Excluir Alarme
            </Text>
            <Text style={{ color: pal.textSecondary, fontSize: 14, marginVertical: 12 }}>
              Deseja realmente excluir o alarme de {alarmToDelete?.nomeRemedio}?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setAlarmToDelete(null)}
                style={styles.modalBtn}
              >
                <Text style={{ color: pal.textMuted }}>Manter alarme</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeleteConfirm}
                style={styles.modalBtn}
              >
                <Text style={{ color: pal.danger, fontWeight: '700' }}>
                  Excluir
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    fontSize: 15,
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
  photo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 8,
  },
  modalBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
});
