import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Surface, Divider, ActivityIndicator } from 'react-native-paper';
import { AlertTriangle, MapPin, Star, Gift, TrendingUp, Store, ChevronRight, Zap, ShieldCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import api from '../services/api';
import { MOCK_INSIGHTS } from '../data/mockData';
import styles from './WorkerInsights.styles';

function InsightCard({ insight, onPress }) {
  const typeConfig = {
    warning: { color: '#EF4444', bg: '#FEF2F2', Icon: AlertTriangle, label: 'URGENT' },
    opportunity: { color: '#3B82F6', bg: '#EFF6FF', Icon: MapPin, label: 'OPPORTUNITY' },
    tip: { color: '#F59E0B', bg: '#FFFBEB', Icon: Star, label: 'AI INSIGHT' },
    bonus: { color: '#10B981', bg: '#ECFDF5', Icon: Gift, label: 'EARNING BOOST' },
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
        <Text style={styles.insightTime}>Live AI</Text>
      </View>
      <Text style={styles.premiumInsightTitle}>{insight.title}</Text>
      <Text style={styles.premiumInsightDesc}>{insight.description}</Text>

      <Divider style={styles.cardInfoDivider} />

      <TouchableOpacity style={styles.cardActionBtn} onPress={onPress}>
        <Text style={styles.cardActionText}>Explore Jobs</Text>
        <ChevronRight size={14} color="#2563EB" />
      </TouchableOpacity>
    </Surface>
  );
}

export default function WorkerInsights() {
  const navigation = useNavigation();
  const [metrics, setMetrics] = useState(null);
  const [insights, setInsights] = useState(MOCK_INSIGHTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        const res = await api.get('/workers/insights');
        const data = res.data || res;
        if (data?.success) {
          if (data.metrics) setMetrics(data.metrics);
          if (Array.isArray(data.insights) && data.insights.length > 0) {
            setInsights(data.insights);
          }
        }
      } catch (err) {
        console.warn('[WorkerInsights] Using fallback insights:', err?.message);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  return (
    <Layout>
      <Header title="AI Earnings Insights" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Growth Hero */}
        <Surface style={styles.growthHero} elevation={4}>
          <View style={styles.heroGlow} />
          <View style={styles.heroHeader}>
            <View style={styles.aiBadge}>
              <Zap size={12} color="#7C3AED" fill="#7C3AED" />
              <Text style={styles.aiBadgeText}>AI EARNINGS FORECAST</Text>
            </View>
            <Text style={styles.heroTitle}>Your Growth Path</Text>
          </View>
          <View style={styles.heroMetrics}>
            <View style={styles.heroMetricItem}>
              <Text style={styles.heroMetricVal}>
                ₹{(metrics?.projectedMonthly || 18500).toLocaleString()}
              </Text>
              <Text style={styles.heroMetricLabel}>Est. Monthly Potential</Text>
            </View>
            <View style={styles.heroMetricItem}>
              <Text style={styles.heroMetricVal}>
                {(metrics?.rating || 4.8).toFixed(1)}/5
              </Text>
              <Text style={styles.heroMetricLabel}>Verified Rating</Text>
            </View>
          </View>
          <View style={styles.trustBanner}>
            <ShieldCheck size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.trustBannerText}>
              {metrics
                ? `${metrics.openJobsCount} live jobs open in your trade • ${metrics.completedJobs} completed`
                : 'Real-time AI analysis based on local market demand'}
            </Text>
          </View>
        </Surface>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Smart Recommendations</Text>
          <Text style={styles.sectionSubtitle}>Personalized AI strategies to maximize your earnings</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color="#2563EB" style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.list}>
            {insights.map((insight) => (
              <InsightCard
                key={insight.id}
                insight={insight}
                onPress={() => navigation.navigate('JobsTab')}
              />
            ))}
          </View>
        )}

        {/* Business Tools */}
        <View style={styles.toolsSection}>
          <Text style={styles.sectionTitle}>Essential Tools</Text>
          <View style={styles.toolsGrid}>
            <TouchableOpacity
              style={styles.toolCard}
              onPress={() => navigation.navigate('PartnerStores')}
            >
              <View style={[styles.toolIconBox, { backgroundColor: '#EFF6FF' }]}><Store size={22} color="#2563EB" /></View>
              <Text style={styles.toolLabel}>Material Stores</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.toolCard}
              onPress={() => navigation.navigate('WalletTab')}
            >
              <View style={[styles.toolIconBox, { backgroundColor: '#F5F3FF' }]}><TrendingUp size={22} color="#7C3AED" /></View>
              <Text style={styles.toolLabel}>Earnings</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.toolCard}
              onPress={() => navigation.navigate('HomeTab', { screen: 'Availability' })}
            >
              <View style={[styles.toolIconBox, { backgroundColor: '#ECFDF5' }]}><MapPin size={22} color="#059669" /></View>
              <Text style={styles.toolLabel}>Service Area</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </Layout>
  );
}
