import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Store, MapPin, ArrowRight } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_PARTNER_STORES } from '../data/mockData';

export default function PartnerStores() {
  return (
    <Layout>
      <Header title="Partner Stores" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.headerInfo}>
          <Store size={16} color="#9CA3AF" />
          <Text style={styles.headerText}>Get discounts on materials at nearby partner stores</Text>
        </View>

        <View style={styles.list}>
          {MOCK_PARTNER_STORES.map((store) => (
            <Surface key={store.id} style={styles.card} elevation={1}>
              <View style={styles.cardTop}>
                <View style={styles.storeInfo}>
                  <Text style={styles.storeName}>{store.name}</Text>
                  <View style={styles.distanceRow}>
                    <MapPin size={12} color="#9CA3AF" />
                    <Text style={styles.distanceText}>{store.distance} away</Text>
                  </View>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{store.category}</Text>
                  </View>
                </View>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{store.discount}</Text>
                </View>
              </View>
              
              <TouchableOpacity style={styles.mapBtn} activeOpacity={0.7}>
                <Text style={styles.mapBtnText}>View on Map</Text>
                <ArrowRight size={14} color="#374151" />
              </TouchableOpacity>
            </Surface>
          ))}
        </View>

      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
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
  card: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  storeInfo: {
    flex: 1,
    paddingRight: 12,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  distanceText: {
    fontSize: 12,
    color: '#6B7280',
  },
  categoryBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#1E40AF',
  },
  discountBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  discountText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#047857',
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 6,
  },
  mapBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
});
