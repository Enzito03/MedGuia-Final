import React from 'react';
import { Alert, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { HeaderRow } from '../../src/componentes/InterfaceComum';
import { BottomNavDoctor } from '../../src/componentes/NavegacaoInferior';

export default function DoctorProfileScreen() {
  const { pal, loggedInUser, logout } = useApp();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (error) {
      console.error('Não foi possível encerrar a sessão do médico.', error);
      Alert.alert('Falha ao sair', 'Não foi possível encerrar a sessão. Tente novamente.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <View style={styles.container}>
        <HeaderRow
          pal={pal}
          title="Perfil"
          onBack={() => router.replace('/medico/inicio')}
        />
        <View style={styles.center}>
          <Text style={{ fontSize: 38 }}>👤</Text>
          {loggedInUser && (
            <>
              <Text style={{ color: pal.text, fontWeight: '700', fontSize: 16, marginTop: 8 }}>
                {loggedInUser.nome}
              </Text>
              <Text style={{ color: pal.textMuted, marginTop: 6 }}>
                {loggedInUser.email}
              </Text>
              {loggedInUser.crm && (
                <Text style={{ color: pal.textMuted, marginTop: 4 }}>
                  CRM: {loggedInUser.crm}
                </Text>
              )}
              {loggedInUser.especialidade && (
                <Text style={{ color: pal.textMuted, marginTop: 4 }}>
                  {loggedInUser.especialidade}
                </Text>
              )}
            </>
          )}
          <TouchableOpacity
            onPress={handleLogout}
            style={[styles.logoutBtn, { borderColor: pal.border }]}
          >
            <Text style={{ color: pal.text, fontWeight: '600' }}>Sair</Text>
          </TouchableOpacity>
        </View>
        <BottomNavDoctor pal={pal} active="perfil" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoutBtn: {
    marginTop: 16,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 28,
    paddingVertical: 10,
  },
});
