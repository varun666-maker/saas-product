import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated, Modal, Portal } from 'react-native';
import { Text, Surface, Divider, Button } from 'react-native-paper';
import { MapPin, Clock, IndianRupee, ChevronRight, Zap, ShieldCheck, Briefcase, XCircle, Store, ExternalLink } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const MOCK_FEED = [
  { id: 1, category: 'Plumbing', title: 'Leaking Kitchen Sink', location: 'Worli, Mumbai', distance: '1.2 km', reward: '₹400 - ₹900', time: 'ASAP', urgency: true },
  { id: 2, category: 'Electrical', title: 'Power Socket Short Circuit', location: 'Bandra West', distance: '3.5 km', reward: '₹300 - ₹1,200', time: 'Today', urgency: false },
  { id: 3, category: 'AC Repair', title: 'AC Filter Replacement', location: 'Juhu, Mumbai', distance: '0.8 km', reward: '₹600 - ₹1,500', time: 'Tomorrow', urgency: true },
];

function JobFeedCard({ job, onAccept, onReject }) {
  return (
    <Surface style={styles.feedCard} elevation={2}>
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{job.category}</Text>
        </View>
        {job.urgency && (
          <View style={styles.urgencyBadge}>
            <Zap size={10} color="#FFF" fill="#FFF" />
            <Text style={styles.urgencyText}>URGENT</Text>
          </View>
        )}
      </View>

      <Text style={styles.jobTitle}>{job.title}</Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MapPin size={12} color="#64748B" />
          <Text style={styles.metaText}>{job.location} ({job.distance})</Text>
        </View>
        <View style={styles.metaItem}>
          <Clock size={12} color="#64748B" />
          <Text style={styles.metaText}>{job.time}</Text>
        </View>
      </View>

      <Divider style={styles.cardDivider} />

      <View style={styles.cardFooter}>
        <View style={styles.rewardBox}>
          <Text style={styles.rewardLabel}>ESTIMATED REWARD</Text>
          <Text style={styles.rewardValue}>{job.reward}</Text>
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
            style={styles.acceptBtn} 
            onPress={() => onAccept(job.id)}
            activeOpacity={0.8}
          >
            <Text style={styles.acceptBtnText}>Accept</Text>
            <ChevronRight size={14} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </Surface>
  );
}

export default function JobFeed() {
  const navigation = useNavigation();
  const [jobs, setJobs] = useState(MOCK_FEED);

  const handleReject = (id) => {
    setJobs(prev => prev.filter(j => j.id !== id));
  };

  const handleAccept = (id) => {
    navigation.navigate('ActiveJob');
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

        <View style={{ height: 100 }} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 20,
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
