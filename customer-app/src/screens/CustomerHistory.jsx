import React, { useState, useRef, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text, Divider, ActivityIndicator } from 'react-native-paper';
import {
  ClipboardList, ArrowRight, RefreshCcw, Wrench, Zap, Monitor,
  Hammer, Paintbrush, Wind, Bug, MessageCircle, Star,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import styles from './CustomerHistory.styles';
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

function HistoryJobCard({ job }) {
  const navigation = useNavigation();
  const Icon = ICONS[job.categoryName] || Wrench;
  const statusColors = {
    'COMPLETED': { bg: '#ECFDF5', text: '#047857', dot: '#10B981', label: 'Completed' },
    'OPEN': { bg: '#EFF6FF', text: '#2563EB', dot: '#2563EB', label: 'Matching' },
    'ACCEPTED': { bg: '#F5F3FF', text: '#7C3AED', dot: '#7C3AED', label: 'Accepted' },
    'ON_THE_WAY': { bg: '#F5F3FF', text: '#7C3AED', dot: '#7C3AED', label: 'En Route' },
    'WORK_STARTED': { bg: '#FFFBEB', text: '#B45309', dot: '#F59E0B', label: 'Active' },
    'CLOSED': { bg: '#ECFDF5', text: '#047857', dot: '#10B981', label: 'Completed' },
  };
  const s = statusColors[job.status] || { bg: '#F3F4F6', text: '#64748B', dot: '#94A3B8', label: job.status };
  const dateStr = job.createdAt ? new Date(job.createdAt).toLocaleDateString() : '';

  return (
    <View style={styles.historyCard}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION', 'COMPLETED'].includes(job.status) && navigation.navigate('JobTrackingTab', { screen: 'JobTracking', params: { jobId: job.id } })}
      >
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
            <View style={[styles.statusDot, { backgroundColor: s.dot }]} />
            <Text style={[styles.statusLabel, { color: s.text }]}>{s.label}</Text>
          </View>
          <Text style={styles.dateText}>{dateStr}</Text>
        </View>

        {/* Main Info */}
        <View style={styles.jobMainInfo}>
          <View style={styles.categoryIconBox}>
            <Icon size={22} color="#2563EB" />
          </View>
          <View style={styles.jobDetails}>
            <Text style={styles.jobTitleText} numberOfLines={1}>
              {job.description || job.categoryName}
            </Text>
            <Text style={styles.categorySubText}>{job.categoryName}</Text>
          </View>
          {job.price && <Text style={styles.priceValue}>₹{job.price}</Text>}
        </View>

        <Divider style={styles.cardDivider} />

        {/* Worker row */}
        {job.worker ? (
          <View style={styles.workerRow}>
            <View style={styles.workerBrief}>
              <View style={styles.miniAvatar}>
                <Text style={styles.miniAvatarText}>{job.worker.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={styles.workerTag}>PROFESSIONAL</Text>
                <Text style={styles.workerName}>{job.worker.name}</Text>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => navigation.navigate('Chat', { jobId: job.id, workerName: job.worker.name })}
              >
                <MessageCircle size={16} color="#2563EB" />
              </TouchableOpacity>
              {job.status === 'COMPLETED' && (
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#F5F3FF' }]}
                  onPress={() => navigation.navigate('Success', { job })}
                >
                  <Star size={16} color="#7C3AED" fill="#7C3AED" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.findingRow}>
            <RefreshCcw size={13} color="#94A3B8" />
            <Text style={styles.findingText}>Looking for professionals...</Text>
          </View>
        )}

        {/* Rebook */}
        {job.status === 'COMPLETED' && (
          <TouchableOpacity
            style={styles.rebookBtn}
            onPress={() => navigation.navigate('PostJobTab')}
          >
            <Text style={styles.rebookBtnText}>Book Same Service Again</Text>
            <ArrowRight size={16} color="#FFF" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </View>
  );
}

export default function CustomerHistory() {
  const navigation = useNavigation();
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/jobs/customer/history');
      const data = response.data || response;
      const success = response.success || response.data?.success;
      if (success) {
        setJobs(data.history || []);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchHistory();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Layout>
      <Header title="Your Bookings" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', py: 40 }}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* Summary card */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryVal}>{jobs.length}</Text>
                <Text style={styles.summaryLabel}>TOTAL</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryVal}>
                  {jobs.filter(j => j.status === 'COMPLETED').length}
                </Text>
                <Text style={styles.summaryLabel}>DONE</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryVal}>
                  {jobs.filter(j => ['OPEN', 'ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED'].includes(j.status)).length}
                </Text>
                <Text style={styles.summaryLabel}>ACTIVE</Text>
              </View>
            </View>

            {jobs.length > 0 ? (
              <View style={styles.listContainer}>
                {jobs.map(job => (
                  <HistoryJobCard key={job.id} job={job} />
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconCircle}>
                  <ClipboardList size={32} color="#2563EB" />
                </View>
                <Text style={styles.emptyTitle}>No bookings yet</Text>
                <Text style={styles.emptySub}>
                  When you book a professional, it'll appear here for you to track and manage.
                </Text>
                <TouchableOpacity
                  style={styles.postBtn}
                  onPress={() => navigation.navigate('PostJobTab')}
                >
                  <Text style={styles.postBtnText}>Find Your First Professional</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </Layout>
  );
}
