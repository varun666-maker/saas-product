import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Image, Animated, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, Switch, Button, Surface, Modal, Portal, Divider, ActivityIndicator } from 'react-native-paper';
import { Upload, AlertTriangle, Clock, IndianRupee, Lightbulb, ArrowRight, X, CheckCircle2, Braille, Sparkles, Cpu, ShieldCheck, MapPin, Map, Zap, Timer, ChevronRight, Info } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES, PRICE_GUIDANCE } from '../data/mockData';

const { width } = Dimensions.get('window');

export default function PostJob({ route }) {
  const navigation = useNavigation();
  const categoryIdFromRoute = route?.params?.categoryId;
  const [category, setCategory] = useState(categoryIdFromRoute || null);
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState(false);
  const [preferredTime, setPreferredTime] = useState('ASAP');
  const [isEstimating, setIsEstimating] = useState(false);
  const [showEstimation, setShowEstimation] = useState(false);
  const [photoAdded, setPhotoAdded] = useState(false);

  React.useEffect(() => {
    if (categoryIdFromRoute) {
      setCategory(categoryIdFromRoute);
    }
  }, [categoryIdFromRoute]);

  const handleSubmit = () => {
    if (!category || !description) return;
    setIsEstimating(true);
    setTimeout(() => {
      setIsEstimating(false);
      setShowEstimation(true);
    }, 2500);
  };

  const handlePickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) setPhotoAdded(true);
  };

  const selectedCategory = SERVICE_CATEGORIES.find(c => c.id === category);

  return (
    <Layout>
      <Header title="Request Care" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Step Indicator */}
          <View style={styles.stepGroup}>
            <Text style={styles.stepTitle}>Customize Your Request</Text>
            <Text style={styles.stepSub}>Refine the details for better matching</Text>
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={styles.labelLuxury}>CORE SERVICE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
              {SERVICE_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[styles.categoryChipLuxury, category === cat.id && styles.categoryChipActive]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.categoryTextLuxury, category === cat.id && styles.categoryTextActive]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* High-Fidelity Capture Card */}
          <Surface style={styles.luxuryInputCard} elevation={2}>
            <View style={styles.inputHeaderRow}>
              <Text style={styles.labelLuxury}>DESCRIPTION</Text>
              <View style={styles.aiHelperBadge}>
                <Sparkles size={10} color="#7C3AED" />
                <Text style={styles.aiHelperText}>AI ASSIST ACTIVE</Text>
              </View>
            </View>

            <TextInput
              mode="flat"
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the issue in detail..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              style={styles.textAreaLuxury}
              underlineColor="transparent"
              activeUnderlineColor="transparent"
              cursorColor="#111827"
            />

            <TouchableOpacity style={[styles.mediaUploadBox, photoAdded && styles.mediaUploadActive]} onPress={handlePickImage} activeOpacity={0.7}>
              {photoAdded ? (
                <View style={styles.uploadRow}>
                  <CheckCircle2 size={20} color="#059669" />
                  <Text style={styles.uploadTextActive}>Visual evidence attached</Text>
                  <X size={16} color="#64748B" style={{ marginLeft: 'auto' }} />
                </View>
              ) : (
                <View style={styles.uploadRow}>
                  <Upload size={20} color="#64748B" />
                  <Text style={styles.uploadText}>Add photos or videos of the issue</Text>
                  <Plus size={16} color="#1D4ED8" style={{ marginLeft: 'auto' }} />
                </View>
              )}
            </TouchableOpacity>
          </Surface>

          {/* Urgency & Time Section - Premium Bento Style */}
          <View style={styles.bentoSection}>
            <TouchableOpacity
              style={[styles.urgencyBento, urgency && styles.urgencyBentoActive]}
              onPress={() => setUrgency(!urgency)}
              activeOpacity={0.8}
            >
              <View style={[styles.urgencyIconCircle, urgency && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Zap size={22} color={urgency ? '#FFF' : '#EF4444'} fill={urgency ? '#FFF' : 'none'} />
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={[styles.urgencyTitle, urgency && { color: '#FFF' }]}>Urgent</Text>
                <Text style={[styles.urgencyDesc, urgency && { color: 'rgba(255,255,255,0.7)' }]}>Response &lt; 30m</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.timeBento}>
              <View style={styles.timeBentoHeader}>
                <Timer size={16} color="#64748B" />
                <Text style={styles.timeBentoTitle}>SCHEDULE</Text>
              </View>
              <View style={styles.timeOptionsContainer}>
                {['ASAP', 'Today', 'Tomorrow'].map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.timeBentoChip, preferredTime === t && styles.timeBentoChipActive]}
                    onPress={() => setPreferredTime(t)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.timeBentoText, preferredTime === t && styles.timeBentoTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Location Selection */}
          <TouchableOpacity style={styles.luxuryLocationCard} activeOpacity={0.8}>
            <View style={styles.locIconLuxury}><MapPin size={22} color="#1D4ED8" /></View>
            <View style={styles.locInfoLuxury}>
              <Text style={styles.locTitleLuxury}>Deliver To</Text>
              <Text style={styles.locSubLuxury} numberOfLines={1}>Apt 4B, Skyview Towers, Mumbai</Text>
            </View>
            <ChevronRight size={18} color="#CBD5E1" />
          </TouchableOpacity>

          {/* Bottom Action Area */}
          <View style={styles.actionContainer}>
            <View style={styles.securitySeal}>
              <ShieldCheck size={14} color="#059669" />
              <Text style={styles.securityText}>Verified Platform Specialists Only</Text>
            </View>

            <TouchableOpacity
              style={[styles.premiumFindBtn, (!category || !description) && styles.premiumBtnDisabled]}
              onPress={handleSubmit}
              disabled={!category || !description || isEstimating}
              activeOpacity={0.9}
            >
              {isEstimating ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Text style={styles.premiumFindBtnText}>Find Professionals</Text>
                  <View style={styles.arrowIconCircle}>
                    <ArrowRight size={18} color="#111827" />
                  </View>
                </>
              )}
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* AI Estimation Overlay */}
      {showEstimation && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 1000, elevation: 100 }]}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: 60, paddingBottom: 60 }}
            showsVerticalScrollIndicator={false}
          >
            <Surface style={styles.modalCard} elevation={8}>
              <View style={styles.modalGlow} />
              <View style={styles.aiBadgeLuxury}>
                <Cpu size={14} color="#FFF" />
                <Text style={styles.aiBadgeTextLuxury}>AI MARKET ANALYSIS</Text>
              </View>

              <Text style={styles.modalHeaderTitleLuxury}>Price Analysis</Text>
              <Text style={styles.modalHeaderSubtitle}>Based on market rates for {selectedCategory?.name} in your area</Text>

              {/* Price Spectrum */}
              <View style={styles.spectrumContainer}>
                <View style={styles.spectrumItem}>
                  <Text style={styles.spectrumLabel}>LOW</Text>
                  <Text style={styles.spectrumPrice}>₹350-500</Text>
                </View>
                <View style={styles.spectrumSeparator} />
                <View style={[styles.spectrumItem, styles.spectrumItemActive]}>
                  <Text style={[styles.spectrumLabel, { color: '#111827' }]}>MEDIUM</Text>
                  <Text style={[styles.spectrumPrice, { color: '#111827' }]}>₹600-900</Text>
                </View>
                <View style={styles.spectrumSeparator} />
                <View style={styles.spectrumItem}>
                  <Text style={styles.spectrumLabel}>HIGH</Text>
                  <Text style={styles.spectrumPrice}>₹1k-1.5k</Text>
                </View>
              </View>

              <View style={styles.estimationHero}>
                <Text style={styles.estLabelLuxury}>ESTIMATED FAIR AVERAGE</Text>
                <Text style={styles.estValueLuxury}>₹750</Text>
                <View style={styles.accuracyTag}>
                  <Sparkles size={12} color="#7C3AED" />
                  <Text style={styles.accuracyText}>92% Price Certainty</Text>
                </View>
              </View>

              {/* Job Details Derived from AI */}
              <View style={styles.detailListLuxury}>
                <View style={styles.detailItemLuxury}>
                  <View style={[styles.detailIconBox, { backgroundColor: '#F0F9FF' }]}><Info size={16} color="#0369A1" /></View>
                  <View style={styles.detailTextContent}>
                    <Text style={styles.detailLabelLuxury}>Complexity Note</Text>
                    <Text style={styles.detailValueLuxury}>Standard maintenance detected</Text>
                  </View>
                </View>
                <View style={styles.detailItemLuxury}>
                  <View style={styles.detailIconBox}><Clock size={16} color="#64748B" /></View>
                  <View style={styles.detailTextContent}>
                    <Text style={styles.detailLabelLuxury}>Est. Duration</Text>
                    <Text style={styles.detailValueLuxury}>60 - 90 Minutes</Text>
                  </View>
                </View>
              </View>

              <View style={styles.modalActionsLuxury}>
                <TouchableOpacity style={styles.modalSecondaryBtn} onPress={() => setShowEstimation(false)}>
                  <Text style={styles.modalSecondaryText}>Adjust</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalPrimaryBtn} onPress={() => { setShowEstimation(false); navigation.navigate('WorkerMatching'); }}>
                  <Text style={styles.modalPrimaryText}>Match Now</Text>
                  <ArrowRight size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            </Surface>
          </ScrollView>
        </View>
      )}

    </Layout>
  );
}

