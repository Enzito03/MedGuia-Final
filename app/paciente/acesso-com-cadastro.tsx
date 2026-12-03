import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { FormInput, HeaderRow, IconCircle } from '../../src/componentes/InterfaceComum';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';

export default function PatientLoginFormScreen() {
  const { pal, setLoggedInUser } = useApp();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [senhaError, setSenhaError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    const eErr = email.trim().length === 0;
    const sErr = senha.length === 0;
    setEmailError(eErr);
    setSenhaError(sErr);

    if (!eErr && !sErr) {
      const user = await MedGuiaRepository.loginUsuario(email.trim(), senha);
      if (user && user.tipo === 'paciente') {
        try {
          await setLoggedInUser(user);
          router.replace('/paciente/inicio');
        } catch (error) {
          console.error('Não foi possível iniciar a sessão do paciente.', error);
          setErrorMessage('Não foi possível iniciar a sessão. Tente novamente.');
        }
      } else {
        setErrorMessage('E-mail ou senha incorretos');
      }
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <HeaderRow pal={pal} title="MedGuia" onBack={() => router.back()} />
        <IconCircle bg={pal.accentPatBg} emoji="👤" />
        <Text style={[styles.title, { color: pal.text }]}>Acesso do paciente</Text>

        <FormInput
          pal={pal}
          label="✉️ E-mail"
          value={email}
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={(txt) => {
            setEmail(txt);
            setEmailError(false);
            setErrorMessage(null);
          }}
          error={emailError}
        />

        <FormInput
          pal={pal}
          label="🔒 Senha"
          value={senha}
          secureTextEntry
          onChangeText={(txt) => {
            setSenha(txt);
            setSenhaError(false);
            setErrorMessage(null);
          }}
          error={senhaError}
        />

        {errorMessage && (
          <Text style={[styles.errorMsg, { color: pal.danger }]}>{errorMessage}</Text>
        )}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleLogin}
          style={[styles.primaryBtn, { backgroundColor: pal.accentPat }]}
        >
          <Text style={styles.primaryBtnText}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/paciente/cadastro')}
          style={[styles.secondaryBtn, { borderColor: pal.border }]}
        >
          <Text style={[styles.secondaryBtnText, { color: pal.text }]}>
            Ainda não tenho cadastro
          </Text>
        </TouchableOpacity>

        <View style={[styles.infoBanner, { backgroundColor: pal.surface2 }]}>
          <Text style={{ fontSize: 11, color: pal.textMuted }}>
            ℹ️ Importante: seu cadastro no MedGuia é criado e liberado
            diretamente pelo médico responsável, durante a sua consulta física.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, paddingBottom: 30 },
  title: {
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  errorMsg: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 6,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryBtn: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryBtnText: {
    fontWeight: '600',
    fontSize: 15,
  },
  infoBanner: {
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },
});
