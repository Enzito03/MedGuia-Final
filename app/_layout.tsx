import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { AppProvider, useApp } from '../src/contexto/ContextoAplicacao';
import { AlarmAlertModal } from '../src/componentes/ModalAlertaAlarme';
import { NarradorGlobal } from '../src/componentes/NarradorGlobal';
import { AlarmService } from '../src/servicos/ServicoAlarme';

function RootNavigator() {
  const { isDark, pal, setActiveAlertAlarm, refreshPatientData } = useApp();

  useEffect(() => {
    // Dispara tela de alerta em tela cheia quando a notificação chega com o app aberto
    const receivedSub = Notifications.addNotificationReceivedListener(async (notification) => {
      const data = notification.request.content.data as any;
      if (data && !data.isPreWarning && data.alarmId) {
        if (data.retryCount >= 3 && data.usuarioId) {
          await AlarmService.markDoseMissed(Number(data.usuarioId), Number(data.alarmId));
          await refreshPatientData();
        } else {
          setActiveAlertAlarm({
            id: Number(data.alarmId),
            usuarioId: Number(data.usuarioId),
            horario: '',
            nomeRemedio: String(data.remedyName || 'Remédio'),
            icone: String(data.remedyIcon || '💊'),
            cor: String(data.remedyColor || '#1E88E5'),
            fotoUri: data.remedyPhoto ? String(data.remedyPhoto) : null,
            ativo: true,
          });
        }
      }
    });

    // Abre tela de alerta quando o usuário toca na notificação na barra do sistema
    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      if (data && !data.isPreWarning && data.alarmId) {
        setActiveAlertAlarm({
          id: Number(data.alarmId),
          usuarioId: Number(data.usuarioId),
          horario: '',
          nomeRemedio: String(data.remedyName || 'Remédio'),
          icone: String(data.remedyIcon || '💊'),
          cor: String(data.remedyColor || '#1E88E5'),
          fotoUri: data.remedyPhoto ? String(data.remedyPhoto) : null,
          ativo: true,
        });
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [setActiveAlertAlarm, refreshPatientData]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: pal.bg },
        }}
      />
      <NarradorGlobal />
      <AlarmAlertModal />
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}
