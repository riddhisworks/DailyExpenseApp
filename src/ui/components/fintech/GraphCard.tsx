import React, { ReactNode, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { AppTheme } from '../../theme/theme';

type Props = {
  theme: AppTheme;
  children: ReactNode;
};

export default function GraphCard({ theme, children }: Props) {
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  return (
    <Animated.View style={[styles.card, { opacity: fade, backgroundColor: theme.colors.card, borderRadius: theme.radius.xl }, theme.shadows.subtle]}>
      <View style={styles.inner}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  inner: {
    padding: 20,
  },
});
