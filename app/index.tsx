import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../src/contexto/ContextoAplicacao';
import { OptionRow } from '../src/componentes/InterfaceComum';

export default function ProfileScreen() {
  const { pal, toggleTheme, refreshFirstPatient, loggedInUser, sessionReady } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (sessionReady && loggedInUser?.tipo === 'medico') {
      router.replace('/medico/inicio');
    }
  }, [loggedInUser, router, sessionReady]);

  if (!sessionReady) {
    return (
      <SafeAreaView style={[styles.safe, styles.loading, { backgroundColor: pal.bg }]}>
        <ActivityIndicator color={pal.accentDoc} />
      </SafeAreaView>
    );
  }

  const handlePatientPress = async () => {
    const existingPatient = await refreshFirstPatient();
    if (existingPatient) {
      router.push('/paciente/acesso-rapido');
    } else {
      router.push('/paciente/acesso-sem-cadastro');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.brand, { color: pal.textMuted }]}>MEDGUIA</Text>

        <Text style={[styles.title, { color: pal.text }]}>Quem está entrando?</Text>
        <Text style={[styles.subtitle, { color: pal.textSecondary }]}>
          Selecione uma das opções abaixo para acessar o aplicativo.
        </Text>

        <View style={styles.optionsGap}>
          <OptionRow
            pal={pal}
            emoji="🩺"
            iconBg={pal.accentDocBg}
            title="Sou médico"
            subtitle="Acesso para profissionais"
            onPress={() => router.push('/medico/acesso')}
          />

          <OptionRow
            pal={pal}
            emoji="👤"
            iconBg={pal.accentPatBg}
            title="Sou paciente"
            subtitle="Acesso para remédios e alarmes"
            onPress={handlePatientPress}
          />

          <OptionRow
            pal={pal}
            emoji="🌙"
            iconBg={pal.surface2}
            title="Tema escuro"
            subtitle="Alternar entre claro e escuro"
            onPress={toggleTheme}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loading: { justifyContent: 'center', alignItems: 'center' },
  container: { padding: 18 },
  brand: {
    fontSize: 13,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 18,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
  },
  optionsGap: {
    gap: 12,
  },
});
