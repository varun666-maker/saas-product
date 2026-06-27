import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ShieldAlert, Camera, UploadCloud, CheckCircle, Smartphone } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import styles from './WorkerKYC.styles';

export default function WorkerKYC() {
  const navigation = useNavigation();
  const route = useRoute();
  const [idPhoto, setIdPhoto] = useState(null);
  const [selfiePhoto, setSelfiePhoto] = useState(null);

  const pickIdImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setIdPhoto(result.assets[0].uri);
  };

  const takeSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setSelfiePhoto(result.assets[0].uri);
  };

  const handleContinue = () => {
    if (idPhoto && selfiePhoto) {
      navigation.navigate('WorkerPayment', {
        ...route.params,
        idPhoto,
        selfiePhoto
      });
    }
  };

  return (
    <Layout>
      <Header title="ID Verification" showBack hideNotifications />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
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
          <View style={[styles.stepDot, styles.stepActive]} />
          <View style={styles.stepLine} />
          <View style={styles.stepDot} />
        </View>
        <Text style={styles.stepLabel}>Step 5 of 6 • Identity Check</Text>

        <View style={styles.content}>
          <View style={styles.iconWrapper}>
            <ShieldAlert size={32} color="#EA580C" />
          </View>
          
          <Text style={styles.title}>Identity Verification</Text>
          <Text style={styles.subtitle}>To ensure trust on our platform, verify your identity with a valid Government ID.</Text>

          <View style={styles.uploadSection}>
            <Text style={styles.sectionTitle}>1. Upload Government ID</Text>
            <Text style={styles.sectionDesc}>Aadhaar Card, PAN Card, or Driving License.</Text>
            
            <TouchableOpacity 
              style={[styles.uploadBox, idPhoto && styles.uploadBoxSuccess]} 
              onPress={pickIdImage}
              activeOpacity={0.8}
            >
              {idPhoto ? (
                <View style={styles.successState}>
                  <CheckCircle size={32} color="#10B981" />
                  <Text style={styles.successText}>ID Uploaded Successfully</Text>
                  <Text style={styles.reuploadText}>Tap to change</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <View style={styles.emptyIconCircle}>
                    <UploadCloud size={24} color="#2563EB" />
                  </View>
                  <Text style={styles.uploadMainText}>Tap to upload document</Text>
                  <Text style={styles.uploadSubText}>JPEG, PNG or PDF up to 5MB</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.uploadSection}>
            <Text style={styles.sectionTitle}>2. Take a Selfie</Text>
            <Text style={styles.sectionDesc}>Ensure your face is clearly visible in good lighting.</Text>
            
            <TouchableOpacity 
              style={[styles.uploadBox, selfiePhoto && styles.uploadBoxSuccess]} 
              onPress={takeSelfie}
              activeOpacity={0.8}
            >
              {selfiePhoto ? (
                <View style={styles.successState}>
                  <CheckCircle size={32} color="#10B981" />
                  <Text style={styles.successText}>Selfie Uploaded</Text>
                  <Text style={styles.reuploadText}>Tap to retake</Text>
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <View style={[styles.emptyIconCircle, { backgroundColor: '#F3E8FF' }]}>
                    <Camera size={24} color="#9333EA" />
                  </View>
                  <Text style={styles.uploadMainText}>Open Camera</Text>
                  <Text style={styles.uploadSubText}>Takes a live photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.securityNote}>
            <ShieldAlert size={16} color="#64748B" />
            <Text style={styles.securityText}>Your data is securely encrypted and never shared.</Text>
          </View>

          <Button 
            title="Submit for Verification" 
            onPress={handleContinue} 
            disabled={!idPhoto || !selfiePhoto}
            style={styles.continueBtn}
          />
        </View>
      </ScrollView>
    </Layout>
  );
}
