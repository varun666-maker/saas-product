import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { ClipboardList, ArrowRight, RefreshCcw, Wrench, Zap, Monitor, Hammer, Paintbrush, Wind, Bug, MessageCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_JOBS } from '../data/mockData';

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
    completed: { bg: '#ECFDF5', text: '#047857', border: '#D1FAE5', label: 'Done' },
    'in-progress': { bg: '#FFFBEB', text: '#B45309', border: '#FEF3C7', label: 'Active' },
  };

  const styleBase = statusColors[job.status] || { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB', label: job.status };

  return (
    <TouchableOpacity 
      activeOpacity={0.8} 
      onPress={() => {
        if (job.status === 'in-progress') {
          navigation.navigate('JobTracking');
        }
      }}
    >
      <Surface style={styles.card} elevation={1}>
        <View style={styles.cardTop}>
        <View style={styles.iconBox}>
          <Icon size={18} color="#1D4ED8" />
        </View>
        <TouchableOpacity 
          style={styles.chatIconBtn}
          onPress={() => navigation.navigate('Chat', { workerName: job.worker?.name })}
        >
          <MessageCircle size={18} color="#1D4ED8" />
        </TouchableOpacity>
        <View style={styles.infoBox}>
          <View style={styles.titleRow}>
            <Text style={styles.descText} numberOfLines={1}>{job.description}</Text>
            <View style={[styles.statusBadge, { backgroundColor: styleBase.bg, borderColor: styleBase.border }]}>
              <Text style={[styles.statusText, { color: styleBase.text }]}>{styleBase.label}</Text>
            </View>
          </View>
          <Text style={styles.metaText}>{job.category} · {job.date}</Text>

          <View style={styles.bottomRow}>
            <View style={styles.workerRow}>
              {job.worker && <Text style={styles.workerText}>{job.worker.name}</Text>}
            </View>
            {job.price && <Text style={styles.priceText}>₹{job.price}</Text>}
          </View>
        </View>
      </View>

      {job.status === 'completed' && (
        <TouchableOpacity
          style={styles.rebookBtn}
          onPress={() => navigation.navigate('PostJob')}
        >
          <RefreshCcw size={14} color="#1E40AF" />
          <Text style={styles.rebookText}>Rebook</Text>
        </TouchableOpacity>
        )}
      </Surface>
    </TouchableOpacity>
  );
}

export default function CustomerHistory() {
  const navigation = useNavigation();
  const jobs = MOCK_JOBS;

  return (
    <Layout>
      <Header title="Job History" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {jobs.length > 0 ? (
          <View style={styles.list}>
            {jobs.map(job => (
              <HistoryJobCard key={job.id} job={job} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBox}>
              <ClipboardList size={32} color="#9CA3AF" />
            </View>
            <Text style={styles.emptyText}>No jobs yet</Text>
            <TouchableOpacity
              style={styles.emptyLink}
              onPress={() => navigation.navigate('PostJob')}
            >
              <Text style={styles.emptyLinkText}>Post your first job</Text>
              <ArrowRight size={14} color="#1D4ED8" />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    flexGrow: 1,
    paddingBottom: 80,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 16,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  infoBox: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  descText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  workerText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4B5563',
  },
  priceText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  rebookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  rebookText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E40AF',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIconBox: {
    width: 64,
    height: 64,
    backgroundColor: '#F3F4F6',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  emptyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emptyLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1D4ED8',
  },
});
