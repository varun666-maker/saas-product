import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Settings, CheckCircle, Clock, MapPin, Plus, Navigation } from 'lucide-react-native';
import * as Location from 'expo-location';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import InputField from '../components/InputField';
import styles from './WorkerWorkDetails.styles';

const RADIUS_OPTIONS = ['5 km', '10 km', '20 km', 'Anywhere'];
const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Weekends'];

export default function WorkerWorkDetails() {
  const navigation = useNavigation();
  const route = useRoute();
  const [radius, setRadius] = useState('10 km');
  const [availability, setAvailability] = useState(['Morning', 'Afternoon']);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState(['General Plumbing', 'Pipe Fitting']);
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  const handleAutoDetect = async () => {
    try {
      setIsLocating(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        setIsLocating(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({ lat: location.coords.latitude, lng: location.coords.longitude });
      
      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      let finalAddress = '';

      if (reverseGeocode && reverseGeocode.length > 0) {
        const addr = reverseGeocode[0];
        finalAddress = [
          addr.name,
          addr.streetNumber,
          addr.street,
          addr.subregion,
          addr.district,
          addr.city,
          addr.region,
          addr.postalCode,
          addr.country
        ].filter(Boolean).join(', ');
      }

      // Fallback: If reverse geocoding is not available or too sparse, try Nominatim (OpenStreetMap)
      // This is especially helpful on web browsers where expo-location might not have an API key configured.
      if (!finalAddress || finalAddress.split(',').length < 3) {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.coords.latitude}&lon=${location.coords.longitude}&addressdetails=1`
          );
          const data = await response.json();
          if (data && data.display_name) {
            finalAddress = data.display_name;
          }
        } catch (fetchError) {
          console.warn('Nominatim fallback failed:', fetchError);
        }
      }

      if (finalAddress) {
        setAddress(finalAddress);
      } else {
        setAddress(`Lat: ${location.coords.latitude.toFixed(6)}, Lon: ${location.coords.longitude.toFixed(6)}`);
      }

    } catch (error) {
      console.warn('Location error:', error);
      alert('Could not detect location. Please enter manually or check permissions.');
    } finally {
      setIsLocating(false);
    }
  };

  const toggleAvailability = (slot) => {
    if (availability.includes(slot)) {
      setAvailability(availability.filter(s => s !== slot));
    } else {
      setAvailability([...availability, slot]);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleContinue = () => {
    if (radius && availability.length > 0 && skills.length > 0 && address.trim()) {
      navigation.navigate('WorkerKYC', {
        ...route.params,
        radius,
        availability,
        skills,
        address,
        coords
      });
    }
  };

  return (
    <Layout>
      <Header title="Work Preferences" showBack hideNotifications />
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
            <View style={[styles.stepDot, styles.stepActive]} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
          </View>
          <Text style={styles.stepLabel}>Step 4 of 6 • Work Preferences</Text>

          <View style={styles.content}>
            <View style={styles.iconWrapper}>
              <Settings size={32} color="#059669" />
            </View>
            
            <Text style={styles.title}>Work Details</Text>
            <Text style={styles.subtitle}>Let us know how and where you prefer to work.</Text>

            {/* Location Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <MapPin size={18} color="#64748B" />
                <Text style={styles.sectionLabel}>Your Location</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.detectBtn} 
                onPress={handleAutoDetect}
                disabled={isLocating}
                activeOpacity={0.7}
              >
                <Navigation size={18} color="#2563EB" />
                <Text style={styles.detectBtnText}>
                  {isLocating ? 'Locating...' : 'Auto-Detect Current Location'}
                </Text>
              </TouchableOpacity>

              <View style={styles.orDivider}>
                <View style={styles.dividerLine} />
                <Text style={styles.orText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text style={styles.manualLabel}>Manual Address</Text>
              <InputField
                placeholder="Street, City, Area"
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <MapPin size={18} color="#64748B" />
                <Text style={styles.sectionLabel}>Work Radius</Text>
              </View>
              <View style={styles.pillsContainer}>
                {RADIUS_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    activeOpacity={0.7}
                    style={[styles.pillBtn, radius === opt && styles.pillBtnActive]}
                    onPress={() => setRadius(opt)}
                  >
                    <Text style={[styles.pillText, radius === opt && styles.pillTextActive]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Clock size={18} color="#64748B" />
                <Text style={styles.sectionLabel}>Availability</Text>
              </View>
              <View style={styles.pillsContainer}>
                {TIME_SLOTS.map((slot) => (
                  <TouchableOpacity
                    key={slot}
                    activeOpacity={0.7}
                    style={[styles.pillBtn, availability.includes(slot) && styles.pillBtnActive]}
                    onPress={() => toggleAvailability(slot)}
                  >
                    <Text style={[styles.pillText, availability.includes(slot) && styles.pillTextActive]}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Settings size={18} color="#64748B" />
                <Text style={styles.sectionLabel}>Skills</Text>
              </View>
              
              <View style={styles.skillInputRow}>
                <View style={{ flex: 1 }}>
                  <InputField
                    placeholder="e.g. RO Repair"
                    value={skillInput}
                    onChangeText={setSkillInput}
                  />
                </View>
                <TouchableOpacity style={styles.addSkillBtn} onPress={addSkill}>
                  <Plus size={24} color="#FFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.skillsTagsContainer}>
                {skills.map((skill, idx) => (
                  <TouchableOpacity 
                    key={idx} 
                    style={styles.skillTag}
                    onPress={() => removeSkill(skill)}
                  >
                    <Text style={styles.skillTagText}>{skill}</Text>
                    <Text style={styles.skillTagClose}>✕</Text>
                  </TouchableOpacity>
                ))}
              </View>

            </View>

            <Button 
              title="Next Step" 
              onPress={handleContinue} 
              disabled={!radius || availability.length === 0 || skills.length === 0 || !address.trim()}
              icon={CheckCircle}
              style={styles.continueBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}
