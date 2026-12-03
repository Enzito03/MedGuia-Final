import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Palette } from '../tema/paleta';
import { Alarme, RegistroDose, StatusCardMedicamento } from '../tipos/modelos';

interface MedCardProps {
  pal: Palette;
  alarme: Alarme;
  registros: RegistroDose[];
  onConfirm: (alarme: Alarme) => void;
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function hexWithAlpha(hex: string, alphaHex: string): string {
  if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    return `${hex}${alphaHex}`;
  }
  return hex;
}

export function MedCard({ pal, alarme, registros, onConfirm }: MedCardProps) {
  const alarmColor = alarme.cor || pal.accentPat;

  // Considera registros do dia atual
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const reg = registros.find(
    (r) => r.alarmeId === alarme.id && r.timestamp >= startOfDay.getTime()
  );

  const currentTimeStr = getCurrentTimeHHMM();

  const status: StatusCardMedicamento = reg
    ? reg.status
    : alarme.horario <= currentTimeStr
    ? 'agora'
    : 'pendente';

  if (status === 'tomado') {
    return (
      <View
        style={[
          styles.card,
          {
            opacity: 0.55,
            backgroundColor: pal.surface,
            borderColor: alarmColor,
            borderWidth: 1,
          },
        ]}
      >
        {alarme.fotoUri && (
          <Image source={{ uri: alarme.fotoUri }} style={styles.photo} />
        )}
        <Text style={styles.emoji}>{alarme.icone}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.timeText, { color: pal.text }]}>{alarme.horario}</Text>
          <Text style={[styles.nameText, { color: pal.textMuted }]}>
            {alarme.nomeRemedio}
          </Text>
        </View>
        <Text style={[styles.badgeText, { color: pal.success }]}>✓ Tomado</Text>
      </View>
    );
  }

  if (status === 'perdido') {
    return (
      <View
        style={[
          styles.card,
          {
            opacity: 0.75,
            backgroundColor: pal.warningBg,
            borderColor: pal.danger,
            borderWidth: 1,
          },
        ]}
      >
        {alarme.fotoUri && (
          <Image source={{ uri: alarme.fotoUri }} style={styles.photo} />
        )}
        <Text style={styles.emoji}>{alarme.icone}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.timeText, { color: pal.text }]}>{alarme.horario}</Text>
          <Text style={[styles.nameText, { color: pal.textMuted }]}>
            {alarme.nomeRemedio}
          </Text>
        </View>
        <Text style={[styles.badgeText, { color: pal.danger }]}>✕ Perdido</Text>
      </View>
    );
  }

  if (status === 'agora') {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onConfirm(alarme)}
        style={[
          styles.card,
          {
            backgroundColor: hexWithAlpha(alarmColor, '26'),
            borderColor: alarmColor,
            borderWidth: 2,
          },
        ]}
      >
        {alarme.fotoUri && (
          <Image source={{ uri: alarme.fotoUri }} style={styles.photo} />
        )}
        <Text style={styles.emoji}>{alarme.icone}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.timeText, { color: pal.text }]}>{alarme.horario}</Text>
          <Text style={[styles.nameText, { color: pal.textMuted }]}>
            {alarme.nomeRemedio}
          </Text>
          <Text style={[styles.nowLabel, { color: alarmColor }]}>
            AGORA — toque para confirmar
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  // Status: pendente
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: pal.surface,
          borderColor: hexWithAlpha(alarmColor, '80'),
          borderWidth: 1,
        },
      ]}
    >
      {alarme.fotoUri && (
        <Image source={{ uri: alarme.fotoUri }} style={styles.photo} />
      )}
      <Text style={styles.emoji}>{alarme.icone}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.timeText, { color: pal.textMuted }]}>
          {alarme.horario}
        </Text>
        <Text style={[styles.nameText, { color: pal.textMuted }]}>
          {alarme.nomeRemedio}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 14,
  },
  photo: {
    width: 42,
    height: 42,
    borderRadius: 8,
    marginRight: 10,
  },
  emoji: {
    fontSize: 26,
    marginRight: 12,
  },
  timeText: {
    fontWeight: '700',
    fontSize: 15,
  },
  nameText: {
    fontSize: 12,
    marginTop: 1,
  },
  nowLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
