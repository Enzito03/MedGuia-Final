import * as Notifications from 'expo-notifications';
import { Alarme } from '../tipos/modelos';
import { MedGuiaRepository } from '../banco-dados/RepositorioMedGuia';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
  }),
});

export class AlarmService {
  static async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  }

  /**
   * Agenda o pré-aviso (10 min antes), o alarme principal diário
   * e até 3 reforços espaçados de 5 em 5 minutos (equivalente ao AlarmReceiver.kt)
   */
  static async scheduleAlarm(alarm: Alarme): Promise<void> {
    const notificationsAllowed = await this.requestPermissions();
    if (!notificationsAllowed) {
      throw new Error(
        'Ative as notificações para que o lembrete deste medicamento possa ser agendado.'
      );
    }

    await this.cancelAlarmSchedules(alarm.id);

    const parts = alarm.horario.split(':');
    if (parts.length !== 2) return;

    const hour = parseInt(parts[0], 10);
    const minute = parseInt(parts[1], 10);
    if (isNaN(hour) || isNaN(minute)) return;

    const now = new Date();
    const target = new Date();
    target.setHours(hour, minute, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target.setDate(target.getDate() + 1);
    }

    const basePayload = {
      alarmId: alarm.id,
      usuarioId: alarm.usuarioId,
      remedyName: alarm.nomeRemedio,
      remedyIcon: alarm.icone,
      remedyColor: alarm.cor,
      remedyPhoto: alarm.fotoUri,
    };

    // 1. Pré-aviso 10 minutos antes (se ainda não passou)
    const preTime = new Date(target.getTime() - 10 * 60 * 1000);
    if (preTime.getTime() > now.getTime()) {
      await Notifications.scheduleNotificationAsync({
        identifier: `alarm_${alarm.id}_pre`,
        content: {
          title: 'Aviso de Medicamento',
          body: `Hora de tomar ${alarm.nomeRemedio} em 10 minutos!`,
          sound: 'default',
          data: { ...basePayload, isPreWarning: true, retryCount: 0 },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: preTime,
        },
      });
    }

    // 2. Alarme Principal (0 min) + 3 Reforços a cada 5 min (5, 10, 15 min)
    for (let retry = 0; retry <= 3; retry++) {
      const triggerDate = new Date(target.getTime() + retry * 5 * 60 * 1000);
      await Notifications.scheduleNotificationAsync({
        identifier: `alarm_${alarm.id}_retry_${retry}`,
        content: {
          title: retry === 0 ? 'Hora do Remédio!' : `Reforço (${retry}/3): Hora do Remédio!`,
          body: `Chegou a hora de tomar ${alarm.nomeRemedio}.`,
          sound: 'default',
          sticky: true,
          data: { ...basePayload, isPreWarning: false, retryCount: retry },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
    }
  }

  /**
   * Confirma a dose tomada, cancela reforços pendentes hoje e reprograma para amanhã
   */
  static async confirmDose(alarm: Alarme): Promise<void> {
    await MedGuiaRepository.insertRegistroDose({
      usuarioId: alarm.usuarioId,
      alarmeId: alarm.id,
      status: 'tomado',
    });

    await this.cancelAlarmSchedules(alarm.id);

    // Reprograma automaticamente para o dia seguinte
    const parts = alarm.horario.split(':');
    if (parts.length === 2) {
      const hour = parseInt(parts[0], 10);
      const minute = parseInt(parts[1], 10);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(hour, minute, 0, 0);

      await this.scheduleAlarmForDate(alarm, tomorrow);
    }
  }

  /**
   * Adia o alarme por 10 minutos (equivalente ao botão "Adiar (10 min)" da AlarmAlertActivity)
   */
  static async snoozeAlarm(alarm: Alarme, minutes = 10): Promise<void> {
    await this.cancelAlarmSchedules(alarm.id);
    const snoozeDate = new Date(Date.now() + minutes * 60 * 1000);
    await this.scheduleAlarmForDate(alarm, snoozeDate);
  }

  /**
   * Registra dose como perdida após esgotar tentativas sem confirmação
   */
  static async markDoseMissed(usuarioId: number, alarmId: number): Promise<void> {
    await MedGuiaRepository.insertRegistroDose({
      usuarioId,
      alarmeId: alarmId,
      status: 'perdido',
    });
    await this.cancelAlarmSchedules(alarmId);
  }

  private static async scheduleAlarmForDate(alarm: Alarme, target: Date): Promise<void> {
    const basePayload = {
      alarmId: alarm.id,
      usuarioId: alarm.usuarioId,
      remedyName: alarm.nomeRemedio,
      remedyIcon: alarm.icone,
      remedyColor: alarm.cor,
      remedyPhoto: alarm.fotoUri,
    };

    for (let retry = 0; retry <= 3; retry++) {
      const triggerDate = new Date(target.getTime() + retry * 5 * 60 * 1000);
      await Notifications.scheduleNotificationAsync({
        identifier: `alarm_${alarm.id}_retry_${retry}`,
        content: {
          title: retry === 0 ? 'Hora do Remédio!' : `Reforço (${retry}/3): Hora do Remédio!`,
          body: `Chegou a hora de tomar ${alarm.nomeRemedio}.`,
          sound: 'default',
          sticky: true,
          data: { ...basePayload, isPreWarning: false, retryCount: retry },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
    }
  }

  static async cancelAlarmSchedules(alarmId: number): Promise<void> {
    const ids = [
      `alarm_${alarmId}_pre`,
      `alarm_${alarmId}_retry_0`,
      `alarm_${alarmId}_retry_1`,
      `alarm_${alarmId}_retry_2`,
      `alarm_${alarmId}_retry_3`,
    ];
    for (const id of ids) {
      try {
        await Notifications.cancelScheduledNotificationAsync(id);
        await Notifications.dismissNotificationAsync(id);
      } catch {
        // Ignora caso não exista
      }
    }
  }
}
