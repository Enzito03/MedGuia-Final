import React, { useCallback } from 'react';
import {
  Alert,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { MedCard } from '../../src/componentes/CartaoMedicamento';
import { BottomNavPatient } from '../../src/componentes/NavegacaoInferior';

export default function PatientHomeScreen() {
  const {
    pal,
    loggedInUser,
    alarmesList,
    registrosList,
    refreshPatientData,
    notifRead,
    markNotifRead,
    logout,
    confirmDose,
  } = useApp();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      refreshPatientData();
    }, [refreshPatientData])
  );

  const patientName = loggedInUser?.nome
    ? loggedInUser.nome.split(' ')[0]
    : 'Maria';

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (error) {
      console.error('Não foi possível encerrar a sessão do paciente.', error);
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

          <Text
            style={{
              flex: 1,
              fontWeight: '600',
              fontSize: 15,
              color: pal.text,
            }}
          >
            Bom dia, {patientName}
          </Text>

          <TouchableOpacity onPress={markNotifRead} style={styles.iconBtn}>
            <Text style={{ fontSize: 19 }}>🔔</Text>
            {!notifRead && (
              <View style={[styles.badgeDot, { backgroundColor: pal.danger }]} />
            )}
          </TouchableOpacity>
        </View>

        {alarmesList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 38 }}>💊</Text>
            <Text
              style={{
                color: pal.textMuted,
                textAlign: 'center',
                marginTop: 10,
              }}
            >
              {'Nenhum alarme cadastrado.\nVá na aba Alarmes para adicionar.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={alarmesList}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ gap: 10, paddingBottom: 20 }}
            renderItem={({ item: alarme }) => (
              <MedCard
                pal={pal}
                alarme={alarme}
                registros={registrosList}
                onConfirm={(a) => confirmDose(a)}
              />
            )}
          />
        )}

        <BottomNavPatient pal={pal} active="remedios" />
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
    marginBottom: 10,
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
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
