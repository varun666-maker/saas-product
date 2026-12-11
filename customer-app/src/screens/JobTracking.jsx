import React, { useState, useEffect, useRef } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Alert, Animated } from 'react-native';
import { Text, Surface, Modal, Portal, Button, Divider, ActivityIndicator } from 'react-native-paper';
import { Star, MessageCircle, User, CheckCircle2, Clock, Ban, Navigation, MapPin, ShieldCheck, Heart, Hourglass } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import LiveMapView from '../components/LiveMapView';
import { MOCK_JOBS } from '../data/mockData';
import api from '../services/api';
import { getSocket } from '../services/socket';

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

function ArrivalCountdown({ minutes, distanceKm }) {
  const [timeLeft, setTimeLeft] = useState((minutes || 15) * 60);

  useEffect(() => {
    setTimeLeft((minutes || 15) * 60);
  }, [minutes]);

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
        <Text style={styles.countdownTitle}>LIVE PRO ARRIVAL</Text>
      </View>
      <Text style={styles.countdownTimer}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </Text>
      <View style={styles.countdownFooter}>
        <MapPin size={12} color="rgba(255,255,255,0.7)" />
        <Text style={styles.countdownMeta}>
          {distanceKm !== null && distanceKm !== undefined
            ? `Currently ${Number(distanceKm).toFixed(1)} km away (live GPS)`
            : 'Sharing live GPS coordinates to your home'}
        </Text>
      </View>
    </Surface>
  );
}

