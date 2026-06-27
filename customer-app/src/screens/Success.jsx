import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Animated, Platform, KeyboardAvoidingView } from 'react-native';
import { Text, TextInput, Surface, Divider, ActivityIndicator } from 'react-native-paper';
import { CheckCircle2, User, Camera, Star, ArrowLeft, Image as ImageIcon, Sparkles, MessageSquare, ShieldCheck, ChevronRight, Share2, Heart, Award } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import StarRating from '../components/StarRating';
import api from '../services/api';

const { width } = Dimensions.get('window');

export default function Success({ route }) {
  const navigation = useNavigation();
  const [selectedJob, setSelectedJob] = useState(route?.params?.job || null);
  const amount = route?.params?.amount || 0;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [photoAdded, setPhotoAdded] = useState(false);
  const [showPaymentHeader, setShowPaymentHeader] = useState(!!route?.params?.isFreshPayment);

  const [completedJobs, setCompletedJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (showPaymentHeader) {
      const timer = setTimeout(() => {
        setShowPaymentHeader(false);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [showPaymentHeader]);

  useEffect(() => {
    if (!selectedJob) {
      const fetchHistory = async () => {
        try {
          setIsLoading(true);
          const response = await api.get('/jobs/customer/history');
          const data = response.data || response;
          const success = response.success || response.data?.success;
          if (success) {
            const filtered = (data.history || []).filter(j => 
              (j.status === 'COMPLETED' || j.status === 'CLOSED') && j.worker
            );
            setCompletedJobs(filtered);
          }
        } catch (error) {
          console.error('[Success] Error fetching completed jobs:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchHistory();
    }
  }, [selectedJob]);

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

  const handleSubmit = async () => {
    if (!selectedJob || rating === 0) return;
    try {
      setSubmitted(true);
      await api.post(`/jobs/${selectedJob.id}/feedback`, {
        rating,
        comment
      });
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      }, 2500);
    } catch (err) {
      console.error('[Success] Error submitting feedback:', err);
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      }, 2500);
    }
  };

  if (submitted) {
    return (
      <Layout>
        <View style={styles.successFullContainer}>
          <View style={styles.celebrationBg} />
          <Surface style={styles.submissionSuccessCard} elevation={8}>
            <View style={styles.pulseContainer}>
              <View style={styles.pulseRing} />
              <CheckCircle2 size={48} color="#059669" />
            </View>
            <Text style={styles.submissionTitle}>Insight Published!</Text>
            <Text style={styles.submissionSub}>
              Your perspective helps {selectedJob?.worker?.name || 'our experts'} deliver excellence.
            </Text>
            <View style={styles.xpBadge}>
              <Award size={14} color="#F59E0B" />
              <Text style={styles.xpText}>+20 COMMUNITY POINTS</Text>
            </View>
            <TouchableOpacity style={styles.returnBtn} onPress={() => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] })}>
              <Text style={styles.returnBtnText}>Back to Dashboard</Text>
            </TouchableOpacity>
          </Surface>
        </View>
      </Layout>
    );
  }

  const SuccessHeader = () => (
    <Surface style={styles.paymentReceiptHero} elevation={10}>
      <View style={styles.receiptLine1} />
      <View style={styles.receiptLine2} />
      <View style={styles.receiptIconBox}>
        <ShieldCheck size={32} color="#FFF" />
      </View>
      <Text style={styles.receiptStatusLabel}>PAYMENT SECURED</Text>
      <View style={styles.amountDisplayRow}>
        <Text style={styles.currencySymbol}>₹</Text>
        <Text style={styles.receiptAmountText}>{amount}</Text>
      </View>
      <View style={styles.receiptFooterBadge}>
        <CheckCircle2 size={12} color="#10B981" />
        <Text style={styles.receiptFooterText}>TRANSACTION VERIFIED</Text>
      </View>
    </Surface>
  );

  return (
    <Layout>
      <Header
        title={selectedJob ? "Service Review" : "Rate Your Pros"}
        showBack
        onBack={selectedJob ? () => setSelectedJob(null) : undefined}
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContentLuxury} showsVerticalScrollIndicator={false}>

          {showPaymentHeader && <SuccessHeader />}

          {!selectedJob ? (
            isLoading ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#1D4ED8" />
              </View>
            ) : completedJobs.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Text style={{ color: '#6B7280', fontSize: 14, fontWeight: '600' }}>No completed services to review.</Text>
              </View>
            ) : (
              <View style={styles.rateListingSection}>
                <View style={styles.listingHeaderLuxury}>
                  <Text style={styles.listingTitleLuxury}>Experience History</Text>
                  <Text style={styles.listingSubLuxury}>Select a professional to share your thoughts</Text>
                </View>
                <View style={styles.rateGridLuxury}>
                  {completedJobs.map(job => (
                    <TouchableOpacity
                      key={job.id}
                      style={styles.rateItemCardLuxury}
                      onPress={() => setSelectedJob(job)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.rateItemAvatarLuxury}>
                        <Text style={styles.rateItemInitialLuxury}>{job.worker?.name?.charAt(0)}</Text>
                        <View style={styles.rateItemLevelBadge}><Star size={8} color="#FFF" fill="#FFF" /></View>
                      </View>
                      <View style={styles.rateItemInfoLuxury}>
                        <Text style={styles.rateItemNameLuxury}>{job.worker?.name}</Text>
                        <Text style={styles.rateItemMetaLuxury}>
                          {job.categoryName || job.category} • {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : job.date}
                        </Text>
                      </View>
                      <View style={styles.rateActionIconCircle}>
                        <ChevronRight size={16} color="#64748B" />
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )
          ) : (
            <Surface style={styles.luxuryReviewForm} elevation={4}>
              <View style={styles.reviewContextHero}>
                <View style={styles.workerHeroAvatar}>
                  <Text style={styles.workerHeroInitial}>{selectedJob.worker?.name?.charAt(0)}</Text>
                </View>
                <View style={styles.workerHeroDetails}>
                  <Text style={styles.reviewHeroTitle}>Reflect on your care</Text>
                  <Text style={styles.reviewHeroSub}>Your session with {selectedJob.worker?.name} has ended</Text>
                </View>
              </View>

              <Divider style={styles.formDividerLuxury} />

              {/* Scale Section */}
              <View style={styles.ratingScaleZone}>
                <Text style={styles.scaleLabelLuxury}>SERVICE QUALITY</Text>
                <View style={styles.starContainerLuxury}>
                  <StarRating rating={rating} setRating={setRating} size="xl" />
                </View>
                {rating > 0 && (
                  <Animated.View style={styles.sentimentBadgeLuxury}>
                    <Text style={styles.sentimentTextLuxury}>
                      {rating === 5 ? "Exceptional Craftsmanship" :
                        rating >= 4 ? "Premium Service" :
                          rating >= 3 ? "Standard Delivery" : "Needs Management"}
                    </Text>
                  </Animated.View>
                )}
              </View>

              {/* Critique Input */}
              <View style={styles.critiqueSection}>
                <View style={styles.critiqueHeaderRow}>
                  <Text style={styles.scaleLabelLuxury}>DETAILED INSIGHTS</Text>
                  <Text style={styles.countHint}>Optional</Text>
                </View>
                <TextInput
                  value={comment}
                  onChangeText={setComment}
                  placeholder="How was the punctuality, cleanup, and efficiency?"
                  placeholderTextColor="#94A3B8"
                  mode="flat"
                  multiline
                  numberOfLines={4}
                  style={styles.critiqueInputLuxury}
                  underlineColor="transparent"
                  activeUnderlineColor="transparent"
                />
              </View>

              {/* Visual Evidence */}
              <TouchableOpacity
                style={[styles.evidenceBoxLuxury, photoAdded && styles.evidenceBoxActive]}
                onPress={handlePickImage}
                activeOpacity={0.7}
              >
                {photoAdded ? (
                  <View style={styles.evidenceRowLuxury}>
                    <View style={styles.evidenceIconCircle}><ImageIcon size={18} color="#059669" /></View>
                    <Text style={styles.evidenceTextActiveLuxury}>Visuals Captured</Text>
                    <CheckCircle2 size={16} color="#059669" style={{ marginLeft: 'auto' }} />
                  </View>
                ) : (
                  <View style={styles.evidenceRowLuxury}>
                    <Camera size={20} color="#64748B" />
                    <Text style={styles.evidenceTextPlaceholderLuxury}>Share a photo of the completed work</Text>
                  </View>
                )}
              </TouchableOpacity>

              <View style={styles.formFooterLuxury}>
                <TouchableOpacity
                  style={[styles.submitBtnLuxury, rating === 0 && styles.submitBtnDisabledLuxury]}
                  onPress={handleSubmit}
                  disabled={rating === 0}
                  activeOpacity={0.9}
                >
                  <Text style={styles.submitBtnTextLuxury}>Publish Public Review</Text>
                  <View style={styles.submitIconBoxLuxury}><Sparkles size={16} color="#111827" /></View>
                </TouchableOpacity>

                <View style={styles.trustFooterLuxury}>
                  <ShieldCheck size={12} color="#94A3B8" />
                  <Text style={styles.trustFooterTextLuxury}>Your identity is protected. Feedback is public.</Text>
                </View>
              </View>
            </Surface>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContentLuxury: {
    padding: 24,
    gap: 24,
    paddingBottom: 60,
  },
  headerBackBtnLuxury: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginRight: 10,
  },
  paymentReceiptHero: {
    backgroundColor: '#111827',
    borderRadius: 36,
    padding: 32,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
  },
  receiptIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 20,
  },
  receiptStatusLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 2,
    marginBottom: 8,
  },
  amountDisplayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    marginBottom: 24,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '900',
    color: '#3B82F6',
    marginTop: 8,
  },
  receiptAmountText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -1,
  },
  receiptFooterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  receiptFooterText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: 0.5,
  },
  receiptLine1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  receiptLine2: {
    position: 'absolute',
    bottom: -30,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  rateListingSection: {
    gap: 20,
  },
  listingHeaderLuxury: {
    gap: 6,
    paddingLeft: 4,
  },
  listingTitleLuxury: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  listingSubLuxury: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  rateGridLuxury: {
    gap: 12,
  },
  rateItemCardLuxury: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
  },
  rateItemAvatarLuxury: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rateItemInitialLuxury: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
  },
  rateItemLevelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  rateItemInfoLuxury: {
    flex: 1,
  },
  rateItemNameLuxury: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  rateItemMetaLuxury: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginTop: 2,
  },
  rateActionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  luxuryReviewForm: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  reviewContextHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  workerHeroAvatar: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#1E1B4B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workerHeroInitial: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
  },
  workerHeroDetails: {
    flex: 1,
  },
  reviewHeroTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E293B',
  },
  reviewHeroSub: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
  },
  formDividerLuxury: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 32,
  },
  ratingScaleZone: {
    alignItems: 'center',
    gap: 20,
    marginBottom: 40,
  },
  scaleLabelLuxury: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 2,
  },
  starContainerLuxury: {
    backgroundColor: '#F8FAFC',
    padding: 20,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
  },
  sentimentBadgeLuxury: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  sentimentTextLuxury: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFF',
  },
  critiqueSection: {
    gap: 12,
    marginBottom: 32,
  },
  critiqueHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countHint: {
    fontSize: 10,
    color: '#CBD5E1',
    fontWeight: '700',
  },
  critiqueInputLuxury: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    fontSize: 15,
    fontWeight: '500',
    minHeight: 100,
    color: '#1E293B',
  },
  evidenceBoxLuxury: {
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 16,
    marginBottom: 32,
  },
  evidenceBoxActive: {
    borderStyle: 'solid',
    borderColor: '#059669',
    backgroundColor: '#ECFDF5',
  },
  evidenceRowLuxury: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  evidenceIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  evidenceTextPlaceholderLuxury: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '700',
  },
  evidenceTextActiveLuxury: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '800',
  },
  formFooterLuxury: {
    gap: 20,
  },
  submitBtnLuxury: {
    height: 56,
    backgroundColor: '#111827',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  submitBtnDisabledLuxury: {
    backgroundColor: '#F1F5F9',
    elevation: 0,
    shadowOpacity: 0,
  },
  submitBtnTextLuxury: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  submitIconBoxLuxury: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustFooterLuxury: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  trustFooterTextLuxury: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  successFullContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    position: 'relative',
  },
  celebrationBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F8FAFC',
  },
  submissionSuccessCard: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 40,
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  pulseContainer: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  submissionTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#111827',
  },
  submissionSub: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginTop: 8,
  },
  xpText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#D97706',
    letterSpacing: 0.5,
  },
  returnBtn: {
    marginTop: 24,
    height: 60,
    width: '100%',
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
});
