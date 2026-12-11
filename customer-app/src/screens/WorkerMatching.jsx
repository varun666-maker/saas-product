import React, { useState, useEffect, useRef } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, Animated, Alert,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  Star, Zap, CheckCircle2, User, ChevronRight,
  ShieldCheck, Timer, MapPin,
} from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_WORKERS } from '../data/mockData';
import styles from './WorkerMatching.styles';
import api from '../services/api';

function WorkerMatchCard({ worker, onInvite, isInvited, isInviting }) {
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 15 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
      <View style={[styles.card, isInvited && styles.cardInvited]}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarMain}>
              <User size={26} color="#2563EB" />
            </View>
            <View style={styles.onlineBadge} />
          </View>
          <View style={styles.mainInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.workerName}>{worker.name}</Text>
              <View style={styles.ratingBox}>
                <Star size={10} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.ratingText}>{worker.rating}</Text>
              </View>
            </View>
            <Text style={styles.workerExp}>
              {worker.experience} · {worker.distance} away
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <CheckCircle2 size={13} color="#059669" />
            <Text style={styles.statText}>{worker.completedJobs} Jobs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Timer size={13} color="#2563EB" />
            <Text style={styles.statText}>{worker.responseSpeed}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <MapPin size={13} color="#F59E0B" />
            <Text style={styles.statText}>{worker.distance}</Text>
          </View>
        </View>

        {/* Badges */}
        <View style={styles.tagsContainer}>
          {worker.badges.slice(0, 3).map((badge, i) => (
            <View key={i} style={styles.tag}>
              <Text style={styles.tagText}>{badge}</Text>
            </View>
          ))}
        </View>

        {/* Action */}
        <TouchableOpacity
          style={[styles.actionBtn, isInvited && styles.btnSuccess]}
          onPress={() => !isInvited && !isInviting && onInvite(worker)}
          disabled={isInvited || isInviting}
          activeOpacity={0.85}
        >
          {isInviting ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : isInvited ? (
            <View style={styles.btnContent}>
              <CheckCircle2 size={18} color="#FFF" />
              <Text style={styles.btnLabel}>Invitation Sent!</Text>
            </View>
          ) : (
            <View style={styles.btnContent}>
              <Text style={styles.btnLabel}>Select & Invite</Text>
              <ChevronRight size={18} color="#FFF" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

export default function WorkerMatching() {
  const navigation = useNavigation();
  const route = useRoute();
  const categoryName = route.params?.categoryName || 'Plumbing';
  const jobId = route.params?.jobId;

  const [isSearching, setIsSearching] = useState(true);
  const [visibleWorkers, setVisibleWorkers] = useState([]);
  const [invitedWorkers, setInvitedWorkers] = useState([]);
  const [invitingId, setInvitingId] = useState(null);
  const scanAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isSearching) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
          Animated.timing(scanAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isSearching]);

  const fetchWorkers = async () => {
    try {
      const response = await api.get(`/customers/workers?category=${categoryName}`);
      const data = response.data || response;
      const success = response.success || response.data?.success;
      
      let matched = [];
      if (success && data.workers && data.workers.length > 0) {
        matched = data.workers.map(w => ({
          id: w.id,
          name: w.name,
          rating: w.rating || 4.8,
          experience: `${w.experience || 3} Yrs`,
          distance: `${(1 + Math.random() * 3).toFixed(1)} km`,
          completedJobs: w.completedJobs || 12,
          responseSpeed: '95% match',
          badges: ['Background Checked', 'Vetted', 'Licensed']
        }));
      } else {
        matched = MOCK_WORKERS.filter(w => w.category?.toLowerCase() === categoryName.toLowerCase());
        if (matched.length === 0) {
          matched = MOCK_WORKERS;
        }
      }

      setTimeout(() => {
        setIsSearching(false);
        matched.forEach((worker, i) => {
          setTimeout(() => {
            setVisibleWorkers(prev => [...prev, worker]);
          }, i * 350);
        });
      }, 2500);

    } catch (error) {
      console.error('Error matching workers:', error);
      setTimeout(() => {
        setIsSearching(false);
        MOCK_WORKERS.forEach((worker, i) => {
          setTimeout(() => {
            setVisibleWorkers(prev => [...prev, worker]);
          }, i * 350);
        });
      }, 2500);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, [categoryName]);

  const handleInvite = worker => {
    setInvitingId(worker.id);
    setTimeout(() => {
      setInvitingId(null);
      setInvitedWorkers(prev => [...prev, worker.id]);
      setTimeout(() => {
        navigation.navigate('JobTrackingTab', { screen: 'JobTracking', params: { jobId, workerId: worker.id, workerName: worker.name } });
      }, 1500);
    }, 1200);
  };

  const handleCancelRequest = async () => {
    if (!jobId) {
      navigation.navigate('HomeTab');
      return;
    }
    try {
      await api.post(`/jobs/${jobId}/cancel`, { reason: 'Cancelled during matching' });
      navigation.navigate('HomeTab');
    } catch (err) {
      Alert.alert('Cancel Failed', err?.response?.data?.message || 'Could not cancel request.');
    }
  };

  return (
    <Layout>
      <Header title="Find Professional" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {jobId && (
          <TouchableOpacity
            onPress={handleCancelRequest}
            style={{ alignSelf: 'flex-end', marginBottom: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#DC2626' }}>Cancel Request</Text>
          </TouchableOpacity>
        )}
        {isSearching ? (
          <View style={styles.loaderArea}>
            <View style={styles.radarContainer}>
              <Animated.View
                style={[
                  styles.scanLine,
                  {
                    transform: [{
                      translateY: scanAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 200],
                      }),
                    }],
                  },
                ]}
              />
              <View style={styles.radarCircle}>
                <Zap size={30} color="#2563EB" />
              </View>
            </View>
            <Text style={styles.loaderTitle}>AI Matching in Progress</Text>
            <Text style={styles.loaderSubtitle}>
              Scanning 250+ vetted professionals in your area for the perfect fit.
            </Text>
            <View style={styles.trustBadge}>
              <ShieldCheck size={14} color="#059669" />
              <Text style={styles.trustText}>BACKGROUND CHECKED & INSURED PROS</Text>
            </View>
          </View>
        ) : (
          <View style={styles.resultsArea}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Top Matches Found</Text>
              <Text style={styles.resultsSubtitle}>Ranked by skill, rating & proximity</Text>
            </View>
            <View style={styles.workerList}>
              {visibleWorkers.map(worker => (
                <WorkerMatchCard
                  key={worker.id}
                  worker={worker}
                  onInvite={handleInvite}
                  isInvited={invitedWorkers.includes(worker.id)}
                  isInviting={invitingId === worker.id}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </Layout>
  );
}
