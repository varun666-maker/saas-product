import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Button, Modal, Portal } from 'react-native-paper';
import { ArrowRight, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug, RefreshCcw, Star, User, MapPin, ClipboardList, MessageCircle, Ban } from 'lucide-react-native';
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
  'Cleaning': Wind, // Wind icon for clean
  'AC Repair': Wind,
  'Pest Control': Bug,
};

function ServiceCategoryCard({ category }) {
  const navigation = useNavigation();
  const Icon = ICONS[category.name] || Wrench;

  return (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={() => navigation.navigate('PostJob')}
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
    'completed': { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0', label: 'Done' }, // emerald
    'in-progress': { bg: '#fffbeb', text: '#b45309', border: '#fde68a', label: 'Active' }, // amber
    'matching': { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', label: 'Matching' }, // blue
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

function RebookCard({ job }) {
  const navigation = useNavigation();
  return (
    <View style={styles.rebookCard}>
      <View style={styles.rebookAvatar}>
        <User size={18} color="#1D4ED8" />
      </View>
      <View style={styles.jobInfo}>
        <Text style={styles.jobDesc}>{job.worker?.name}</Text>
        <View style={styles.ratingRow}>
          <Text style={styles.jobMeta}>{job.category} · </Text>
          <Star size={12} color="#fbbf24" fill="#fbbf24" style={{ marginTop: 2 }} />
          <Text style={styles.jobMeta}> {job.worker?.rating}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.rebookButton}
        onPress={() => navigation.navigate('PostJob')}
      >
        <RefreshCcw size={12} color="#fff" />
        <Text style={styles.rebookButtonText}>Rebook</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function CustomerHome() {
  const navigation = useNavigation();
  const [showCancelModal, setShowCancelModal] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState(null);

  const completedJobs = MOCK_JOBS.filter(j => j.status === 'completed');
  const activeJob = MOCK_JOBS.find(j => j.status === 'in-progress');

  const handleCancel = () => {
    setShowCancelModal(false);
    // In a real app we would update the store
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
        <Text style={styles.sectionTitle}>Active Job</Text>
        <TouchableOpacity
          style={styles.activeJobCard}
          onPress={() => navigation.navigate('JobTracking')}
          activeOpacity={0.8}
        >
          <View style={styles.activeJobTop}>
            <View style={styles.activeJobAvatar}>
              <User size={20} color="#1D4ED8" />
            </View>
            <View style={styles.activeJobInfo}>
              <Text style={styles.activeJobDesc} numberOfLines={1}>{job.description}</Text>
              <Text style={styles.activeJobWorker}>{job.worker?.name || 'Worker'} · Worker Assigned</Text>
            </View>
            <View style={styles.activeJobTrackBtn}>
              <MapPin size={16} color="#1D4ED8" />
            </View>
          </View>
          <View style={styles.activeJobButtons}>
            <TouchableOpacity
              style={styles.activeJobChatBtn}
              onPress={(e) => {
                e.stopPropagation(); // Prevent card tap
                navigation.navigate('Chat', { workerName: job.worker?.name });
              }}
            >
              <MessageCircle size={18} color="#FFF" />
              <Text style={styles.activeJobChatText}>Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.activeJobCancelBtn}
              onPress={(e) => {
                e.stopPropagation();
                setShowCancelModal(true);
              }}
            >
              <Ban size={18} color="#EF4444" />
              <Text style={styles.activeJobCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <Layout>
      <Header title="HomeServ" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />
          <Text style={styles.heroTitle}>Home services,</Text>
          <Text style={styles.heroTitle}>at your doorstep</Text>
          <Text style={styles.heroSubtitle}>Trusted workers · Fair prices · Quick response</Text>
          <TouchableOpacity
            style={styles.heroButton}
            onPress={() => navigation.navigate('PostJob')}
            activeOpacity={0.8}
          >
            <Text style={styles.heroButtonText}>Post a Job</Text>
            <ArrowRight size={14} color="#1D4ED8" />
          </TouchableOpacity>
        </View>

        {/* Active Job Section */}
        <ActiveJobCard job={activeJob} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Services</Text>
          <View style={styles.servicesGrid}>
            {SERVICE_CATEGORIES.map(cat => (
              <ServiceCategoryCard key={cat.id} category={cat} />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.categoriesGrid}>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('JobTracking')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#EFF6FF' }]}><MapPin size={22} color="#1D4ED8" /></View>
              <Text style={styles.categoryName}>Track</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('History')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#ECFDF5' }]}><ClipboardList size={22} color="#059669" /></View>
              <Text style={styles.categoryName}>Bookings</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('PostJob')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#FFFBEB' }]}><Zap size={22} color="#D97706" /></View>
              <Text style={styles.categoryName}>Post</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('Feedback')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#FEF2F2' }]}><Star size={22} color="#DC2626" /></View>
              <Text style={styles.categoryName}>Review</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Jobs */}
        {MOCK_JOBS.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Jobs</Text>
            <View style={styles.cardsList}>
              {MOCK_JOBS.slice(0, 3).map(job => (
                <RecentJobCard key={job.id} job={job} />
              ))}
            </View>
          </View>
        )}

        {/* Rebook Section */}
        {completedJobs.length > 0 && (
          <View style={[styles.section, { marginBottom: 30 }]}>
            <Text style={styles.sectionTitle}>Rebook Previous Worker</Text>
            <View style={styles.cardsList}>
              {completedJobs.slice(0, 2).map(job => (
                <RebookCard key={job.id} job={job} />
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <Portal>
        <Modal
          visible={showCancelModal}
          onDismiss={() => setShowCancelModal(false)}
          contentContainerStyle={styles.cancelModalContainer}
        >
          <View style={styles.cancelModalCard}>
            <View style={styles.cancelIconCircle}>
              <Ban size={24} color="#EF4444" />
            </View>
            <Text style={styles.cancelModalTitle}>Cancel Booking?</Text>
            <Text style={styles.cancelModalSubtitle}>Please select a reason for cancellation</Text>

            <View style={styles.reasonsList}>
              {CANCEL_REASONS.map((reason, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.reasonItem,
                    cancelReason === reason && styles.reasonItemSelected
                  ]}
                  onPress={() => setCancelReason(reason)}
                >
                  <View style={[
                    styles.reasonRadio,
                    cancelReason === reason && styles.reasonRadioSelected
                  ]} />
                  <Text style={[
                    styles.reasonText,
                    cancelReason === reason && styles.reasonTextSelected
                  ]}>{reason}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.cancelModalButtons}>
              <Button
                mode="outlined"
                onPress={() => setShowCancelModal(false)}
                style={styles.cancelModalBackBtn}
                labelStyle={{ color: '#6B7280' }}
              >
                Go Back
              </Button>
              <Button
                mode="contained"
                onPress={handleCancel}
                disabled={!cancelReason}
                style={[styles.cancelModalConfirmBtn, !cancelReason && { backgroundColor: '#F3F4F6' }]}
              >
                Confirm Cancel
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
    paddingBottom: 80,
  },
  activeJobContainer: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  activeJobCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  activeJobTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  activeJobAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeJobInfo: {
    flex: 1,
  },
  activeJobDesc: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  activeJobWorker: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  activeJobTrackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeJobButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  activeJobChatBtn: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: '#1D4ED8',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  activeJobCancelBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  activeJobCancelText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },
  activeJobChatText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  heroBanner: {
    margin: 16,
    backgroundColor: '#1E3A8A', // Deep premium blue
    borderRadius: 20,
    padding: 28,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  heroCircle1: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 128,
    height: 128,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 64,
    transform: [{ translateY: -64 }, { translateX: 64 }],
  },
  heroCircle2: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 40,
    transform: [{ translateY: 40 }, { translateX: -40 }],
  },
  heroTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginTop: 6,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF',
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: '#1e3a8a',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  heroButtonText: {
    color: '#1E40AF',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'flex-start',
  },
  categoriesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  serviceCard: {
    width: '22.8%',
    backgroundColor: '#FFF',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '500',
    color: '#374151',
    textAlign: 'center',
  },
  cardsList: {
    gap: 10,
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 4,
  },
  jobIconBg: {
    width: 40,
    height: 40,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jobInfo: {
    flex: 1,
  },
  jobDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  jobMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  rebookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA', // teal-50
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    gap: 12,
  },
  rebookAvatar: {
    width: 40,
    height: 40,
    backgroundColor: '#FFF',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rebookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
  },
  rebookButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  cancelModalContainer: {
    padding: 20,
    justifyContent: 'center',
  },
  cancelModalCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  cancelIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cancelModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },
  cancelModalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginVertical: 12,
  },
  reasonsList: {
    marginVertical: 16,
    gap: 8,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 12,
  },
  reasonItemSelected: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FEE2E2',
  },
  reasonRadio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  reasonRadioSelected: {
    borderColor: '#EF4444',
    borderWidth: 5,
  },
  reasonText: {
    fontSize: 14,
    color: '#4B5563',
  },
  reasonTextSelected: {
    color: '#EF4444',
    fontWeight: '600',
  },
  cancelModalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelModalBackBtn: {
    flex: 1,
    borderRadius: 12,
    borderColor: '#E5E7EB',
  },
  cancelModalConfirmBtn: {
    flex: 1.5,
    borderRadius: 12,
    backgroundColor: '#EF4444',
  },
});
