import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';

interface HeaderSettingsButtonProps {
  navigation: NavigationProp<RootStackParamList>;
}

const HeaderSettingsButton: React.FC<HeaderSettingsButtonProps> = ({ navigation }) => {
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Settings')}
      style={styles.headerIconButton}
      accessibilityLabel="Settings"
    >
      <Text style={styles.headerIconText}>⚙️</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  headerIconButton: { marginLeft: 16 },
  headerIconText: { fontSize: 22, color: '#5FB390', fontFamily: 'SF Pro Display' },
});

export default HeaderSettingsButton;
