import React from 'react';
import { View, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { User, BadgeCheck, Trophy, Zap, Target, TrendingUp, Clock, ShieldCheck, Star, Edit3, Settings, LogOut, ChevronRight } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const { width } = Dimensions.get('window');

const workerStats = {
  rating: 4.8,
  completedJobs: 432,
  acceptanceRate: 92,
  responseTime: '2 min avg',
};

const trustItems = [
  { name: 'Identity Verified', Icon: BadgeCheck, color: '#10B981', bg: '#ECFDF5' },
  { name: 'Background Checked', Icon: ShieldCheck, color: '#1D4ED8', bg: '#EFF6FF' },
  { name: 'Premium Service', Icon: Star, color: '#F59E0B', bg: '#FFFBEB' },
];

const PerformanceMetric = ({ label, value, percentage, icon: Icon, color }) => (
  <View style={styles.perfMetricCard}>
    <View style={styles.perfMetricHeader}>
      <View style={styles.perfLabelGroup}>
        <View style={[styles.miniIconBox, { backgroundColor: color + '15' }]}>
          <Icon size={14} color={color} />
        </View>
        <Text style={styles.perfLabelText}>{label}</Text>
      </View>
      <Text style={[styles.perfValueText, { color }]}>{value}</Text>
    </View>
    <View style={styles.perfBarBg}>
      <View style={[styles.perfBarFill, { width: percentage + '%', backgroundColor: color }]} />
    </View>
  </View>
);

export default function WorkerProfile() {
  return (
    <Layout>
      <Header title="Your Professional Portfolio" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Hero Section */}
        <Surface style={styles.profileHeroCard} elevation={6}>
          <View style={styles.heroGlowTop} />
          <TouchableOpacity style={styles.editProfileBtn}>
            <Edit3 size={18} color="#FFF" />
          </TouchableOpacity>
          
          <View style={styles.heroMainCenter}>
            <View style={styles.largeAvatarContainer}>
              <View style={styles.avatarInner}>
                <User size={42} color="#1D4ED8" />
              </View>
              <View style={styles.verifiedProBadge}>
                <BadgeCheck size={18} color="#FFF" fill="#10B981" />
              </View>
            </View>
            <Text style={styles.heroNameText}>Rajesh Kumar</Text>
            <Text style={styles.heroTitleText}>Master Plumber · 8 Years Exp</Text>
            
            <View style={styles.heroRatingBox}>
              <Star size={14} color="#F59E0B" fill="#F59E0B" />
              <Text style={styles.heroRatingVal}>{workerStats.rating}</Text>
              <View style={styles.vDivider} />
              <Text style={styles.heroJobsCount}>{workerStats.completedJobs} Jobs Done</Text>
            </View>
          </View>
        </Surface>

        {/* Trust & Verifications */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trust & Verification</Text>
        </View>
        <View style={styles.trustGrid}>
          {trustItems.map((item, i) => (
            <Surface key={i} style={styles.trustCard} elevation={1}>
              <View style={[styles.trustIconBox, { backgroundColor: item.bg }]}>
                <item.Icon size={20} color={item.color} />
              </View>
              <Text style={styles.trustLabel}>{item.name}</Text>
            </Surface>
          ))}
        </View>

        {/* Performance Metrics */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Operational Performance</Text>
        </View>
        <Surface style={styles.metricsContainer} elevation={2}>
          <PerformanceMetric 
            label="Job Acceptance" 
            value="92%" 
            percentage={92} 
            icon={TrendingUp} 
            color="#10B981" 
          />
          <Divider style={styles.metricDivider} />
          <PerformanceMetric 
            label="Response Speed" 
            value="2m avg" 
            percentage={85} 
            icon={Clock} 
            color="#3B82F6" 
          />
          <Divider style={styles.metricDivider} />
          <PerformanceMetric 
            label="Customer Satisfaction" 
            value="4.9/5" 
            percentage={98} 
            icon={Trophy} 
            color="#F59E0B" 
          />
        </Surface>

        {/* Account Actions */}
        <View style={styles.actionListPremium}>
          <TouchableOpacity style={styles.profileActionRow}>
            <View style={[styles.actionIconBox, { backgroundColor: '#F8FAFC' }]}><Settings size={20} color="#64748B" /></View>
            <Text style={styles.actionLabelText}>Operational Settings</Text>
            <ChevronRight size={18} color="#CBD5E1" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileActionRow}>
            <View style={[styles.actionIconBox, { backgroundColor: '#FEF2F2' }]}><LogOut size={20} color="#EF4444" /></View>
            <Text style={[styles.actionLabelText, { color: '#EF4444' }]}>Log Out Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  profileHeroCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: 36,
    paddingVertical: 40,
    paddingHorizontal: 24,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlowTop: {
    position: 'absolute',
    top: -50,
    left: width / 2 - 100,
    width: 200,
    height: 100,
    borderRadius: 100,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    transform: [{ scaleX: 2 }],
  },
  editProfileBtn: {
    position: 'absolute',
    top: 24,
    right: 24,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMainCenter: {
    alignItems: 'center',
  },
  largeAvatarContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  avatarInner: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  verifiedProBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroNameText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
  },
  heroTitleText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
    marginTop: 4,
  },
  heroRatingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    marginTop: 20,
    gap: 8,
  },
  heroRatingVal: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFF',
  },
  vDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  heroJobsCount: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '700',
  },
  sectionHeader: {
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  trustGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  trustCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 24,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  trustIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    textAlign: 'center',
    lineHeight: 14,
  },
  metricsContainer: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  perfMetricCard: {
    gap: 12,
  },
  perfMetricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  perfLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  miniIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perfLabelText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  perfValueText: {
    fontSize: 14,
    fontWeight: '900',
  },
  perfBarBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  perfBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  metricDivider: {
    marginVertical: 20,
    backgroundColor: '#F1F5F9',
  },
  actionListPremium: {
    gap: 12,
  },
  profileActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabelText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
});
