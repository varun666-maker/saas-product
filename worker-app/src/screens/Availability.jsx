import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Clock, MapPin, Target, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES } from '../data/mockData';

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
      <Header title="Availability" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Online Toggle */}
        <Surface style={styles.statusCard} elevation={1}>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Go Online</Text>
            <View style={styles.statusSubtitleRow}>
              {isOnline ? (
                <>
                  <View style={[styles.statusDot, styles.dotOnline]} />
                  <Text style={styles.statusSubtitle}>You are receiving jobs</Text>
                </>
              ) : (
                <>
                  <View style={[styles.statusDot, styles.dotOffline]} />
                  <Text style={styles.statusSubtitle}>You are offline</Text>
                </>
              )}
            </View>
          </View>
          <Switch 
            value={isOnline} 
            onValueChange={setIsOnline} 
            trackColor={{ false: '#D1D5DB', true: '#10B981' }}
            thumbColor="#FFF"
          />
        </Surface>

        {/* Working Hours */}
        <Surface style={styles.card} elevation={1}>
          <View style={styles.cardHeader}>
            <Clock size={16} color="#9CA3AF" />
            <Text style={styles.cardTitle}>Working Hours</Text>
          </View>
          <View style={styles.hoursRow}>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Start</Text>
              <View style={styles.timeInputBox}>
                <Text style={styles.timeInputText}>08:00 AM</Text>
              </View>
            </View>
            <Text style={styles.timeArrow}>→</Text>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>End</Text>
              <View style={styles.timeInputBox}>
                <Text style={styles.timeInputText}>08:00 PM</Text>
              </View>
            </View>
          </View>
        </Surface>

        {/* Service Radius */}
        <Surface style={styles.card} elevation={1}>
          <View style={styles.radiusHeader}>
            <View style={styles.cardHeader}>
              <MapPin size={16} color="#9CA3AF" />
              <Text style={styles.cardTitle}>Service Radius</Text>
            </View>
            <Text style={styles.radiusValue}>{radius} km</Text>
          </View>
          
          <View style={styles.sliderMockArea}>
            <View style={styles.sliderTrackBg}>
              <View style={[styles.sliderTrackFill, { width: `${(radius / 15) * 100}%` }]} />
              <View style={[styles.sliderThumb, { left: `${(radius / 15) * 100}%` }]} />
            </View>
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabelText}>1 km</Text>
            <Text style={styles.sliderLabelText}>15 km</Text>
          </View>
        </Surface>

        {/* Specialization */}
        <Surface style={styles.card} elevation={1}>
          <View style={styles.cardHeader}>
            <Target size={16} color="#9CA3AF" />
            <Text style={styles.cardTitle}>Specialization</Text>
          </View>
          <View style={styles.categoriesGrid}>
            {SERVICE_CATEGORIES.map(cat => {
              const isSelected = selectedCategories.includes(cat.id);
              const Icon = ICONS[cat.name] || Wrench;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryBtn, isSelected ? styles.categoryBtnActive : styles.categoryBtnInactive]}
                  onPress={() => toggleCategory(cat.id)}
                  activeOpacity={0.7}
                >
                  <Icon size={14} color={isSelected ? '#FFF' : '#4B5563'} />
                  <Text style={[styles.categoryBtnText, isSelected ? styles.categoryTextActive : styles.categoryTextInactive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Surface>

        <TouchableOpacity style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Save Preferences</Text>
        </TouchableOpacity>

      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 80,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  statusSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotOnline: {
    backgroundColor: '#10B981',
  },
  dotOffline: {
    backgroundColor: '#F87171',
  },
  statusSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  card: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  timeBox: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 4,
  },
  timeInputBox: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  timeInputText: {
    fontSize: 14,
    color: '#1F2937',
  },
  timeArrow: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
  },
  radiusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radiusValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1D4ED8',
    marginBottom: 16,
  },
  sliderMockArea: {
    height: 24,
    justifyContent: 'center',
    marginVertical: 8,
  },
  sliderTrackBg: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sliderTrackFill: {
    height: '100%',
    backgroundColor: '#1D4ED8',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    backgroundColor: '#1D4ED8',
    borderRadius: 10,
    marginLeft: -10,
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabelText: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryBtnActive: {
    backgroundColor: '#1D4ED8',
    borderColor: '#1D4ED8',
  },
  categoryBtnInactive: {
    backgroundColor: '#FFF',
    borderColor: '#E5E7EB',
  },
  categoryBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  categoryTextInactive: {
    color: '#4B5563',
  },
  saveBtn: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
