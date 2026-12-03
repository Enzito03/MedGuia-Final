import React from 'react';
import { Alert, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow } from '../../src/componentes/InterfaceComum';

export default function PatientLoginQuickScreen() {
  const { pal, firstPatient, setLoggedInUser } = useApp();
  const router = useRouter();

  const patientName = firstPatient?.nome || 'Luiza';

  const handleQuickEnter = async () => {
    if (firstPatient) {
      try {
        await setLoggedInUser(firstPatient);
        router.replace('/paciente/inicio');
      } catch (error) {
        console.error('Não foi possível iniciar a sessão do paciente.', error);
        Alert.alert('Falha ao entrar', 'Não foi possível iniciar a sessão. Tente novamente.');
      }
    } else {
      router.push('/paciente/acesso-com-cadastro');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow pal={pal} onBack={() => router.back()} />
        <Text style={[styles.title, { color: pal.text }]}>Acesso do paciente</Text>

        <View style={styles.avatarWrapper}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleQuickEnter}
            style={[
              styles.avatarCircle,
              {
                backgroundColor: pal.accentPatBg,
                borderColor: pal.accentPat,
              },
            ]}
          >
            <Text style={{ fontSize: 56 }}>👤</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.nameText, { color: pal.text }]}>{patientName}</Text>

        <TouchableOpacity
          onPress={() => router.push('/paciente/acesso-com-cadastro')}
          style={{ marginTop: 24 }}
        >
          <Text style={{ color: pal.textMuted, textAlign: 'center', fontSize: 13 }}>
            Entrar com outra conta
          </Text>
        </TouchableOpacity>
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
  },
  avatarWrapper: {
    alignItems: 'center',
    marginTop: 36,
  },
  avatarCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
  },
});
