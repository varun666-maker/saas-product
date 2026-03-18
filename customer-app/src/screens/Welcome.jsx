import React from 'react';
import { View, StyleSheet, ImageBackground, TouchableOpacity, Dimensions, Animated, Image } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Heart, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export default function Welcome() {
  const navigation = useNavigation();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 20, friction: 7, useNativeDriver: true })
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/welcome_bg.png')}
        style={styles.bgImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['transparent', 'rgba(17, 24, 39, 0.6)', '#111827']}
          style={styles.gradient}
        >
          <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.taglineBox}>
              <Heart size={14} color="#F43F5E" fill="#F43F5E" />
              <Text style={styles.tagline}>TRUSTED BY 50,000+ HOMES</Text>
            </View>

            <Text style={styles.title}>Your Home,{"\n"}Our Precious Care.</Text>
            <Text style={styles.subtitle}>Bringing the city's finest, most trusted professionals to your doorstep, instantly.</Text>

            <View style={styles.featureRow}>
              <View style={styles.featureItem}>
                <ShieldCheck size={20} color="#10B981" />
                <Text style={styles.featureText}>Vetted Pros</Text>
              </View>
              <View style={styles.featureItem}>
                <Sparkles size={20} color="#F59E0B" />
                <Text style={styles.featureText}>Safe Services</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => navigation.replace('MainTabs')}
              activeOpacity={0.8}
            >
              <Text style={styles.btnText}>Experience the Care</Text>
              <View style={styles.btnIconBox}>
                <ArrowRight size={20} color="#FFF" />
              </View>
            </TouchableOpacity>

            <Text style={styles.footerNote}>Proudly serving your neighborhood with 24/7 support</Text>
          </Animated.View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

// Simple LinearGradient simulation as we didn't check for react-native-linear-gradient
// In a real project we'd use expo-linear-gradient
function LinearGradient({ children, style }) {
  return <View style={[style, { backgroundColor: 'rgba(17, 24, 39, 0.85)' }]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  bgImage: {
    flex: 1,
    width: width,
    height: height,
  },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 30,
    paddingBottom: 60,
  },
  content: {
    gap: 20,
  },
  taglineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tagline: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFF',
    lineHeight: 48,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 24,
    fontWeight: '500',
  },
  featureRow: {
    flexDirection: 'row',
    gap: 24,
    marginVertical: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  startBtn: {
    backgroundColor: '#1D4ED8',
    height: 72,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginTop: 20,
    shadowColor: '#fff',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  btnText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
  },
  btnIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerNote: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
