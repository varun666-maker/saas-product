import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text, Surface, Modal, Portal, Button, Divider } from 'react-native-paper';
import { Star, MessageCircle, User, CheckCircle2, Clock, ClipboardList, Ban, Navigation, MapPin, ShieldCheck, Heart } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_JOBS } from '../data/mockData';

function ProInfoCard({ worker, onChat }) {
  if (!worker) return null;
  return (
    <Surface style={styles.proCard} elevation={2}>
      <View style={styles.proAvatarContainer}>
        <View style={styles.proAvatar}>
          <User size={28} color="#1D4ED8" />
        </View>
        <ShieldCheck size={18} color="#10B981" style={styles.verifiedIcon} />
      </View>
      <View style={styles.proInfo}>
        <Text style={styles.proName}>{worker.name}</Text>
        <View style={styles.proRatingRow}>
          <Star size={12} color="#F59E0B" fill="#F59E0B" />
          <Text style={styles.proRatingText}>{worker.rating} • Top Rated Pro</Text>
        </View>
        <Text style={styles.proMeta}>Arriving with official tool kit</Text>
      </View>
      <TouchableOpacity style={styles.commBtn} onPress={onChat}>
        <MessageCircle size={22} color="#FFF" />
      </TouchableOpacity>
    </Surface>
  );
}

function ArrivalCountdown({ minutes }) {
  const [timeLeft, setTimeLeft] = useState(minutes * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <Surface style={styles.countdownCard} elevation={4}>
      <View style={styles.countdownHeader}>
        <Navigation size={16} color="#FFF" />
        <Text style={styles.countdownTitle}>PRO EN ROUTE</Text>
      </View>
      <Text style={styles.countdownTimer}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </Text>
      <View style={styles.countdownFooter}>
        <MapPin size={12} color="rgba(255,255,255,0.7)" />
        <Text style={styles.countdownMeta}>Currently 1.2km away from your home</Text>
      </View>
    </Surface>
  );
}