function ModernTimeline({ steps, currentStep, customerConfirmed, timeline }) {
  const getStepTime = (stepIndex) => {
    if (!timeline) return null;
    
    const statusMap = {
      0: ['Job Posted'],
      1: ['Worker Accepted'],
      2: ['Worker En Route', 'Worker on Route'],
      3: ['Work In Progress'],
      4: ['Customer Confirmed — Completed', 'Awaiting Customer Confirmation', 'Completed']
    };
    
    const targetStatuses = statusMap[stepIndex];
    if (!targetStatuses) return null;
    
    const entry = timeline.find(t => 
      targetStatuses.some(status => t.status.toLowerCase() === status.toLowerCase())
    );
    
    if (!entry || !entry.timestamp) return null;
    
    try {
      const date = new Date(entry.timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return null;
    }
  };

  const getStepPrefix = (stepIndex) => {
    const prefixes = {
      0: 'Posted at',
      1: 'Accepted at',
      2: 'Started at',
      3: 'Started at',
      4: 'Completed at'
    };
    return prefixes[stepIndex] || 'Completed at';
  };

  return (
    <View style={styles.modernTimeline}>
      <Text style={styles.timelineHeading}>Live Progress Tracking</Text>
      <View style={styles.timelineBody}>
        {steps.map((step, i) => {
          const isCompleted = customerConfirmed ? true : i < currentStep;
          const isCurrent = !customerConfirmed && i === currentStep;
          const isLast = i === steps.length - 1;
          const stepTime = getStepTime(i);
          const prefix = getStepPrefix(i);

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
                {isCompleted && (
                  <Text style={styles.completedTime}>
                    {stepTime ? `${prefix} ${stepTime}` : 'Done'}
                  </Text>
                )}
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
  const route = useRoute();

  // Resolved job ID from route parameters or active state
  const routeJobId = route?.params?.jobId;
  const [activeJob, setActiveJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(null);
  const [customerConfirmed, setCustomerConfirmed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [waitingForBill, setWaitingForBill] = useState(false);
  const [workerLocation, setWorkerLocation] = useState(null);
  const [liveDistanceKm, setLiveDistanceKm] = useState(null);
  const [liveEtaMinutes, setLiveEtaMinutes] = useState(15);

  // Pulsing animation for waiting state
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (waitingForBill) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [waitingForBill]);

  const fetchJobDetails = async () => {
    try {
      let targetJobId = routeJobId;
      
      // If no route jobId was passed (e.g. user clicked bottom tab directly), search history for any active job
      if (!targetJobId || targetJobId === 'JOB123') {
        const historyRes = await api.get('/jobs/customer/history');
        const historyData = historyRes.data || historyRes;
        if (historyData.success && Array.isArray(historyData.history)) {
          const activeStatuses = ['OPEN', 'ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION'];
          const activeJobInHistory = historyData.history.find(j => activeStatuses.includes(j.status));
          if (activeJobInHistory) {
            targetJobId = activeJobInHistory.id;
          } else {
            targetJobId = null;
          }
        } else {
          targetJobId = null;
        }
      }

      if (!targetJobId) {
        setActiveJob(null);
        setIsLoading(false);
        return;
      }

      const res = await api.get(`/jobs/${targetJobId}`);
      const data = res.data || res;
      if (data.success && data.job) {
        setActiveJob(data.job);
        if (data.job.worker?.lastLat != null && data.job.worker?.lastLng != null) {
          setWorkerLocation({ lat: data.job.worker.lastLat, lng: data.job.worker.lastLng });
        }
        if (data.job.status === 'PENDING_CUSTOMER_CONFIRMATION') {
          setCustomerConfirmed(false);
          setWaitingForBill(false);
        } else if (data.job.status === 'COMPLETED' || data.job.status === 'CLOSED') {
          setCustomerConfirmed(true);
          if (data.job.status === 'COMPLETED' && data.job.serviceCharge != null) {
            setWaitingForBill(false);
            navigation.navigate('ConfirmPayment', {
              job: data.job,
              charges: {
                service: data.job.serviceCharge || 0,
                visit: data.job.visitCharge || 0,
                parts: data.job.partsAmount || 0,
                platform: 25,
                total: data.job.price,
                paymentMethod: data.job.paymentMethod || 'UPI'
              }
            });
          } else if (data.job.status === 'COMPLETED') {
            setWaitingForBill(true);
          } else {
            setWaitingForBill(false);
          }
        }
      } else {
        setActiveJob(null);
      }
    } catch (err) {
      console.error('[JobTracking] Fetch job details error:', err);
      setActiveJob(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
    
    const unsubscribe = navigation.addListener('focus', () => {
      fetchJobDetails();
    });

    return unsubscribe;
  }, [routeJobId, navigation]);

  // Setup sockets and room joining
  useEffect(() => {
    const currentJobId = routeJobId || activeJob?.id;
    if (!currentJobId || currentJobId === 'JOB123') return;

    const socket = getSocket();

    // Join room
    socket.emit('join_job_room', { jobId: currentJobId });
    console.log('[JobTracking] Joined room for job:', currentJobId);

    const handleJobStatusUpdate = (data) => {
      if (data.jobId === currentJobId) {
        console.log('[JobTracking] Real-time job status update received:', data);
        setActiveJob(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            status: data.status,
            currentStep: data.currentStep
          };
        });
        if (data.status === 'COMPLETED') {
          setCustomerConfirmed(true);
        }
      }
    };

    const handleNotification = (notif) => {
      if (notif.jobId === currentJobId && notif.type === 'STATUS_CHANGE') {
        console.log('[JobTracking] Notification status change, reloading...');
        fetchJobDetails();
      }
    };

    const handleBillReady = (data) => {
      if (data.jobId !== currentJobId) return;
      console.log('[JobTracking] bill_ready received:', data);
      setWaitingForBill(false);
      
      // Navigate to ConfirmPayment with the actual charges from the worker
      navigation.navigate('ConfirmPayment', {
        job: activeJob,
        charges: {
          service: data.serviceCharge || 0,
          visit: data.visitCharge || 0,
          parts: data.partsAmount || 0,
          platform: 25,
          total: data.total || 0,
          paymentMethod: data.paymentMethod || 'UPI',
        }
      });
    };

    const handleLocationUpdate = (loc) => {
      if (loc?.lat !== undefined && loc?.lng !== undefined) {
        setWorkerLocation({ lat: loc.lat, lng: loc.lng });
      }
      if (loc?.distanceKm !== null && loc?.distanceKm !== undefined) {
        setLiveDistanceKm(loc.distanceKm);
      }
      if (loc?.etaMinutes !== null && loc?.etaMinutes !== undefined) {
        setLiveEtaMinutes(loc.etaMinutes);
      }
    };

    socket.on('job_status_update', handleJobStatusUpdate);
    socket.on('notification', handleNotification);
    socket.on('bill_ready', handleBillReady);
    socket.on('location_update', handleLocationUpdate);

    return () => {
      socket.emit('leave_job_room', { jobId: currentJobId });
      socket.off('job_status_update', handleJobStatusUpdate);
      socket.off('notification', handleNotification);
      socket.off('bill_ready', handleBillReady);
      socket.off('location_update', handleLocationUpdate);
    };
  }, [routeJobId, activeJob?.id]);

  const CANCEL_REASONS = [
    'Worker delay too high',
    'Self repair attempted',
    'Personal emergency',
    'Other'
  ];

  const handleCancel = async () => {
    try {
      const currentJobId = routeJobId || activeJob?.id;
      await api.post(`/jobs/${currentJobId}/cancel`, {
        reason: cancelReason || 'Customer cancelled',
      });
      setShowCancelModal(false);
      navigation.navigate('HomeTab');
    } catch (err) {
      setShowCancelModal(false);
      Alert.alert(
        'Cancellation Failed',
        err?.response?.data?.message || 'Could not cancel this job. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleConfirmCompletion = async () => {
    setConfirming(true);
    try {
      const currentJobId = routeJobId || activeJob?.id;
      await api.post(`/jobs/${currentJobId}/confirm`);
      setCustomerConfirmed(true);
      setWaitingForBill(true);
      console.log('[JobTracking] Customer confirmed completion, waiting for worker bill:', currentJobId);
    } catch (err) {
      console.error('[JobTracking] Confirm error:', err?.response?.data || err.message);
      Alert.alert(
        'Confirmation Failed',
        err?.response?.data?.message || 'Could not confirm completion. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setConfirming(false);
    }
  };

  const TIMELINE_STEPS = ['Job Posted', 'Worker Accepted', 'Worker on Route', 'Work In Progress', 'Completed'];

  if (isLoading) {
    return (
      <Layout>
        <Header title="Service Connect Tracking" showBack />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading job progress...</Text>
        </View>
      </Layout>
    );
  }

  if (!activeJob) {
    return (
      <Layout>
        <Header title="Service Connect Tracking" showBack />
        <View style={emptyStyles.container}>
          <View style={emptyStyles.iconBox}>
            <MapPin size={48} color="#2563EB" />
          </View>
          <Text style={emptyStyles.title}>No Active Booking</Text>
          <Text style={emptyStyles.description}>
            You don't have any ongoing service bookings right now. When you book a provider, you can track their progress here in real-time.
          </Text>
          <Button
            mode="contained"
            style={emptyStyles.button}
            labelStyle={emptyStyles.buttonLabel}
            onPress={() => navigation.navigate('HomeTab')}
          >
            Book a Service
          </Button>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header title="Service Connect Tracking" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.heartBanner}>
          <Heart size={14} color="#F43F5E" fill="#F43F5E" />
          <Text style={styles.heartText}>Service Connect • Live GPS & Verified Care</Text>
        </View>

        <ProInfoCard 
          worker={activeJob.worker} 
          onChat={() => navigation.navigate('Chat', { jobId: activeJob.id, workerName: activeJob.worker?.name })} 
        />

        {activeJob.currentStep >= 1 && activeJob.currentStep < 4 && (
          <>
            <ArrivalCountdown minutes={liveEtaMinutes} distanceKm={liveDistanceKm} />
            <View style={{ marginBottom: 18 }}>
              <LiveMapView
                origin={
                  workerLocation ||
                  (activeJob.worker?.lastLat != null && activeJob.worker?.lastLng != null
                    ? { lat: activeJob.worker.lastLat, lng: activeJob.worker.lastLng }
                    : {
                        lat: (activeJob.lat ?? 12.2958) + 0.005,
                        lng: (activeJob.lng ?? 76.6394) + 0.005,
                      })
                }
                destination={{
                  lat: activeJob.lat ?? 12.2958,
                  lng: activeJob.lng ?? 76.6394,
                }}
                originLabel={activeJob.worker?.name || 'Professional'}
                destinationLabel="Your Home"
                distanceKm={liveDistanceKm}
                etaMinutes={liveEtaMinutes}
                height={230}
              />
            </View>
          </>
        )}

        <Surface style={styles.progressContainer} elevation={1}>
          <ModernTimeline 
            steps={TIMELINE_STEPS} 
            currentStep={activeJob.currentStep} 
            customerConfirmed={customerConfirmed} 
            timeline={activeJob.timeline}
          />
        </Surface>

        {activeJob.currentStep < 4 ? (
          null
        ) : waitingForBill ? (
          /* ── WAITING FOR WORKER BILL STATE ── */
          <Surface style={styles.waitingCard} elevation={3}>
            <Animated.View style={[styles.waitingIconBg, { transform: [{ scale: pulseAnim }] }]}>
              <Hourglass size={28} color="#059669" />
            </Animated.View>
            <Text style={styles.waitingTitle}>Waiting for Bill</Text>
            <Text style={styles.waitingSub}>
              You confirmed the work ✓ The worker is preparing your final bill. It will appear here automatically.
            </Text>
            <ActivityIndicator color="#059669" size="small" style={{ marginTop: 8 }} />
          </Surface>
        ) : !customerConfirmed ? (
          <TouchableOpacity
            style={[styles.confirmBtn, confirming && styles.btnDisabled]}
            onPress={handleConfirmCompletion}
            disabled={confirming}
          >
            <View style={styles.confirmIconBox}>
              {confirming
                ? <ActivityIndicator color="#FFF" size="small" />
                : <CheckCircle2 size={24} color="#FFF" />
              }
            </View>
            <View>
              <Text style={styles.confirmBtnTitle}>Confirm Work is Completed</Text>
              <Text style={styles.confirmBtnSub}>Verify the results before payment</Text>
            </View>
          </TouchableOpacity>
        ) : null}

        {!customerConfirmed && (
          <TouchableOpacity style={styles.cancelLink} onPress={() => setShowCancelModal(true)}>
            <Ban size={14} color="#EF4444" />
            <Text style={styles.cancelLinkText}>Emergency Cancellation</Text>
          </TouchableOpacity>
        )}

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
    paddingBottom: 100,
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
  /* Waiting for worker bill state */
  waitingCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
  },
  waitingIconBg: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#166534',
    marginTop: 4,
  },
  waitingSub: {
    fontSize: 13,
    color: '#16A34A',
    textAlign: 'center',
    lineHeight: 20,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 32,
  },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 220,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
