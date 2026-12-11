import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CreditCard, CheckCircle } from 'lucide-react-native';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import InputField from '../components/InputField';
import styles from './WorkerPayment.styles';
import api from '../services/api';

const getBase64 = async (uri) => {
  try {
    const res = await fetch(uri);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error("Error getting base64:", e);
    return null;
  }
};

export default function WorkerPayment() {
  const navigation = useNavigation();
  const route = useRoute();
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' or 'bank'
  const [upiId, setUpiId] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      const params = route.params || {};

      let profilePicBase64 = undefined;
      if (params.selfiePhoto) {
        profilePicBase64 = await getBase64(params.selfiePhoto);
      }

      const parsedRadius =
        params.radius === 'Anywhere'
          ? 0
          : parseInt(String(params.radius || '15'), 10) || 15;

      // 1. Update worker profile (name, category, experience, skills, profilePicBase64, address, serviceRadiusKm)
      await api.put('/workers/profile', {
        name: params.name,
        category: params.category,
        experience: params.experience,
        skills: params.skills,
        profilePicBase64,
        address: params.address,
        serviceRadiusKm: parsedRadius
      });

      // 2. Update worker location if we detected coords
      if (params.coords && params.coords.lat && params.coords.lng) {
        try {
          await api.post('/workers/location', {
            lat: params.coords.lat,
            lng: params.coords.lng
          });
        } catch (locationErr) {
          console.warn("Failed to update location coords:", locationErr);
        }
      }

      // 3. Upload KYC document
      if (params.idPhoto) {
        const idBase64 = await getBase64(params.idPhoto);
        if (idBase64) {
          await api.post('/workers/kyc', {
            documentType: 'Aadhaar Card',
            documentBase64: idBase64
          });
        }
      }

      navigation.navigate('WorkerPending');
    } catch (error) {
      console.error('Error completing registration:', error);
      alert(error.response?.data?.message || 'Failed to complete registration setup. Please check connection.');
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = () => {
    if (paymentMethod === 'upi') {
      return upiId.length > 5;
    }
    return accountName.length > 2 && accountNumber.length > 8 && ifsc.length > 4;
  };

  return (
    <Layout>
      <Header title="Payout Method" showBack hideNotifications />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {/* Step Indicator */}
          <View style={styles.stepRow}>
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepActive]} />
          </View>
          <Text style={styles.stepLabel}>Step 6 of 6 • Payout Setup</Text>

          <View style={styles.content}>
            <View style={styles.iconWrapper}>
              <CreditCard size={32} color="#0EA5E9" />
            </View>
            
            <Text style={styles.title}>Payment Setup</Text>
            <Text style={styles.subtitle}>Add where you want to receive your earnings.</Text>

            <View style={styles.toggleContainer}>
              <TouchableOpacity 
                style={[styles.toggleBtn, paymentMethod === 'upi' && styles.toggleBtnActive]}
                onPress={() => setPaymentMethod('upi')}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleText, paymentMethod === 'upi' && styles.toggleTextActive]}>UPI ID</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.toggleBtn, paymentMethod === 'bank' && styles.toggleBtnActive]}
                onPress={() => setPaymentMethod('bank')}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleText, paymentMethod === 'bank' && styles.toggleTextActive]}>Bank Transfer</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
              {paymentMethod === 'upi' ? (
                <View style={styles.upiCard}>
                  <InputField
                    label="Enter your UPI ID"
                    value={upiId}
                    onChangeText={setUpiId}
                    placeholder="e.g. 9876543210@ybl"
                  />
                  <Text style={styles.helperText}>A small deposit of ₹1 will be made to verify your account.</Text>
                </View>
              ) : (
                <View style={styles.bankCard}>
                  <InputField
                    label="Account Holder Name"
                    value={accountName}
                    onChangeText={setAccountName}
                    placeholder="Name exactly as on bank"
                  />
                  <InputField
                    label="Account Number"
                    value={accountNumber}
                    onChangeText={setAccountNumber}
                    placeholder="Enter Account Number"
                    keyboardType="number-pad"
                  />
                  <InputField
                    label="IFSC Code"
                    value={ifsc}
                    onChangeText={setIfsc}
                    placeholder="e.g. HDFC0001234"
                  />
                </View>
              )}
            </View>

            <Button 
              title="Continue" 
              onPress={handleContinue} 
              disabled={!isFormValid() || isSaving}
              loading={isSaving}
              icon={CheckCircle}
              style={styles.continueBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}
