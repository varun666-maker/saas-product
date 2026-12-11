import React, { useRef, useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text, Modal, Portal, Surface } from 'react-native-paper';
import {
  ArrowRight, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug,
  Star, User, MapPin, ClipboardList, MessageCircle, Ban, CreditCard,
  Sparkles, ShieldCheck, Heart, ChevronRight, TrendingUp, Clock, Briefcase, Bell
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { useDrawer } from '../context/DrawerContext';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES } from '../data/mockData';
import styles from './CustomerHome.styles';
import api from '../services/api';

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

const QUICK_ACTIONS = [
  { label: 'Book Service', icon: Briefcase, color: '#2563EB', bg: '#EFF6FF', nav: 'PostJobTab' },
  { label: 'Track Job', icon: MapPin, color: '#7C3AED', bg: '#F5F3FF', nav: 'JobTrackingTab' },
  { label: 'History', icon: ClipboardList, color: '#059669', bg: '#ECFDF5', nav: 'HistoryTab' },
  { label: 'Payments', icon: CreditCard, color: '#0EA5E9', bg: '#F0F9FF', nav: 'JobTrackingTab' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function PulseIndicator() {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <View style={styles.pulseWrapper}>
      <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseAnim }] }]} />
      <MapPin size={16} color="#2563EB" />
    </View>
  );
}

