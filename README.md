# MedGuia

Aplicativo mobile para apoiar pacientes na organização dos medicamentos e no acompanhamento de doses. O MedGuia também oferece recursos para que médicos acompanhem pacientes vinculados e seus registros de adesão.

> Projeto acadêmico do Grupo 27.

## Equipe

- Enzo Silvestre
- Gabriel Silva Neto
- Nathan Constantino
- Lucas Rodrigues

## Funcionalidades

### Paciente

- Criar uma conta ou acessar o fluxo de uso sem cadastro.
- Cadastrar medicamentos com horário, ícone, cor e, opcionalmente, uma foto.
- Receber notificações de lembrete: aviso prévio, alarme no horário e reforços.
- Confirmar uma dose como tomada ou registrá-la como perdida.
- Consultar os alarmes e o histórico de doses.
- Opcionalmente solicitar vínculo com um médico usando o CRM.

### Médico

- Criar uma conta e acessar a área profissional.
- Analisar solicitações de vínculo de pacientes e aceitá-las ou recusá-las.
- Consultar pacientes vinculados e configurar alarmes para eles.
- Acompanhar registros de doses e o histórico recente de adesão.

### Acessibilidade e aparência

- Alternar entre tema claro e escuro.
- Usar a narração em voz alta do conteúdo das telas.

## Tecnologias

- React Native e Expo SDK 58
- TypeScript
- Expo Router para navegação
- Expo SQLite para persistência local
- Expo Notifications para lembretes
- Expo Speech e Expo Image Picker para narração e seleção de fotos

## Requisitos

- Node.js e npm
- Expo Go em um dispositivo Android para executar pelo Expo
- Android Studio com Android SDK, se for criar uma build nativa ou usar um emulador Android

## Instalação e execução

Execute os comandos na raiz do repositório, onde está o `package.json`:

```powershell
npm.cmd install
npx.cmd expo start -c
```

O Expo exibirá um QR code para abrir o app em um dispositivo compatível. Para iniciar diretamente no Android, use:

```powershell
npx.cmd expo start --android
```

Para criar e executar uma build Android de desenvolvimento, com acesso aos recursos nativos:

```powershell
npx.cmd expo run:android
```

O Android pode solicitar permissões para notificações e alarmes. Conceda as permissões necessárias nas configurações do dispositivo para testar os lembretes. O comportamento de notificações e alarmes pode variar conforme a versão do Android e as configurações de bateria do aparelho.

## Testes e verificação

Verifique os tipos TypeScript:

```powershell
npm.cmd run typecheck
```

Execute os testes automatizados:

```powershell
npm.cmd test
```

## Estrutura do projeto

```text
app/
  medico/              Telas e fluxos do médico
  paciente/            Telas e fluxos do paciente
src/
  banco-dados/         Inicialização do SQLite e repositório de dados
  componentes/         Componentes reutilizáveis da interface
  contexto/            Estado compartilhado da aplicação
  servicos/            Lógica de alarmes e cálculo de adesão
  tema/                Paletas e opções visuais
  tipos/               Modelos e tipos TypeScript
tests/                 Testes automatizados
```

## Dados e limitações

Os dados são salvos em um banco SQLite no próprio dispositivo. O aplicativo não sincroniza contas, medicamentos ou registros entre aparelhos; cada instalação mantém seus próprios dados locais.

Este é um projeto acadêmico e demonstrativo, não um dispositivo médico. Ele não substitui orientação profissional, diagnóstico ou tratamento. Não o utilize como único meio para controlar medicamentos ou armazenar dados clínicos reais.

## Uso no navegador

O projeto também inclui execução web (`npm.cmd run web`). O uso do SQLite no navegador pode exigir configuração de isolamento de origem e cabeçalhos específicos no servidor; a experiência principal do projeto é voltada a dispositivos móveis.
