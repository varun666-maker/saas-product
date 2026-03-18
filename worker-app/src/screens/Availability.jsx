import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Switch, Dimensions } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Clock, MapPin, Target, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug, ShieldCheck, ChevronRight, Bell, Calendar } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES } from '../data/mockData';

const { width } = Dimensions.get('window');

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
  const [isOnline, setIsOnline] = useState(true);
  const [radius, setRadius] = useState(5);
  const [selectedCategories, setSelectedCategories] = useState([1, 2, 3]);

  const toggleCategory = (id) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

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
                <Clock size={16} color="#1D4ED8" />
                <Text style={styles.timeDisplayText}>08:00 AM</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.timeArrowBox}>
              <ChevronRight size={20} color="#CBD5E1" />
            </View>
            <View style={styles.timeSelectBox}>
              <Text style={styles.timeInputLabel}>DAILY END</Text>
              <TouchableOpacity style={styles.timeDisplayBtn}>
                <Clock size={16} color="#1D4ED8" />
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
              <MapPin size={20} color="#1D4ED8" />
              <Text style={styles.radiusMainTitle}>Operating Radius</Text>
            </View>
            <Text style={styles.radiusValueLarge}>{radius} km</Text>
          </View>
          
          <View style={styles.sliderInteractiveArea}>
            <View style={styles.trackBackground}>
              <View style={[styles.trackHighlight, { width: `${(radius / 15) * 100}%` }]} />
              <View style={[styles.customThumb, { left: `${(radius / 15) * 100}%` }]} />
            </View>
          </View>
          
          <View style={styles.sliderInfoRow}>
            <Text style={styles.sliderBoundText}>1 km</Text>
            <Text style={styles.sliderHintText}>Wider radius = More leads</Text>
            <Text style={styles.sliderBoundText}>15 km</Text>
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

        <TouchableOpacity style={styles.primarySaveBtnPremium} activeOpacity={0.8}>
          <Text style={styles.saveBtnTextHeavy}>Save Operational Changes</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  statusHero: {
    padding: 24,
    borderRadius: 32,
    position: 'relative',
    overflow: 'hidden',
  },
  heroOnline: {
    backgroundColor: '#1E1B4B',
  },
  heroOffline: {
    backgroundColor: '#334155',
  },
  heroGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusHeroLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
  },
  heroTitleLarge: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFF',
    lineHeight: 30,
    marginBottom: 16,
  },
  heroFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroFeatureText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },
  sectionHeader: {
    paddingHorizontal: 4,
  },
  sectionTitleText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
  },
  premiumSettingsCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  hourInputsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  timeSelectBox: {
    flex: 1,
    gap: 10,
  },
  timeInputLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  timeDisplayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  timeDisplayText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  timeArrowBox: {
    paddingBottom: 20,
  },
  settingDivider: {
    marginVertical: 20,
    backgroundColor: '#F1F5F9',
  },
  notificationPrefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notifPrefText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  radiusDisplayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  radiusIconBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radiusMainTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  radiusValueLarge: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1D4ED8',
  },
  sliderInteractiveArea: {
    height: 32,
    justifyContent: 'center',
    marginBottom: 12,
  },
  trackBackground: {
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    position: 'relative',
  },
  trackHighlight: {
    height: '100%',
    backgroundColor: '#1D4ED8',
    borderRadius: 3,
  },
  customThumb: {
    position: 'absolute',
    top: -9,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
    borderWidth: 5,
    borderColor: '#1D4ED8',
    marginLeft: -12,
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  sliderInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderBoundText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
  },
  sliderHintText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  specHint: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 20,
    fontWeight: '500',
    lineHeight: 18,
  },
  specChipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  specChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  specChipInactive: {
    backgroundColor: '#FFF',
    borderColor: '#F1F5F9',
  },
  specChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  specTextActive: {
    color: '#FFF',
  },
  specTextInactive: {
    color: '#64748B',
  },
  primarySaveBtnPremium: {
    backgroundColor: '#1D4ED8',
    height: 70,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
    marginTop: 10,
  },
  saveBtnTextHeavy: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
  },
});
