import React, { useState, useRef, useEffect } from 'react';
import {
  View, StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, Animated, TouchableOpacity, Alert,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { ArrowRight, Briefcase, ShieldCheck, Star, LogIn, UserPlus } from 'lucide-react-native';
import { login } from '../store/userSlice';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import InputField from '../components/InputField';
import styles from './WorkerLogin.styles';
import api, { setAuthToken } from '../services/api';

export default function WorkerLogin() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState(null); // null = choose, 'login' | 'signup'
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleContinue = async () => {
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length < 10) return;

    setIsLoading(true);
    try {
      const formattedPhone = `+91${cleanDigits}`;
      const res = await api.post('/auth/verify-otp', {
        phone: formattedPhone,
        code: '000000',
        role: 'worker',
        mode,
      });
      const data = res.data || res;
      if (data?.success && data.token && data.user) {
        const { token, user } = data;
        setAuthToken(token);
        dispatch(login(user));

        if (user.status === 'ACTIVE') {
          navigation.replace('MainTabs');
        } else if (user.status === 'PENDING' && user.kycDoc) {
          if (user.kycDoc.status === 'REJECTED') {
            navigation.replace('WorkerKYC');
          } else {
            navigation.replace('WorkerPending');
          }
        } else {
          navigation.navigate('WorkerBasicInfo');
        }
      } else {
        Alert.alert('Sign In Failed', data?.message || 'Unable to continue. Please try again.');
      }
    } catch (error) {
      console.error('Worker direct login error:', error);
      let title = 'Sign In Failed';
      const backendMsg = error?.response?.data?.message || error?.response?.data?.error?.message;
      let msg = backendMsg || error?.message || 'Unable to connect to server. Please try again.';
      let isRedirectError = false;

      if (
        error?.response?.status === 404 ||
        msg.toLowerCase().includes('not registered') ||
        msg.toLowerCase().includes('does not exist')
      ) {
        title = 'Account Not Found';
        msg = 'Your account does not exist. Please sign up.';
        isRedirectError = true;
      } else if (
        error?.response?.status === 400 &&
        (msg.toLowerCase().includes('already registered') || msg.toLowerCase().includes('already have'))
      ) {
        title = 'Account Already Exists';
        msg = 'You already have an account. Please login.';
        isRedirectError = true;
      }

      Alert.alert(
        title,
        msg,
        [
          {
            text: 'OK',
            onPress: () => {
              if (isRedirectError) {
                setMode(null);
              }
            }
          }
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <Header title={mode === 'login' ? 'Pro Login' : mode === 'signup' ? 'Pro Registration' : 'Welcome'} hideNotifications />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

            {/* Icon */}
            <View style={styles.iconWrapper}>
              <Briefcase size={36} color="#2563EB" strokeWidth={2} />
            </View>

            {mode === null ? (
              // Mode selection screen
              <>
                <Text style={styles.title}>Pro Portal</Text>
                <Text style={styles.subtitle}>
                  Join thousands of verified service professionals earning on Service Connect.
                </Text>

                <TouchableOpacity
                  style={modeStyles.primaryBtn}
                  onPress={() => setMode('login')}
                  activeOpacity={0.85}
                >
                  <View style={modeStyles.btnIconBox}>
                    <LogIn size={22} color="#FFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={modeStyles.btnTitle}>Login to My Account</Text>
                    <Text style={modeStyles.btnSub}>I already have a Service Connect Pro account</Text>
                  </View>
                  <ArrowRight size={18} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={modeStyles.secondaryBtn}
                  onPress={() => setMode('signup')}
                  activeOpacity={0.85}
                >
                  <View style={modeStyles.secondaryIconBox}>
                    <UserPlus size={22} color="#2563EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={modeStyles.secondaryTitle}>Create New Account</Text>
                    <Text style={modeStyles.secondarySub}>Register as a new professional</Text>
                  </View>
                  <ArrowRight size={18} color="#2563EB" />
                </TouchableOpacity>

                {/* Trust badges */}
                <View style={styles.trustRow}>
                  <ShieldCheck size={14} color="#10B981" />
                  <Text style={styles.trustText}>256-bit encrypted · Instant access · No password</Text>
                </View>

                {/* Perks */}
                <View style={styles.perksRow}>
                  {[
                    { icon: Star, color: '#F59E0B', label: 'Premium Earnings' },
                    { icon: ShieldCheck, color: '#10B981', label: 'Insured Work' },
                    { icon: Briefcase, color: '#2563EB', label: 'Flexible Hours' },
                  ].map((p, i) => (
                    <View key={i} style={styles.perkItem}>
                      <p.icon size={16} color={p.color} />
                      <Text style={styles.perkLabel}>{p.label}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              // Phone number entry screen
              <>
                <Text style={styles.title}>
                  {mode === 'login' ? 'Welcome Back, Pro!' : 'Join as a Pro'}
                </Text>
                <Text style={styles.subtitle}>
                  {mode === 'login'
                    ? 'Enter your registered mobile number to sign in.'
                    : 'Enter your mobile number to begin your onboarding as a verified service professional.'}
                </Text>

                {/* Phone row */}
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

                {/* Trust badges */}
                <View style={styles.trustRow}>
                  <ShieldCheck size={14} color="#10B981" />
                  <Text style={styles.trustText}>256-bit encrypted · Instant access · No password</Text>
                </View>

                <TouchableOpacity onPress={() => setMode(null)} style={{ alignSelf: 'center', marginTop: 12 }}>
                  <Text style={{ color: '#64748B', fontSize: 13 }}>← Back to options</Text>
                </TouchableOpacity>
              </>
            )}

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

const modeStyles = StyleSheet.create({
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 16,
    padding: 18,
    gap: 14,
    marginTop: 24,
    marginBottom: 12,
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  btnIconBox: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  btnTitle: {
    color: '#FFF', fontSize: 16, fontWeight: '800',
  },
  btnSub: {
    color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 18,
    gap: 14,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  secondaryIconBox: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#DBEAFE',
    alignItems: 'center', justifyContent: 'center',
  },
  secondaryTitle: {
    color: '#1E40AF', fontSize: 16, fontWeight: '800',
  },
  secondarySub: {
    color: '#60A5FA', fontSize: 12, marginTop: 2,
  },
});
