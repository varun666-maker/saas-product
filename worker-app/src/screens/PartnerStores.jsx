import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Store, MapPin, ArrowRight, ShieldCheck, Tag, Navigation, Phone, ExternalLink, Zap, ChevronRight } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { MOCK_PARTNER_STORES } from '../data/mockData';

const { width } = Dimensions.get('window');

function MaterialStoreCard({ store }) {
  return (
    <Surface style={styles.premiumStoreCard} elevation={2}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.storeLogoBox}>
          <Store size={24} color="#1D4ED8" />
        </View>
        <View style={styles.storeMainInfo}>
          <Text style={styles.storeNameText}>{store.name}</Text>
          <View style={styles.locationTag}>
            <MapPin size={12} color="#64748B" />
            <Text style={styles.locationLabel}>{store.distance} away • Bandra West</Text>
          </View>
        </View>
        <View style={styles.benefitBadge}>
          <Text style={styles.benefitValue}>{store.discount}</Text>
          <Text style={styles.benefitLabel}>OFF</Text>
        </View>
      </View>

      <View style={styles.categoryRow}>
        <View style={styles.catChip}>
          <Tag size={12} color="#1D4ED8" />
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
        <TouchableOpacity style={styles.navigateStoreBtn} activeOpacity={0.8}>
          <Navigation size={18} color="#FFF" />
          <Text style={styles.navigateBtnText}>Navigate to Store</Text>
        </TouchableOpacity>
      </View>
    </Surface>
  );
}

export default function PartnerStores() {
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
              <Text style={styles.statValLarge}>12</Text>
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

        <View style={styles.storesList}>
          {MOCK_PARTNER_STORES.map((store) => (
            <MaterialStoreCard key={store.id} store={store} />
          ))}
        </View>

        <View style={styles.supportBoxPremium}>
          <View style={styles.supportIconCircle}>
            <ExternalLink size={20} color="#1D4ED8" />
          </View>
          <View style={styles.supportContent}>
            <Text style={styles.supportTitleText}>Missing a store?</Text>
            <Text style={styles.supportSubText}>Suggest a local vendor for our partner program.</Text>
          </View>
          <ChevronRight size={20} color="#CBD5E1" />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  sourcingHero: {
    backgroundColor: '#1E1B4B',
    borderRadius: 32,
    padding: 28,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  heroGlowEffect: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  heroTopSection: {
    gap: 12,
    marginBottom: 24,
  },
  savingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  savingsText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#F59E0B',
    letterSpacing: 0.5,
  },
  heroTitleMain: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFF',
  },
  heroSubMain: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
    lineHeight: 20,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValLarge: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
  },
  statLabelSmall: {
    fontSize: 9,
    color: '#94A3B8',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  heroStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  sectionHeadingBox: {
    gap: 4,
  },
  sectionTitleText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
  },
  sectionSubText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  storesList: {
    gap: 16,
  },
  premiumStoreCard: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  storeLogoBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeMainInfo: {
    flex: 1,
    gap: 4,
  },
  storeNameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  locationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  benefitBadge: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  benefitValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1D4ED8',
  },
  benefitLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#1D4ED8',
    opacity: 0.7,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  verifiedProBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  verifiedProText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  cardDividerPremium: {
    backgroundColor: '#F1F5F9',
    marginBottom: 20,
  },
  actionRowContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  callStoreBtn: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navigateStoreBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    borderRadius: 18,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  navigateBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  supportBoxPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  supportIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportContent: {
    flex: 1,
    gap: 2,
  },
  supportTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
  },
  supportSubText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
