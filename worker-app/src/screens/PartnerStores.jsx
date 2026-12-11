import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { Text, Surface, Divider, Modal, Portal, ActivityIndicator } from 'react-native-paper';
import { Store, MapPin, ShieldCheck, Tag, Navigation, Phone, ExternalLink, Zap, ChevronRight } from 'lucide-react-native';
import * as Location from 'expo-location';
import Header from '../components/Header';
import Layout from '../components/Layout';
import LiveMapView from '../components/LiveMapView';
import api from '../services/api';
import { MOCK_PARTNER_STORES } from '../data/mockData';
import styles from './PartnerStores.styles';

function MaterialStoreCard({ store, onNavigate }) {
  const handleCall = () => {
    if (store.phone) {
      Linking.openURL(`tel:${store.phone}`).catch(() => {});
    } else {
      Alert.alert('Store Contact', `${store.name} does not have a public phone number listed.`);
    }
  };

  return (
    <Surface style={styles.premiumStoreCard} elevation={2}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.storeLogoBox}>
          <Store size={24} color="#2563EB" />
        </View>
        <View style={styles.storeMainInfo}>
          <Text style={styles.storeNameText}>{store.name}</Text>
          <View style={styles.locationTag}>
            <MapPin size={12} color="#64748B" />
            <Text style={styles.locationLabel} numberOfLines={1}>
              {store.distance || 'Nearby'} • {store.address || 'Local Area'}
            </Text>
          </View>
        </View>
        {store.discount ? (
          <View style={styles.benefitBadge}>
            <Text style={styles.benefitValue}>{store.discount}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.categoryRow}>
        <View style={styles.catChip}>
          <Tag size={12} color="#2563EB" />
          <Text style={styles.catChipText}>{store.category}</Text>
        </View>
        <View style={styles.verifiedProBadge}>
          <ShieldCheck size={12} color="#059669" />
          <Text style={styles.verifiedProText}>{store.isPartner ? 'Service Connect Partner' : 'Nearby Store (OSM)'}</Text>
        </View>
      </View>

      <Divider style={styles.cardDividerPremium} />

      <View style={styles.actionRowContainer}>
        <TouchableOpacity style={styles.callStoreBtn} onPress={handleCall}>
          <Phone size={16} color="#475569" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navigateStoreBtn} 
          activeOpacity={0.8}
          onPress={() => onNavigate(store)}
        >
          <Navigation size={18} color="#FFF" />
          <Text style={styles.navigateBtnText}>Navigate to Store</Text>
        </TouchableOpacity>
      </View>
    </Surface>
  );
}

export default function PartnerStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [workerCoords, setWorkerCoords] = useState({ lat: 12.2958, lng: 76.6394 });

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setLoading(true);
        let lat = 12.2958;
        let lng = 76.6394;
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            lat = pos.coords.latitude;
            lng = pos.coords.longitude;
            setWorkerCoords({ lat, lng });
          }
        } catch (locErr) {
          console.warn('[PartnerStores] Location fallback:', locErr?.message);
        }

        const response = await api.get(`/workers/nearby-stores?lat=${lat}&lng=${lng}`);
        const data = response.data || response;
        if (data?.success && Array.isArray(data.stores) && data.stores.length > 0) {
          setStores(data.stores);
        } else {
          setStores(MOCK_PARTNER_STORES);
        }
      } catch (err) {
        console.error('[PartnerStores] Error fetching nearby stores:', err);
        setStores(MOCK_PARTNER_STORES);
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  const handleNavigatePress = (store) => {
    setSelectedStore(store);
    setShowMap(true);
  };

  const renderMapModal = () => {
    if (!showMap || !selectedStore) return null;

    return (
      <Portal>
        <Modal
          visible={showMap}
          onDismiss={() => setShowMap(false)}
          contentContainerStyle={localStyles.mapModalContainer}
        >
          <Surface style={localStyles.mapCard} elevation={5}>
            <Text style={localStyles.mapTitle}>{selectedStore.name}</Text>
            <Text style={localStyles.mapSub}>{selectedStore.distance || 'Nearby'} • {selectedStore.address || 'Material Store'}</Text>

            <View style={{ width: '100%' }}>
              <LiveMapView
                origin={workerCoords}
                destination={{
                  lat: selectedStore.lat ?? workerCoords.lat + 0.008,
                  lng: selectedStore.lng ?? workerCoords.lng + 0.008,
                }}
                originLabel="Your Location"
                destinationLabel={selectedStore.name}
                distanceKm={selectedStore.distanceKm ?? null}
                height={250}
              />
            </View>

            <TouchableOpacity style={localStyles.closeMapBtn} onPress={() => setShowMap(false)}>
              <Text style={localStyles.closeMapBtnText}>Close Map Navigation</Text>
            </TouchableOpacity>
          </Surface>
        </Modal>
      </Portal>
    );
  };

  return (
    <Layout>
      <Header title="Material Sourcing" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Sourcing Hero */}
        <Surface style={styles.sourcingHero} elevation={4}>
          <View style={styles.heroGlowEffect} />
          <View style={styles.heroTopSection}>
            <View style={styles.savingsBadge}>
              <Zap size={12} color="#F59E0B" fill="#F59E0B" />
              <Text style={styles.savingsText}>SAVE ON EVERY JOB</Text>
            </View>
            <Text style={styles.heroTitleMain}>Nearby Supply Network</Text>
            <Text style={styles.heroSubMain}>Real-time hardware & plumbing stores near your GPS for Service Connect Pros.</Text>
          </View>
          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatItem}>
              <Text style={styles.statValLarge}>{stores.length > 0 ? stores.length : 12}</Text>
              <Text style={styles.statLabelSmall}>Nearby Stores</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.statValLarge}>15%</Text>
              <Text style={styles.statLabelSmall}>Avg. Discount</Text>
            </View>
          </View>
        </Surface>

        <View style={styles.sectionHeadingBox}>
          <Text style={styles.sectionTitleText}>Trusted Vendors Nearby</Text>
          <Text style={styles.sectionSubText}>Show your Pro ID at checkout to claim benefits.</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" style={{ marginVertical: 32 }} />
        ) : (
          <View style={styles.storesList}>
            {stores.map((store) => (
              <MaterialStoreCard 
                key={store.id} 
                store={store} 
                onNavigate={handleNavigatePress}
              />
            ))}
          </View>
        )}

        <View style={styles.supportBoxPremium}>
          <View style={styles.supportIconCircle}>
            <ExternalLink size={20} color="#2563EB" />
          </View>
          <View style={styles.supportContent}>
            <Text style={styles.supportTitleText}>Missing a store?</Text>
            <Text style={styles.supportSubText}>Suggest a local vendor for our partner program.</Text>
          </View>
          <ChevronRight size={20} color="#CBD5E1" />
        </View>
      </ScrollView>
      {renderMapModal()}
    </Layout>
  );
}

const localStyles = StyleSheet.create({
  mapModalContainer: {
    padding: 20,
    zIndex: 9999,
  },
  mapCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    gap: 16,
    alignItems: 'center',
  },
  mapTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  mapSub: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },
  mapCanvasBox: {
    width: 320,
    height: 280,
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapMetricsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  mapMetricItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  mapMetricLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  mapMetricValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  closeMapBtn: {
    width: '100%',
    height: 52,
    borderRadius: 16,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  closeMapBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  workerPointer: {
    position: 'absolute',
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerPointerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563EB',
    zIndex: 2,
  },
  workerPointerRing: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.3)',
    zIndex: 1,
  },
});
