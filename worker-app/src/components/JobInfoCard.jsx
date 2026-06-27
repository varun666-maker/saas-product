import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { User, Briefcase } from 'lucide-react-native';

export default function JobInfoCard({ serviceName, customerName }) {
  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.row}>
        <View style={styles.iconBox}>
          <Briefcase size={24} color="#2563EB" />
        </View>
        <View style={styles.info}>
          <Text style={styles.label}>Service</Text>
          <Text style={styles.value}>{serviceName}</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <View style={[styles.iconBox, { backgroundColor: '#F0FDF4' }]}>
          <User size={24} color="#15803D" />
        </View>
        <View style={styles.info}>
          <Text style={styles.label}>Customer</Text>
          <Text style={styles.value}>{customerName}</Text>
        </View>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
});
