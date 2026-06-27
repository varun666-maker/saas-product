import React, { useState, useEffect, useRef } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text, Surface, Divider, Modal, Portal, ActivityIndicator } from 'react-native-paper';
import { Store, MapPin, ShieldCheck, Tag, Navigation, Phone, ExternalLink, Zap, ChevronRight } from 'lucide-react-native';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';
import Header from '../components/Header';
import Layout from '../components/Layout';
import api from '../services/api';
import { MOCK_PARTNER_STORES } from '../data/mockData';
import styles from './PartnerStores.styles';

function MaterialStoreCard({ store, onNavigate }) {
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
            <Text style={styles.locationLabel}>{store.distance || '1.2 km'} away • Bandra West</Text>
          </View>
        </View>
        <View style={styles.benefitBadge}>
          <Text style={styles.benefitValue}>{store.discount || '10%'}</Text>
          <Text style={styles.benefitLabel}>OFF</Text>
        </View>
      </View>

      <View style={styles.categoryRow}>
        <View style={styles.catChip}>
          <Tag size={12} color="#2563EB" />
          <Text style={styles.catChipText}>{store.category}</Text>
        </View>
        <View style={styles.verifiedProBadge}>
          <ShieldCheck size={12} color="#059669" />
          <Text style={styles.verifiedProText}>SafeHome Partner</Text>
        </View>
      </View>

      <Divider style={styles.cardDividerPremium} />

      <View style={styles.actionRowContainer}>
        <TouchableOpacity style={styles.callStoreBtn}>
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

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setLoading(true);
        const response = await api.get('/workers/suppliers');
        const data = response.data || response;
        const success = response.success || response.data?.success;
        if (success && data.suppliers) {
          setStores(data.suppliers);
        } else {
          setStores(MOCK_PARTNER_STORES);
        }
      } catch (err) {
        console.error('[PartnerStores] Error fetching suppliers:', err);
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
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      let animation;
      if (showMap) {
        animatedValue.setValue(0);
        animation = Animated.loop(
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 6000,
            useNativeDriver: false,
          })
        );
        animation.start();
      } else {
        animatedValue.setValue(0);
      }
      return () => {
        if (animation) animation.stop();
      };
    }, [showMap]);

    if (!showMap || !selectedStore) return null;

    const svgWidth = 320;
    const svgHeight = 280;
    const pathD = "M 40 220 Q 120 200 120 120 T 280 60";

    const translateX = animatedValue.interpolate({
      inputRange: [0, 0.25, 0.5, 0.75, 1],
      outputRange: [40, 100, 120, 200, 280]
    });

    const translateY = animatedValue.interpolate({
      inputRange: [0, 0.25, 0.5, 0.75, 1],
      outputRange: [220, 190, 120, 80, 60]
    });

    return (
      <Portal>
        <Modal
          visible={showMap}
          onDismiss={() => setShowMap(false)}
          contentContainerStyle={localStyles.mapModalContainer}
        >
          <Surface style={localStyles.mapCard} elevation={5}>
            <Text style={localStyles.mapTitle}>Navigate to Store</Text>
            <Text style={localStyles.mapSub}>Route to {selectedStore.name} ({selectedStore.distance || '1.2 km'} away)</Text>
            
            <View style={localStyles.mapCanvasBox}>
              <View style={{ width: svgWidth, height: svgHeight, position: 'relative' }}>
                <Svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
                  <Line x1="0" y1="50" x2="320" y2="50" stroke="#E2E8F0" strokeWidth="1" />
                  <Line x1="0" y1="100" x2="320" y2="100" stroke="#E2E8F0" strokeWidth="1" />
                  <Line x1="0" y1="150" x2="320" y2="150" stroke="#E2E8F0" strokeWidth="1" />
                  <Line x1="0" y1="200" x2="320" y2="200" stroke="#E2E8F0" strokeWidth="1" />
                  <Line x1="80" y1="0" x2="80" y2="280" stroke="#E2E8F0" strokeWidth="1" />
                  <Line x1="160" y1="0" x2="160" y2="280" stroke="#E2E8F0" strokeWidth="1" />
                  <Line x1="240" y1="0" x2="240" y2="280" stroke="#E2E8F0" strokeWidth="1" />

                  <Rect x="20" y="20" width="50" height="50" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                  <Rect x="150" y="30" width="80" height="40" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                  <Rect x="180" y="150" width="100" height="80" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                  <Rect x="20" y="120" width="70" height="60" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />

                  <Path
                    d={pathD}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <Path
                    d={pathD}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                  />

                  <Circle cx="40" cy="220" r="10" fill="#EF4444" />
                  <Circle cx="40" cy="220" r="4" fill="#FFF" />

                  <Circle cx="280" cy="60" r="12" fill="#10B981" />
                  <Circle cx="280" cy="60" r="5" fill="#FFF" />
                </Svg>

                <Animated.View
                  style={[
                    localStyles.workerPointer,
                    {
                      left: translateX,
                      top: translateY,
                      marginLeft: -10,
                      marginTop: -10,
                    }
                  ]}
                >
                  <View style={localStyles.workerPointerDot} />
                  <View style={localStyles.workerPointerRing} />
                </Animated.View>
              </View>
            </View>
            
            <View style={localStyles.mapMetricsRow}>
              <View style={localStyles.mapMetricItem}>
                <Text style={localStyles.mapMetricLabel}>DISTANCE</Text>
                <Text style={localStyles.mapMetricValue}>{selectedStore.distance || '1.2 km'}</Text>
              </View>
              <View style={localStyles.mapMetricItem}>
                <Text style={localStyles.mapMetricLabel}>EST. TIME</Text>
                <Text style={localStyles.mapMetricValue}>5 mins</Text>
              </View>
              <View style={localStyles.mapMetricItem}>
                <Text style={localStyles.mapMetricLabel}>DISCOUNT</Text>
                <Text style={[localStyles.mapMetricValue, { color: '#2563EB' }]}>{selectedStore.discount || '15% OFF'}</Text>
              </View>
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
            <Text style={styles.heroTitleMain}>Partner Supply Network</Text>
            <Text style={styles.heroSubMain}>Exclusive discounts and priority stock for SafeHome Professionals.</Text>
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
