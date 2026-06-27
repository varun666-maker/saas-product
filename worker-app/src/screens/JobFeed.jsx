import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated, Modal, Portal, ActivityIndicator } from 'react-native';
import { Text, Surface, Divider, Button } from 'react-native-paper';
import { MapPin, Clock, IndianRupee, ChevronRight, Zap, ShieldCheck, Briefcase, XCircle, Store, ExternalLink } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import api from '../services/api';

function JobFeedCard({ job, onAccept, onReject, isAccepting }) {
  const category = job.categoryName || 'General';
  const title = job.description || 'Service Request';
  const location = job.address || 'Local Area';
  const reward = job.price ? `₹${job.price}` : '₹750';
  const time = job.preferredTime || (job.urgency ? 'Urgent' : 'ASAP');

  return (
    <Surface style={styles.feedCard} elevation={2}>
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{category}</Text>
        </View>
        {job.urgency && (
          <View style={styles.urgencyBadge}>
            <Zap size={10} color="#FFF" fill="#FFF" />
            <Text style={styles.urgencyText}>URGENT</Text>
          </View>
        )}
      </View>

      <Text style={styles.jobTitle}>{title}</Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MapPin size={12} color="#64748B" />
          <Text style={styles.metaText} numberOfLines={1}>{location}</Text>
        </View>
        <View style={styles.metaItem}>
          <Clock size={12} color="#64748B" />
          <Text style={styles.metaText}>{time}</Text>
        </View>
      </View>

      <Divider style={styles.cardDivider} />

      <View style={styles.cardFooter}>
        <View style={styles.rewardBox}>
          <Text style={styles.rewardLabel}>ESTIMATED REWARD</Text>
          <Text style={styles.rewardValue}>{reward}</Text>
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
            style={[styles.acceptBtn, isAccepting && styles.acceptBtnDisabled]} 
            onPress={() => onAccept(job.id)}
            disabled={isAccepting}
            activeOpacity={0.8}
          >
            {isAccepting ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Text style={styles.acceptBtnText}>Accept</Text>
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
  const [isLoading, setIsLoading] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);

  const fetchFeed = async () => {
    try {
      setIsLoading(true);
      
      // Check if there is an active job in progress for this worker first
      const historyRes = await api.get('/jobs/worker/history');
      const historyData = historyRes.data || historyRes;
      if (historyRes.success || historyRes.data?.success) {
        const activeJob = (historyData.history || []).find(j => 
          ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION', 'COMPLETED'].includes(j.status)
        );
        if (activeJob) {
          setIsLoading(false);
          if (activeJob.status === 'COMPLETED') {
            navigation.navigate('CompleteJob', { jobId: activeJob.id, workerId: activeJob.workerId });
          } else {
            navigation.navigate('ActiveJob', { jobId: activeJob.id });
          }
          return;
        }
      }

      const res = await api.get('/jobs/feed');
      const data = res.data || res;
      if (res.success || res.data?.success) {
        setJobs(data.feed || []);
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
    return unsubscribe;
  }, [navigation]);

  const handleReject = (id) => {
    setJobs(prev => prev.filter(j => j.id !== id));
  };

  const handleAccept = async (id) => {
    try {
      setAcceptingId(id);
      const res = await api.post(`/jobs/${id}/accept`);
      const data = res.data || res;
      if (res.success || res.data?.success) {
        // Navigate to active job page
        navigation.navigate('ActiveJob', { jobId: id });
      } else {
        alert(data.message || 'Failed to accept job');
      }
    } catch (error) {
      console.error('Error accepting job:', error);
      alert(error.response?.data?.message || 'Error accepting job.');
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <Layout>
      <Header title="Marketplace" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Marketplace Hero Banner */}
        <Surface style={styles.marketplaceHero} elevation={1}>
          <View style={styles.heroTextContent}>
            <View style={styles.liveIndicator}>
              <View style={styles.pulseDot} />
              <Text style={styles.liveIndicatorText}>LIVE NETWORK</Text>
            </View>
            <Text style={styles.heroTitleMain}>Find Local Jobs</Text>
            <Text style={styles.heroSubtitleMain}>Top vetted opportunities in your area</Text>
          </View>
          <TouchableOpacity 
            style={styles.sourcingBtn}
            onPress={() => navigation.navigate('PartnerStores')}
          >
            <View style={styles.sourcingIconBox}><Store size={18} color="#FFF" /></View>
            <View>
              <Text style={styles.sourcingTitle}>Find Materials</Text>
              <Text style={styles.sourcingSub}>Nearby Partner Stores</Text>
            </View>
            <ExternalLink size={16} color="rgba(255,255,255,0.4)" />
          </TouchableOpacity>
        </Surface>

        <View style={styles.filterRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {['All Jobs', 'Premium', 'Nearby', 'Plumbing', 'Electrical'].map(f => (
              <TouchableOpacity key={f} style={[styles.filterChip, f === 'All Jobs' && styles.filterChipActive]}>
                <Text style={[styles.filterText, f === 'All Jobs' && styles.filterTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.feedList}>
          {jobs.length > 0 ? (
            jobs.map(job => (
              <JobFeedCard 
                key={job.id} 
                job={job} 
                onAccept={handleAccept} 
                onReject={handleReject} 
                isAccepting={acceptingId === job.id}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Briefcase size={40} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No more jobs nearby</Text>
              <Text style={styles.emptyDesc}>Check back later or expand your service area.</Text>
            </View>
          )}
        </View>

        <Surface style={styles.guaranteeBox} elevation={0}>
          <ShieldCheck size={20} color="#059669" />
          <Text style={styles.guaranteeText}>Platform Guaranteed Payments for all jobs</Text>
        </Surface>


      </ScrollView>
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
