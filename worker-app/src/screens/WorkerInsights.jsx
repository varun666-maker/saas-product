import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { AlertTriangle, MapPin, Star, Gift, TrendingUp, Store, ChevronRight, Zap, Target, ShieldCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_INSIGHTS } from '../data/mockData';

const { width } = Dimensions.get('window');

function InsightCard({ insight }) {
  const typeConfig = {
    warning: { color: '#EF4444', bg: '#FEF2F2', Icon: AlertTriangle, label: 'URGENT' },
    opportunity: { color: '#3B82F6', bg: '#EFF6FF', Icon: MapPin, label: 'OPPORTUNITY' },
    tip: { color: '#F59E0B', bg: '#FFFBEB', Icon: Star, label: 'EXPERT TIP' },
    bonus: { color: '#10B981', bg: '#ECFDF5', Icon: Gift, label: 'BONUS' },
  };

  const config = typeConfig[insight.type] || typeConfig.tip;
  const { Icon } = config;

  return (
    <Surface style={styles.premiumInsightCard} elevation={2}>
      <View style={styles.insightHeaderRow}>
        <View style={[styles.typeBadge, { backgroundColor: config.bg }]}>
          <Icon size={12} color={config.color} fill={insight.type === 'tip' ? config.color : 'none'} />
          <Text style={[styles.typeBadgeText, { color: config.color }]}>{config.label}</Text>
        </View>
        <Text style={styles.insightTime}>Just now</Text>
      </View>
      <Text style={styles.premiumInsightTitle}>{insight.title}</Text>
      <Text style={styles.premiumInsightDesc}>{insight.description}</Text>
      
      <Divider style={styles.cardInfoDivider} />
      
      <TouchableOpacity style={styles.cardActionBtn}>
        <Text style={styles.cardActionText}>Take Action</Text>
        <ChevronRight size={14} color="#1D4ED8" />
      </TouchableOpacity>
    </Surface>
  );
}

export default function WorkerInsights() {
  const navigation = useNavigation();
  return (
    <Layout>
      <Header title="Performance Insights" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Growth Hero */}
        <Surface style={styles.growthHero} elevation={4}>
          <View style={styles.heroGlow} />
          <View style={styles.heroHeader}>
            <View style={styles.aiBadge}>
              <Zap size={12} color="#7C3AED" fill="#7C3AED" />
              <Text style={styles.aiBadgeText}>AI OPTIMIZED</Text>
            </View>
            <Text style={styles.heroTitle}>Your Growth Path</Text>
          </View>
          <View style={styles.heroMetrics}>
            <View style={styles.heroMetricItem}>
              <Text style={styles.heroMetricVal}>+15%</Text>
              <Text style={styles.heroMetricLabel}>Earnings Potential</Text>
            </View>
            <View style={styles.heroMetricItem}>
              <Text style={styles.heroMetricVal}>4.9/5</Text>
              <Text style={styles.heroMetricLabel}>Projected Rating</Text>
            </View>
          </View>
          <View style={styles.trustBanner}>
            <ShieldCheck size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.trustBannerText}>Real-time analysis based on local market demand</Text>
          </View>
        </Surface>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Smart Recommendations</Text>
          <Text style={styles.sectionSubtitle}>Personalized strategies for your business</Text>
        </View>

        <View style={styles.list}>
          {MOCK_INSIGHTS.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </View>

        {/* Business Tools */}
        <View style={styles.toolsSection}>
          <Text style={styles.sectionTitle}>Essential Tools</Text>
          <View style={styles.toolsGrid}>
            <TouchableOpacity 
              style={styles.toolCard}
              onPress={() => navigation.navigate('PartnerStores')}
            >
              <View style={[styles.toolIconBox, { backgroundColor: '#EFF6FF' }]}><Store size={22} color="#1D4ED8" /></View>
              <Text style={styles.toolLabel}>Partner Stores</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolCard}>
              <View style={[styles.toolIconBox, { backgroundColor: '#F5F3FF' }]}><TrendingUp size={22} color="#7C3AED" /></View>
              <Text style={styles.toolLabel}>Analytics</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolCard}>
              <View style={[styles.toolIconBox, { backgroundColor: '#ECFDF5' }]}><MapPin size={22} color="#059669" /></View>
              <Text style={styles.toolLabel}>Service Area</Text>
            </TouchableOpacity>
          </View>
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
  growthHero: {
    backgroundColor: '#1E1B4B',
    borderRadius: 32,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  heroGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  heroHeader: {
    gap: 12,
    marginBottom: 24,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  aiBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#7C3AED',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
  },
  heroMetrics: {
    flexDirection: 'row',
    gap: 32,
    marginBottom: 24,
  },
  heroMetricItem: {
    gap: 4,
  },
  heroMetricVal: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
  },
  heroMetricLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  trustBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 16,
  },
  trustBannerText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  list: {
    gap: 16,
  },
  premiumInsightCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  insightHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  insightTime: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  premiumInsightTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 6,
  },
  premiumInsightDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    fontWeight: '500',
  },
  cardInfoDivider: {
    marginVertical: 16,
    backgroundColor: '#F1F5F9',
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardActionText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  toolsSection: {
    gap: 16,
  },
  toolsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  toolCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  toolIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
    textAlign: 'center',
  },
});
