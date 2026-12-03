import React, { useState } from 'react';
import { Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { FormInput, HeaderRow, IconCircle } from '../../src/componentes/InterfaceComum';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { Usuario } from '../../src/tipos/modelos';

export default function DoctorSignupScreen() {
  const { pal, setLoggedInUser } = useApp();
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [crm, setCrm] = useState('');
  const [esp, setEsp] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');

  const [errors, setErrors] = useState({
    nome: false,
    crm: false,
    esp: false,
    email: false,
    senha: false,
    confirmar: false,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignup = async () => {
    const nextErrors = {
      nome: nome.trim().length === 0,
      crm: crm.trim().length === 0,
      esp: esp.trim().length === 0,
      email: email.trim().length === 0,
      senha: senha.length === 0,
      confirmar: confirmar.length === 0,
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    if (senha !== confirmar) {
      setErrorMessage('As senhas não coincidem');
      return;
    }

    const newDoctor: Omit<Usuario, 'id'> = {
      nome: nome.trim(),
      email: email.trim(),
      senha,
      tipo: 'medico',
      crm: crm.trim(),
      especialidade: esp.trim(),
      medicoVinculadoId: null,
      vinculoStatus: 'nenhum',
    };

    const id = await MedGuiaRepository.insertUsuario(newDoctor);
    try {
      await setLoggedInUser({ ...newDoctor, id });
      router.replace('/medico/inicio');
    } catch (error) {
      console.error('Não foi possível salvar a sessão do médico.', error);
      setErrorMessage('A conta foi criada, mas não foi possível manter o acesso salvo.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <HeaderRow pal={pal} onBack={() => router.back()} />
        <IconCircle bg={pal.accentDocBg} emoji="🩺" />
        <Text style={[styles.title, { color: pal.text }]}>Criar conta de médico</Text>

        <FormInput
          pal={pal}
          label="Nome completo"
          value={nome}
          onChangeText={(v) => {
            setNome(v);
            setErrors((e) => ({ ...e, nome: false }));
          }}
          error={errors.nome}
        />

        <FormInput
          pal={pal}
          label="CRM"
          value={crm}
          onChangeText={(v) => {
            setCrm(v);
            setErrors((e) => ({ ...e, crm: false }));
          }}
          error={errors.crm}
        />

        <FormInput
          pal={pal}
          label="Especialidade"
          value={esp}
          onChangeText={(v) => {
            setEsp(v);
            setErrors((e) => ({ ...e, esp: false }));
          }}
          error={errors.esp}
        />

        <FormInput
          pal={pal}
          label="E-mail"
          value={email}
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={(v) => {
            setEmail(v);
            setErrors((e) => ({ ...e, email: false }));
          }}
          error={errors.email}
        />

        <FormInput
          pal={pal}
          label="Senha"
          value={senha}
          secureTextEntry
          onChangeText={(v) => {
            setSenha(v);
            setErrors((e) => ({ ...e, senha: false }));
            setErrorMessage(null);
          }}
          error={errors.senha}
        />

        <FormInput
          pal={pal}
          label="Confirmar senha"
          value={confirmar}
          secureTextEntry
          onChangeText={(v) => {
            setConfirmar(v);
            setErrors((e) => ({ ...e, confirmar: false }));
            setErrorMessage(null);
          }}
          error={errors.confirmar}
        />

        {errorMessage && (
          <Text style={[styles.errorMsg, { color: pal.danger }]}>{errorMessage}</Text>
        )}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSignup}
          style={[styles.primaryBtn, { backgroundColor: pal.accentDoc }]}
        >
          <Text style={styles.primaryBtnText}>Criar conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, paddingBottom: 32 },
  title: {
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  errorMsg: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
