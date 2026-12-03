# MedGuia — React Native (Expo + TypeScript)

Porte completo do aplicativo Android **MedGuia** (originalmente em Kotlin + Jetpack Compose + Room) para **React Native (Expo SDK 58 + TypeScript + Expo SQLite)**.

## Como executar

1. Extraia o arquivo `.zip` e acesse a pasta:
   ```bash
   cd medguia-rn
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento:
   ```bash
   npx expo start
   ```
   *(Para testar alarmes e notificações nativas no Android sem limitações do Expo Go, recomenda-se gerar o Development Build com `npx expo run:android`).*

   *(Para usar o SQLite no navegador, o servidor web de produção também deve enviar os cabeçalhos `Cross-Origin-Embedder-Policy: credentialless` e `Cross-Origin-Opener-Policy: same-origin`.)*

## Estrutura do Projeto

- `app/` — Rotas baseadas em arquivos (Expo Router):
  - `index.tsx` — Seleção de perfil (`Quem está entrando?`) e alternância de tema claro/escuro.
  - `medico/` — Fluxo do médico (`acesso`, `cadastro`, `inicio`, `pacientes`, `detalhe-paciente`, `historico`, `perfil`).
  - `paciente/` — Fluxo do paciente (`acesso-sem-cadastro`, `acesso-rapido`, `acesso-com-cadastro`, `cadastro`, `inicio`, `alarmes`, `perfil`).
- `src/banco-dados/` — Persistência local com `expo-sqlite` (`base-dados.ts` e `RepositorioMedGuia.ts`), espelhando as tabelas `usuarios`, `alarmes` e `registro_doses`.
- `src/servicos/ServicoAlarme.ts` — Agendamento de pré-aviso (10 min antes), alarme principal, até 3 reforços a cada 5 min, soneca de 10 min e registro de doses tomadas/perdidas.
- `src/componentes/` — Componentes reutilizáveis (`CartaoMedicamento`, `ModalFormularioAlarme`, `ModalAlertaAlarme`, `NavegacaoInferior`, `InterfaceComum`).
- `src/tema/paleta.ts` — Paletas `LightPalette` e `DarkPalette`, além das 8 cores e 8 ícones de medicamentos.
