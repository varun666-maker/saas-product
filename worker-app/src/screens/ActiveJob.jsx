import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Alert, Animated, Linking, Image } from 'react-native';
import { Text, Surface, Divider, ActivityIndicator } from 'react-native-paper';
import { MapPin, Phone, MessageCircle, Navigation, CheckCircle2, User, Clock, ShieldCheck, Flag, AlertTriangle, ShieldAlert, PhoneCall, Hourglass, Radio, Zap, Sparkles, Image as ImageIcon, X } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Modal, Portal } from 'react-native-paper';
import * as Location from 'expo-location';
import { useSelector } from 'react-redux';
import Header from '../components/Header';
import Layout from '../components/Layout';
import LiveMapView from '../components/LiveMapView';
import api, { resolveMediaUrl } from '../services/api';
import { getSocket } from '../services/socket';

export default function ActiveJob() {
  const navigation = useNavigation();
  const route = useRoute();
  const user = useSelector(state => state.user?.user);

  // jobId passed from JobFeed when a job is accepted
  const jobId = route?.params?.jobId || 'JOB123';
  const workerId = route?.params?.workerId || user?.id || activeJob?.workerId;

  const [activeJob, setActiveJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [waitingForCustomer, setWaitingForCustomer] = useState(false);
  const [markingComplete, setMarkingComplete] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [showMap, setShowMap] = useState(false);
  const [workerCoords, setWorkerCoords] = useState(null);
  const [liveDistanceKm, setLiveDistanceKm] = useState(null);
  const [liveEtaMinutes, setLiveEtaMinutes] = useState(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [previewUri, setPreviewUri] = useState(null);

  // Pulsing animation for the waiting state
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (waitingForCustomer) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [waitingForCustomer]);

  const fetchJobDetails = async () => {
    try {
      const res = await api.get(`/jobs/${jobId}`);
      const data = res.data || res;
      if (data.success && data.job) {
        setActiveJob(data.job);
        if (!workerCoords && data.job.worker?.lastLat != null && data.job.worker?.lastLng != null) {
          setWorkerCoords({
            latitude: data.job.worker.lastLat,
            longitude: data.job.worker.lastLng,
          });
        }
        if (data.job.status === 'PENDING_CUSTOMER_CONFIRMATION') {
          setWaitingForCustomer(true);
        } else if (data.job.status === 'COMPLETED') {
          setWaitingForCustomer(false);
          navigation.navigate('CompleteJob', { jobId, workerId: data.job.workerId });
        } else {
          setWaitingForCustomer(false);
        }
      }
    } catch (err) {
      console.error('[ActiveJob] Fetch job details error:', err);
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
  }, [jobId, navigation]);

  // Setup sockets and room joining
  useEffect(() => {
    if (!jobId) return;

    const socket = getSocket();

    // Join room
    socket.emit('join_job_room', { jobId });
    console.log('[ActiveJob] Joined room for job:', jobId);

    const handleCustomerConfirmed = (data) => {
      const confirmedJobId = data?.jobId;
      if (confirmedJobId && confirmedJobId !== jobId) return;
      console.log('[ActiveJob] Customer confirmed! Navigating to billing...');
      setWaitingForCustomer(false);
      navigation.navigate('CompleteJob', { jobId, workerId });
    };

    const handleJobStatusUpdate = (data) => {
      if (data.jobId === jobId) {
        console.log('[ActiveJob] Real-time job status update received:', data);
        setActiveJob(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            status: data.status,
            currentStep: data.currentStep
          };
        });
        if (data.status === 'PENDING_CUSTOMER_CONFIRMATION') {
          setWaitingForCustomer(true);
        } else {
          setWaitingForCustomer(false);
        }
      }
    };

    const handleLocationUpdate = (data) => {
      if (data?.distanceKm !== undefined) setLiveDistanceKm(data.distanceKm);
      if (data?.etaMinutes !== undefined) setLiveEtaMinutes(data.etaMinutes);
    };

    socket.on('customer_confirmed', handleCustomerConfirmed);
    socket.on('job_status_update', handleJobStatusUpdate);
    socket.on('location_update', handleLocationUpdate);

    return () => {
      socket.emit('leave_job_room', { jobId });
      socket.off('customer_confirmed', handleCustomerConfirmed);
      socket.off('job_status_update', handleJobStatusUpdate);
      socket.off('location_update', handleLocationUpdate);
    };
  }, [jobId, workerId]);

  // Automatic real-time GPS streaming while job is active (removes manual "Arriving" clicks)
  useEffect(() => {
    const resolvedWorkerId = activeJob?.workerId || user?.id;
    const isTrackable = activeJob && ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED'].includes(activeJob.status);
    if (!isTrackable || !resolvedWorkerId) return;

    let subscription = null;
    let pollTimer = null;
    let cancelled = false;
    const socket = getSocket();

    const emitCurrentPos = async () => {
      try {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!cancelled && pos?.coords) {
          setWorkerCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
          socket.emit('update_location', {
            workerId: resolvedWorkerId,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            jobId,
          });
        }
      } catch (e) {}
    };

    const startTracking = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted' || cancelled) return;

        setGpsActive(true);
        await emitCurrentPos();

        pollTimer = setInterval(emitCurrentPos, 5000);

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 4000,
            distanceInterval: 15,
          },
          (pos) => {
            if (cancelled || !pos?.coords) return;
            setWorkerCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            socket.emit('update_location', {
              workerId: resolvedWorkerId,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              jobId,
            });
          }
        );
      } catch (err) {
        console.warn('[ActiveJob] GPS tracking unavailable:', err?.message);
      }
    };

    startTracking();
    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      }
    };
  }, [activeJob?.id, activeJob?.status, activeJob?.workerId, user?.id, jobId]);

  const updateJobStatus = async (status) => {
    setUpdatingStatus(true);
    try {
      const res = await api.post(`/jobs/${jobId}/status`, { status });
      const data = res.data || res;
      if (data.success && data.job) {
        setActiveJob(data.job);
        if (!workerCoords && data.job.worker?.lastLat != null && data.job.worker?.lastLng != null) {
          setWorkerCoords({
            latitude: data.job.worker.lastLat,
            longitude: data.job.worker.lastLng,
          });
        }
      }
    } catch (err) {
      console.error('[ActiveJob] Update status error:', err?.response?.data || err.message);
      Alert.alert(
        'Update Failed',
        err?.response?.data?.message || 'Could not update status. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleMarkComplete = async () => {
    setMarkingComplete(true);
    try {
      await api.post(`/jobs/${jobId}/status`, { status: 'PENDING_CUSTOMER_CONFIRMATION' });
      setWaitingForCustomer(true);
      fetchJobDetails();
    } catch (err) {
      console.error('[ActiveJob] Mark complete error:', err?.response?.data || err.message);
      Alert.alert(
        'Update Failed',
        err?.response?.data?.message || 'Could not update job status. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setMarkingComplete(false);
    }
  };

  if (isLoading || !activeJob) {
    return (
      <Layout>
        <Header title="Current Operation" showBack />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
          <ActivityIndicator size="large" color="#1D4ED8" />
          <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading job details...</Text>
        </View>
      </Layout>
    );
  }

  // Format startTime from createdAt
  const startTimeStr = activeJob.createdAt
    ? new Date(activeJob.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '10:30 AM';

  const renderStatusButton = () => {
    if (activeJob.status === 'ACCEPTED' || activeJob.status === 'ON_THE_WAY') {
      return (
        <View style={{ gap: 10 }}>
          <Surface style={{ backgroundColor: '#EFF6FF', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: '#BFDBFE' }} elevation={0}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <Radio size={18} color="#2563EB" />
              <Text style={{ fontSize: 15, fontWeight: '800', color: '#1E3A8A' }}>
                {activeJob.status === 'ACCEPTED' ? 'Auto-Tracking Ready' : 'Live GPS En Route'}
              </Text>
            </View>
            <Text style={{ fontSize: 13, color: '#3B82F6', fontWeight: '600', lineHeight: 18 }}>
              {gpsActive
                ? `Sharing live location automatically${liveDistanceKm !== null ? ` • ${Number(liveDistanceKm).toFixed(1)} km away (~${liveEtaMinutes || 5} min)` : ''}. Arrival is detected automatically within 100m.`
                : 'Enable location permission so the customer can see you on the live map automatically.'}
            </Text>
          </Surface>

          <TouchableOpacity
            style={{ alignSelf: 'center', paddingVertical: 6 }}
            onPress={() => updateJobStatus('WORK_STARTED')}
            disabled={updatingStatus}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B', textDecorationLine: 'underline' }}>
              {updatingStatus ? 'Updating...' : 'GPS unavailable? Tap if already at location'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    } else if (activeJob.status === 'WORK_STARTED') {
      return (
        <View style={{ gap: 12 }}>
          <Surface style={{ backgroundColor: '#FFFBEB', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#FDE68A', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }} elevation={0}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#D97706' }} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#92400E' }}>
                Work In Progress (Auto-Active)
              </Text>
            </View>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#B45309' }}>LIVE</Text>
          </Surface>

          <TouchableOpacity
            style={[styles.primaryActionBtn, markingComplete && styles.btnDisabled]}
            onPress={handleMarkComplete}
            activeOpacity={0.8}
            disabled={markingComplete}
          >
            <View style={styles.primaryIconBox}>
              {markingComplete ? <ActivityIndicator color="#FFF" size="small" /> : <CheckCircle2 size={24} color="#FFF" />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.primaryBtnTitle}>Completed Work</Text>
              <Text style={styles.primaryBtnSub}>Notify customer to confirm & unlock billing</Text>
            </View>
          </TouchableOpacity>
        </View>
      );
    }
  };

  const handleOpenMap = async () => {
    setShowMap(true);
    setMapLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setWorkerCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      }
    } catch (e) {
      console.warn('Error fetching worker location for map:', e);
    } finally {
      setMapLoading(false);
    }
  };

  const renderMapModal = () => {
    if (!showMap) return null;
    const destinationLabel = activeJob?.customer?.name || "Customer's Home";
    const destCoords = {
      lat: activeJob?.lat ?? workerCoords?.latitude ?? 12.2958,
      lng: activeJob?.lng ?? workerCoords?.longitude ?? 76.6394,
    };
    const originCoords = {
      lat: workerCoords?.latitude ?? activeJob?.worker?.lastLat ?? destCoords.lat,
      lng: workerCoords?.longitude ?? activeJob?.worker?.lastLng ?? destCoords.lng,
    };

    return (
      <Portal>
        <Modal
          visible={showMap}
          onDismiss={() => setShowMap(false)}
          contentContainerStyle={styles.mapModalContainer}
        >
          <Surface style={styles.mapCard} elevation={5}>
            <Text style={styles.mapTitle}>Live OpenStreetMap Route</Text>
            <Text style={styles.mapSub}>Tracing route from your GPS to {destinationLabel}</Text>

            {mapLoading ? (
              <View style={styles.mapCanvasBox}>
                <ActivityIndicator size="large" color="#1D4ED8" />
              </View>
            ) : (
              <LiveMapView
                origin={originCoords}
                destination={destCoords}
                originLabel="You (Live GPS)"
                destinationLabel={destinationLabel}
                distanceKm={liveDistanceKm}
                etaMinutes={liveEtaMinutes}
                height={270}
              />
            )}

            <TouchableOpacity style={styles.closeMapBtn} onPress={() => setShowMap(false)}>
              <Text style={styles.closeMapBtnText}>Close Map Navigation</Text>
            </TouchableOpacity>
          </Surface>
        </Modal>
      </Portal>
    );
  };

  return (
    <Layout>
      <Header title="Current Operation" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Customer Profile Card */}
        <Surface style={styles.customerCard} elevation={2}>
          <View style={styles.cardHeader}>
            <View style={styles.avatarBox}>
              <User size={24} color="#1D4ED8" />
            </View>
            <View style={styles.customerInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.customerName}>{activeJob.customer?.name || 'Customer'}</Text>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>{activeJob.customer?.rating || '5.0'}</Text>
                </View>
              </View>
              <Text style={styles.jobType}>{activeJob.categoryName || activeJob.category}</Text>
            </View>
            <View style={styles.actionIcons}>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => {
                  if (activeJob.customer?.phone) {
                    Linking.openURL(`tel:${activeJob.customer.phone}`).catch(() => {});
                  } else {
                    Alert.alert('Phone unavailable', 'Customer phone number is not listed.');
                  }
                }}
              >
                <Phone size={20} color="#059669" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Chat', { jobId: activeJob.id, workerName: activeJob.customer?.name })}><MessageCircle size={20} color="#1D4ED8" /></TouchableOpacity>
            </View>
          </View>

          <Divider style={styles.cardDivider} />

          <View style={styles.locationRow}>
            <MapPin size={18} color="#64748B" />
            <Text style={styles.addressText}>{activeJob.address}</Text>
            <TouchableOpacity style={styles.navBtn} onPress={handleOpenMap}>
              <Navigation size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </Surface>

        {/* Inline Live Map Route to Customer */}
        {(activeJob.lat != null || activeJob.worker?.lastLat != null || workerCoords) && (
          <View>
            <LiveMapView
              origin={{
                lat: workerCoords?.latitude ?? activeJob.worker?.lastLat ?? activeJob.lat,
                lng: workerCoords?.longitude ?? activeJob.worker?.lastLng ?? activeJob.lng,
              }}
              destination={{
                lat: activeJob.lat ?? workerCoords?.latitude ?? activeJob.worker?.lastLat,
                lng: activeJob.lng ?? workerCoords?.longitude ?? activeJob.worker?.lastLng,
              }}
              originLabel="You (Live GPS)"
              destinationLabel={activeJob.customer?.name || 'Customer'}
              distanceKm={liveDistanceKm}
              etaMinutes={liveEtaMinutes}
              height={210}
            />
          </View>
        )}

        {/* Customer Problem, Media & Estimated Earnings Card */}
        <Surface style={styles.customerCard} elevation={2}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#64748B', letterSpacing: 0.6 }}>
              CUSTOMER PROBLEM & DETAILS
            </Text>
            {activeJob.urgency && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EF4444', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                <Zap size={10} color="#FFF" fill="#FFF" />
                <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFF' }}>URGENT</Text>
              </View>
            )}
          </View>

          <Text style={{ fontSize: 17, fontWeight: '800', color: '#0F172A', lineHeight: 23, marginBottom: 12 }}>
            {activeJob.description || 'Service request'}
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <View style={{ backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569' }}>
                Schedule: {activeJob.preferredTime || (activeJob.urgency ? 'Urgent' : 'ASAP')}
              </Text>
            </View>
            {activeJob.estimatedDuration && (
              <View style={{ backgroundColor: '#F5F3FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#DDD6FE' }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#6D28D9' }}>
                  Est. Time: {activeJob.estimatedDuration}
                </Text>
              </View>
            )}
          </View>

          {Array.isArray(activeJob.media) && activeJob.media.length > 0 && (
            <View style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <ImageIcon size={13} color="#64748B" />
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>
                  Attached Photos / Media ({activeJob.media.length})
                </Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {activeJob.media.map((rawUri, idx) => {
                  const uri = resolveMediaUrl(rawUri);
                  return (
                    <TouchableOpacity key={`${rawUri}-${idx}`} onPress={() => setPreviewUri(uri)} activeOpacity={0.85}>
                      <Image
                        source={{ uri }}
                        style={{ width: 82, height: 82, borderRadius: 14, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' }}
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <Divider style={styles.cardDivider} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color="#059669" />
              <View>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>ESTIMATED EARNINGS</Text>
                <Text style={{ fontSize: 11, color: '#64748B' }}>Net take-home after completion</Text>
              </View>
            </View>
            <Text style={{ fontSize: 22, fontWeight: '900', color: '#059669' }}>
              ₹{activeJob.workerEstimatedEarning ?? Math.max(Math.round((activeJob.price || 750) - 25), 150)}
            </Text>
          </View>
        </Surface>

        {/* Job Metrics */}
        <View style={styles.metricsGrid}>
          <Surface style={styles.metricBox} elevation={1}>
            <Clock size={20} color="#1D4ED8" />
            <Text style={styles.metricVal}>{startTimeStr}</Text>
            <Text style={styles.metricLabel}>START TIME</Text>
          </Surface>
          <Surface style={styles.metricBox} elevation={1}>
            <ShieldCheck size={20} color="#059669" />
            <Text style={styles.metricVal} numberOfLines={1}>
              {activeJob.status === 'ACCEPTED'
                ? 'Accepted'
                : activeJob.status === 'ON_THE_WAY'
                  ? 'On The Way'
                  : activeJob.status === 'WORK_STARTED'
                    ? 'In Progress'
                    : activeJob.status === 'PENDING_CUSTOMER_CONFIRMATION'
                      ? 'Confirming'
                      : activeJob.status}
            </Text>
            <Text style={styles.metricLabel}>CURRENT STATUS</Text>
          </Surface>
        </View>

        {/* Action Center — switches between normal actions and waiting state */}
        <View style={styles.actionCenter}>
          <Text style={styles.sectionTitle}>Operational Actions</Text>

          {waitingForCustomer ? (
            /* ── WAITING FOR CUSTOMER STATE ── */
            <Surface style={styles.waitingCard} elevation={3}>
              <Animated.View style={[styles.waitingIconBg, { transform: [{ scale: pulseAnim }] }]}>
                <Hourglass size={32} color="#1D4ED8" />
              </Animated.View>
              <Text style={styles.waitingTitle}>Waiting for Customer</Text>
              <Text style={styles.waitingSub}>
                The customer has been notified to confirm work completion. Once they confirm, you can send the final bill right away.
              </Text>
              <ActivityIndicator color="#1D4ED8" size="small" style={{ marginTop: 12 }} />
            </Surface>
          ) : (
            /* ── NORMAL ACTIONS ── */
            <>
              {renderStatusButton()}

              <TouchableOpacity
                style={styles.secondaryActionBtn}
                activeOpacity={0.7}
                onPress={() => setShowEmergencyModal(true)}
              >
                <Flag size={20} color="#EF4444" />
                <Text style={styles.secondaryBtnText}>Report an Emergency</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.platformBadge}>
          <ShieldCheck size={16} color="#64748B" />
          <Text style={styles.platformText}>INSURED BY SERVICE CONNECT</Text>
        </View>

      </ScrollView>

      <Portal>
        <Modal
          visible={showEmergencyModal}
          onDismiss={() => setShowEmergencyModal(false)}
          contentContainerStyle={styles.emergencyModalContainer}
        >
          <View style={styles.emergencyCard}>
            <View style={styles.emergencyHeader}>
              <Surface style={styles.alertIconBox} elevation={6}>
                <AlertTriangle size={32} color="#EF4444" />
              </Surface>
              <Text style={styles.emergencyTitle}>Safety Assistance</Text>
              <Text style={styles.emergencySub}>Are you in immediate danger? Select an option below to get help.</Text>
            </View>

            <View style={styles.emergencyOptions}>
              <TouchableOpacity
                style={styles.emergencyOptionBtn}
                onPress={() => {
                  setShowEmergencyModal(false);
                  Alert.alert('SOS Dispatched', 'Platform security has been notified. An agent will contact you shortly.');
                }}
              >
                <View style={[styles.optionIconBox, { backgroundColor: '#FEF2F2' }]}>
                  <PhoneCall size={20} color="#EF4444" />
                </View>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>Call Platform Security</Text>
                  <Text style={styles.optionSub}>Dispatch SOS and connect to agent</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.emergencyOptionBtn}
                onPress={() => {
                  setShowEmergencyModal(false);
                  Alert.alert('Silent Alert Sent', 'Your team has been notified silently. Stay safe.');
                }}
              >
                <View style={[styles.optionIconBox, { backgroundColor: '#F8FAFC' }]}>
                  <ShieldAlert size={20} color="#475569" />
                </View>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>Silent Alert</Text>
                  <Text style={styles.optionSub}>Notify team without showing screen</Text>
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.closeEmergencyBtn}
              onPress={() => setShowEmergencyModal(false)}
            >
              <Text style={styles.closeEmergencyText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </Portal>
      {renderMapModal()}
      <Portal>
        <Modal
          visible={Boolean(previewUri)}
          onDismiss={() => setPreviewUri(null)}
          contentContainerStyle={{ padding: 20, alignItems: 'center' }}
        >
          <Surface style={{ backgroundColor: '#0F172A', borderRadius: 20, padding: 12, width: '100%' }} elevation={5}>
            <TouchableOpacity onPress={() => setPreviewUri(null)} style={{ alignSelf: 'flex-end', padding: 6 }}>
              <X size={20} color="#FFF" />
            </TouchableOpacity>
            {previewUri && (
              <Image
                source={{ uri: previewUri }}
                style={{ width: '100%', height: 320, borderRadius: 12 }}
                resizeMode="contain"
              />
            )}
          </Surface>
        </Modal>
      </Portal>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 24,
    paddingBottom: 100,
  },
  customerCard: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  ratingBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
  },
  jobType: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  actionIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDivider: {
    marginVertical: 20,
    backgroundColor: '#F1F5F9',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    fontWeight: '500',
  },
  navBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  actionCenter: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  /* Waiting state card */
  waitingCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  waitingIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1E40AF',
    marginTop: 4,
  },
  waitingSub: {
    fontSize: 13,
    color: '#3B82F6',
    textAlign: 'center',
    lineHeight: 20,
  },
  /* Primary / secondary action buttons */
  primaryActionBtn: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    padding: 20,
    borderRadius: 28,
    alignItems: 'center',
    gap: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  primaryIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  primaryBtnSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    height: 60,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    gap: 10,
  },
  secondaryBtnText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    opacity: 0.5,
  },
  platformText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
  },
  emergencyModalContainer: {
    padding: 24,
  },
  emergencyCard: {
    backgroundColor: '#FFF',
    borderRadius: 36,
    padding: 30,
    alignItems: 'center',
  },
  emergencyHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  alertIconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#EF4444',
  },
  emergencyTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
  },
  emergencySub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  emergencyOptions: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  emergencyOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
  },
  optionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  optionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  closeEmergencyBtn: {
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  closeEmergencyText: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '700',
  },
  mapModalContainer: {
    padding: 20,
  },
  mapCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    gap: 16,
    alignItems: 'center',
  },
  mapTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  mapSub: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },
  mapCanvasBox: {
    width: 320,
    height: 280,
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapMetricsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  mapMetricItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  mapMetricLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  mapMetricValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  closeMapBtn: {
    width: '100%',
    height: 52,
    borderRadius: 16,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  closeMapBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  workerPointer: {
    position: 'absolute',
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerPointerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563EB',
    zIndex: 2,
  },
  workerPointerRing: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.3)',
    zIndex: 1,
  },
});
