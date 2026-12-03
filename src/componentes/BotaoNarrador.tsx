import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { Palette } from '../tema/paleta';

interface BotaoNarradorProps {
  pal: Palette;
  texto: string;
  flutuante?: boolean;
}

export function BotaoNarrador({ pal, texto, flutuante = false }: BotaoNarradorProps) {
  const [falando, setFalando] = useState(false);
  const mountedRef = useRef(false);
  const utteranceRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      setFalando(false);
      return () => {
        utteranceRef.current += 1;
        void Speech.stop().catch((error: unknown) => {
          console.error('Não foi possível interromper a narração ao sair da tela.', error);
        });
      };
    }, [])
  );

  const handlePress = async () => {
    if (falando) {
      utteranceRef.current += 1;
      try {
        await Speech.stop();
        if (mountedRef.current) setFalando(false);
      } catch (error) {
        showSpeechError(error);
      }
      return;
    }

    const utteranceId = ++utteranceRef.current;
    setFalando(true);

    try {
      await Speech.stop();
      if (!mountedRef.current || utteranceRef.current !== utteranceId) return;

      Speech.speak(texto, {
        language: 'pt-BR',
        rate: 0.9,
        volume: 1,
        onDone: () => finishUtterance(utteranceId),
        onStopped: () => finishUtterance(utteranceId),
        onError: (error) => showSpeechError(error, utteranceId),
      });
    } catch (error) {
      showSpeechError(error, utteranceId);
    }
  };

  const finishUtterance = (utteranceId: number) => {
    if (mountedRef.current && utteranceRef.current === utteranceId) {
      setFalando(false);
    }
  };

  const showSpeechError = (error: unknown, utteranceId?: number) => {
    if (
      !mountedRef.current ||
      (utteranceId !== undefined && utteranceRef.current !== utteranceId)
    ) {
      return;
    }

    setFalando(false);
    const details = error instanceof Error ? ` ${error.message}` : '';
    Alert.alert('Narrador indisponível', `Não foi possível iniciar a narração.${details}`);
  };

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={falando ? 'Parar narração' : 'Ouvir conteúdo da tela'}
      accessibilityHint={falando ? 'Interrompe a leitura em voz alta' : 'Lê o conteúdo principal em voz alta'}
      onPress={handlePress}
      activeOpacity={0.75}
      style={[
        styles.button,
        { backgroundColor: pal.surface2, borderColor: pal.border },
        flutuante && styles.floatingButton,
      ]}
    >
      <Text accessible={false} style={styles.icon}>{falando ? '⏹️' : '🔊'}</Text>
      <Text style={[styles.label, { color: pal.text }]}>
        {falando ? 'Parar' : 'Ouvir'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 64,
    minHeight: 48,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 12,
    marginVertical: 18,
  },
  floatingButton: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    zIndex: 10,
    elevation: 8,
    marginVertical: 0,
  },
  icon: {
    fontSize: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
