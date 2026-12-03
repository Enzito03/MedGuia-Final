import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/contexto/ContextoAplicacao';
import { FormInput, HeaderRow, IconCircle } from '../../src/componentes/InterfaceComum';
import { MedGuiaRepository } from '../../src/banco-dados/RepositorioMedGuia';
import { Usuario } from '../../src/tipos/modelos';

export default function PatientSignupScreen() {
  const { pal, setLoggedInUser, refreshFirstPatient } = useApp();
  const router = useRouter();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [vincular, setVincular] = useState(true);
  const [crm, setCrm] = useState('');

  const [errors, setErrors] = useState({
    nome: false,
    email: false,
    senha: false,
    confirmar: false,
    crm: false,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignup = async () => {
    const nextErrors = {
      nome: nome.trim().length === 0,
      email: email.trim().length === 0,
      senha: senha.length === 0,
      confirmar: confirmar.length === 0,
      crm: vincular && crm.trim().length === 0,
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    if (senha !== confirmar) {
      setErrorMessage('As senhas não coincidem');
      return;
    }

    const doctor =
      vincular && crm.trim().length > 0
        ? await MedGuiaRepository.getMedicoByCrm(crm.trim())
        : null;

    const newPatient: Omit<Usuario, 'id'> = {
      nome: nome.trim(),
      email: email.trim(),
      senha,
      tipo: 'paciente',
      crm: null,
      especialidade: null,
      medicoVinculadoId: doctor ? doctor.id : null,
      vinculoStatus: doctor ? 'pendente' : 'nenhum',
    };

    const id = await MedGuiaRepository.insertUsuario(newPatient);
    const savedUser: Usuario = { ...newPatient, id };
    try {
      await setLoggedInUser(savedUser);
    } catch (error) {
      console.error('Não foi possível iniciar a sessão do paciente.', error);
      setErrorMessage('A conta foi criada, mas não foi possível iniciar a sessão.');
      return;
    }
    await refreshFirstPatient();
    router.replace('/paciente/inicio');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: pal.bg }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <HeaderRow pal={pal} onBack={() => router.back()} />
        <IconCircle bg={pal.accentPatBg} emoji="👤" />
        <Text style={[styles.title, { color: pal.text }]}>
          Criar conta de paciente
        </Text>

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

        <View style={[styles.linkBox, { backgroundColor: pal.surface2 }]}>
          <View style={styles.linkRow}>
            <Text style={{ flex: 1, fontWeight: '600', color: pal.text }}>
              Vincular a um médico
            </Text>
            <Switch
              value={vincular}
              onValueChange={setVincular}
              trackColor={{ false: pal.border, true: pal.accentPat }}
            />
          </View>
          <Text style={{ fontSize: 12, color: pal.textMuted, marginTop: 4 }}>
            Opcional. Sem vínculo, você mesmo configura seus remédios e alarmes.
          </Text>

          {vincular && (
            <View style={{ marginTop: 10 }}>
              <FormInput
                pal={pal}
                label="CRM do médico"
                value={crm}
                onChangeText={(v) => {
                  setCrm(v);
                  setErrors((e) => ({ ...e, crm: false }));
                }}
                error={errors.crm}
              />
            </View>
          )}
        </View>

        {errorMessage && (
          <Text style={[styles.errorMsg, { color: pal.danger }]}>{errorMessage}</Text>
        )}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSignup}
          style={[styles.primaryBtn, { backgroundColor: pal.accentPat }]}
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
  linkBox: {
    borderRadius: 14,
    padding: 12,
    marginTop: 6,
    marginBottom: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    marginTop: 6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
