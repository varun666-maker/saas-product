import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Clock, MapPin, Target, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug, ShieldCheck, ChevronRight, Bell, Calendar } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES } from '../data/mockData';
import styles from './Availability.styles';
import api from '../services/api';

const ICONS = {
  'Plumbing': Wrench,
  'Electrical': Zap,
  'Appliance Repair': Monitor,
  'Carpentry': Hammer,
  'Painting': Paintbrush,
  'Cleaning': Wind,
  'AC Repair': Wind,
  'Pest Control': Bug,
};

export default function Availability() {
  const navigation = useNavigation();
  const [isOnline, setIsOnline] = useState(false);
  const [radius, setRadius] = useState(15);
  const [selectedCategories, setSelectedCategories] = useState([1, 2, 3]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAvailability = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/workers/profile');
      const data = res.data || res;
      if (res.success || res.data?.success) {
        setIsOnline(data.worker.isAvailable);
        if (data.worker.serviceRadiusKm !== undefined && data.worker.serviceRadiusKm !== null) {
          setRadius(data.worker.serviceRadiusKm);
        }
      }
    } catch (e) {
      console.error("Error fetching availability:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAvailability();
    });
    return unsubscribe;
  }, [navigation]);

  const handleSave = async (newVal) => {
    setIsSaving(true);
    try {
      const valueToSave = newVal !== undefined ? newVal : isOnline;
      await api.post('/workers/availability', {
        isAvailable: valueToSave,
        serviceRadiusKm: radius,
      });
      Alert.alert(
        "Success",
        `Settings saved! Status: ${valueToSave ? 'Online' : 'Offline'} • Coverage: ${radius === 0 ? 'Any Distance' : `${radius} km`}.`
      );
    } catch (error) {
      console.error("Error toggling availability:", error);
      Alert.alert("Error", "Failed to update availability. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCategory = (id) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  if (isLoading && !isOnline) {
    return (
      <Layout>
        <Header title="Operational Controls" showBack />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header title="Operational Controls" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Status Hero */}
        <Surface style={[styles.statusHero, isOnline ? styles.heroOnline : styles.heroOffline]} elevation={6}>
          <View style={styles.heroGlow} />
          <View style={styles.statusHeader}>
            <View style={styles.statusLabelGroup}>
              <View style={[styles.statusPulse, { backgroundColor: isOnline ? '#10B981' : '#EF4444' }]} />
              <Text style={styles.statusHeroLabel}>{isOnline ? 'ACCEPTING JOBS' : 'OFF DUTY'}</Text>
            </View>
            <Switch 
              value={isOnline} 
              onValueChange={setIsOnline} 
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#10B981' }}
              thumbColor="#FFF"
            />
          </View>
          <Text style={styles.heroTitleLarge}>
            {isOnline ? "You're visible to homeowners nearby." : "Your profile is currently hidden."}
          </Text>
          <View style={styles.heroFeatureRow}>
            <ShieldCheck size={14} color="rgba(255,255,255,0.6)" />
            <Text style={styles.heroFeatureText}>Platform coverage active during online hours</Text>
          </View>
        </Surface>

        {/* Working Window */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleText}>Operational Hours</Text>
        </View>
        <Surface style={styles.premiumSettingsCard} elevation={2}>
          <View style={styles.hourInputsRow}>
            <View style={styles.timeSelectBox}>
              <Text style={styles.timeInputLabel}>DAILY START</Text>
              <TouchableOpacity style={styles.timeDisplayBtn}>
                <Clock size={16} color="#2563EB" />
                <Text style={styles.timeDisplayText}>08:00 AM</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.timeArrowBox}>
              <ChevronRight size={20} color="#CBD5E1" />
            </View>
            <View style={styles.timeSelectBox}>
              <Text style={styles.timeInputLabel}>DAILY END</Text>
              <TouchableOpacity style={styles.timeDisplayBtn}>
                <Clock size={16} color="#2563EB" />
                <Text style={styles.timeDisplayText}>08:00 PM</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Divider style={styles.settingDivider} />
          <TouchableOpacity style={styles.notificationPrefRow}>
            <Bell size={18} color="#64748B" />
            <Text style={styles.notifPrefText}>Notify me 15 mins before end of shift</Text>
            <Switch value={true} />
          </TouchableOpacity>
        </Surface>

        {/* Coverage Radius */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleText}>Service Coverage</Text>
        </View>
        <Surface style={styles.premiumSettingsCard} elevation={2}>
          <View style={styles.radiusDisplayHeader}>
            <View style={styles.radiusIconBox}>
              <MapPin size={20} color="#2563EB" />
              <Text style={styles.radiusMainTitle}>Operating Radius</Text>
            </View>
            <Text style={styles.radiusValueLarge}>{radius === 0 ? 'Any' : `${radius} km`}</Text>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 12 }}>
            {[5, 10, 15, 25, 50, 0].map((km) => {
              const active = radius === km;
              return (
                <TouchableOpacity
                  key={km}
                  onPress={() => setRadius(km)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 12,
                    backgroundColor: active ? '#2563EB' : '#F8FAFC',
                    borderWidth: 1,
                    borderColor: active ? '#2563EB' : '#E2E8F0',
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '800', color: active ? '#FFF' : '#475569' }}>
                    {km === 0 ? 'Any Distance' : `${km} km`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.sliderInfoRow}>
            <Text style={styles.sliderBoundText}>Orders beyond your radius require detail review</Text>
          </View>
        </Surface>

        {/* Service Specialization */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleText}>Active Specializations</Text>
        </View>
        <Surface style={styles.premiumSettingsCard} elevation={2}>
          <Text style={styles.specHint}>Select categories you want to receive invitations for.</Text>
          <View style={styles.specChipsGrid}>
            {SERVICE_CATEGORIES.map(cat => {
              const isSelected = selectedCategories.includes(cat.id);
              const Icon = ICONS[cat.name] || Wrench;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.specChip, isSelected ? styles.specChipActive : styles.specChipInactive]}
                  onPress={() => toggleCategory(cat.id)}
                  activeOpacity={0.8}
                >
                  <Icon size={14} color={isSelected ? '#FFF' : '#64748B'} />
                  <Text style={[styles.specChipText, isSelected ? styles.specTextActive : styles.specTextInactive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Surface>

        <TouchableOpacity 
          style={[styles.primarySaveBtnPremium, isSaving && { opacity: 0.8 }]} 
          activeOpacity={0.8}
          onPress={() => handleSave(isOnline)}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <Text style={styles.saveBtnTextHeavy}>Save Operational Changes</Text>
          )}
        </TouchableOpacity>

      </ScrollView>
    </Layout>
  );
}
