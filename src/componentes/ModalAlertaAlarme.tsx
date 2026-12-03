import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  Vibration,
  StyleSheet,
} from 'react-native';
import { useApp } from '../contexto/ContextoAplicacao';
import { AlarmService } from '../servicos/ServicoAlarme';

export function AlarmAlertModal() {
  const { activeAlertAlarm, setActiveAlertAlarm, confirmDose } = useApp();

  useEffect(() => {
    if (activeAlertAlarm) {
      // Padrão contínuo equivalente ao VibrationEffect.createWaveform([0, 1000, 1000], 0)
      Vibration.vibrate([0, 1000, 1000], true);
    } else {
      Vibration.cancel();
    }
    return () => {
      Vibration.cancel();
    };
  }, [activeAlertAlarm]);

  if (!activeAlertAlarm) return null;

  const handleConfirm = async () => {
    Vibration.cancel();
    const alarm = activeAlertAlarm;
    setActiveAlertAlarm(null);
    await confirmDose(alarm);
  };

  const handleSnooze = async () => {
    Vibration.cancel();
    const alarm = activeAlertAlarm;
    setActiveAlertAlarm(null);
    await AlarmService.snoozeAlarm(alarm, 10);
  };

  return (
    <Modal visible={true} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.container}>
        {activeAlertAlarm.fotoUri ? (
          <Image source={{ uri: activeAlertAlarm.fotoUri }} style={styles.photo} />
        ) : (
          <View style={styles.iconBadge}>
            <Text style={{ fontSize: 44 }}>{activeAlertAlarm.icone}</Text>
          </View>
        )}

        <Text style={styles.title}>Hora do Remédio!</Text>
        <Text style={styles.remedy}>{activeAlertAlarm.nomeRemedio}</Text>
        <Text style={styles.time}>{activeAlertAlarm.horario}</Text>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleConfirm}
          style={styles.confirmBtn}
        >
          <Text style={styles.confirmText}>Tomado / Confirmar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSnooze}
          style={styles.snoozeBtn}
        >
          <Text style={styles.snoozeText}>Adiar (10 min)</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#17181A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 18,
    marginBottom: 20,
  },
  iconBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#C97A12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
  },
  remedy: {
    color: '#B7B6B2',
    fontSize: 19,
    marginTop: 8,
  },
  time: {
    color: '#7C7B77',
    fontSize: 15,
    marginTop: 4,
    marginBottom: 48,
  },
  confirmBtn: {
    width: '100%',
    height: 58,
    borderRadius: 14,
    backgroundColor: '#1F9D55',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  snoozeBtn: {
    width: '100%',
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#34363A',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  snoozeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
