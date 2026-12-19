import { useIsFocused } from 'expo-router';
import type { ComponentProps } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tela } from './Tela';

/**
 * As abas usam um fundo transparente compartilhado. No navegador, onde o
 * navegador de abas mantém as telas montadas, esconde as abas sem foco
 * também da árvore de acessibilidade, preservando seu estado React.
 */
export function TelaAba(props: ComponentProps<typeof Tela>) {
  const focada = useIsFocused();
  if (Platform.OS !== 'web') return <Tela {...props} />;
  return (
    <View
      style={[styles.flex, !focada && styles.oculta]}
      importantForAccessibility={focada ? 'auto' : 'no-hide-descendants'}
      accessibilityElementsHidden={!focada}
    >
      <Tela {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  oculta: { display: 'none' },
});
