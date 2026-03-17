import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { AlertTriangle, MapPin, Star, Gift, TrendingUp, BookOpen, Store } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_INSIGHTS } from '../data/mockData';

function InsightCard({ insight }) {
  const typeConfig = {
    warning: { border: '#EF4444', bg: '#FEF2F2', Icon: AlertTriangle, iconColor: '#EF4444' },
    opportunity: { border: '#3B82F6', bg: '#EFF6FF', Icon: MapPin, iconColor: '#3B82F6' },
    tip: { border: '#F59E0B', bg: '#FFFBEB', Icon: Star, iconColor: '#F59E0B' },
    bonus: { border: '#10B981', bg: '#ECFDF5', Icon: Gift, iconColor: '#10B981' },
  };

  const config = typeConfig[insight.type] || typeConfig.tip;
  const { Icon } = config;

  return (
    <View style={[styles.insightCard, { borderLeftColor: config.border, backgroundColor: config.bg }]}>
      <View style={styles.insightIconBox}>
        <Icon size={18} color={config.iconColor} fill={insight.type === 'tip' ? config.iconColor : 'none'} />
      </View>
      <View style={styles.insightInfo}>
        <Text style={styles.insightTitle}>{insight.title}</Text>
        <Text style={styles.insightDesc}>{insight.description}</Text>
      </View>
    </View>
  );
}

export default function WorkerInsights() {
  const navigation = useNavigation();
  return (
    <Layout>
      <Header title="Insights & Tips" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.headerInfo}>
          <TrendingUp size={16} color="#9CA3AF" />
          <Text style={styles.headerText}>Smart tips to help you earn more and grow your reputation</Text>
        </View>

        <View style={styles.list}>
          {MOCK_INSIGHTS.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </View>

        {/* Quick Actions */}
        <Surface style={styles.actionsCard} elevation={0}>
          <Text style={styles.actionsTitle}>Quick Actions</Text>
          <View style={styles.actionsList}>
            <TouchableOpacity style={styles.actionBtn}>
              <TrendingUp size={16} color="#1D4ED8" />
              <Text style={styles.actionBtnText}>View Detailed Analytics</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => navigation.navigate('PartnerStores')}
            >
              <Store size={16} color="#1D4ED8" />
              <Text style={styles.actionBtnText}>View Partner Stores</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <BookOpen size={16} color="#1D4ED8" />
              <Text style={styles.actionBtnText}>Take Training Course</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <MapPin size={16} color="#1D4ED8" />
              <Text style={styles.actionBtnText}>Update Service Area</Text>
            </TouchableOpacity>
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
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  headerText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
  },
  list: {
    gap: 12,
  },
  insightCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    gap: 12,
  },
  insightIconBox: {
    width: 36,
    height: 36,
    backgroundColor: '#FFF',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  insightInfo: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  insightDesc: {
    fontSize: 12,
    color: '#4B5563',
    marginTop: 4,
    lineHeight: 18,
  },
  actionsCard: {
    marginTop: 8,
    padding: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  actionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  actionsList: {
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
});
