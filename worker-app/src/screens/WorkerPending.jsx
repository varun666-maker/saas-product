import React from 'react';
import { View, StyleSheet, ScrollView, Animated, Alert } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Clock, CheckCircle } from 'lucide-react-native';
import Layout from '../components/Layout';
import Header from '../components/Header';
import styles from './WorkerPending.styles';
import api from '../services/api';

export default function WorkerPending() {
  const navigation = useNavigation();
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        })
      ])
    ).start();

    let isMounted = true;

    const checkStatus = async () => {
      try {
        const res = await api.get('/workers/profile');
        const data = res.data || res;
        if (res.success || res.data?.success) {
          const worker = data.worker;

          if (worker.status === 'ACTIVE') {
            if (isMounted) {
              Alert.alert("Verification Successful", "Congratulations! Your profile has been approved.");
              navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
              });
            }
            return true;
          }

          if (worker.kycDoc && worker.kycDoc.status === 'REJECTED') {
            if (isMounted) {
              Alert.alert("Verification Failed", "Your submitted KYC documents were rejected. Please re-upload valid documents.");
              navigation.reset({
                index: 0,
                routes: [{ name: 'WorkerKYC' }],
              });
            }
            return true;
          }
        }
      } catch (err) {
        console.error("Error checking verification status:", err);
      }
      return false;
    };

    // Run status check immediately
    checkStatus();

    // Check status every 3 seconds
    const interval = setInterval(async () => {
      const stop = await checkStatus();
      if (stop) {
        clearInterval(interval);
      }
    }, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [navigation]);

  return (
    <Layout>
      <Header title="Review Pending" hideNotifications />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }] }]} />
            <View style={styles.iconWrapper}>
              <Clock size={48} color="#F59E0B" />
            </View>
          </View>

          <Text style={styles.title}>Verification in progress</Text>
          <Text style={styles.subtitle}>
            Our team is reviewing your details. This usually takes 1-2 minutes. We’ll notify you once verified.
          </Text>

          <View style={styles.stepsContainer}>
            <View style={styles.step}>
              <CheckCircle size={20} color="#10B981" />
              <Text style={styles.stepText}>Profile Setup Complete</Text>
            </View>
            <View style={styles.step}>
              <CheckCircle size={20} color="#10B981" />
              <Text style={styles.stepText}>Documents Uploaded</Text>
            </View>
            <View style={styles.stepPending}>
              <View style={styles.pendingDot} />
              <Text style={styles.stepTextPending}>Awaiting Verification</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </Layout>
  );
}
