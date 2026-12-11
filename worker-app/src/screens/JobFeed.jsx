import React, { useState, useEffect, useMemo } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Vibration, Switch, Image } from 'react-native';
import { Text, Surface, Divider, Modal, Portal } from 'react-native-paper';
import { MapPin, Clock, ChevronRight, Zap, ShieldCheck, Briefcase, XCircle, Store, ExternalLink, Sparkles, Radio, User, Star, Image as ImageIcon, X, AlertTriangle, Eye } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import Header from '../components/Header';
import Layout from '../components/Layout';
import LiveMapView from '../components/LiveMapView';
import api, { resolveMediaUrl } from '../services/api';
import { getSocket } from '../services/socket';

const STATUS_LABELS = {
  OPEN: { label: 'NEW ORDER • OPEN', bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  ACCEPTED: { label: 'ACCEPTED', bg: '#F5F3FF', text: '#6D28D9', border: '#DDD6FE' },
  ON_THE_WAY: { label: 'ON THE WAY', bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  WORK_STARTED: { label: 'WORK IN PROGRESS', bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  PENDING_CUSTOMER_CONFIRMATION: { label: 'AWAITING CUSTOMER CONFIRMATION', bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' },
  COMPLETED: { label: 'COMPLETED • PAYMENT PENDING', bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
};

function JobFeedCard({ job, onAccept, onReject, onPreviewMedia, onViewDetail, isAccepting }) {
  const category = job.categoryName || 'General';
  const title = job.description || 'Service Request';
  const location = job.address || 'Local Area';
  const estEarning = job.workerEstimatedEarning ?? (job.price ? Math.max(Math.round(job.price - 25), 150) : 650);
  const customerBudget = job.price ? `₹${job.price}` : null;
  const distText = job.distanceKm !== null && job.distanceKm !== undefined ? `${Number(job.distanceKm).toFixed(1)} km away` : null;
  const time = job.preferredTime || (job.urgency ? 'Urgent' : 'ASAP');
  const customerName = job.customer?.name || 'Verified Customer';
  const customerRating = job.customer?.rating ? Number(job.customer.rating).toFixed(1) : '4.8';
  const mediaItems = Array.isArray(job.media) ? job.media.filter(Boolean) : [];
  const isLongDist = Boolean(job.isLongDistance);

  return (
    <Surface style={styles.feedCard} elevation={2}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: 1 }}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{category}</Text>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
            <Text style={[styles.categoryBadgeText, { color: '#1D4ED8' }]}>
              {STATUS_LABELS[job.status]?.label || 'NEW ORDER'}
            </Text>
          </View>
          {distText && (
            <View style={[
              styles.categoryBadge,
              isLongDist
                ? { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }
                : { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
            ]}>
              <Text style={[styles.categoryBadgeText, { color: isLongDist ? '#B45309' : '#047857' }]}>
                {isLongDist ? `LONG DISTANCE • ${distText}` : distText}
              </Text>
            </View>
          )}
          {job.estimatedDuration && (
            <View style={[styles.categoryBadge, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
              <Text style={[styles.categoryBadgeText, { color: '#6D28D9' }]}>{job.estimatedDuration}</Text>
            </View>
          )}
        </View>
        {job.urgency && (
          <View style={styles.urgencyBadge}>
            <Zap size={10} color="#FFF" fill="#FFF" />
            <Text style={styles.urgencyText}>URGENT</Text>
          </View>
        )}
      </View>

      {/* Customer Details Pill */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' }}>
          <User size={14} color="#2563EB" />
        </View>
        <Text style={{ fontSize: 13, fontWeight: '700', color: '#334155' }}>{customerName}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#FFFBEB', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 }}>
          <Star size={11} color="#F59E0B" fill="#F59E0B" />
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#B45309' }}>{customerRating}</Text>
        </View>
      </View>

      <Text style={{ fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 0.6, marginBottom: 4 }}>
        CUSTOMER PROBLEM
      </Text>
      <Text style={styles.jobTitle}>{title}</Text>

      <View style={styles.metaRow}>
        <View style={[styles.metaItem, { flex: 1 }]}>
          <MapPin size={12} color="#64748B" />
          <Text style={styles.metaText} numberOfLines={2}>{location}</Text>
        </View>
        <View style={styles.metaItem}>
          <Clock size={12} color="#64748B" />
          <Text style={styles.metaText}>{time}</Text>
        </View>
      </View>

      {/* Attached Customer Media */}
      {mediaItems.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <ImageIcon size={12} color="#64748B" />
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748B' }}>
              Customer Attached Media ({mediaItems.length})
            </Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {mediaItems.map((rawUri, idx) => {
              const uri = resolveMediaUrl(rawUri);
              return (
                <TouchableOpacity key={`${rawUri}-${idx}`} onPress={() => onPreviewMedia(uri)} activeOpacity={0.85}>
                  <Image
                    source={{ uri }}
                    style={{ width: 68, height: 68, borderRadius: 12, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' }}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <Divider style={styles.cardDivider} />

      <View style={styles.cardFooter}>
        <View style={styles.rewardBox}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Sparkles size={11} color="#059669" />
            <Text style={[styles.rewardLabel, { color: '#059669' }]}>EST. YOU CAN EARN</Text>
          </View>
          <Text style={[styles.rewardValue, { color: '#059669', fontSize: 20 }]}>₹{estEarning}</Text>
          {customerBudget && (
            <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '600' }}>
              Job Est. {customerBudget} (net after fee)
            </Text>
          )}
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.rejectBtn} 
            onPress={() => onReject(job.id)}
            activeOpacity={0.7}
          >
            <XCircle size={18} color="#EF4444" />
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: '#EFF6FF',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: '#BFDBFE',
            }}
            onPress={() => onViewDetail(job)}
            activeOpacity={0.7}
          >
            <Eye size={18} color="#2563EB" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.acceptBtn,
              isLongDist && { backgroundColor: '#D97706' },
              isAccepting && styles.acceptBtnDisabled,
            ]} 
            onPress={() => (isLongDist ? onViewDetail(job) : onAccept(job.id))}
            disabled={isAccepting}
            activeOpacity={0.8}
          >
            {isAccepting ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Text style={styles.acceptBtnText}>{isLongDist ? 'Review' : 'Accept'}</Text>
                <ChevronRight size={14} color="#FFF" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Surface>
  );
}

export default function JobFeed() {
  const navigation = useNavigation();
  const [jobs, setJobs] = useState([]);
  const [ongoingJob, setOngoingJob] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All Jobs');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [showLongDistance, setShowLongDistance] = useState(false);
  const [workerRadiusKm, setWorkerRadiusKm] = useState(15);
  const [workerLoc, setWorkerLoc] = useState(null);
  const [detailJob, setDetailJob] = useState(null);
  const [previewUri, setPreviewUri] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [workerCategory, setWorkerCategory] = useState('');

  const fetchFeed = async () => {
    try {
      setIsLoading(true);

      // Sync real GPS first so distances & directions use worker's actual city/location
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          if (pos?.coords) {
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setWorkerLoc(loc);
            await api.post('/workers/location', loc).catch(() => {});
          }
        }
      } catch (locErr) {}

      const [historyRes, feedRes, profileRes] = await Promise.all([
        api.get('/jobs/worker/history').catch(() => null),
        api.get('/jobs/feed'),
        api.get('/workers/profile').catch(() => null),
      ]);

      const historyData = historyRes?.data || historyRes;
      if (historyData?.success) {
        const active = (historyData.history || []).find(j =>
          ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION', 'COMPLETED'].includes(j.status)
        );
        setOngoingJob(active || null);
      }

      const data = feedRes.data || feedRes;
      if (feedRes.success || feedRes.data?.success) {
        setJobs(data.feed || []);
        if (data.workerRadiusKm !== undefined) setWorkerRadiusKm(data.workerRadiusKm);
        if (data.workerLocation) setWorkerLoc(prev => prev || data.workerLocation);
      }
      const pData = profileRes?.data || profileRes;
      if (pData?.worker) {
        setIsOnline(!!pData.worker.isAvailable);
        setWorkerCategory(pData.worker.category || '');
        if (pData.worker.serviceRadiusKm !== undefined) {
          setWorkerRadiusKm(pData.worker.serviceRadiusKm);
        }
      }
    } catch (error) {
      console.error('Error fetching jobs feed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchFeed();
    });

    const socket = getSocket();
    const handleNewJob = (newJob) => {
      if (!newJob?.id) return;
      Vibration.vibrate(180);
      setJobs(prev => (prev.some(j => j.id === newJob.id) ? prev : [newJob, ...prev]));
    };
    const handleJobStatusUpdate = (update) => {
      if (update?.jobId && update.status !== 'OPEN') {
        setJobs(prev => prev.filter(j => j.id !== update.jobId));
      }
    };

    socket.on('new_job', handleNewJob);
    socket.on('job_status_update', handleJobStatusUpdate);

    return () => {
      unsubscribe();
      socket.off('new_job', handleNewJob);
      socket.off('job_status_update', handleJobStatusUpdate);
    };
  }, [navigation]);

  const handleToggleOnline = async (nextVal) => {
    setIsOnline(nextVal);
    try {
      await api.post('/workers/availability', { isAvailable: nextVal });
    } catch (e) {
      setIsOnline(!nextVal);
    }
  };

  const filteredJobs = useMemo(() => {
    let list = jobs;
    if (!showLongDistance) {
      list = list.filter(j => !j.isLongDistance);
    }
    if (urgentOnly) list = list.filter(j => j.urgency);
    if (activeFilter === 'Urgent') list = list.filter(j => j.urgency);
    if (activeFilter === 'High Pay') list = [...list].sort((a, b) => (b.workerEstimatedEarning || b.price || 0) - (a.workerEstimatedEarning || a.price || 0));
    if (activeFilter === 'Nearby') list = [...list].sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    return list;
  }, [jobs, activeFilter, urgentOnly, showLongDistance]);

  const longDistanceCount = useMemo(() => jobs.filter(j => j.isLongDistance).length, [jobs]);

  const handleReject = async (id) => {
    try {
      await api.post(`/jobs/${id}/reject`, {
        reason: 'Not available for this job',
      });
      setJobs(prev => prev.filter(j => j.id !== id));
    } catch (error) {
      Alert.alert(
        'Could Not Reject',
        error.response?.data?.message || 'Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleAccept = async (id, confirmLongDistance = false) => {
    try {
      setAcceptingId(id);
      const res = await api.post(`/jobs/${id}/accept`, { confirmLongDistance });
      const data = res.data || res;
      if (res.success || res.data?.success) {
        setDetailJob(null);
        navigation.navigate('ActiveJob', { jobId: id });
      } else {
        alert(data.message || 'Failed to accept job');
      }
    } catch (error) {
      const errData = error?.response?.data;
      if (errData?.requiresLongDistanceConfirm) {
        const target = jobs.find(j => j.id === id);
        if (target) setDetailJob(target);
      } else {
        console.error('Error accepting job:', error);
        alert(errData?.message || 'Error accepting job.');
      }
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <Layout>
      <Header title="Service Connect • Live Jobs" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Marketplace Hero Banner */}
        <Surface style={styles.marketplaceHero} elevation={1}>
          <View style={styles.heroTextContent}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={styles.liveIndicator}>
                <View style={[styles.pulseDot, !isOnline && { backgroundColor: '#94A3B8' }]} />
                <Text style={[styles.liveIndicatorText, !isOnline && { color: '#94A3B8' }]}>
                  {isOnline ? 'ONLINE • RECEIVING JOBS' : 'OFFLINE'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Radio size={14} color={isOnline ? '#10B981' : '#94A3B8'} />
                <Switch
                  value={isOnline}
                  onValueChange={handleToggleOnline}
                  trackColor={{ false: '#334155', true: '#059669' }}
                  thumbColor="#FFF"
                />
              </View>
            </View>
            <Text style={styles.heroTitleMain}>Live Job Radar</Text>
            <Text style={styles.heroSubtitleMain}>
              {workerCategory
                ? `Instant ${workerCategory} requests near you • Fair AI earnings`
                : 'Real-time local requests • Zero lead fees, instant payouts'}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.sourcingBtn}
            onPress={() => navigation.navigate('PartnerStores')}
          >
            <View style={styles.sourcingIconBox}><Store size={18} color="#FFF" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sourcingTitle}>Find Materials Nearby</Text>
              <Text style={styles.sourcingSub}>Live hardware & supply stores near your GPS</Text>
            </View>
            <ExternalLink size={16} color="rgba(255,255,255,0.4)" />
          </TouchableOpacity>
        </Surface>

        {ongoingJob && (
          <Surface
            style={{
              backgroundColor: '#FFF',
              borderRadius: 24,
              padding: 18,
              borderWidth: 1.5,
              borderColor: '#BFDBFE',
              gap: 10,
            }}
            elevation={2}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{
                backgroundColor: (STATUS_LABELS[ongoingJob.status] || STATUS_LABELS.ACCEPTED).bg,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: (STATUS_LABELS[ongoingJob.status] || STATUS_LABELS.ACCEPTED).border,
              }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: (STATUS_LABELS[ongoingJob.status] || STATUS_LABELS.ACCEPTED).text }}>
                  CURRENT STATUS: {(STATUS_LABELS[ongoingJob.status] || STATUS_LABELS.ACCEPTED).label}
                </Text>
              </View>
              <Text style={{ fontSize: 15, fontWeight: '900', color: '#059669' }}>
                Est. ₹{ongoingJob.workerEstimatedEarning ?? Math.max(Math.round((ongoingJob.price || 750) - 25), 150)}
              </Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A' }} numberOfLines={2}>
              {ongoingJob.description}
            </Text>
            <TouchableOpacity
              style={{
                backgroundColor: '#1D4ED8',
                height: 44,
                borderRadius: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
              onPress={() => {
                if (ongoingJob.status === 'COMPLETED') {
                  navigation.navigate('CompleteJob', { jobId: ongoingJob.id, workerId: ongoingJob.workerId });
                } else {
                  navigation.navigate('ActiveJob', { jobId: ongoingJob.id });
                }
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '800' }}>
                {ongoingJob.status === 'COMPLETED' ? 'View Payment & Earnings' : 'Open Ongoing Job'}
              </Text>
              <ChevronRight size={16} color="#FFF" />
            </TouchableOpacity>
          </Surface>
        )}

        <View style={styles.filterRow}>
          {/* Coverage Limit Bar */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, backgroundColor: '#FFF', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A' }}>
                Coverage Radius: {workerRadiusKm === 0 ? 'Any Distance' : `Within ${workerRadiusKm} km`}
              </Text>
              <Text style={{ fontSize: 11, color: '#64748B' }}>
                {longDistanceCount > 0
                  ? `${longDistanceCount} long-distance order(s) outside your radius`
                  : 'Showing orders within your set distance'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                onPress={() => navigation.navigate('HomeTab', { screen: 'Availability' })}
                style={{ backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 }}
              >
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#2563EB' }}>Change</Text>
              </TouchableOpacity>
            </View>
          </View>

          {longDistanceCount > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, backgroundColor: showLongDistance ? '#FFFBEB' : '#F8FAFC', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1, borderColor: showLongDistance ? '#FDE68A' : '#E2E8F0' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                <AlertTriangle size={16} color="#D97706" />
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E' }}>
                  Show Long-Distance Orders ({longDistanceCount})
                </Text>
              </View>
              <Switch
                value={showLongDistance}
                onValueChange={setShowLongDistance}
                trackColor={{ false: '#CBD5E1', true: '#D97706' }}
                thumbColor="#FFF"
              />
            </View>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, backgroundColor: urgentOnly ? '#FEF2F2' : '#FFF', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1, borderColor: urgentOnly ? '#FECACA' : '#E2E8F0' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Zap size={16} color={urgentOnly ? '#EF4444' : '#64748B'} fill={urgentOnly ? '#EF4444' : 'none'} />
              <View>
                <Text style={{ fontSize: 13, fontWeight: '800', color: urgentOnly ? '#B91C1C' : '#0F172A' }}>
                  Urgent Requests Only
                </Text>
                <Text style={{ fontSize: 11, color: '#64748B' }}>
                  Prioritize high-urgency customer problems
                </Text>
              </View>
            </View>
            <Switch
              value={urgentOnly}
              onValueChange={setUrgentOnly}
              trackColor={{ false: '#CBD5E1', true: '#EF4444' }}
              thumbColor="#FFF"
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {['All Jobs', 'Urgent', 'Nearby', 'High Pay'].map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
                onPress={() => setActiveFilter(f)}
              >
                <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.feedList}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#1D4ED8" style={{ marginVertical: 40 }} />
          ) : filteredJobs.length > 0 ? (
            filteredJobs.map(job => (
              <JobFeedCard 
                key={job.id} 
                job={job} 
                onAccept={(jobId) => handleAccept(jobId, false)} 
                onReject={handleReject} 
                onPreviewMedia={setPreviewUri}
                onViewDetail={setDetailJob}
                isAccepting={acceptingId === job.id}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Briefcase size={40} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>Listening for live requests...</Text>
              <Text style={styles.emptyDesc}>New matching jobs appear here automatically in real time.</Text>
            </View>
          )}
        </View>

        <Surface style={styles.guaranteeBox} elevation={0}>
          <ShieldCheck size={20} color="#059669" />
          <Text style={styles.guaranteeText}>Service Connect Protected Payouts • Fast UPI Settlement</Text>
        </Surface>


      </ScrollView>

      <Portal>
        <Modal
          visible={Boolean(detailJob)}
          onDismiss={() => setDetailJob(null)}
          contentContainerStyle={{ padding: 16 }}
        >
          {detailJob && (
            <Surface style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 18, maxHeight: '90%' }} elevation={5}>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: '#0F172A' }}>
                    {detailJob.isLongDistance ? 'Long-Distance Order Details' : 'Detailed Order & Route'}
                  </Text>
                  <TouchableOpacity onPress={() => setDetailJob(null)} style={{ padding: 4 }}>
                    <X size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {detailJob.isLongDistance && (
                  <View style={{ flexDirection: 'row', gap: 8, backgroundColor: '#FFFBEB', padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#FDE68A' }}>
                    <AlertTriangle size={18} color="#D97706" />
                    <Text style={{ flex: 1, fontSize: 12, fontWeight: '700', color: '#92400E', lineHeight: 17 }}>
                      This job is {Number(detailJob.distanceKm).toFixed(1)} km away — outside your {workerRadiusKm} km limit. Review route and earnings carefully before accepting.
                    </Text>
                  </View>
                )}

                <LiveMapView
                  origin={workerLoc || { lat: detailJob.lat ?? 12.2958, lng: detailJob.lng ?? 76.6394 }}
                  destination={{
                    lat: detailJob.lat ?? workerLoc?.lat ?? 12.2958,
                    lng: detailJob.lng ?? workerLoc?.lng ?? 76.6394,
                  }}
                  originLabel="Your Location"
                  destinationLabel={detailJob.address || 'Customer Location'}
                  distanceKm={detailJob.distanceKm ?? null}
                  etaMinutes={detailJob.etaMinutes ?? null}
                  height={190}
                />

                <View style={{ backgroundColor: '#F8FAFC', padding: 14, borderRadius: 16, gap: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: '#64748B' }}>CUSTOMER & PROBLEM</Text>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A' }}>
                    {detailJob.customer?.name || 'Customer'} • {detailJob.categoryName}
                  </Text>
                  <Text style={{ fontSize: 14, color: '#334155', lineHeight: 20 }}>
                    {detailJob.description}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#64748B' }}>
                    Address: {detailJob.address}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#64748B' }}>
                    Schedule: {detailJob.preferredTime || (detailJob.urgency ? 'Urgent' : 'ASAP')}
                    {detailJob.estimatedDuration ? ` • Est. ${detailJob.estimatedDuration}` : ''}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ECFDF5', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#A7F3D0' }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#047857' }}>EST. YOU CAN EARN</Text>
                  <Text style={{ fontSize: 22, fontWeight: '900', color: '#065F46' }}>
                    ₹{detailJob.workerEstimatedEarning ?? Math.max(Math.round((detailJob.price || 750) - 25), 150)}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                  <TouchableOpacity
                    style={{ flex: 1, height: 48, borderRadius: 14, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#FECACA' }}
                    onPress={() => {
                      const jId = detailJob.id;
                      setDetailJob(null);
                      handleReject(jId);
                    }}
                  >
                    <Text style={{ color: '#DC2626', fontWeight: '800', fontSize: 13 }}>Reject Order</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ flex: 2, height: 48, borderRadius: 14, backgroundColor: detailJob.isLongDistance ? '#D97706' : '#1D4ED8', alignItems: 'center', justifyContent: 'center' }}
                    disabled={acceptingId === detailJob.id}
                    onPress={() => handleAccept(detailJob.id, true)}
                  >
                    {acceptingId === detailJob.id ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>
                        {detailJob.isLongDistance ? 'Confirm Long-Distance Accept' : 'Accept Order'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </Surface>
          )}
        </Modal>

        <Modal
          visible={Boolean(previewUri)}
          onDismiss={() => setPreviewUri(null)}
          contentContainerStyle={{ padding: 20, alignItems: 'center' }}
        >
          <Surface style={{ backgroundColor: '#0F172A', borderRadius: 20, padding: 12, width: '100%' }} elevation={5}>
            <TouchableOpacity
              onPress={() => setPreviewUri(null)}
              style={{ alignSelf: 'flex-end', padding: 6 }}
            >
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
    gap: 20,
    paddingBottom: 100,
  },
  marketplaceHero: {
    backgroundColor: '#1E293B',
    borderRadius: 32,
    padding: 24,
    gap: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  heroTextContent: {
    gap: 8,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  liveIndicatorText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#10B981',
    letterSpacing: 1,
  },
  heroTitleMain: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
  },
  heroSubtitleMain: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
  },
  sourcingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 16,
    borderRadius: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  sourcingIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourcingTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  sourcingSub: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  filterRow: {
    marginBottom: 4,
  },
  filterScroll: {
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filterChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#64748B',
  },
  filterTextActive: {
    color: '#FFF',
  },
  feedList: {
    gap: 20,
  },
  feedCard: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryBadge: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  urgencyText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFF',
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  cardDivider: {
    marginBottom: 20,
    backgroundColor: '#F1F5F9',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardBox: {
    gap: 4,
  },
  rewardLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  rewardValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rejectBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 20,
    height: 48,
    borderRadius: 14,
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  acceptBtnDisabled: {
    backgroundColor: '#93C5FD',
    shadowOpacity: 0,
    elevation: 0,
  },
  acceptBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '900',
  },
  emptyState: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#475569',
  },
  emptyDesc: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  guaranteeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F0FDF4',
    padding: 20,
    borderRadius: 24,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  guaranteeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803D',
  },
});
