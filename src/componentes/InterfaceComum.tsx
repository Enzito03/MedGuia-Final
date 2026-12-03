import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { Palette } from '../tema/paleta';

interface HeaderRowProps {
  pal: Palette;
  title?: string;
  onBack?: () => void;
}

export function HeaderRow({ pal, title, onBack }: HeaderRowProps) {
  return (
    <View style={styles.headerRow}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={10}>
          <Text style={[styles.backText, { color: pal.textSecondary }]}>←</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.headerSpacer} />
      )}
      {title ? (
        <Text style={[styles.headerTitle, { color: pal.text }]} numberOfLines={1}>
          {title}
        </Text>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      <View style={styles.headerSpacer} />
    </View>
  );
}

export function IconCircle({ bg, emoji }: { bg: string; emoji: string }) {
  return (
    <View style={styles.iconCircleWrapper}>
      <View style={[styles.iconCircle, { backgroundColor: bg }]}>
        <Text style={{ fontSize: 24 }}>{emoji}</Text>
      </View>
    </View>
  );
}

interface OptionRowProps {
  pal: Palette;
  emoji: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}

export function OptionRow({ pal, emoji, iconBg, title, subtitle, onPress }: OptionRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        styles.optionRow,
        { backgroundColor: pal.surface, borderColor: pal.border },
      ]}
    >
      <View style={[styles.optionIconBox, { backgroundColor: iconBg }]}>
        <Text style={{ fontSize: 20 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={[styles.optionTitle, { color: pal.text }]}>{title}</Text>
        <Text style={[styles.optionSubtitle, { color: pal.textMuted }]}>{subtitle}</Text>
      </View>
      <Text style={{ color: pal.textMuted, fontSize: 18 }}>›</Text>
    </TouchableOpacity>
  );
}

interface FormInputProps extends TextInputProps {
  pal: Palette;
  label: string;
  error?: boolean;
  errorText?: string;
}

export function FormInput({
  pal,
  label,
  error = false,
  errorText = 'Campo obrigatório',
  ...props
}: FormInputProps) {
  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.inputLabel, { color: error ? pal.danger : pal.textSecondary }]}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={pal.textMuted}
        style={[
          styles.textInput,
          {
            backgroundColor: pal.surface,
            color: pal.text,
            borderColor: error ? pal.danger : pal.border,
          },
        ]}
        {...props}
      />
      {error && (
        <Text style={[styles.errorHelper, { color: pal.danger }]}>{errorText}</Text>
      )}
    </View>
  );
}

export function StatCard({
  pal,
  label,
  value,
}: {
  pal: Palette;
  label: string;
  value: string;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: pal.surface2 }]}>
      <Text style={{ fontSize: 11, color: pal.textMuted }}>{label}</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: pal.text, marginTop: 2 }}>
        {value}
      </Text>
    </View>
  );
}

export function ActivityRow({
  pal,
  dotColor,
  text,
  danger = false,
  onPress,
}: {
  pal: Palette;
  dotColor: string;
  text: string;
  danger?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      disabled={!onPress}
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.activityRow, { backgroundColor: pal.surface }]}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text
        style={{
          flex: 1,
          fontSize: 13,
          color: danger ? pal.danger : pal.text,
          marginLeft: 8,
        }}
      >
        {text}
      </Text>
      <Text style={{ color: pal.textMuted }}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    marginBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backText: {
    fontSize: 22,
    fontWeight: '600',
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    flex: 1,
    fontWeight: '600',
    fontSize: 15,
    textAlign: 'center',
  },
  iconCircleWrapper: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 4,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  optionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTitle: {
    fontWeight: '600',
    fontSize: 14,
  },
  optionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  inputContainer: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  errorHelper: {
    fontSize: 11,
    marginTop: 3,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