function ServiceCategoryCard({ category }) {
  const navigation = useNavigation();
  const Icon = ICONS[category.name] || Wrench;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true, speed: 30 }).start();
  const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20 }).start();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], flexBasis: '47%', flexGrow: 1 }}>
      <TouchableOpacity
        style={styles.serviceCard}
        onPress={() => navigation.navigate('PostJobTab', { screen: 'PostJob', params: { categoryId: category.id } })}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={[styles.serviceIconContainer, { backgroundColor: category.color + '18' }]}>
          <Icon size={24} color={category.color} />
        </View>
        <Text style={styles.categoryName} numberOfLines={1}>{category.name}</Text>
        <Text style={styles.categoryHint} numberOfLines={1}>Verified Pros</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function RecentJobCard({ job }) {
  const navigation = useNavigation();
  const Icon = ICONS[job.categoryName] || Wrench;
  const statusColors = {
    'COMPLETED': { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0', label: 'Done' },
    'OPEN': { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE', label: 'Matching' },
    'ACCEPTED': { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE', label: 'Accepted' },
    'ON_THE_WAY': { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE', label: 'En Route' },
    'WORK_STARTED': { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A', label: 'Active' },
    'CLOSED': { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0', label: 'Completed' },
  };
  const s = statusColors[job.status] || { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB', label: job.status };
  const dateStr = job.createdAt ? new Date(job.createdAt).toLocaleDateString() : '';

  return (
    <TouchableOpacity
      style={styles.jobCard}
      onPress={() => ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION', 'COMPLETED'].includes(job.status) ? navigation.navigate('JobTrackingTab', { screen: 'JobTracking', params: { jobId: job.id } }) : null}
      activeOpacity={0.85}
    >
      <View style={styles.jobIconBg}><Icon size={18} color="#2563EB" /></View>
      <View style={styles.jobInfo}>
        <Text style={styles.jobDesc} numberOfLines={1}>{job.description}</Text>
        <Text style={styles.jobMeta}>{job.categoryName} · {dateStr}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: s.bg, borderColor: s.border }]}>
        <Text style={[styles.statusText, { color: s.text }]}>{s.label}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function CustomerHome() {
  const navigation = useNavigation();
  const { openDrawer } = useDrawer();
  const user = useSelector(state => state.user.user);
  
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState(null);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const fetchCustomerJobs = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/jobs/customer/history');
      const data = response.data || response;
      const success = response.success || response.data?.success;
      if (success) {
        setJobs(data.history || []);
      }
    } catch (error) {
      console.error('Error fetching customer jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerJobs();
    
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCustomerJobs();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const notifications = useSelector(state => state.notifications?.notifications || []);
  const unreadNotifCount = notifications.filter(n => !n.read).length;
  const activeJob = jobs.find(j => ['OPEN', 'ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION', 'COMPLETED'].includes(j.status));
  const CANCEL_REASONS = [
    'Found another provider', 'Changed my mind',
    'Pricing is too high', 'Worker is not responding', 'Other',
  ];

  const handleCancel = async () => {
    try {
      if (!activeJob?.id) return;
      await api.post(`/jobs/${activeJob.id}/cancel`, {
        reason: cancelReason || 'Customer cancelled',
      });
      setShowCancelModal(false);
      await fetchCustomerJobs();
    } catch (error) {
      setShowCancelModal(false);
      alert(error?.response?.data?.message || 'Could not cancel this job. Please try again.');
    }
  };

  function ActiveJobCard({ job }) {
    if (!job) return null;
    return (
      <View style={styles.activeJobContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ongoing Job</Text>
          <TouchableOpacity onPress={() => navigation.navigate('JobTrackingTab')}>
            <Text style={styles.seeAllText}>View Details</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.activeJobCard}>
          <TouchableOpacity onPress={() => navigation.navigate('JobTrackingTab')} activeOpacity={0.9}>
            <View style={styles.activeJobTop}>
              <View style={styles.activeJobAvatar}>
                <User size={22} color="#FFF" />
              </View>
              <View style={styles.activeJobInfo}>
                <Text style={styles.activeJobDesc} numberOfLines={1}>{job.description}</Text>
                <Text style={styles.activeJobWorker}>
                  {job.worker?.name || 'Matching nearby pros...'} · {job.categoryName || job.category}
                </Text>
              </View>
              <PulseIndicator />
            </View>
          </TouchableOpacity>
          <View style={styles.activeJobButtons}>
            <TouchableOpacity
              style={styles.activeJobChatBtn}
              onPress={() => navigation.navigate('Chat', { jobId: job.id, workerName: job.worker?.name })}
            >
              <MessageCircle size={16} color="#FFF" />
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
      <Header
        title=""
        isHome
        leftAction={
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.menuBtn} onPress={openDrawer} activeOpacity={0.7}>
              <View style={styles.menuLine} />
              <View style={[styles.menuLine, { width: 13 }]} />
              <View style={styles.menuLine} />
            </TouchableOpacity>
            <View>
              <View style={styles.greetingRow}>
                <Text style={styles.greetingName}>{getGreeting()}, {user?.name || 'User'} 👋</Text>
              </View>
              <TouchableOpacity
                style={styles.locationRow}
                onPress={() => navigation.navigate('CustomerProfile')}
                activeOpacity={0.7}
              >
                <MapPin size={11} color="#2563EB" />
                <Text style={styles.locationText} numberOfLines={1}>{user?.location || 'Set your home address'}</Text>
                <ChevronRight size={12} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        }
        rightAction={
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Bell size={20} color="#0F172A" strokeWidth={2} />
            {unreadNotifCount > 0 && <View style={styles.notifDot} />}
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* Hero Banner */}
          <View style={styles.heroBanner}>
            <View style={styles.heroGlow1} />
            <View style={styles.heroGlow2} />
            <View style={styles.emotionBadge}>
              <Heart size={11} color="#F43F5E" fill="#F43F5E" />
              <Text style={styles.emotionText}>Service Connect • Trusted by 50,000+ homes</Text>
            </View>
            <Text style={styles.heroTitleMain}>Peace of Mind,</Text>
            <Text style={styles.heroTitleSub}>Right At Your Doorstep.</Text>
            <Text style={styles.heroSubtitle}>
              AI-transparent pricing, KYC-verified pros & live GPS tracking from booking to completion.
            </Text>
            <TouchableOpacity
              style={styles.heroButton}
              onPress={() => navigation.navigate('PostJobTab')}
              activeOpacity={0.85}
            >
              <Text style={styles.heroButtonText}>Book Trusted Pro</Text>
              <Sparkles size={14} color="#2563EB" />
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActionsRow}>
              {QUICK_ACTIONS.map((a, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.quickChip, { backgroundColor: a.bg }]}
                  onPress={() => navigation.navigate(a.nav)}
                  activeOpacity={0.8}
                >
                  <a.icon size={16} color={a.color} />
                  <Text style={[styles.quickChipLabel, { color: a.color }]}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Active Job */}
          <ActiveJobCard job={activeJob} />

          {/* Service Categories */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Essential Services</Text>
              <Text style={styles.sectionSubtitle}>All vetted & background-checked</Text>
            </View>
            <View style={styles.servicesGrid}>
              {SERVICE_CATEGORIES.map(cat => (
                <ServiceCategoryCard key={cat.id} category={cat} />
              ))}
            </View>
          </View>

          {/* Recent Jobs */}
          {!isLoading && jobs.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Bookings</Text>
                <TouchableOpacity onPress={() => navigation.navigate('HistoryTab')}>
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.jobList}>
                {jobs.slice(0, 3).map(job => (
                  <RecentJobCard key={job.id} job={job} />
                ))}
              </View>
            </View>
          )}

          {/* Trust Banner */}
          <View style={styles.trustFooter}>
            <ShieldCheck size={22} color="#059669" />
            <View style={styles.trustTextBlock}>
              <Text style={styles.trustFooterTitle}>Service Connect Guarantee</Text>
              <Text style={styles.trustFooterSub}>Verified Professionals · Razorpay Protected · 24/7 Support</Text>
            </View>
          </View>

        </Animated.View>
      </ScrollView>

      {/* Cancel Modal */}
      <Portal>
        <Modal
          visible={showCancelModal}
          onDismiss={() => setShowCancelModal(false)}
          contentContainerStyle={styles.cancelModalContainer}
        >
          <View style={styles.cancelModalCard}>
            <View style={styles.cancelIconCircle}>
              <Ban size={26} color="#EF4444" />
            </View>
            <Text style={styles.cancelModalTitle}>Cancel Request?</Text>
            <Text style={styles.cancelModalSub}>Tell us why so we can improve.</Text>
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
                  <Text style={[styles.reasonText, cancelReason === reason && styles.reasonTextSelected]}>
                    {reason}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.cancelModalButtons}>
              <TouchableOpacity style={styles.modalBackBtn} onPress={() => setShowCancelModal(false)}>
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
