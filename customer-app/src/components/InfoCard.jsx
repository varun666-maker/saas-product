import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface } from 'react-native-paper';

export default function InfoCard({ title, items, icon: Icon, color = '#1D4ED8' }) {
  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
          {Icon && <Icon size={22} color={color} />}
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.divider} />
      {items.map((item, index) => (
        <View key={index} style={[styles.itemRow, index === items.length - 1 && styles.lastItem]}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={[styles.value, item.bold && styles.boldValue, item.color && { color: item.color }]}>
            {item.value}
          </Text>
        </View>
      ))}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  lastItem: {
    marginBottom: 0,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
  },
  value: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  boldValue: {
    fontWeight: '700',
    fontSize: 16,
  },
});
