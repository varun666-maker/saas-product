import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, Modal, Portal, Button } from 'react-native-paper';
import { Star, MessageCircle, User, CheckCircle2, Clock, ClipboardList, Ban } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_JOBS } from '../data/mockData';

function WorkerInfoCard({ worker, onChat }) {
  if (!worker) return null;
  return (
    <Surface style={styles.workerCard} elevation={1}>
      <View style={styles.avatarBox}>
        <User size={26} color="#1D4ED8" />
      </View>
      <View style={styles.workerInfo}>
        <Text style={styles.workerName}>{worker.name}</Text>
        <View style={styles.ratingRow}>
          <Star size={12} color="#FBBF24" fill="#FBBF24" />
          <Text style={styles.ratingText}>{worker.rating} · {worker.completedJobs} jobs</Text>
        </View>
        <Text style={styles.phoneText}>{worker.phone}</Text>
      </View>
      <TouchableOpacity style={styles.chatBtn} onPress={onChat}>
        <MessageCircle size={20} color="#1D4ED8" />
      </TouchableOpacity>
    </Surface>
  );
}

function ETATimer({ minutes }) {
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
    <View style={styles.etaCard}>
      <View style={styles.etaHeader}>
        <Clock size={16} color="rgba(255,255,255,0.8)" />
        <Text style={styles.etaTitle}>Estimated Arrival</Text>
      </View>
      <Text style={styles.timerText}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </Text>
      <Text style={styles.etaSubtitle}>Worker is on the way</Text>
    </View>
  );
}

