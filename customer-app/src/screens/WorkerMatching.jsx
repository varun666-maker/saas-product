import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Star, Zap, CheckCircle2, User, ChevronRight, ShieldCheck, Timer } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_WORKERS } from '../data/mockData';

function WorkerMatchCard({ worker, onInvite, isInvited, isInviting }) {
  return (
    <Surface style={[styles.card, isInvited && styles.cardInvited]} elevation={isInvited ? 4 : 1}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarMain}>
            <User size={28} color="#1D4ED8" />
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
          <Text style={styles.workerExp}>{worker.experience} Experience • {worker.distance} away</Text>
        </View>
      </View>

      <View style={styles.statsBar}>
        <View style={styles.statItemMini}>
          <CheckCircle2 size={12} color="#059669" />
          <Text style={styles.statTextMini}>{worker.completedJobs} Jobs</Text>
        </View>
        <View style={styles.statItemMini}>
          <Timer size={12} color="#3B82F6" />
          <Text style={styles.statTextMini}>{worker.responseSpeed}</Text>
        </View>
      </View>

      <View style={styles.tagsContainer}>
        {worker.badges.slice(0, 2).map((badge, i) => (
          <View key={i} style={styles.tag}>
            <Text style={styles.tagText}>{badge}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.actionBtn, isInvited && styles.btnSuccess]}
        onPress={() => !isInvited && !isInviting && onInvite(worker)}
        disabled={isInvited || isInviting}
        activeOpacity={0.8}
      >
        {isInviting ? (
          <ActivityIndicator size="small" color="#FFF" />
        ) : isInvited ? (
          <View style={styles.btnContent}>
            <CheckCircle2 size={18} color="#FFF" />
            <Text style={styles.btnLabel}>Invitation Sent</Text>
          </View>
        ) : (
          <View style={styles.btnContent}>
            <Text style={styles.btnLabel}>Select & Invite Professional</Text>
            <ChevronRight size={18} color="#FFF" />
          </View>
        )}
      </TouchableOpacity>
    </Surface>
  );
}

export default function WorkerMatching() {
  const navigation = useNavigation();
  const [isSearching, setIsSearching] = useState(true);
  const [visibleWorkers, setVisibleWorkers] = useState([]);
  const [invitedWorkers, setInvitedWorkers] = useState([]);
  const [invitingId, setInvitingId] = useState(null);
  
  const scanAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isSearching) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
          Animated.timing(scanAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isSearching]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSearching(false);
      MOCK_WORKERS.forEach((worker, i) => {
        setTimeout(() => {
          setVisibleWorkers(prev => [...prev, worker]);
        }, i * 300);
      });
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleInvite = (worker) => {
    setInvitingId(worker.id);
    setTimeout(() => {
      setInvitingId(null);
      setInvitedWorkers(prev => [...prev, worker.id]);
      setTimeout(() => {
        navigation.navigate('JobTracking', { 
          workerId: worker.id,
          workerName: worker.name
        });
      }, 1500);
    }, 1200);
  };

  return (
    <Layout>
      <Header title="Matching Professional" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isSearching ? (
          <View style={styles.loaderArea}>
            <View style={styles.radarContainer}>
              <Animated.View style={[styles.scanLine, {
                transform: [{ translateY: scanAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 200]
                }) }]
              }]} />
              <View style={styles.radarCircle}>
                <Zap size={32} color="#1D4ED8" />
              </View>
            </View>
            <Text style={styles.loaderTitle}>Searching AI Matching...</Text>
            <Text style={styles.loaderSubtitle}>Scanning 250+ vetted professionals in your area for the perfect fit.</Text>
            
            <View style={styles.trustBadge}>
              <ShieldCheck size={14} color="#059669" />
              <Text style={styles.trustText}>BACKGROUND CHECKED & INSURED PROS</Text>
            </View>
          </View>
        ) : (
          <View style={styles.resultsArea}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Top Matches Found</Text>
              <Text style={styles.resultsSubtitle}>Based on skill level, availability, and vicinity.</Text>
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

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  loaderArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    marginTop: 40,
  },
  radarContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#F0F7FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    marginBottom: 32,
    position: 'relative',
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: 40,
    backgroundColor: 'rgba(29, 78, 216, 0.15)',
    zIndex: 2,
  },
  radarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  loaderTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
  },
  loaderSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 40,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  trustText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: 0.5,
  },
  resultsArea: {
    padding: 20,
  },
  resultsHeader: {
    marginBottom: 24,
  },
  resultsTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
  },
  resultsSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  workerList: {
    gap: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardInvited: {
    borderColor: '#D1FAE5',
    backgroundColor: '#F0FFF4',
  },
  cardHeader: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarMain: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  mainInfo: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workerName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
  },
  workerExp: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
  },
  statsBar: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  statItemMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statTextMini: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  actionBtn: {
    backgroundColor: 'rgba(29, 78, 216, 0.56)',
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  btnSuccess: {
    backgroundColor: 'rgba(29, 78, 216, 0.56)',
    shadowColor: '#1D4ED8',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  btnLabel: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
