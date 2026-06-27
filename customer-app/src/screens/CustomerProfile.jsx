import React, { useState, useRef, useEffect } from 'react';
import {
  View, StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, TouchableOpacity, Animated,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { User, MapPin, Navigation, CheckCircle } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/userSlice';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import InputField from '../components/InputField';
import styles from './CustomerProfile.styles';
import api from '../services/api';

export default function CustomerProfile() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const user = useSelector(state => state.user?.user || {});
  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState(user?.location || '');
  const [isDetecting, setIsDetecting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const locationRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleAutoDetect = async () => {
    try {
      setIsDetecting(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        setIsDetecting(false);
        return;
      }
      let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      let finalAddress = '';
      if (reverseGeocode && reverseGeocode.length > 0) {
        const addr = reverseGeocode[0];
        finalAddress = [
          addr.name, addr.streetNumber, addr.street,
          addr.subregion, addr.district, addr.city,
          addr.region, addr.postalCode, addr.country,
        ].filter(Boolean).join(', ');
      }
      if (!finalAddress || finalAddress.split(',').length < 3) {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&addressdetails=1`
          );
          const data = await response.json();
          if (data && data.display_name) finalAddress = data.display_name;
        } catch (e) {}
      }
      setLocation(finalAddress || `Lat: ${loc.coords.latitude.toFixed(6)}, Lon: ${loc.coords.longitude.toFixed(6)}`);
    } catch (error) {
      alert('Could not detect location. Please enter manually.');
    } finally {
      setIsDetecting(false);
    }
  };

  const handleComplete = async () => {
    if (name && location) {
      setIsSaving(true);
      try {
        const response = await api.put('/customers/profile', { name, location });
        const success = response.success || response.data?.success;
        if (success) {
          dispatch(login({ ...user, name, location }));
          navigation.replace('MainTabs');
        } else {
          alert('Failed to save profile details');
        }
      } catch (error) {
        console.error('Error updating profile:', error);
        alert(error.response?.data?.message || 'Error updating profile details');
      } finally {
        setIsSaving(false);
      }
    }
  };

  return (
    <Layout>
      <Header title="Setup Profile" showBack hideNotifications />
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
            style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            {/* Icon */}
            <View style={styles.iconWrapper}>
              <User size={36} color="#7C3AED" strokeWidth={2} />
            </View>

            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>
              Just a few details to personalise your experience and get started.
            </Text>

            {/* Form */}
            <View style={styles.formContainer}>
              <InputField
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="e.g. John Doe"
                prefixIcon={User}
                returnKeyType="next"
                onSubmitEditing={() => locationRef.current?.focus()}
              />

              {/* Location section */}
              <Text style={styles.sectionLabel}>Your Location</Text>

              <TouchableOpacity
                style={[styles.detectBtn, isDetecting && styles.detectBtnLoading]}
                onPress={handleAutoDetect}
                disabled={isDetecting}
                activeOpacity={0.8}
              >
                <Navigation size={18} color={isDetecting ? '#94A3B8' : '#2563EB'} />
                <Text style={[styles.detectBtnText, isDetecting && { color: '#94A3B8' }]}>
                  {isDetecting ? 'Detecting your location...' : 'Use Current Location'}
                </Text>
              </TouchableOpacity>

              <View style={styles.orDivider}>
                <View style={styles.dividerLine} />
                <Text style={styles.orText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <InputField
                ref={locationRef}
                label="Manual Address"
                placeholder="Street, Area, City"
                value={location}
                onChangeText={setLocation}
                multiline
                numberOfLines={3}
                prefixIcon={MapPin}
                returnKeyType="done"
                onSubmitEditing={handleComplete}
              />
            </View>

            <Button
              title="Complete Setup"
              onPress={handleComplete}
              disabled={!name || !location}
              loading={isSaving}
              icon={CheckCircle}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}
