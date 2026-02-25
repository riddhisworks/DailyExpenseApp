import { Platform, useWindowDimensions } from 'react-native';

export const COMPACT_ANDROID_HEIGHT = 760;

export function useCompactLayout() {
  const { height, width } = useWindowDimensions();
  const isCompactAndroid = Platform.OS === 'android' && height < COMPACT_ANDROID_HEIGHT;

  const pick = <T>(regular: T, compact: T): T => {
    return isCompactAndroid ? compact : regular;
  };

  return {
    isCompactAndroid,
    height,
    width,
    pick,
  };
}
