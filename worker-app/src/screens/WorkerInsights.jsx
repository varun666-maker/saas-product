import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { AlertTriangle, MapPin, Star, Gift, TrendingUp, Store, ChevronRight, Zap, Target, ShieldCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_INSIGHTS } from '../data/mockData';
import styles from './WorkerInsights.styles';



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
        <ChevronRight size={14} color="#2563EB" />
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
              <View style={[styles.toolIconBox, { backgroundColor: '#EFF6FF' }]}><Store size={22} color="#2563EB" /></View>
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


      </ScrollView>
    </Layout>
  );
}
