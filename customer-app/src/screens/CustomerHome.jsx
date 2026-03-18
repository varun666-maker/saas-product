import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Button, Modal, Portal, Surface } from 'react-native-paper';
import { ArrowRight, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug, RefreshCcw, Star, User, MapPin, ClipboardList, MessageCircle, Ban, CreditCard, Sparkles, ShieldCheck, Heart } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES, MOCK_JOBS } from '../data/mockData';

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

function ServiceCategoryCard({ category }) {
  const navigation = useNavigation();
  const Icon = ICONS[category.name] || Wrench;

  return (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={() => navigation.getParent().navigate('PostJobTab', { screen: 'PostJob', params: { categoryId: category.id } })}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: category.color + '15' }]}>
        <Icon size={22} color={category.color} />
      </View>
      <Text style={styles.categoryName} numberOfLines={1}>{category.name}</Text>
    </TouchableOpacity>
  );
}

function RecentJobCard({ job }) {
  const navigation = useNavigation();
  const Icon = ICONS[job.category] || Wrench;

  const statusColors = {
    'completed': { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Done' },
    'in-progress': { bg: '#fffbeb', text: '#b45309', border: '#fde68a', label: 'Active' },
    'matching': { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', label: 'Matching' },
  };

  const styleBase = statusColors[job.status] || { bg: '#f3f4f6', text: '#4b5563', border: '#e5e7eb', label: job.status };

  return (
    <TouchableOpacity
      style={styles.jobCard}
      onPress={() => job.status === 'in-progress' ? navigation.navigate('JobTracking') : null}
      activeOpacity={0.7}
    >
      <View style={styles.jobIconBg}>
        <Icon size={18} color="#1D4ED8" />
      </View>
      <View style={styles.jobInfo}>
        <Text style={styles.jobDesc} numberOfLines={1}>{job.description}</Text>
        <Text style={styles.jobMeta}>{job.category} · {job.date}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: styleBase.bg, borderColor: styleBase.border }]}>
        <Text style={[styles.statusText, { color: styleBase.text }]}>{styleBase.label}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function CustomerHome() {
  const navigation = useNavigation();
  const [showCancelModal, setShowCancelModal] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState(null);

  const activeJob = MOCK_JOBS.find(j => j.status === 'in-progress');

  const handleCancel = () => {
    setShowCancelModal(false);
    alert('Job cancelled successfully');
  };

  const CANCEL_REASONS = [
    'Found another provider',
    'Changed my mind',
    'Pricing is too high',
    'Worker is not responding',
    'Other'
  ];

  function ActiveJobCard({ job }) {
    if (!job) return null;

    return (
      <View style={styles.activeJobContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ongoing Care</Text>
          <Text style={styles.sectionSubtitle}>We're currently looking after your home</Text>
        </View>
        <View style={styles.activeJobCard}>
          <TouchableOpacity
            onPress={() => navigation.getParent().navigate('JobTrackingTab')}
            activeOpacity={0.9}
          >
            <View style={styles.activeJobTop}>
              <View style={styles.activeJobAvatar}>
                <User size={24} color="#FFF" />
              </View>
              <View style={styles.activeJobInfo}>
                <Text style={styles.activeJobDesc} numberOfLines={1}>{job.description}</Text>
                <Text style={styles.activeJobWorker}>{job.worker?.name || 'Pro Worker'} • {job.category}</Text>
              </View>
              <View style={styles.trackingPulse}>
                <View style={styles.pulseInner} />
                <MapPin size={18} color="#1D4ED8" />
              </View>
            </View>
          </TouchableOpacity>
          <View style={styles.activeJobButtons}>
            <TouchableOpacity
              style={styles.activeJobChatBtn}
              onPress={() => navigation.navigate('Chat', { workerName: job.worker?.name })}
            >
              <MessageCircle size={18} color="#FFF" />
              <Text style={styles.activeJobChatText}>Message Pro</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.activeJobCancelBtn}
              onPress={() => setShowCancelModal(true)}
            >
              <Ban size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <Layout>
      <Header title="SafeHome" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Emotionally Attractive Hero Banner */}
        <Surface style={styles.heroBanner} elevation={4}>
          <View style={styles.heroBg}>
            <View style={styles.heroCircleLarge} />
            <View style={styles.heroCircleSmall} />
          </View>
          
          <View style={styles.emotionBadge}>
            <Heart size={12} color="#F43F5E" fill="#F43F5E" />
            <Text style={styles.emotionText}>Because your home deserves care</Text>
          </View>
          
          <Text style={styles.heroTitleMain}>Peace of Mind,</Text>
          <Text style={styles.heroTitleSub}>One Tap Away.</Text>
          <Text style={styles.heroSubtitle}>Join 50k+ families who trust SafeHome for their daily maintenance and repairs.</Text>
          
          <TouchableOpacity
            style={styles.heroButton}
            onPress={() => navigation.getParent().navigate('PostJobTab')}
            activeOpacity={0.8}
          >
            <Text style={styles.heroButtonText}>Book Trusted Pro</Text>
            <Sparkles size={14} color="#1D4ED8" />
          </TouchableOpacity>
        </Surface>

        {/* Active Job Highlight */}
        <ActiveJobCard job={activeJob} />

        {/* Services Exploration */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Essential Services</Text>
            <Text style={styles.sectionSubtitle}>Verified professionals for every minor & major repair</Text>
          </View>
          <View style={styles.servicesGrid}>
            {SERVICE_CATEGORIES.map(cat => (
              <ServiceCategoryCard key={cat.id} category={cat} />
            ))}
          </View>
        </View>

        {/* Quick Utility Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Operations</Text>
          </View>
          <View style={styles.categoriesGrid}>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.getParent().navigate('JobTrackingTab')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#EFF6FF' }]}><MapPin size={22} color="#1D4ED8" /></View>
              <Text style={styles.categoryName}>Track</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.getParent().navigate('HistoryTab')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#ECFDF5' }]}><ClipboardList size={22} color="#059669" /></View>
              <Text style={styles.categoryName}>History</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.getParent().navigate('FeedbackTab')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#FEF2F2' }]}><Star size={22} color="#DC2626" /></View>
              <Text style={styles.categoryName}>Review</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.getParent().navigate('JobTrackingTab', { screen: 'ConfirmPayment' })} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#F0F9FF' }]}><CreditCard size={22} color="#0EA5E9" /></View>
              <Text style={styles.categoryName}>Payments</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Trust Footer */}
        <View style={styles.trustFooter}>
          <ShieldCheck size={24} color="#059669" />
          <View>
            <Text style={styles.trustFooterTitle}>SafeHome Guarantee</Text>
            <Text style={styles.trustFooterSub}>24/7 Support & Verified Professionals</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <Portal>
        <Modal
          visible={showCancelModal}
          onDismiss={() => setShowCancelModal(false)}
          contentContainerStyle={styles.cancelModalContainer}
        >
          <View style={styles.cancelModalCard}>
            <Surface style={styles.cancelIconCircle} elevation={4}>
              <Ban size={28} color="#EF4444" />
            </Surface>
            <Text style={styles.cancelModalTitle}>Cancel Request?</Text>
            <Text style={styles.reasonsTitle}>Help us improve our service by telling us why you are canceling.</Text>

            <View style={styles.reasonsList}>
              {CANCEL_REASONS.map((reason, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.reasonItem, cancelReason === reason && styles.reasonItemSelected]}
                  onPress={() => setCancelReason(reason)}
                >
                  <View style={[styles.reasonRadio, cancelReason === reason && styles.reasonRadioSelected]}>
                    {cancelReason === reason && <View style={styles.reasonRadioInner} />}
                  </View>
                  <Text style={[styles.reasonText, cancelReason === reason && styles.reasonTextSelected]}>{reason}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.cancelModalButtons}>
              <TouchableOpacity 
                style={styles.modalBackBtn}
                onPress={() => setShowCancelModal(false)}
              >
                <Text style={styles.modalBackBtnText}>Keep Job</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalCancelBtnAction, !cancelReason && styles.modalBtnDisabled]}
                onPress={handleCancel}
                disabled={!cancelReason}
              >
                <Text style={styles.modalCancelBtnText}>Cancel Anyway</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Portal>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 20,
  },
  heroBanner: {
    margin: 20,
    height: 290,
    backgroundColor: '#1E1B4B',
    borderRadius: 32,
    padding: 30,
    overflow: 'hidden',
    position: 'relative',
  },
  heroBg: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  heroCircleLarge: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  heroCircleSmall: {
    position: 'absolute',
    bottom: -30,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  emotionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  emotionText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  heroTitleMain: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 36,
  },
  heroTitleSub: {
    color: '#3B82F6',
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 36,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginTop: 12,
    fontWeight: '500',
    maxWidth: '90%',
    lineHeight: 20,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF',
    alignSelf: 'flex-start',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 24,
  },
  heroButtonText: {
    color: '#1E1B4B',
    fontSize: 15,
    fontWeight: '900',
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500',
  },
  activeJobContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  activeJobCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  activeJobTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  activeJobAvatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeJobInfo: {
    flex: 1,
  },
  activeJobDesc: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
  },
  activeJobWorker: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    fontWeight: '600',
  },
  trackingPulse: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseInner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(29, 78, 216, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(29, 78, 216, 0.2)',
  },
  activeJobButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  activeJobChatBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#111827',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  activeJobChatText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  activeJobCancelBtn: {
    width: 56,
    height: 56,
    backgroundColor: '#FFF1F2',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFE4E6',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: '47.8%',
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 24,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    elevation: 2,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  categoriesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 20,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    elevation: 1,
  },
  trustFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#ECFDF5',
    marginHorizontal: 20,
    marginTop: 40,
    padding: 20,
    borderRadius: 24,
  },
  trustFooterTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#047857',
  },
  trustFooterSub: {
    fontSize: 12,
    color: '#059669',
    marginTop: 2,
  },
  cancelModalContainer: {
    padding: 24,
  },
  cancelModalCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
  },
  cancelIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  cancelModalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1F2937',
  },
  reasonsTitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 20,
  },
  reasonsList: {
    width: '100%',
    gap: 10,
    marginBottom: 24,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 12,
  },
  reasonItemSelected: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  reasonRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  reasonRadioSelected: {
    borderColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  reasonTextSelected: {
    color: '#EF4444',
  },
  modalBackBtn: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  modalBackBtnText: {
    color: '#475569',
    fontWeight: '800',
    fontSize: 14,
  },
  modalCancelBtnAction: {
    flex: 1.5,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  modalBtnDisabled: {
    backgroundColor: '#CBD5E1',
    shadowOpacity: 0,
    elevation: 0,
  },
  modalCancelBtnText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 15,
  },
  reasonRadioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  cancelModalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
});
