import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { Star, Zap, CheckCircle2, User } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_WORKERS } from '../data/mockData';

function WorkerMatchCard({ worker, onInvite, isInvited, isInviting }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.avatarBox}>
          <User size={24} color="#1D4ED8" />
        </View>
        <View style={styles.infoBox}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{worker.name}</Text>
            <View style={styles.ratingBadge}>
              <Star size={10} color="#047857" fill="#047857" />
              <Text style={styles.ratingText}>{worker.rating}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>{worker.completedJobs} jobs completed · {worker.distance}</Text>

          <View style={styles.badgesRow}>
            {worker.badges.map((badge, i) => (
              <View key={i} style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ))}
          </View>

          <View style={styles.responseRow}>
            <Zap size={12} color="#F59E0B" />
            <Text style={styles.responseSpeed}>{worker.responseSpeed}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.inviteBtn, isInvited && styles.invitedBtn]}
        onPress={() => !isInvited && !isInviting && onInvite(worker)}
        disabled={isInvited || isInviting}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        {isInviting ? (
          <ActivityIndicator size="small" color="#FFF" />
        ) : isInvited ? (
          <View style={styles.statusRow}>
            <CheckCircle2 size={16} color="#FFF" />
            <Text style={styles.invitedBtnText}>Invited</Text>
          </View>
        ) : (
          <Text style={styles.inviteBtnText}>Invite Worker</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

export default function WorkerMatching() {
  const navigation = useNavigation();
  const [isSearching, setIsSearching] = useState(true);
  const [visibleWorkers, setVisibleWorkers] = useState([]);
  const [invitedWorkers, setInvitedWorkers] = useState([]);
  const [invitingId, setInvitingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSearching(false);
      MOCK_WORKERS.forEach((worker, i) => {
        setTimeout(() => {
          setVisibleWorkers(prev => [...prev, worker]);
        }, i * 300);
      });
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleInvite = (worker) => {
    setInvitingId(worker.id);
    
    // Simulate invitation process
    setTimeout(() => {
      setInvitingId(null);
      setInvitedWorkers(prev => [...prev, worker.id]);
      
      // Navigate to JobTracking after a short delay to show the "Invited" state
      setTimeout(() => {
        navigation.navigate('JobTracking', { 
          workerId: worker.id,
          workerName: worker.name
        });
      }, 1200);
    }, 800);
  };

  return (
    <Layout>
      <Header title="Find Workers" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isSearching ? (
          <View style={styles.searchingContainer}>
            <View style={styles.loaderCircle}>
              <ActivityIndicator size="large" color="#1D4ED8" />
            </View>
            <Text style={styles.searchingTitle}>Finding nearby workers...</Text>
            <Text style={styles.searchingSubtitle}>Matching your job with skilled professionals</Text>
          </View>
        ) : (
          <View>
            <View style={styles.successBanner}>
              <CheckCircle2 size={18} color="#059669" />
              <Text style={styles.successText}>
                {visibleWorkers.length} workers found near you
              </Text>
            </View>
            <View style={{ gap: 12 }}>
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
    padding: 16,
    flexGrow: 1,
  },
  searchingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loaderCircle: {
    width: 80,
    height: 80,
    backgroundColor: '#EFF6FF',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  searchingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  searchingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    marginBottom: 16,
  },
  successText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#047857',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBox: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 2,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#047857',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  badge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#1E40AF',
  },
  responseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  responseSpeed: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  inviteBtn: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  inviteBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  invitedBtn: {
    backgroundColor: '#059669', // Emerald 600
    borderColor: '#059669',
  },
  invitedBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