function ModernTimeline({ steps, currentStep, customerConfirmed }) {
  return (
    <View style={styles.modernTimeline}>
      <Text style={styles.timelineHeading}>Live Progress Tracking</Text>
      <View style={styles.timelineBody}>
        {steps.map((step, i) => {
          const isCompleted = customerConfirmed ? true : i < currentStep;
          const isCurrent = !customerConfirmed && i === currentStep;
          const isLast = i === steps.length - 1;

          return (
            <View key={i} style={styles.modernTimelineItem}>
              <View style={styles.modernNodeCol}>
                <View style={[
                  styles.modernNode,
                  isCompleted ? styles.modernNodeDone : isCurrent ? styles.modernNodeCurrent : styles.modernNodeNext
                ]}>
                  {isCompleted ? <CheckCircle2 size={16} color="#FFF" /> : <View style={styles.nodeInnerDot} />}
                </View>
                {!isLast && <View style={[styles.modernLine, isCompleted ? styles.lineDone : styles.lineNext]} />}
              </View>
              <View style={styles.modernContent}>
                <Text style={[styles.modernStepTitle, isCompleted || isCurrent ? styles.titleActive : styles.titlePending]}>
                  {step}
                </Text>
                {isCurrent && (
                  <View style={styles.activeStatusBadge}>
                    <Text style={styles.activeStatusText}>
                      {i === steps.length - 1 ? "Pending Confirmation" : "In Progress"}
                    </Text>
                  </View>
                )}
                {isCompleted && <Text style={styles.completedTime}>Completed at {12 + i}:30 PM</Text>}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function JobTracking() {
  const navigation = useNavigation();
  const [activeJob, setActiveJob] = useState(MOCK_JOBS[0]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(null);
  const [customerConfirmed, setCustomerConfirmed] = useState(false);

  const CANCEL_REASONS = [
    'Worker delay too high',
    'Self repair attempted',
    'Personal emergency',
    'Other'
  ];

  const handleCancel = () => {
    setShowCancelModal(false);
    navigation.navigate('Home');
  };

  const simulateNext = () => {
    if (activeJob.currentStep < 4) {
      setActiveJob({ ...activeJob, currentStep: activeJob.currentStep + 1 });
    }
  };

  return (
    <Layout>
      <Header title="SafeHome Tracking" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.heartBanner}>
          <Heart size={14} color="#F43F5E" fill="#F43F5E" />
          <Text style={styles.heartText}>Your home safety is our top priority</Text>
        </View>

        <ProInfoCard 
          worker={activeJob.worker} 
          onChat={() => navigation.navigate('Chat', { workerName: activeJob.worker?.name })} 
        />

        {activeJob.currentStep >= 1 && activeJob.currentStep < 4 && (
          <ArrivalCountdown minutes={15} />
        )}

        <Surface style={styles.progressContainer} elevation={1}>
          <ModernTimeline steps={activeJob.timeline} currentStep={activeJob.currentStep} customerConfirmed={customerConfirmed} />
        </Surface>

        {activeJob.currentStep < 4 ? (
          <TouchableOpacity style={styles.simBtn} onPress={simulateNext}>
            <Text style={styles.simBtnText}>
              {activeJob.currentStep === 3 ? 'Sync Worker Status Done' : 'Next Step (Simulation)'}
            </Text>
          </TouchableOpacity>
        ) : !customerConfirmed ? (
          <TouchableOpacity style={styles.confirmBtn} onPress={() => setCustomerConfirmed(true)}>
            <View style={styles.confirmIconBox}><CheckCircle2 size={24} color="#FFF" /></View>
            <View>
              <Text style={styles.confirmBtnTitle}>Confirm Work is Completed</Text>
              <Text style={styles.confirmBtnSub}>Verify the results before payment</Text>
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.payBtnMain}
            onPress={() => navigation.navigate('ConfirmPayment', { job: activeJob })}
          >
            <Text style={styles.payBtnText}>Proceed to Secure Payment</Text>
            <ShieldCheck size={20} color="#FFF" />
          </TouchableOpacity>
        )}

        {!customerConfirmed && (
          <TouchableOpacity style={styles.cancelLink} onPress={() => setShowCancelModal(true)}>
            <Ban size={14} color="#EF4444" />
            <Text style={styles.cancelLinkText}>Emergency Cancellation</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>

      <Portal>
        <Modal
          visible={showCancelModal}
          onDismiss={() => setShowCancelModal(false)}
          contentContainerStyle={styles.modalScroll}
        >
          <Surface style={styles.modalPaper} elevation={5}>
            <View style={styles.modalIconBox}><Ban size={32} color="#EF4444" /></View>
            <Text style={styles.modalTitle}>Cancel Service Request?</Text>
            <Text style={styles.modalSub}>This helps us maintain our quality standards.</Text>
            
            <View style={styles.reasonsBox}>
              {CANCEL_REASONS.map((r, i) => (
                <TouchableOpacity 
                  key={i} 
                  style={[styles.reasonRow, cancelReason === r && styles.reasonActive]}
                  onPress={() => setCancelReason(r)}
                >
                  <View style={[styles.radio, cancelReason === r && styles.radioActive]} />
                  <Text style={[styles.reasonTxt, cancelReason === r && styles.reasonTextActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalBottomBtns}>
              <Button mode="text" onPress={() => setShowCancelModal(false)}>Close</Button>
              <Button mode="contained" onPress={handleCancel} disabled={!cancelReason} style={styles.btnDanger}>Confirm Cancel</Button>
            </View>
          </Surface>
        </Modal>
      </Portal>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  heartBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF1F2',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFE4E6',
  },
  heartText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E11D48',
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 24,
    gap: 16,
  },
  proAvatarContainer: {
    position: 'relative',
  },
  proAvatar: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedIcon: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFF',
    borderRadius: 9,
  },
  proInfo: {
    flex: 1,
    gap: 2,
  },
  proName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  proRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proRatingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  proMeta: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '700',
    marginTop: 4,
  },
  commBtn: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownCard: {
    backgroundColor: '#1D4ED8',
    padding: 24,
    borderRadius: 28,
    alignItems: 'center',
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  countdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  countdownTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
  },
  countdownTimer: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFF',
  },
  countdownFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  countdownMeta: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  progressContainer: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
  },
  modernTimeline: {},
  timelineHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 24,
  },
  timelineBody: {
    gap: 4,
  },
  modernTimelineItem: {
    flexDirection: 'row',
    gap: 20,
  },
  modernNodeCol: {
    alignItems: 'center',
    width: 32,
  },
  modernNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  modernNodeDone: {
    backgroundColor: '#059669',
  },
  modernNodeCurrent: {
    backgroundColor: '#3B82F6',
    borderWidth: 4,
    borderColor: '#DBEAFE',
  },
  modernNodeNext: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  nodeInnerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  modernLine: {
    width: 3,
    height: 40,
    marginTop: -2,
    marginBottom: -2,
  },
  lineDone: {
    backgroundColor: '#A7F3D0',
  },
  lineNext: {
    backgroundColor: '#F3F4F6',
  },
  modernContent: {
    flex: 1,
    paddingBottom: 28,
  },
  modernStepTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  titleActive: {
    color: '#1E293B',
  },
  titlePending: {
    color: '#94A3B8',
  },
  activeStatusBadge: {
    backgroundColor: '#EFF6FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  activeStatusText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1D4ED8',
    textTransform: 'uppercase',
  },
  completedTime: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  simBtn: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  simBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  confirmBtn: {
    flexDirection: 'row',
    backgroundColor: '#059669',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignItems: 'center',
    gap: 16,
    shadowColor: '#059669',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  confirmIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  confirmBtnSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  payBtnMain: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    paddingVertical: 20,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  payBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  cancelLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  cancelLinkText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '700',
  },
  modalScroll: {
    padding: 20,
  },
  modalPaper: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 30,
    alignItems: 'center',
  },
  modalIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
  },
  modalSub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  reasonsBox: {
    width: '100%',
    gap: 12,
    marginBottom: 32,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 12,
  },
  reasonActive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  radioActive: {
    borderColor: '#EF4444',
    borderWidth: 6,
  },
  reasonTxt: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '600',
  },
  reasonTextActive: {
    color: '#EF4444',
  },
  modalBottomBtns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 10,
  },
  btnDanger: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#EF4444',
  },
});
