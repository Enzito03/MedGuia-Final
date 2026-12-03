import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow } from '../../src/componentes/InterfaceComum';
import { BottomNavDoctor } from '../../src/componentes/NavegacaoInferior';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { Usuario } from '../../src/tipos/modelos';

export default function DoctorPatientsScreen() {
  const {
    pal,
    doctorPatients,
    refreshDoctorPatients,
    setSelectedPatientForDoctor,
  } = useApp();
  const router = useRouter();
  const [patientToReject, setPatientToReject] = useState<Usuario | null>(null);

  useFocusEffect(
    useCallback(() => {
      refreshDoctorPatients();
    }, [refreshDoctorPatients])
  );

  const pending = doctorPatients.filter((p) => p.vinculoStatus === 'pendente');
  const accepted = doctorPatients.filter((p) => p.vinculoStatus === 'aceito');
  const others = doctorPatients.filter(
    (p) => p.vinculoStatus !== 'pendente' && p.vinculoStatus !== 'aceito'
  );

  const handleAccept = async (patientId: number) => {
    await MedGuiaRepository.updateVinculoStatus(patientId, 'aceito');
    await refreshDoctorPatients();
  };

  const handleRejectConfirm = async () => {
    if (!patientToReject) return;
    await MedGuiaRepository.updateVinculoStatus(patientToReject.id, 'recusado');
    setPatientToReject(null);
    await refreshDoctorPatients();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow
          pal={pal}
          title="Gerenciar Pacientes"
          onBack={() => router.replace('/medico/inicio')}
        />

        <FlatList
          data={accepted.concat(others)}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ gap: 10, paddingBottom: 20 }}
          ListHeaderComponent={
            <View style={{ gap: 10 }}>
              {pending.length > 0 && (
                <>
                  <Text
                    style={{
                      fontSize: 11,
                      color: pal.warning,
                      fontWeight: '700',
                    }}
                  >
                    PENDENTES DE APROVAÇÃO
                  </Text>
                  {pending.map((patient) => (
                    <View
                      key={patient.id}
                      style={[
                        styles.pendingCard,
                        {
                          backgroundColor: pal.warningBg,
                          borderColor: pal.warning,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 24 }}>👤</Text>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text
                          style={{
                            fontWeight: '700',
                            color: pal.text,
                            fontSize: 14,
                          }}
                        >
                          {patient.nome}
                        </Text>
                        <Text style={{ color: pal.textMuted, fontSize: 12 }}>
                          {patient.email}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleAccept(patient.id)}
                        style={styles.actionIconBtn}
                      >
                        <Text
                          style={{
                            color: pal.success,
                            fontSize: 22,
                            fontWeight: '700',
                          }}
                        >
                          ✓
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setPatientToReject(patient)}
                        style={styles.actionIconBtn}
                      >
                        <Text
                          style={{
                            color: pal.danger,
                            fontSize: 22,
                            fontWeight: '700',
                          }}
                        >
                          ✕
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </>
              )}

              <Text
                style={{
                  fontSize: 11,
                  color: pal.textMuted,
                  fontWeight: '700',
                  marginTop: 6,
                }}
              >
                PACIENTES ATIVOS
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text style={{ color: pal.textMuted, fontSize: 13 }}>
              Nenhum paciente aceito no momento.
            </Text>
          }
          renderItem={({ item: patient }) => (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => {
                setSelectedPatientForDoctor(patient);
                router.push('/medico/detalhe-paciente');
              }}
              style={[
                styles.patientCard,
                { backgroundColor: pal.surface, borderColor: pal.border },
              ]}
            >
              <Text style={{ fontSize: 24 }}>👤</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                  style={{ fontWeight: '700', color: pal.text, fontSize: 14 }}
                >
                  {patient.nome}
                </Text>
                <Text style={{ color: pal.textMuted, fontSize: 12 }}>
                  {patient.email}
                </Text>
              </View>
              <Text style={{ color: pal.textMuted, fontSize: 18 }}>›</Text>
            </TouchableOpacity>
          )}
        />

        <BottomNavDoctor pal={pal} active="pacientes" />
      </View>

      {/* Modal de Confirmação de Recusa */}
      <Modal
        visible={patientToReject !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPatientToReject(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: pal.surface, borderColor: pal.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: pal.text }]}>
              Recusar Paciente
            </Text>
            <Text style={{ color: pal.danger, fontSize: 14, marginVertical: 12 }}>
              Tem certeza que deseja recusar o paciente {patientToReject?.nome}?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setPatientToReject(null)}
                style={styles.modalBtn}
              >
                <Text style={{ color: pal.textMuted }}>Manter paciente</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleRejectConfirm}
                style={styles.modalBtn}
              >
                <Text style={{ color: pal.danger, fontWeight: '700' }}>
                  Recusar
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
  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  actionIconBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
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
