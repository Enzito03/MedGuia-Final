import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow, IconCircle } from '../../src/componentes/InterfaceComum';

export default function PatientLoginEmptyScreen() {
  const { pal } = useApp();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow pal={pal} onBack={() => router.back()} />
        <IconCircle bg={pal.accentPatBg} emoji="👤" />
        <Text style={[styles.title, { color: pal.text }]}>Acesso do paciente</Text>

        <View style={styles.plusWrapper}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push('/paciente/acesso-com-cadastro')}
            style={[styles.plusCircle, { borderColor: pal.textMuted }]}
          >
            <Text style={{ fontSize: 44, color: pal.textMuted }}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 18 },
  title: {
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
  },
  plusWrapper: {
    alignItems: 'center',
    marginTop: 36,
  },
  plusCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
