import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Palette } from '../tema/paleta';

interface NavItemProps {
  pal: Palette;
  emoji: string;
  label: string;
  active: boolean;
  activeColor: string;
  onPress: () => void;
}

function NavItem({ pal, emoji, label, active, activeColor, onPress }: NavItemProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.navItem} activeOpacity={0.7}>
      <Text style={{ fontSize: 18 }}>{emoji}</Text>
      <Text
        style={{
          fontSize: 10,
          marginTop: 2,
          fontWeight: active ? '700' : '400',
          color: active ? activeColor : pal.textMuted,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function BottomNavDoctor({
  pal,
  active,
}: {
  pal: Palette;
  active: 'inicio' | 'pacientes' | 'historico' | 'perfil';
}) {
  const router = useRouter();
  return (
    <View style={[styles.container, { borderTopColor: pal.border, backgroundColor: pal.bg }]}>
      <NavItem
        pal={pal}
        emoji="🏠"
        label="Início"
        active={active === 'inicio'}
        activeColor={pal.accentDoc}
        onPress={() => router.replace('/medico/inicio')}
      />
      <NavItem
        pal={pal}
        emoji="👥"
        label="Pacientes"
        active={active === 'pacientes'}
        activeColor={pal.accentDoc}
        onPress={() => router.replace('/medico/pacientes')}
      />
      <NavItem
        pal={pal}
        emoji="🕘"
        label="Histórico"
        active={active === 'historico'}
        activeColor={pal.accentDoc}
        onPress={() => router.replace('/medico/historico')}
      />
      <NavItem
        pal={pal}
        emoji="👤"
        label="Perfil"
        active={active === 'perfil'}
        activeColor={pal.accentDoc}
        onPress={() => router.replace('/medico/perfil')}
      />
    </View>
  );
}

export function BottomNavPatient({
  pal,
  active,
}: {
  pal: Palette;
  active: 'remedios' | 'alarmes' | 'perfil';
}) {
  const router = useRouter();
  return (
    <View style={[styles.container, { borderTopColor: pal.border, backgroundColor: pal.bg }]}>
      <NavItem
        pal={pal}
        emoji="💊"
        label="Remédios"
        active={active === 'remedios'}
        activeColor={pal.accentPat}
        onPress={() => router.replace('/paciente/inicio')}
      />
      <NavItem
        pal={pal}
        emoji="⏰"
        label="Alarmes"
        active={active === 'alarmes'}
        activeColor={pal.accentPat}
        onPress={() => router.replace('/paciente/alarmes')}
      />
      <NavItem
        pal={pal}
        emoji="👤"
        label="Perfil"
        active={active === 'perfil'}
        activeColor={pal.accentPat}
        onPress={() => router.replace('/paciente/perfil')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingVertical: 10,
  },
  navItem: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
});
