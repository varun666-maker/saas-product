import React, { useRef, useEffect } from 'react';
import {
  View, StyleSheet, Image, ImageBackground, TouchableOpacity, Animated,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Heart, ShieldCheck, Sparkles, ArrowRight, Star } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import styles from './Welcome.styles';

export default function Welcome() {
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 18, friction: 7, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => navigation.replace('CustomerLogin'), 2200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/welcome_bg.png')}
        style={styles.bgImage}
        resizeMode="cover"
      >
        {/* Dark overlay */}
        <View style={styles.overlay} />

        {/* Decorative circles */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />

        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Brand Logo */}
          <View style={{ backgroundColor: '#FFF', alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, marginBottom: 14 }}>
            <Image source={require('../../assets/service-connect-logo.png')} style={{ width: 130, height: 42 }} resizeMode="contain" />
          </View>

          {/* Badge */}
          <View style={styles.taglineBox}>
            <Star size={12} color="#F59E0B" fill="#F59E0B" />
            <Text style={styles.tagline}>SERVICE CONNECT • TRUSTED BY 50,000+ HOMES</Text>
          </View>

          {/* Headline */}
          <Text style={styles.title}>{'Your Home,\nOur Precious Care.'}</Text>
          <Text style={styles.subtitle}>
            Trusted local specialists, transparent AI pricing, and live doorstep tracking — all in one tap.
          </Text>

          {/* Feature pills */}
          <View style={styles.featureRow}>
            <View style={styles.featurePill}>
              <ShieldCheck size={14} color="#10B981" />
              <Text style={styles.featureText}>Vetted Pros</Text>
            </View>
            <View style={styles.featurePill}>
              <Sparkles size={14} color="#F59E0B" />
              <Text style={styles.featureText}>Safe Services</Text>
            </View>
            <View style={styles.featurePill}>
              <Heart size={14} color="#F43F5E" />
              <Text style={styles.featureText}>Guaranteed</Text>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => navigation.replace('CustomerLogin')}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>Experience the Care</Text>
            <View style={styles.btnIconBox}>
              <ArrowRight size={20} color="#FFF" />
            </View>
          </TouchableOpacity>

          <Text style={styles.footerNote}>
            Proudly serving your neighborhood · 24/7 support
          </Text>
        </Animated.View>
      </ImageBackground>
    </View>
  );
}
