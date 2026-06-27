import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight, Phone, ShieldCheck, Sparkles } from 'lucide-react-native';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import InputField from '../components/InputField';
import styles from './CustomerLogin.styles';
import api from '../services/api';

export default function CustomerLogin() {
  const navigation = useNavigation();
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleContinue = async () => {
    if (phone.length >= 10) {
      setIsLoading(true);
      try {
        await api.post('/auth/send-otp', { phone: `+91${phone}`, role: 'customer' });
      } catch (error) {
        console.error('Error sending OTP:', error);
        // Still navigate for dev/offline mode
      } finally {
        setIsLoading(false);
      }
      navigation.navigate('CustomerOTP', { phone });
    }
  };

  return (
    <Layout>
      <Header title="Sign In" hideNotifications />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Logo/Icon */}
            <View style={styles.logoBlock}>
              <View style={styles.iconWrapper}>
                <Phone size={34} color="#2563EB" strokeWidth={2} />
              </View>
              <View style={styles.appNameRow}>
                <Sparkles size={14} color="#2563EB" />
                <Text style={styles.appName}>SafeHome</Text>
              </View>
            </View>

            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Enter your mobile number to sign in or create a new account.
            </Text>

            {/* Phone input with country code */}
            <View style={styles.phoneRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>🇮🇳  +91</Text>
              </View>
              <View style={styles.phoneInputWrap}>
                <InputField
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="98765 43210"
                  keyboardType="phone-pad"
                  style={{ marginBottom: 0 }}
                  returnKeyType="done"
                  onSubmitEditing={handleContinue}
                />
              </View>
            </View>

            <Button
              title="Continue"
              onPress={handleContinue}
              disabled={phone.length < 10}
              loading={isLoading}
              icon={ArrowRight}
              style={styles.continueBtn}
            />

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>secured by</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Trust indicator */}
            <View style={styles.trustRow}>
              <ShieldCheck size={16} color="#10B981" />
              <Text style={styles.trustText}>
                256-bit encrypted · OTP verified · No password needed
              </Text>
            </View>

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By continuing, you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}
