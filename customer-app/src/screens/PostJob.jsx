import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Text, TextInput, Switch, Button, Surface, Modal, Portal, ActivityIndicator } from 'react-native-paper';
import { Upload, AlertTriangle, Clock, IndianRupee, Lightbulb, ArrowRight, X, CheckCircle2, Braille, Sparkles, Cpu, ShieldCheck } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES, PRICE_GUIDANCE } from '../data/mockData';

function CategorySelector({ value, onChange }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>Service Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
        {SERVICE_CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => onChange(cat.id)}
            style={[
              styles.chip,
              value === cat.id ? styles.chipSelected : styles.chipUnselected
            ]}
          >
            <Text style={[
              styles.chipText,
              value === cat.id ? styles.chipTextSelected : styles.chipTextUnselected
            ]}>
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

function DescriptionInput({ value, onChange }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>Describe the Problem</Text>
      <TextInput
        mode="outlined"
        value={value}
        onChangeText={onChange}
        placeholder="e.g., Kitchen tap is leaking continuously..."
        multiline
        numberOfLines={4}
        outlineColor="#E5E7EB"
        activeOutlineColor="#1D4ED8"
        style={styles.input}
      />
    </View>
  );
}

function PhotoUploader() {
  const [photoAdded, setPhotoAdded] = useState(false);

  const handlePickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setPhotoAdded(true);
    }
  };

  return (
    <View style={styles.section}>
      <Text style={styles.label}>Upload Photo (optional)</Text>
      <TouchableOpacity
        style={[styles.uploadBox, photoAdded && styles.uploadBoxActive]}
        activeOpacity={0.7}
        onPress={handlePickImage}
      >
        {photoAdded ? (
          <>
            <CheckCircle2 size={24} color="#1D4ED8" />
            <Text style={[styles.uploadText, { color: '#1D4ED8', fontWeight: '500', marginTop: 8 }]}>Photo attached</Text>
          </>
        ) : (
          <>
            <Upload size={24} color="#9CA3AF" />
            <Text style={[styles.uploadText, { marginTop: 8 }]}>Tap to upload</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

function UrgencyToggle({ value, onChange }) {
  return (
    <View style={styles.urgencyContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={styles.urgencyIconBox}>
          <AlertTriangle size={18} color="#EF4444" />
        </View>
        <View>
          <Text style={styles.urgencyTitle}>Urgent?</Text>
          <Text style={styles.urgencyDesc}>Workers will prioritize your job</Text>
        </View>
      </View>
      <Switch value={value} onValueChange={onChange} color="#EF4444" />
    </View>
  );
}

function TimeSelector({ value, onChange }) {
  const times = ['ASAP', 'Today', 'Tomorrow', 'This Week'];
  return (
    <View style={styles.section}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Clock size={16} color="#9CA3AF" />
        <Text style={styles.labelMarginLess}>Preferred Time</Text>
      </View>
      <View style={styles.timeGrid}>
        {times.map(time => (
          <TouchableOpacity
            key={time}
            onPress={() => onChange(time)}
            style={[
              styles.timeBtn,
              value === time ? styles.timeBtnSelected : styles.timeBtnUnselected
            ]}
          >
            <Text style={[
              styles.timeBtnText,
              value === time ? styles.timeBtnTextSelected : styles.timeBtnTextUnselected
            ]}>
              {time}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function PriceRangeCard({ categoryId }) {
  const prices = PRICE_GUIDANCE[categoryId];
  if (!prices) return null;

  return (
    <Surface style={styles.priceCard} elevation={1}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <IndianRupee size={16} color="#2563EB" />
        <Text style={styles.priceCardTitle}>Price Guidance</Text>
      </View>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Visit Charge</Text>
        <Text style={styles.priceValue}>{prices.visit}</Text>
      </View>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Minor Repair</Text>
        <Text style={styles.priceValue}>{prices.minor}</Text>
      </View>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Major Repair</Text>
        <Text style={styles.priceValue}>{prices.major}</Text>
      </View>
      <View style={styles.priceNotice}>
        <Lightbulb size={14} color="#3B82F6" style={{ marginTop: 2 }} />
        <Text style={styles.priceNoticeText}>Final price confirmed after inspection.</Text>
      </View>
    </Surface>
  );
}

export default function PostJob() {
  const navigation = useNavigation();
  const [category, setCategory] = useState(null);
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState(false);
  const [preferredTime, setPreferredTime] = useState('ASAP');

  const [isEstimating, setIsEstimating] = useState(false);
  const [showEstimation, setShowEstimation] = useState(false);

  const handleSubmit = () => {
    if (!category || !description) return;
    setIsEstimating(true);
    
    // Simulate AI estimation delay
    setTimeout(() => {
      setIsEstimating(false);
      setShowEstimation(true);
    }, 2000);
  };

  const handleConfirmMatching = () => {
    setShowEstimation(false);
    navigation.navigate('WorkerMatching');
  };

  const selectedCategory = SERVICE_CATEGORIES.find(c => c.id === category);

  return (
    <Layout>
      <Header title="Post a Job" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <CategorySelector value={category} onChange={setCategory} />
        <DescriptionInput value={description} onChange={setDescription} />
        <PhotoUploader />
        <UrgencyToggle value={urgency} onChange={setUrgency} />
        <TimeSelector value={preferredTime} onChange={setPreferredTime} />
        {category && <PriceRangeCard categoryId={category} />}

        <Button
          mode="contained"
          onPress={handleSubmit}
          disabled={!category || !description || isEstimating}
          loading={isEstimating}
          style={styles.submitBtn}
          contentStyle={styles.submitBtnContent}
          labelStyle={styles.submitBtnLabel}
        >
          {isEstimating ? 'AI is Estimating...' : 'Find Workers'}
        </Button>
      </ScrollView>

      <Portal>
        <Modal
          visible={showEstimation}
          onDismiss={() => setShowEstimation(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <View style={styles.estimationCard}>
            <View style={styles.estimationHeader}>
              <View style={styles.aiIconBadge}>
                <IndianRupee size={20} color="#1D4ED8" />
              </View>
              <View>
                <Text style={styles.estimationTitle}>Cost Estimation</Text>
                <Text style={styles.estimationSubtitle}>Estimated ranges for {selectedCategory?.name}</Text>
              </View>
            </View>

            <View style={styles.breakdownContainer}>
              <View style={styles.breakdownRow}>
                <View style={[styles.complexityBadge, { backgroundColor: '#ECFDF5' }]}>
                  <Text style={[styles.complexityText, { color: '#047857' }]}>Normal</Text>
                </View>
                <Text style={styles.breakdownPrice}>₹200 - ₹450</Text>
              </View>
              <View style={[styles.breakdownRow, styles.activeBreakdownRow]}>
                <View style={[styles.complexityBadge, { backgroundColor: '#EFF6FF' }]}>
                  <Text style={[styles.complexityText, { color: '#1D4ED8' }]}>Medium</Text>
                </View>
                <Text style={styles.breakdownPrice}>₹500 - ₹1,200</Text>
              </View>
              <View style={styles.breakdownRow}>
                <View style={[styles.complexityBadge, { backgroundColor: '#FFF7ED' }]}>
                  <Text style={[styles.complexityText, { color: '#C2410C' }]}>High</Text>
                </View>
                <Text style={styles.breakdownPrice}>₹1,250 - ₹3,000+</Text>
              </View>
            </View>

            <View style={styles.estimateBox}>
              <Text style={styles.estimateLabel}>Recommended Budget</Text>
              <Text style={styles.estimateValue}>₹450 - ₹800</Text>
              <View style={styles.confidenceRow}>
                <ShieldCheck size={12} color="#059669" />
                <Text style={styles.confidenceText}>Based on your job description</Text>
              </View>
            </View>

            <View style={styles.logicSection}>
              <Text style={styles.logicTitle}>Analysis Summary:</Text>
              <View style={styles.logicItem}>
                <Cpu size={14} color="#6B7280" />
                <Text style={styles.logicText}>Complexity: Medium range identified</Text>
              </View>
              <View style={styles.logicItem}>
                <Clock size={14} color="#6B7280" />
                <Text style={styles.logicText}>Expected duration: 1-2 hours</Text>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <Button 
                mode="outlined" 
                onPress={() => setShowEstimation(false)}
                style={styles.modalBackBtn}
                labelStyle={{ color: '#6B7280' }}
              >
                Edit Details
              </Button>
              <Button 
                mode="contained" 
                onPress={handleConfirmMatching}
                style={styles.modalConfirmBtn}
              >
                Find Worker Now
              </Button>
            </View>
          </View>
        </Modal>
      </Portal>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 20,
    paddingBottom: 80,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  labelMarginLess: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  chipScroll: {
    gap: 8,
    paddingRight: 16,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1D4ED8',
  },
  chipUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#1E40AF',
  },
  chipTextUnselected: {
    color: '#6B7280',
  },
  input: {
    backgroundColor: '#F9FAFB',
  },
  uploadBox: {
    height: 100,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E5E7EB',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBoxActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#93C5FD',
    borderStyle: 'solid',
  },
  uploadText: {
    fontSize: 12,
    color: '#6B7280',
  },
  previewContainer: {
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 128,
    borderRadius: 12,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgencyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  urgencyIconBox: {
    width: 32,
    height: 32,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgencyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  urgencyDesc: {
    fontSize: 10,
    color: '#6B7280',
  },
  timeGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  timeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  timeBtnSelected: {
    backgroundColor: '#1D4ED8',
    borderColor: '#1D4ED8',
  },
  timeBtnUnselected: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  timeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeBtnTextSelected: {
    color: '#FFFFFF',
  },
  timeBtnTextUnselected: {
    color: '#4B5563',
  },
  priceCard: {
    padding: 20,
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  priceCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 12,
    color: '#4B5563',
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  priceNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#DBEAFE',
  },
  priceNoticeText: {
    fontSize: 10,
    color: '#6B7280',
    fontStyle: 'italic',
    flex: 1,
  },
  submitBtn: {
    marginTop: 8,
    borderRadius: 16,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  submitBtnContent: {
    height: 52,
  },
  submitBtnLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    padding: 20,
  },
  estimationCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  estimationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  aiIconBadge: {
    width: 44,
    height: 44,
    backgroundColor: '#F5F3FF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estimationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  estimationSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  breakdownContainer: {
    marginBottom: 20,
    gap: 8,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  activeBreakdownRow: {
    backgroundColor: '#FFF',
    borderColor: '#DBEAFE',
    borderWidth: 2,
  },
  complexityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  complexityText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  breakdownPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  estimateBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  estimateLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  estimateValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E40AF',
    marginVertical: 8,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confidenceText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  logicSection: {
    gap: 10,
    marginBottom: 24,
  },
  logicTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#344155',
    marginBottom: 4,
  },
  logicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logicText: {
    fontSize: 12,
    color: '#64748B',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBackBtn: {
    flex: 1,
    borderRadius: 12,
    borderColor: '#E5E7EB',
  },
  modalConfirmBtn: {
    flex: 1.5,
    borderRadius: 12,
    backgroundColor: '#1D4ED8',
  },
});
