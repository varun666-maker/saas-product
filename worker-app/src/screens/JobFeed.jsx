import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { MapPin, User, CheckCircle2, AlertCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_FEED_JOBS } from '../data/mockData';

function JobFeedCard({ job, onAccept }) {
  const isUrgent = job.urgency === 'high';

  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.cardHeader}>
        <View style={styles.tagsArea}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{job.category}</Text>
          </View>
          <View style={[styles.urgencyTag, isUrgent ? styles.urgencyHigh : styles.urgencyNormal]}>
            {isUrgent ? <AlertCircle size={12} color="#B91C1C" /> : <Text style={styles.normalDot}>•</Text>}
            <Text style={[styles.urgencyText, isUrgent ? styles.urgencyTextHigh : styles.urgencyTextNormal]}>
              {isUrgent ? 'Urgent' : 'Normal'}
            </Text>
          </View>
        </View>
        <Text style={styles.timeTag}>{job.postedAgo}</Text>
      </View>

      <Text style={styles.jobDesc}>{job.description}</Text>

      <View style={styles.metaArea}>
        <View style={styles.metaItem}>
          <MapPin size={14} color="#9CA3AF" />
          <Text style={styles.metaText}>{job.distance}</Text>
        </View>
        <View style={styles.metaItem}>
          <User size={14} color="#9CA3AF" />
          <Text style={styles.metaText}>{job.customerName}</Text>
        </View>
      </View>

      <View style={styles.actionArea}>
        <Text style={styles.earningText}>{job.earning}</Text>
        <TouchableOpacity style={styles.acceptBtn} onPress={() => onAccept(job)}>
          <CheckCircle2 size={16} color="#FFF" />
          <Text style={styles.acceptBtnText}>Accept Job</Text>
        </TouchableOpacity>
      </View>
    </Surface>
  );
}

export default function JobFeed() {
  const navigation = useNavigation();

  const handleAccept = (job) => {
    navigation.navigate('ActiveJob');
  };

  return (
    <Layout>
      <Header title="Available Jobs" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.onlineStatus}>
          <View style={styles.dot} />
          <Text style={styles.onlineText}>You're online · {MOCK_FEED_JOBS.length} jobs nearby</Text>
        </View>

        <View style={styles.list}>
          {MOCK_FEED_JOBS.map(job => (
            <JobFeedCard key={job.id} job={job} onAccept={handleAccept} />
          ))}
        </View>
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    marginBottom: 16,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  onlineText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#047857',
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tagsArea: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryTag: {
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  categoryTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  urgencyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  urgencyHigh: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  urgencyNormal: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  urgencyText: {
    fontSize: 10,
    fontWeight: '600',
  },
  urgencyTextHigh: {
    color: '#B91C1C',
  },
  urgencyTextNormal: {
    color: '#1D4ED8',
  },
  normalDot: {
    color: '#1D4ED8',
    fontSize: 12,
    lineHeight: 12,
  },
  timeTag: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  jobDesc: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 12,
  },
  metaArea: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  earningText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  acceptBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