const Plus = ({ size, color, style }) => (
  <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
    <View style={{ width: 2, height: size, backgroundColor: color, position: 'absolute' }} />
    <View style={{ width: size, height: 2, backgroundColor: color, position: 'absolute' }} />
  </View>
);

const styles = StyleSheet.create({
  scrollContent: {
    padding: 24,
    gap: 32,
    paddingBottom: 120,
  },
  stepGroup: {
    gap: 8,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -1,
  },
  stepSub: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
  },
  section: {
    gap: 16,
  },
  labelLuxury: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1.5,
  },
  categoryScroll: {
    gap: 10,
  },
  categoryChipLuxury: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  categoryChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
    shadowColor: '#111827',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  categoryTextLuxury: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '700',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  luxuryInputCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#F8FAFC',
  },
  inputHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiHelperBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  aiHelperText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#7C3AED',
    letterSpacing: 0.5,
  },
  textAreaLuxury: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    fontSize: 16,
    fontWeight: '500',
    minHeight: 100,
    paddingTop: 12,
  },
  mediaUploadBox: {
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 20,
  },
  mediaUploadActive: {
    borderStyle: 'solid',
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  uploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  uploadText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '700',
  },
  uploadTextActive: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '800',
  },
  bentoSection: {
    flexDirection: 'row',
    gap: 12,
  },
  urgencyBento: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  urgencyBentoActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  urgencyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgencyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
  },
  urgencyDesc: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
    marginTop: 2,
    textAlign: 'center',
  },
  timeBento: {
    flex: 1.2,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
  },
  timeBentoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeBentoTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  timeOptionsContainer: {
    gap: 8,
  },
  timeBentoChip: {
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  timeBentoChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  timeBentoText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#64748B',
  },
  timeBentoTextActive: {
    color: '#FFF',
  },
  luxuryLocationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
  },
  locIconLuxury: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locInfoLuxury: {
    flex: 1,
  },
  locTitleLuxury: {
    fontSize: 11,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  locSubLuxury: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
    marginTop: 2,
  },
  actionContainer: {
    gap: 16,
  },
  securitySeal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  securityText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '700',
  },
  premiumFindBtn: {
    backgroundColor: '#111827',
    height: 56,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 6,
  },
  premiumBtnDisabled: {
    backgroundColor: '#E2E8F0',
    elevation: 0,
    shadowOpacity: 0,
  },
  premiumFindBtnText: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  arrowIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 40,
    padding: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  modalGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    backgroundColor: 'rgba(124, 58, 237, 0.05)',
    borderRadius: 100,
  },
  aiBadgeLuxury: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 24,
  },
  aiBadgeTextLuxury: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
  },
  modalHeaderTitleLuxury: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1E293B',
  },
  modalHeaderSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    fontWeight: '500',
    marginBottom: 32,
  },
  estimationHero: {
    backgroundColor: '#F8FAFC',
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  estLabelLuxury: {
    fontSize: 11,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  spectrumContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  spectrumItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  spectrumItemActive: {
    backgroundColor: '#FFF',
    paddingVertical: 10,
    borderRadius: 14,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  spectrumLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  spectrumPrice: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
  },
  spectrumSeparator: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  estValueLuxury: {
    fontSize: 42,
    fontWeight: '900',
    color: '#111827',
  },
  accuracyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  accuracyText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#7C3AED',
  },
  detailListLuxury: {
    gap: 20,
    marginBottom: 40,
  },
  detailItemLuxury: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  detailIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTextContent: {
    gap: 2,
  },
  detailLabelLuxury: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
  },
  detailValueLuxury: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  modalActionsLuxury: {
    flexDirection: 'row',
    gap: 12,
  },
  modalSecondaryBtn: {
    flex: 1,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#64748B',
  },
  modalPrimaryBtn: {
    flex: 2,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#111827',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  modalPrimaryText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
  },
});
