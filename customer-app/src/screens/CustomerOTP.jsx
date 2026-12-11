import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react-native';
import { useDispatch } from 'react-redux';
import { login } from '../store/userSlice';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import styles from './CustomerOTP.styles';
import api, { setAuthToken } from '../services/api';

const OTP_LENGTH = 6;

export default function CustomerOTP() {
  const navigation = useNavigation();
  const route = useRoute();
  const phone = route.params?.phone || '9876543210';
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
    setTimeout(() => inputs.current[0]?.focus(), 500);
  }, []);

  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text.slice(-1);
    setOtp(newOtp);
    if (text && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    } else if (text && index === OTP_LENGTH - 1) {
      const code = newOtp.join('');
      if (code.length === OTP_LENGTH) {
        verifyOTP(code);
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const verifyOTP = async (customCode = null) => {
    const code = customCode || otp.join('');
    if (code.length !== OTP_LENGTH) {
      triggerShake();
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/verify-otp', {
        phone: `+91${phone}`,
        code,
        role: 'customer'
      });
      const data = res.data || res;
      if (res.success || res.data?.success) {
        const { token, user } = data;
        setAuthToken(token);
        dispatch(login(user));

        // Smart routing: if customer already has a name set → skip profile setup, go to home
        // A new customer from backend gets name like "User XXXX", meaning they haven't filled their profile
        const isExistingCustomer = user.name && !user.name.startsWith('User ');
        if (isExistingCustomer) {
          navigation.replace('MainTabs');
        } else {
          // New customer → fill profile once (name + location)
          navigation.navigate('CustomerProfile');
        }
      } else {
        setError(data.message || 'Invalid verification code. Please try again.');
        triggerShake();
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      const msg = error.response?.data?.message || 'Verification failed. Check your connection.';
      setError(msg);
      triggerShake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    try {
      await api.post('/auth/send-otp', {
        phone: `+91${phone}`,
        role: 'customer'
      });
      setOtp(Array(OTP_LENGTH).fill(''));
      setCountdown(60);
      setCanResend(false);
      setError('');
      inputs.current[0]?.focus();
    } catch (error) {
      console.error('Error resending OTP:', error);
      setError('Failed to resend OTP. Please check your connection.');
    }
  };

  const isComplete = otp.join('').length === OTP_LENGTH;

  return (
    <Layout>
      <Header title="Verify OTP" showBack hideNotifications />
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
            <View style={styles.iconWrapper}>
              <ShieldCheck size={36} color="#10B981" strokeWidth={2} />
            </View>

            <Text style={styles.title}>Verify your number</Text>
            <Text style={styles.subtitle}>
              We sent a {OTP_LENGTH}-digit code to{' '}
              <Text style={styles.phoneText}>+91 {phone}</Text>
            </Text>

            {/* OTP boxes */}
            <Animated.View
              style={[
                styles.otpContainer,
                { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={ref => { if (ref) inputs.current[index] = ref; }}
                  style={[
                    styles.otpBox,
                    digit ? styles.otpBoxFilled : null,
                  ]}
                  value={digit}
                  onChangeText={text => handleChange(text, index)}
                  onKeyPress={e => handleKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  caretHidden
                />
              ))}
            </Animated.View>

            {error ? (
              <Text style={{ color: '#EF4444', fontSize: 13, textAlign: 'center', marginTop: 8 }}>
                {error}
              </Text>
            ) : (
              <Text style={styles.pasteHint}>
                💡 Code will auto-fill if you paste it
              </Text>
            )}

            <Button
              title="Verify & Continue"
              onPress={() => verifyOTP()}
              disabled={!isComplete}
              loading={isLoading}
              icon={ArrowRight}
              style={styles.verifyBtn}
            />

            {/* Resend */}
            <View style={styles.resendContainer}>
              {canResend ? (
                <TouchableOpacity onPress={handleResend} style={styles.resendBtn} activeOpacity={0.7}>
                  <RefreshCw size={14} color="#2563EB" />
                  <Text style={styles.resendLink}>Resend Code</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.resendText}>
                  Resend code in{' '}
                  <Text style={styles.countdownText}>{countdown}s</Text>
                </Text>
              )}
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}
