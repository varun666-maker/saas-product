import React, { useState, useEffect, useRef } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Star, TrendingUp, Clock, Eye, Briefcase, ClipboardList, Store, Wallet, ChevronRight, Zap, Award, Target, Trophy, Heart, ShieldCheck, Navigation, ArrowUpRight, MapPin, Sparkles, CheckCircle2, X, Bell } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import api from '../services/api';
import { useDrawer } from '../context/DrawerContext';
import * as Location from 'expo-location';



function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const earnings = {
  today: 2450,
  monthly: 28500,
  weekly: [1200, 1800, 2100, 950, 2450, 1600, 0],
  weekLabels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
};

const workerStats = {
  rating: 4.8,
  acceptanceRate: 92,
  missedJobs: 3,
  responseTime: '2m avg',
  level: 'Elite Provider',
  impact: '450+ Homes Served',
};

function ProfessionalGrowthChart({ data, labels }) {
  const maxVal = Math.max(...data, 1);
  return (
    <View style={styles.chartWrapper}>
      <View style={styles.chartContainer}>
        {data.map((val, i) => (
          <View key={i} style={styles.chartCol}>
            {val > 0 && (
              <Text style={[styles.barAmountText, i === 4 && styles.barAmountActive]}>
                ₹{val >= 1000 ? `${(val/1000).toFixed(1)}k` : val}
              </Text>
            )}
            <View style={styles.barWrapper}>
              <View 
                style={[
                  styles.chartBar, 
                  { height: `${(val / maxVal) * 100}%` },
                  i === 4 && styles.chartBarActive
                ]} 
              />
            </View>
            <Text style={[styles.chartLabel, i === 4 && styles.chartLabelActive]}>{labels[i]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function EmotionalHero({ profile, wallet, onWithdraw }) {
  const balance = wallet?.balance !== undefined ? wallet.balance : (profile?.wallet?.balance || 0);
  const completed = profile?.completedJobs || 0;
  const name = profile?.name ? profile.name.split(' ')[0] : 'Pro';

  return (
    <Surface style={styles.emotionalHero} elevation={8}>
      <View style={styles.heroGlow1} />
      <View style={styles.heroGlow2} />
      
      <View style={styles.heroTopRow}>
        <View style={styles.badgePro}>
          <ShieldCheck size={14} color="#FFF" />
          <Text style={styles.badgeProText}>VERIFIED EXPERT</Text>
        </View>
        <Text style={styles.impactText}>{completed} Homes Served</Text>
      </View>

      <View style={styles.heroCenter}>
        <View style={styles.welcomeInfo}>
          <Text style={styles.welcomeGreeting}>Great work, {name}!</Text>
          <Text style={styles.welcomeSub}>You are bringing peace of mind to homes today.</Text>
        </View>
        <View style={styles.earningsBoxMini}>
          <Text style={styles.miniLabel}>WALLET BALANCE</Text>
          <Text style={styles.miniVal}>₹{balance.toLocaleString()}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.payoutActionBtn} onPress={onWithdraw}>
        <View style={styles.payoutIconBox}><Wallet size={20} color="#1D4ED8" /></View>
        <View style={styles.payoutInfo}>
          <Text style={styles.payoutTitle}>Withdraw Balance</Text>
          <Text style={styles.payoutSub}>Instant settlement available</Text>
        </View>
        <ChevronRight size={18} color="rgba(255,255,255,0.4)" />
      </TouchableOpacity>
    </Surface>
  );
}

function EarningsOverview({ wallet }) {
  const transactions = wallet?.transactions || [];
  const balance = wallet?.balance || 0;

  // Monthly earnings: sum of all CREDIT transactions in the last 30 days
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const monthlyCredits = transactions.filter(t => 
    t.type === 'CREDIT' && new Date(t.createdAt) >= thirtyDaysAgo
  );
  const monthlyTotal = monthlyCredits.reduce((sum, t) => sum + t.amount, 0) || balance;

  // Weekly earnings: sum of credits for each day of the current week (Mon-Sun)
  const weeklyData = [0, 0, 0, 0, 0, 0, 0];
  const weekLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Get start of current week (Monday)
  const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday
  const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1;
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - distanceToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const weeklyCredits = transactions.filter(t => 
    t.type === 'CREDIT' && new Date(t.createdAt) >= startOfWeek
  );

  weeklyCredits.forEach(t => {
    const tDate = new Date(t.createdAt);
    const day = tDate.getDay(); // 0 is Sunday, 1 is Monday
    const index = day === 0 ? 6 : day - 1;
    if (index >= 0 && index < 7) {
      weeklyData[index] += t.amount;
    }
  });

  const weeklySum = weeklyData.reduce((a, b) => a + b, 0);
  const finalWeeklyData = weeklySum > 0 ? weeklyData : (balance > 0 ? [balance / 4, balance / 4, balance / 4, balance / 4, 0, 0, 0] : [0, 0, 0, 0, 0, 0, 0]);

  const avgDaily = Math.round(monthlyTotal / 30);

  return (
    <Surface style={styles.premiumOverviewCard} elevation={2}>
      <View style={styles.overviewHeader}>
        <View>
          <Text style={styles.overviewMainLabel}>Weekly Performance</Text>
          <Text style={styles.overviewSubLabel}>Tracking your professional growth</Text>
        </View>
        <View style={styles.monthlyBadge}>
          <ArrowUpRight size={14} color="#10B981" />
          <Text style={styles.monthlyVal}>₹{monthlyTotal.toLocaleString()}</Text>
        </View>
      </View>

      <ProfessionalGrowthChart data={finalWeeklyData} labels={weekLabels} />
      
      <Divider style={styles.overviewDivider} />
      
      <View style={styles.overviewFooter}>
        <View style={styles.footerStat}>
          <Text style={styles.footerStatVal}>₹{avgDaily.toLocaleString()}</Text>
          <Text style={styles.footerStatLabel}>AVG. DAILY</Text>
        </View>
        <View style={styles.vDividerSmall} />
        <View style={styles.footerStat}>
          <Text style={styles.footerStatVal}>+12%</Text>
          <Text style={styles.footerStatLabel}>GROWTH RATE</Text>
        </View>
      </View>
    </Surface>
  );
}

function PrideCard({ rating }) {
  const currentRating = rating ? rating.toFixed(1) : '5.0';
  return (
    <Surface style={styles.prideCard} elevation={2}>
      <View style={styles.prideIcon}>
        <Heart size={20} color="#E11D48" fill="#E11D48" />
      </View>
      <View style={styles.prideContent}>
        <Text style={styles.prideTitle}>Pride in Every Task</Text>
        <Text style={styles.prideSub}>Your {currentRating} rating shows how much customers value your skills.</Text>
      </View>
    </Surface>
  );
}

export default function WorkerDashboard() {
  const navigation = useNavigation();
  const { openDrawer } = useDrawer();
  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [feedCount, setFeedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [locationLabel, setLocationLabel] = useState(null);
  const [locationLoading, setLocationLoading] = useState(true);

  // Request location permission and reverse-geocode to get a readable area name
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocationLoading(false);
          return;
        }
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;

        const { latitude, longitude } = pos.coords;
        const results = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (cancelled) return;

        if (results && results.length > 0) {
          const r = results[0];
          // Build a short human-readable label: suburb/district + city
          const parts = [
            r.subregion || r.district || r.neighborhood || r.name,
            r.city || r.region,
          ].filter(Boolean);
          const label = parts.length > 0 ? parts.join(', ') : r.formattedAddress || null;
          setLocationLabel(label);
        }
      } catch (err) {
        console.warn('[WorkerDashboard] Location error:', err.message);
      } finally {
        if (!cancelled) setLocationLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const profileRes = await api.get('/workers/profile');
      const pData = profileRes.data || profileRes;
      if (profileRes.success || profileRes.data?.success) {
        setProfile(pData.worker);
      }

      const walletRes = await api.get('/workers/wallet');
      const wData = walletRes.data || walletRes;
      if (walletRes.success || walletRes.data?.success) {
        setWallet(wData.wallet);
      }

      const jobsRes = await api.get('/jobs/worker/history');
      const jData = jobsRes.data || jobsRes;
      if (jobsRes.success || jobsRes.data?.success) {
        setJobs(jData.history || []);
      }

      const feedRes = await api.get('/jobs/feed');
      const fData = feedRes.data || feedRes;
      if (feedRes.success || feedRes.data?.success) {
        setFeedCount((fData.feed || []).length);
      }
    } catch (error) {
      console.error('Error fetching dashboard details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchData();
    });
    return unsubscribe;
  }, [navigation]);
  const handleActiveOperationPress = () => {
    const activeJob = jobs.find(j => ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'PENDING_CUSTOMER_CONFIRMATION', 'COMPLETED'].includes(j.status));
    if (activeJob) {
      if (activeJob.status === 'COMPLETED') {
        navigation.navigate('JobsTab', {
          screen: 'CompleteJob',
          params: { jobId: activeJob.id, workerId: activeJob.workerId }
        });
      } else {
        navigation.navigate('JobsTab', {
          screen: 'ActiveJob',
          params: { jobId: activeJob.id }
        });
      }
    } else {
      alert('No active operations at the moment.');
    }
  };

  return (
    <Layout>
      <Header
        title=""
        isHome
        leftAction={
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.menuBtn} onPress={openDrawer} activeOpacity={0.7}>
              <View style={styles.menuLine} />
              <View style={[styles.menuLine, { width: 13 }]} />
              <View style={styles.menuLine} />
            </TouchableOpacity>
            <View>
              <View style={styles.greetingRow}>
                <Text style={styles.greetingName}>
                  {getGreeting()}, {profile?.name ? profile.name.split(' ')[0] : 'Pro'} 👋
                </Text>
              </View>
              <TouchableOpacity
                style={styles.locationRow}
                onPress={() => alert('Change Location / Address in Profile')}
                activeOpacity={0.7}
              >
                <MapPin size={11} color="#2563EB" />
                <Text style={styles.locationText} numberOfLines={1}>
                  {locationLoading
                    ? 'Detecting Location...'
                    : locationLabel || profile?.address || 'Bandra West, Mumbai'
                  }
                </Text>
                <ChevronRight size={12} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        }
        rightAction={
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Bell size={20} color="#0F172A" strokeWidth={2} />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <EmotionalHero profile={profile} wallet={wallet} onWithdraw={() => navigation.navigate('WalletTab')} />

        <EarningsOverview wallet={wallet} />

        <PrideCard rating={profile?.rating} />

        {/* Business Hub - Grid with Emotional Icons */}
        <View style={styles.hubSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.hubTitle}>Service Marketplace</Text>
            <TouchableOpacity onPress={() => navigation.navigate('JobsTab')}>
              <Text style={styles.viewAllText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.bentoGrid}>
            <TouchableOpacity 
              style={[styles.bentoItem, { flex: 2, backgroundColor: '#EFF6FF' }]}
              onPress={() => navigation.navigate('JobsTab')}
            >
              <View style={[styles.bentoIconBox, { backgroundColor: '#1D4ED8' }]}><Briefcase size={22} color="#FFF" /></View>
              <View>
                <Text style={styles.bentoTitle}>New Opportunities</Text>
                <Text style={styles.bentoSub}>Jobs matching your expertise</Text>
              </View>
              <View style={styles.bentoActiveBadge}><Text style={styles.activeText}>{feedCount} LIVE</Text></View>
            </TouchableOpacity>

            <View style={styles.bentoCol}>
              <TouchableOpacity 
                style={[styles.bentoItemSmall, { backgroundColor: '#F0FDF4' }]}
                onPress={handleActiveOperationPress}
              >
                <Clock size={20} color="#15803D" />
                <Text style={styles.bentoLabelSmall}>Active Operation</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.bentoItemSmall, { backgroundColor: '#FFFBEB' }]}
                onPress={() => navigation.navigate('PartnerStores')}
              >
                <Store size={20} color="#D97706" />
                <Text style={styles.bentoLabelSmall}>Partner Stores</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Growth Statistics */}
        <View style={styles.insightsSection}>
          <Text style={styles.hubTitle}>Growth Insights</Text>
          <View style={styles.statsRow}>
            <Surface style={styles.statSquare} elevation={1}>
              <Trophy size={20} color="#F59E0B" />
              <Text style={styles.statVal}>{profile?.status === 'ACTIVE' ? 'Elite' : 'Pending'}</Text>
              <Text style={styles.statLabel}>STATUS</Text>
            </Surface>
            <Surface style={styles.statSquare} elevation={1}>
              <TrendingUp size={20} color="#10B981" />
              <Text style={styles.statVal}>{profile?.completedJobs || 0}</Text>
              <Text style={styles.statLabel}>COMPLETED</Text>
            </Surface>
            <Surface style={styles.statSquare} elevation={1}>
              <Navigation size={20} color="#3B82F6" />
              <Text style={styles.statVal}>2m</Text>
              <Text style={styles.statLabel}>RESPONSE</Text>
            </Surface>
          </View>
        </View>

        <Surface style={styles.empowermentBanner} elevation={0}>
          <ShieldCheck size={20} color="#059669" />
          <Text style={styles.empowermentText}>Your skills are your assets. We protect every transaction you make.</Text>
        </Surface>


      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 24,
    paddingBottom: 100,
  },
  emotionalHero: {
    backgroundColor: '#1E1B4B',
    borderRadius: 36,
    padding: 28,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#1E1B4B',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  heroGlow1: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
  },
  heroGlow2: {
    position: 'absolute',
    bottom: -40,
    left: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  badgePro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  badgeProText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  impactText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  heroCenter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 32,
  },
  welcomeInfo: {
    flex: 1,
    gap: 8,
  },
  welcomeGreeting: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  welcomeSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    lineHeight: 20,
    fontWeight: '500',
  },
  earningsBoxMini: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  miniLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#93C5FD',
    letterSpacing: 0.5,
  },
  miniVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
    marginTop: 4,
  },
  payoutActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 24,
    gap: 16,
  },
  payoutIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payoutInfo: {
    flex: 1,
  },
  payoutTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E293B',
  },
  payoutSub: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
  },
  premiumOverviewCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  overviewMainLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E293B',
  },
  overviewSubLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginTop: 2,
  },
  monthlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  monthlyVal: {
    fontSize: 14,
    fontWeight: '900',
    color: '#059669',
  },
  chartWrapper: {
    height: 140,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: '100%',
  },
  chartCol: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  barAmountText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 4,
  },
  barAmountActive: {
    color: '#1D4ED8',
    fontWeight: '900',
  },
  barWrapper: {
    height: 80,
    width: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  chartBar: {
    width: '100%',
    backgroundColor: '#CBD5E1',
    borderRadius: 4,
  },
  chartBarActive: {
    backgroundColor: '#1D4ED8',
  },
  chartLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
  },
  chartLabelActive: {
    color: '#1E293B',
    fontWeight: '900',
  },
  overviewDivider: {
    marginVertical: 24,
    backgroundColor: '#F1F5F9',
  },
  overviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  footerStat: {
    alignItems: 'center',
    gap: 4,
  },
  footerStatVal: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E293B',
  },
  footerStatLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  vDividerSmall: {
    width: 1,
    height: 20,
    backgroundColor: '#E2E8F0',
  },
  prideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  prideIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prideContent: {
    flex: 1,
    gap: 2,
  },
  prideTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
  },
  prideSub: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    lineHeight: 18,
  },
  hubSection: {
    gap: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  hubTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  bentoGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  bentoItem: {
    borderRadius: 32,
    padding: 24,
    gap: 20,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(29, 78, 216, 0.05)',
  },
  bentoIconBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  bentoTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E3A8A',
  },
  bentoSub: {
    fontSize: 12,
    color: '#1D4ED8',
    opacity: 0.7,
    fontWeight: '600',
    marginTop: 4,
  },
  bentoActiveBadge: {
    backgroundColor: '#1E1B4B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  activeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFF',
  },
  bentoCol: {
    flex: 1.2,
    gap: 12,
  },
  bentoItemSmall: {
    flex: 1,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  bentoLabelSmall: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
    textAlign: 'center',
  },
  insightsSection: {
    gap: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statSquare: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 20,
    borderRadius: 24,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statVal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1E293B',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  empowermentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 24,
    borderRadius: 32,
    gap: 16,
    borderWidth: 1.5,
    borderColor: '#DCFCE7',
  },
  empowermentText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
    lineHeight: 18,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  menuLine: {
    width: 18,
    height: 2,
    backgroundColor: '#0F172A',
    borderRadius: 2,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    maxWidth: 160,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#FFF',
  },
});
