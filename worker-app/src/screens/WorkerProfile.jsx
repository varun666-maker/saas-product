import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { User, BadgeCheck, Trophy, Zap, Target, TrendingUp, Clock } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import StarRating from '../components/StarRating';

const workerStats = {
  rating: 4.8,
  completedJobs: 432,
  acceptanceRate: 92,
  responseTime: '2 min avg',
};

const badges = [
  { name: 'KYC Verified', Icon: BadgeCheck, bg: '#ECFDF5', text: '#047857', border: '#D1FAE5', iconColor: '#10B981' },
  { name: 'Experience Badge', Icon: Trophy, bg: '#FFFBEB', text: '#B45309', border: '#FEF3C7', iconColor: '#F59E0B' },
  { name: 'Performance Badge', Icon: Zap, bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE', iconColor: '#3B82F6' },
  { name: 'Specialization', Icon: Target, bg: '#EFF6FF', text: '#1E40AF', border: '#DBEAFE', iconColor: '#1D4ED8' },
];

const skills = ['Plumbing', 'Pipe Fitting', 'Bathroom Repair', 'Water Heater'];

export default function WorkerProfile() {
  return (
    <Layout>
      <Header title="My Profile" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileCircle} />
          <View style={styles.avatarBox}>
            <User size={40} color="rgba(255,255,255,0.9)" />
          </View>
          <Text style={styles.workerName}>Rajesh Kumar</Text>
          <Text style={styles.workerTitle}>Master Plumber · 8 years experience</Text>
          <View style={styles.ratingRow}>
            <StarRating rating={Math.round(workerStats.rating)} setRating={() => {}} size="sm" />
          </View>
          <Text style={styles.ratingStats}>
            {workerStats.rating} rating · {workerStats.completedJobs} jobs
          </Text>
        </View>

        {/* Badges */}
        <Surface style={styles.card} elevation={1}>
          <Text style={styles.cardTitle}>Badges & Trust</Text>
          <View style={styles.badgesGrid}>
            {badges.map(({ name, Icon, bg, text, border, iconColor }, i) => (
              <View key={i} style={[styles.badgeBox, { backgroundColor: bg, borderColor: border }]}>
                <Icon size={18} color={iconColor} />
                <Text style={[styles.badgeText, { color: text }]}>{name}</Text>
              </View>
            ))}
          </View>
        </Surface>

        {/* Skills */}
        <Surface style={styles.card} elevation={1}>
          <Text style={styles.cardTitle}>Skills</Text>
          <View style={styles.skillsGrid}>
            {skills.map((skill, i) => (
              <View key={i} style={styles.skillBadge}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </Surface>

        {/* Performance */}
        <Surface style={styles.card} elevation={1}>
          <Text style={styles.cardTitle}>Performance</Text>
          
          <View style={styles.perfItem}>
            <View style={styles.perfHeader}>
              <View style={styles.perfLabelRow}>
                <TrendingUp size={14} color="#9CA3AF" />
                <Text style={styles.perfLabel}>Acceptance Rate</Text>
              </View>
              <Text style={styles.perfValue}>{workerStats.acceptanceRate}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${workerStats.acceptanceRate}%`, backgroundColor: '#10B981' }]} />
            </View>
          </View>

          <View style={styles.perfItem}>
            <View style={styles.perfHeader}>
              <View style={styles.perfLabelRow}>
                <Clock size={14} color="#9CA3AF" />
                <Text style={styles.perfLabel}>Response Speed</Text>
              </View>
              <Text style={styles.perfValue}>{workerStats.responseTime}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: '85%', backgroundColor: '#3B82F6' }]} />
            </View>
          </View>

        </Surface>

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
  profileCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileCircle: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 50,
  },
  avatarBox: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  workerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  workerTitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  ratingRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingStats: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 6,
  },
  card: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeBox: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  skillText: {
    color: '#1E40AF',
    fontSize: 12,
    fontWeight: '500',
  },
  perfItem: {
    marginBottom: 12,
  },
  perfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  perfLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  perfLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  perfValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
});
