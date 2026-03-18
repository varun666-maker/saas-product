import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { ClipboardList, ArrowRight, RefreshCcw, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug, MessageCircle, ChevronRight, Star, MapPin, Calendar } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_JOBS } from '../data/mockData';

const { width } = Dimensions.get('window');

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
  const Icon = ICONS[job.category] || Wrench;

  const statusColors = {
    completed: { bg: '#ECFDF5', text: '#059669', dot: '#10B981', label: 'Completed' },
    'in-progress': { bg: '#FFFBEB', text: '#D97706', dot: '#F59E0B', label: 'In Progress' },
    'cancelled': { bg: '#FEF2F2', text: '#EF4444', dot: '#EF4444', label: 'Cancelled' },
  };

  const status = statusColors[job.status] || { bg: '#F3F4F6', text: '#64748B', dot: '#94A3B8', label: job.status };

  return (
    <Surface style={styles.premiumHistoryCard} elevation={1}>
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => job.status === 'in-progress' && navigation.navigate('JobTracking')}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <View style={[styles.statusDot, { backgroundColor: status.dot }]} />
            <Text style={[styles.statusLabel, { color: status.text }]}>{status.label}</Text>
          </View>
          <Text style={styles.dateText}>{job.date}</Text>
        </View>

        <View style={styles.jobMainInfo}>
          <View style={styles.categoryIconBox}>
            <Icon size={22} color="#1D4ED8" />
          </View>
          <View style={styles.jobDetails}>
            <Text style={styles.jobTitleText} numberOfLines={1}>{job.description || job.category}</Text>
            <Text style={styles.categorySubText}>{job.category}</Text>
          </View>
          {job.price && <Text style={styles.priceValue}>₹{job.price}</Text>}
        </View>

        <Divider style={styles.cardDividerPremium} />

        {job.worker ? (
          <View style={styles.workerRowPremium}>
            <View style={styles.workerBrief}>
              <View style={styles.miniAvatar}>
                <Text style={styles.miniAvatarText}>{job.worker.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={styles.workerTag}>Professional</Text>
                <Text style={styles.workerNameHighlight}>{job.worker.name}</Text>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity 
                style={styles.actionCircleBtn}
                onPress={() => navigation.navigate('Chat', { workerName: job.worker.name })}
              >
                <MessageCircle size={18} color="#1D4ED8" />
              </TouchableOpacity>
              {job.status === 'completed' && (
                <TouchableOpacity 
                  style={[styles.actionCircleBtn, { backgroundColor: '#F5F3FF' }]}
                  onPress={() => navigation.navigate('Success', { job })}
                >
                  <Star size={18} color="#7C3AED" fill="#7C3AED" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.findingRow}>
            <RefreshCcw size={14} color="#94A3B8" />
            <Text style={styles.findingText}>Looking for professionals...</Text>
          </View>
        )}

        {job.status === 'completed' && (
          <TouchableOpacity 
            style={styles.rebookBtnPremium}
            onPress={() => navigation.navigate('PostJob')}
          >
            <Text style={styles.rebookBtnText}>Book Same Service Again</Text>
            <ArrowRight size={16} color="#FFF" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Surface>
  );
}

export default function CustomerHistory() {
  const navigation = useNavigation();
  const jobs = MOCK_JOBS;

  return (
    <Layout>
      <Header title="Your Bookings" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.historyHero}>
          <Text style={styles.heroSummary}>Total Bookings: {jobs.length}</Text>
          <Text style={styles.heroHelper}>Manage your active jobs and review past experiences.</Text>
        </View>

        {jobs.length > 0 ? (
          <View style={styles.listContainer}>
            {jobs.map(job => (
              <HistoryJobCard key={job.id} job={job} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyStatePremium}>
            <Surface style={styles.emptyIconCircle} elevation={2}>
              <ClipboardList size={32} color="#1D4ED8" />
            </Surface>
            <Text style={styles.emptyTitleHeavy}>No jobs recorded yet</Text>
            <Text style={styles.emptySubHeavy}>When you book a professional, it'll appear here for you to track and manage.</Text>
            <TouchableOpacity
              style={styles.primaryPostBtn}
              onPress={() => navigation.navigate('PostJob')}
            >
              <Text style={styles.primaryPostBtnText}>Find Your First Professional</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  historyHero: {
    marginBottom: 24,
    gap: 4,
  },
  heroSummary: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
  },
  heroHelper: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  listContainer: {
    gap: 20,
  },
  premiumHistoryCard: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
  },
  jobMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  categoryIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jobDetails: {
    flex: 1,
    gap: 2,
  },
  jobTitleText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  categorySubText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },
  cardDividerPremium: {
    backgroundColor: '#F1F5F9',
    marginBottom: 20,
  },
  workerRowPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workerBrief: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  miniAvatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAvatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#475569',
  },
  workerTag: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  workerNameHighlight: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  findingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  findingText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    fontStyle: 'italic',
  },
  rebookBtnPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 16,
    gap: 12,
    marginTop: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  rebookBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  emptyStatePremium: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 20,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F0F9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyTitleHeavy: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E293B',
    textAlign: 'center',
  },
  emptySubHeavy: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  primaryPostBtn: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 30,
    paddingVertical: 18,
    borderRadius: 20,
    marginTop: 10,
  },
  primaryPostBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
