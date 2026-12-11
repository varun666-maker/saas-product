import React from 'react';
import { View, Image, ImageBackground, TouchableOpacity, Animated } from 'react-native';
import { Text } from 'react-native-paper';
import { ShieldCheck, ArrowRight, Zap, TrendingUp } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import styles from './Welcome.styles';

export default function Welcome() {
  const navigation = useNavigation();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 20, friction: 7, useNativeDriver: true })
    ]).start();

    // Auto-redirect to WorkerLogin after 3 seconds
    const timer = setTimeout(() => {
      navigation.replace('WorkerLogin');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/welcome_bg.png')}
        style={styles.bgImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['transparent', 'rgba(15, 23, 42, 0.6)', '#0F172A']}
          style={styles.gradient}
        >
          <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={{ backgroundColor: '#FFF', alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, marginBottom: 16 }}>
              <Image source={require('../../assets/service-connect-logo.png')} style={{ width: 130, height: 42 }} resizeMode="contain" />
            </View>
            <View style={styles.taglineBox}>
              <TrendingUp size={14} color="#10B981" />
              <Text style={styles.tagline}>SERVICE CONNECT PRO NETWORK</Text>
            </View>

            <Text style={styles.title}>Your Craft Deserves{"\n"}Reliable Income.</Text>
            <Text style={styles.subtitle}>Zero lead fees, instant AI earnings previews, and direct payouts — built so skilled professionals thrive.</Text>

            <View style={styles.featureRow}>
              <View style={styles.featureItem}>
                <Zap size={20} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.featureText}>Instant Payouts</Text>
              </View>
              <View style={styles.featureItem}>
                <ShieldCheck size={20} color="#3B82F6" />
                <Text style={styles.featureText}>Platform Protection</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => navigation.replace('WorkerLogin')}
              activeOpacity={0.8}
            >
              <Text style={styles.btnText}>Get Started</Text>
              <View style={styles.btnIconBox}>
                <ArrowRight size={20} color="#FFF" />
              </View>
            </TouchableOpacity>

            <Text style={styles.footerNote}>Become a top-rated pro and unlock premium perks today</Text>
          </Animated.View>
        </LinearGradient>
      </ImageBackground>
    </View>
  );
}

// Simple LinearGradient simulation
function LinearGradient({ children, style }) {
  return <View style={[style, { backgroundColor: 'rgba(15, 23, 42, 0.85)' }]}>{children}</View>;
}
