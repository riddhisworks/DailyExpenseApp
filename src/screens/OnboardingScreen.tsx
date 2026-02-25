import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCompactLayout } from '../ui/theme/useResponsiveLayout';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const slides = [
  {
    id: 1,
    icon: '💰',
    title: 'Track Your Expenses',
    description: 'Easily record all your daily expenses and income in one place',
  },
  {
    id: 2,
    icon: '📊',
    title: 'View Monthly Summary',
    description: 'Get insights into your spending patterns with detailed monthly reports',
  },
  {
    id: 3,
    icon: '🔔',
    title: 'Daily Reminders',
    description: 'Set up daily reminders to never forget logging your expenses',
  },
  {
    id: 4,
    icon: '🔒',
    title: 'Privacy First',
    description: 'All data stays on your device. No cloud, no tracking, 100% private',
  },
];

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { isCompactAndroid } = useCompactLayout();
  const [currentPage, setCurrentPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentPage < slides.length - 1) {
      pagerRef.current?.setPage(currentPage + 1);
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    onComplete();
  };

  const handleGetStarted = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    onComplete();
  };

  const handlePageSelected = (e: any) => {
    const page = e.nativeEvent.position;
    setCurrentPage(page);
    Animated.timing(progressAnim, {
      toValue: page,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.container, isCompactAndroid && styles.containerCompact]}>
      {currentPage < slides.length - 1 && (
        <TouchableOpacity style={[styles.skipButton, isCompactAndroid && styles.skipButtonCompact]} onPress={handleSkip}>
          <Text style={[styles.skipText, isCompactAndroid && styles.skipTextCompact]}>Skip</Text>
        </TouchableOpacity>
      )}

      <PagerView
        ref={pagerRef}
        style={styles.pagerView}
        initialPage={0}
        onPageSelected={handlePageSelected}
      >
          {slides.map((slide, _index) => (
          <View key={slide.id} style={[styles.slide, isCompactAndroid && styles.slideCompact]}>
            <View style={[styles.iconContainer, isCompactAndroid && styles.iconContainerCompact]}>
              <Text style={[styles.icon, isCompactAndroid && styles.iconCompact]}>{slide.icon}</Text>
            </View>
            <Text style={[styles.title, isCompactAndroid && styles.titleCompact]}>{slide.title}</Text>
            <Text style={[styles.description, isCompactAndroid && styles.descriptionCompact]}>{slide.description}</Text>
          </View>
        ))}
      </PagerView>

      <View style={[styles.footer, isCompactAndroid && styles.footerCompact]}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentPage === index && styles.activeDot,
              ]}
            />
          ))}
        </View>

        {currentPage === slides.length - 1 ? (
          <TouchableOpacity style={[styles.button, isCompactAndroid && styles.buttonCompact]} onPress={handleGetStarted}>
            <Text style={[styles.buttonText, isCompactAndroid && styles.buttonTextCompact]}>Get Started</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.button, isCompactAndroid && styles.buttonCompact]} onPress={handleNext}>
            <Text style={[styles.buttonText, isCompactAndroid && styles.buttonTextCompact]}>Next</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  containerCompact: {
    paddingTop: 6,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  skipButtonCompact: { top: 36, right: 14, padding: 8 },
  skipText: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
  },
  skipTextCompact: { fontSize: 14 },
  pagerView: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  slideCompact: { paddingHorizontal: 24 },
  iconContainer: {
    marginBottom: 40,
  },
  iconContainerCompact: { marginBottom: 24 },
  icon: {
    fontSize: 120,
  },
  iconCompact: { fontSize: 92 },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 16,
  },
  titleCompact: { fontSize: 24, marginBottom: 10 },
  description: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  descriptionCompact: { fontSize: 14, lineHeight: 20, paddingHorizontal: 10 },
  footer: {
    paddingHorizontal: 40,
    paddingBottom: 50,
  },
  footerCompact: { paddingHorizontal: 22, paddingBottom: 30 },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D0D0D0',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#4A90E2',
    width: 24,
  },
  button: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonCompact: { paddingVertical: 13, borderRadius: 10 },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonTextCompact: { fontSize: 16 },
});
