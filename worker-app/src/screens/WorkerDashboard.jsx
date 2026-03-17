import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Star, TrendingUp, Clock, Eye, Briefcase, ClipboardList, Store, Wallet } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';

// Mock data for worker
const earnings = {
  today: 2450,
  monthly: 28500,
  weekly: [1200, 1800, 2100, 950, 2450, 1600, 0],
  weekLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

const workerStats = {
  rating: 4.8,
  acceptanceRate: 92,
  missedJobs: 3,
  responseTime: '2 min avg',
};

function EarningsCard({ today, monthly }) {
  return (
    <View style={styles.earningsCard}>
      <View style={styles.earningsCircle} />
      <Text style={styles.earningsLabel}>Today's Earnings</Text>
      <Text style={styles.earningsAmount}>₹{today.toLocaleString()}</Text>
      <View style={styles.earningsBadge}>
        <Text style={styles.earningsBadgeText}>This month: ₹{monthly.toLocaleString()}</Text>
      </View>
    </View>
  );
}

function WeeklyGraph({ data, labels }) {
  const max = Math.max(...data);

  return (
    <Surface style={styles.graphCard} elevation={1}>
      <View style={styles.graphHeader}>
        <TrendingUp size={16} color="#1D4ED8" />
        <Text style={styles.graphTitle}>Weekly Earnings</Text>
      </View>
      <View style={styles.graphArea}>
        {data.map((val, i) => {
          const heightPercent = max > 0 ? Math.max((val / max) * 100, val > 0 ? 5 : 0) : 0;
          const isHighest = val === max && max > 0;
          return (
            <View key={i} style={styles.barContainer}>
              <Text style={styles.barLabelText}>₹{val}</Text>
              <View style={[styles.barFill, { height: `${heightPercent}%`, backgroundColor: isHighest ? '#10B981' : '#1D4ED8' }]} />
            </View>
          );
        })}
      </View>
      <View style={styles.graphLabelsArea}>
        {labels.map((label, i) => (
          <Text key={i} style={styles.graphLabel}>{label}</Text>
        ))}
      </View>
    </Surface>
  );
}

function StatsCard({ stats }) {
  const items = [
    { label: 'Rating', value: stats.rating, Icon: Star, bg: '#FFFBEB', text: '#B45309', iconColor: '#F59E0B' },
    { label: 'Acceptance', value: `${stats.acceptanceRate}%`, Icon: TrendingUp, bg: '#ECFDF5', text: '#047857', iconColor: '#10B981' },
    { label: 'Missed', value: stats.missedJobs, Icon: Eye, bg: '#FEF2F2', text: '#B91C1C', iconColor: '#EF4444' },
    { label: 'Response', value: stats.responseTime, Icon: Clock, bg: '#EFF6FF', text: '#1D4ED8', iconColor: '#3B82F6' },
  ];

  return (
    <View style={styles.statsGrid}>
      {items.map((item, i) => (
        <Surface key={i} style={[styles.statBox, { backgroundColor: item.bg }]} elevation={0}>
          <View style={styles.statHeader}>
            <item.Icon size={14} color={item.iconColor} fill={item.label === 'Rating' ? item.iconColor : 'none'} />
            <Text style={[styles.statLabel, { color: item.text }]}>{item.label}</Text>
          </View>
          <Text style={[styles.statValue, { color: item.text }]}>{item.value}</Text>
        </Surface>
      ))}
    </View>
  );
}

export default function WorkerDashboard() {
  const navigation = useNavigation();

  return (
    <Layout>
      <Header title="Dashboard" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <EarningsCard today={earnings.today} monthly={earnings.monthly} />

        <WeeklyGraph data={earnings.weekly} labels={earnings.weekLabels} />

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.categoriesGrid}>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('JobFeed')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#EFF6FF' }]}><Briefcase size={22} color="#1D4ED8" /></View>
              <Text style={styles.categoryName}>Find Jobs</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('ActiveJob')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#ECFDF5' }]}><ClipboardList size={22} color="#059669" /></View>
              <Text style={styles.categoryName}>Active</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('PartnerStores')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#FFFBEB' }]}><Store size={22} color="#D97706" /></View>
              <Text style={styles.categoryName}>Stores</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoryCard} onPress={() => navigation.navigate('Wallet')} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#FEF2F2' }]}><Wallet size={22} color="#DC2626" /></View>
              <Text style={styles.categoryName}>Wallet</Text>
            </TouchableOpacity>
          </View>
        </View>

        <StatsCard stats={workerStats} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 80,
  },
  earningsCard: {
    backgroundColor: '#1E3A8A', // Deep premium blue
    borderRadius: 24,
    padding: 28,
    overflow: 'hidden',
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  earningsCircle: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 120,
    height: 120,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 60,
  },
  earningsLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  earningsAmount: {
    color: '#FFF',
    fontSize: 40,
    fontWeight: 'bold',
    marginTop: 4,
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  earningsBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  earningsBadgeText: {
    color: '#FFF',
    fontSize: 12,
  },
  graphCard: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  graphHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  graphTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  graphArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 4,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  barLabelText: {
    fontSize: 9,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  barFill: {
    width: '100%',
    backgroundColor: '#1D4ED8',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  graphLabelsArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  graphLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
    color: '#9CA3AF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  statBox: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  categoriesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '500',
    color: '#374151',
    textAlign: 'center',
  },
});