function JobTimeline({ steps, currentStep, customerConfirmed }) {
  return (
    <Surface style={styles.timelineCard} elevation={1}>
      <Text style={styles.timelineTitle}>Job Progress</Text>
      <View style={styles.timelineContainer}>
        {steps.map((step, i) => {
          // If customer has confirmed, EVERYTHING is completed.
          // Otherwise, steps before the current step are completed.
          const isCompleted = customerConfirmed ? true : i < currentStep;
          
          // Current step is the active one, UNLESS customer confirmed (then none are "in progress")
          const isCurrent = !customerConfirmed && i === currentStep;

          return (
            <View key={i} style={styles.timelineItem}>
              <View style={styles.timelineNodeBox}>
                <View style={[
                  styles.nodePoint,
                  isCompleted ? styles.nodeCompleted : styles.nodePending,
                  isCurrent && styles.nodeCurrent
                ]}>
                  {isCompleted ? (
                    <CheckCircle2 size={14} color="#FFF" />
                  ) : (
                    <Text style={styles.nodeText}>{i + 1}</Text>
                  )}
                </View>
                {i < steps.length - 1 && (
                  <View style={[styles.nodeLine, isCompleted || (isCurrent && i < currentStep) ? styles.lineCompleted : styles.linePending]} />
                )}
              </View>
              <View style={styles.timelineContent}>
                <Text style={[styles.stepText, isCompleted ? styles.stepTextCompleted : styles.stepTextPending]}>
                  {step}
                </Text>
                {isCurrent && (
                  <Text style={styles.inProgressText}>
                    {i === steps.length - 1 ? "Waiting for your confirmation..." : "In progress..."}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </Surface>
  );
}

export default function JobTracking() {
  const navigation = useNavigation();
  const [activeJob, setActiveJob] = useState(MOCK_JOBS[0]); // Simulate active job context

  if (!activeJob) {
    return (
      <Layout>
        <Header title="Job Status" showBack />
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <ClipboardList size={32} color="#9CA3AF" />
          </View>
          <Text style={styles.emptyText}>No active jobs</Text>
        </View>
      </Layout>
    );
  }

  const [customerConfirmed, setCustomerConfirmed] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(null);

  const CANCEL_REASONS = [
    'Found another provider',
    'Changed my mind',
    'Pricing is too high',
    'Worker is not responding',
    'Other'
  ];

  const handleCancel = () => {
    setShowCancelModal(false);
    // In a real app we would update the store
    alert('Job cancelled. Returning to home...');
    navigation.navigate('Home');
  };

  return (
    <Layout>
      <Header title="Job Status" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <WorkerInfoCard 
          worker={activeJob.worker} 
          onChat={() => navigation.navigate('Chat', { workerName: activeJob.worker?.name })} 
        />

        {activeJob.currentStep >= 1 && activeJob.currentStep < 4 && (
          <ETATimer minutes={15} />
        )}

        <JobTimeline steps={activeJob.timeline} currentStep={activeJob.currentStep} customerConfirmed={customerConfirmed} />

        {activeJob.currentStep < 4 ? (
          <TouchableOpacity style={styles.actionBtnDark} onPress={simulateNext}>
            <Text style={styles.actionBtnTextDark}>
              {activeJob.currentStep === 3 ? 'Worker: Signal Job Done' : 'Simulate Next Step →'}
            </Text>
          </TouchableOpacity>
        ) : !customerConfirmed ? (
          <TouchableOpacity style={styles.actionBtnConfirm} onPress={() => setCustomerConfirmed(true)}>
            <CheckCircle2 size={18} color="#FFF" />
            <Text style={styles.actionBtnTextPrimary}>Confirm Work is Completed</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.actionBtnPrimary}
            onPress={() => navigation.navigate('Payment', { job: activeJob })}
          >
            <Text style={styles.actionBtnTextPrimary}>Proceed to Payment →</Text>
          </TouchableOpacity>
        )}

        {!customerConfirmed && (
          <Button 
            mode="outlined"
            icon={() => <Ban size={16} color="#EF4444" />}
            onPress={() => setShowCancelModal(true)}
            style={styles.cancelButton}
            labelStyle={styles.cancelButtonLabel}
            textColor="#EF4444"
          >
            Cancel Request
          </Button>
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
            <Text style={styles.cancelModalTitle}>Cancel Job?</Text>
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
                Keep Job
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
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  workerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workerInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    color: '#6B7280',
  },
  phoneText: {
    fontSize: 12,
    color: '#1D4ED8',
    marginTop: 2,
  },
  chatBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  etaCard: {
    padding: 24,
    backgroundColor: '#1E3A8A', // Deep premium blue
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  etaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  etaTitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  timerText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
  },
  etaSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  timelineCard: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  timelineContainer: {},
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineNodeBox: {
    alignItems: 'center',
  },
  nodePoint: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  nodeCompleted: {
    backgroundColor: '#1D4ED8',
  },
  nodePending: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  nodeCurrent: {
    borderWidth: 4,
    borderColor: '#DBEAFE',
  },
  nodeText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  nodeLine: {
    width: 2,
    height: 32, // Adjusted height for spacing
    marginTop: -2,
    marginBottom: -2,
    zIndex: 1,
  },
  lineCompleted: {
    backgroundColor: '#93C5FD',
  },
  linePending: {
    backgroundColor: '#E5E7EB',
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 24,
    justifyContent: 'flex-start',
    paddingTop: 4,
  },
  stepText: {
    fontSize: 14,
  },
  stepTextCompleted: {
    fontWeight: '600',
    color: '#1F2937',
  },
  stepTextPending: {
    color: '#9CA3AF',
  },
  inProgressText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#1D4ED8',
    marginTop: 2,
  },
  actionBtnDark: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    alignItems: 'center',
  },
  actionBtnTextDark: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionBtnPrimary: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: '#1D4ED8',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  actionBtnConfirm: {
    flexDirection: 'row',
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#059669', // Emerald 600
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnTextPrimary: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconBox: {
    width: 64,
    height: 64,
    backgroundColor: '#F3F4F6',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
  },
  cancelButton: {
    marginTop: 8,
    borderRadius: 12,
    borderColor: '#FEE2E2',
    borderWidth: 1,
    backgroundColor: '#FEF2F2',
  },
  cancelButtonLabel: {
    fontSize: 14,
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
