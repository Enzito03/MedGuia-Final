import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { ALARM_COLORS, ALARM_ICONS, Palette } from '../tema/paleta';
import { FormInput } from './InterfaceComum';
import { MedGuiaRepository } from '../banco-dados/RepositorioMedGuia';
import { Alarme } from '../tipos/modelos';
import { AlarmService } from '../servicos/ServicoAlarme';

interface AlarmFormModalProps {
  visible: boolean;
  title: string;
  accentColor: string;
  accentBg: string;
  pal: Palette;
  usuarioId: number;
  onClose: () => void;
  onSaved: (alarm: Alarme) => Promise<void>;
}

export function AlarmFormModal({
  visible,
  title,
  accentColor,
  accentBg,
  pal,
  usuarioId,
  onClose,
  onSaved,
}: AlarmFormModalProps) {
  const [remedioNome, setRemedioNome] = useState('');
  const [horario, setHorario] = useState('08:00');
  const [pickerDate, setPickerDate] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [icone, setIcone] = useState<string>('💊');
  const [selectedColor, setSelectedColor] = useState<string>('#1E88E5');
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [nomeError, setNomeError] = useState(false);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resetAndClose = () => {
    setRemedioNome('');
    setHorario('08:00');
    setIcone('💊');
    setSelectedColor('#1E88E5');
    setFotoUri(null);
    setNomeError(false);
    setDuplicateError(null);
    setSaveError(null);
    onClose();
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      setFotoUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    const isBlank = remedioNome.trim().length === 0;
    setNomeError(isBlank);
    if (isBlank) return;

    setSaving(true);
    setSaveError(null);
    let createdAlarmId: number | null = null;

    try {
      const exists = await MedGuiaRepository.checkAlarmExistsByIconAndColor(
        usuarioId,
        icone,
        selectedColor
      );

      if (exists) {
        setDuplicateError(
          'Esta combinação de ícone e cor já está em uso para outro alarme.'
        );
        return;
      }

      const newAlarmData: Omit<Alarme, 'id'> = {
        usuarioId,
        horario,
        nomeRemedio: remedioNome.trim(),
        icone,
        cor: selectedColor,
        fotoUri,
        ativo: true,
      };

      createdAlarmId = await MedGuiaRepository.insertAlarme(newAlarmData);
      await onSaved({ ...newAlarmData, id: createdAlarmId });
      resetAndClose();
    } catch (error) {
      if (createdAlarmId !== null) {
        try {
          await AlarmService.cancelAlarmSchedules(createdAlarmId);
          await MedGuiaRepository.deleteAlarme(createdAlarmId);
        } catch (cleanupError) {
          console.error(
            'Não foi possível reverter o alarme após falha no agendamento.',
            cleanupError
          );
        }
      }

      setSaveError(
        error instanceof Error
          ? error.message
          : 'Não foi possível agendar o lembrete. Tente novamente.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!saving) resetAndClose();
      }}
    >
      <View style={styles.overlay}>
        <View style={[styles.dialog, { backgroundColor: pal.surface, borderColor: pal.border }]}>
          <Text style={[styles.dialogTitle, { color: pal.text }]}>{title}</Text>

          <ScrollView style={{ maxHeight: 430 }} showsVerticalScrollIndicator={false}>
            <FormInput
              pal={pal}
              label="Nome do Remédio"
              placeholder="Ex: Losartana 50mg"
              value={remedioNome}
              onChangeText={(txt) => {
                setRemedioNome(txt);
                setNomeError(false);
              }}
              error={nomeError}
            />

            <TouchableOpacity
              onPress={() => setShowTimePicker(true)}
              style={[styles.outlineBtn, { borderColor: pal.border }]}
            >
              <Text style={{ color: pal.text, fontWeight: '600' }}>
                ⏰ Horário: {horario}
              </Text>
            </TouchableOpacity>

            {showTimePicker && (
              <DateTimePicker
                value={pickerDate}
                mode="time"
                is24Hour={true}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, selected) => {
                  setShowTimePicker(Platform.OS === 'ios');
                  if (selected) {
                    setPickerDate(selected);
                    const hh = String(selected.getHours()).padStart(2, '0');
                    const mm = String(selected.getMinutes()).padStart(2, '0');
                    setHorario(`${hh}:${mm}`);
                  }
                }}
              />
            )}

            <Text style={[styles.sectionLabel, { color: pal.textMuted }]}>
              Escolha o ícone:
            </Text>
            <View style={styles.rowWrap}>
              {ALARM_ICONS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  onPress={() => {
                    setIcone(emoji);
                    setDuplicateError(null);
                  }}
                  style={[
                    styles.iconPill,
                    {
                      backgroundColor: icone === emoji ? accentBg : pal.surface2,
                      borderColor: icone === emoji ? accentColor : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ fontSize: 18 }}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: pal.textMuted }]}>
              Escolha a cor:
            </Text>
            <View style={styles.rowWrap}>
              {ALARM_COLORS.map((hex) => (
                <TouchableOpacity
                  key={hex}
                  onPress={() => {
                    setSelectedColor(hex);
                    setDuplicateError(null);
                  }}
                  style={[
                    styles.colorCircle,
                    {
                      backgroundColor: hex,
                      borderWidth: selectedColor === hex ? 3 : 0,
                      borderColor: pal.text,
                    },
                  ]}
                />
              ))}
            </View>

            <TouchableOpacity
              onPress={handlePickImage}
              style={[styles.outlineBtn, { borderColor: pal.border, marginTop: 12 }]}
            >
              <Text style={{ color: pal.text, fontWeight: '500' }}>
                {fotoUri
                  ? '📸 Foto Adicionada ✓'
                  : '📸 Adicionar Foto da Embalagem (Opcional)'}
              </Text>
            </TouchableOpacity>

            {duplicateError && (
              <Text style={{ color: pal.danger, fontSize: 12, marginTop: 8 }}>
                {duplicateError}
              </Text>
            )}
            {saveError && (
              <Text style={{ color: pal.danger, fontSize: 12, marginTop: 8 }}>
                {saveError}
              </Text>
            )}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={resetAndClose}
              disabled={saving}
              style={styles.cancelBtn}
            >
              <Text style={{ color: pal.textMuted, fontWeight: '600' }}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={[styles.saveBtn, { backgroundColor: accentColor }]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Salvar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 14,
  },
  outlineBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  sectionLabel: {
    fontSize: 13,
    marginTop: 14,
    marginBottom: 8,
  },
  rowWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 18,
    gap: 12,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  saveBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
});
