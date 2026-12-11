import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Wallet, ArrowUpRight, ArrowDownLeft, Calendar, ShieldCheck, ChevronRight, Zap, Target } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import styles from './WorkerWallet.styles';
import api from '../services/api';

function TransactionItem({ item }) {
  const isCredit = item.type === 'CREDIT';
  const formattedDate = new Date(item.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <TouchableOpacity style={styles.txnItem}>
      <View style={[styles.txnIconBox, { backgroundColor: isCredit ? '#ECFDF5' : '#F8FAFC' }]}>
        {isCredit ? <ArrowDownLeft size={16} color="#059669" /> : <ArrowUpRight size={16} color="#64748B" />}
      </View>
      <View style={styles.txnInfo}>
        <Text style={styles.txnSource} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.txnDate}>{formattedDate} • Success</Text>
      </View>
      <Text style={[styles.txnAmount, { color: isCredit ? '#10B981' : '#1F2937' }]}>
        {isCredit ? '+' : '-'}₹{item.amount}
      </Text>
    </TouchableOpacity>
  );
}

export default function WorkerWallet() {
  const navigation = useNavigation();
  const [wallet, setWallet] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchWalletData = async () => {
    try {
      setIsLoading(true);
      const walletRes = await api.get('/workers/wallet');
      const wData = walletRes.data || walletRes;
      if (walletRes.success || walletRes.data?.success) {
        setWallet(wData.wallet);
      }
      
      const profileRes = await api.get('/workers/profile');
      const pData = profileRes.data || profileRes;
      if (profileRes.success || profileRes.data?.success) {
        setProfile(pData.worker);
      }
    } catch (error) {
      console.error("Error fetching wallet data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWalletData();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchWalletData();
    });
    return unsubscribe;
  }, [navigation]);

  const handleWithdraw = () => {
    if (!wallet || wallet.balance <= 0) {
      Alert.alert("Withdrawal Failed", "No available balance to withdraw.");
      return;
    }
    Alert.alert(
      "Confirm Payout",
      `Are you sure you want to withdraw ₹${wallet.balance.toLocaleString()} to your linked payout method?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Withdraw", 
          onPress: async () => {
            try {
              const res = await api.post('/workers/wallet/withdraw', {
                amount: wallet.balance,
                payoutMethod: 'Razorpay UPI Payout',
              });
              const data = res.data || res;
              if (data?.success && data.wallet) {
                setWallet(data.wallet);
              }
              Alert.alert(
                "Payout Processed",
                `₹${wallet.balance.toLocaleString()} sent via Razorpay Test Payout (Ref: ${data?.payoutRef || 'confirmed'}).`
              );
              fetchWalletData();
            } catch (err) {
              Alert.alert("Error", err?.response?.data?.message || "Withdrawal failed. Please try again.");
            }
          } 
        }
      ]
    );
  };

  const balance = wallet?.balance || 0;
  const completedJobsCount = profile?.completedJobs || 0;
  const transactions = wallet?.transactions || [];
  const totalEarned = transactions.filter(t => t.type === 'CREDIT').reduce((acc, t) => acc + t.amount, 0) || balance;

  return (
    <Layout>
      <Header title="Your Earnings" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Balance Hero Card */}
        <Surface style={styles.balanceHero} elevation={4}>
          <View style={styles.heroCloud1} />
          <View style={styles.heroCloud2} />
          <View style={styles.walletBadge}>
            <Wallet size={16} color="#FFF" />
            <Text style={styles.walletBadgeText}>Available to Withdraw</Text>
          </View>
          <Text style={styles.balanceAmount}>₹{balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
          <TouchableOpacity style={styles.mainWithdrawBtn} onPress={handleWithdraw}>
            <Text style={styles.mainWithdrawBtnText}>Withdraw to Bank Account</Text>
            <ChevronRight size={18} color="#2563EB" />
          </TouchableOpacity>
        </Surface>

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <Surface style={styles.statBox} elevation={1}>
            <Text style={styles.statVal}>₹{totalEarned.toLocaleString()}</Text>
            <Text style={styles.statLabel}>TOTAL EARNED</Text>
          </Surface>
          <Surface style={styles.statBox} elevation={1}>
            <Text style={styles.statVal}>{completedJobsCount}</Text>
            <Text style={styles.statLabel}>JOBS COMPLETED</Text>
          </Surface>
        </View>

        {/* Goals Progress */}
        <Surface style={styles.goalCard} elevation={1}>
          <View style={styles.goalHeader}>
            <Target size={18} color="#7C3AED" />
            <Text style={styles.goalTitle}>Monthly Target (₹40,000)</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${Math.min(100, Math.round((balance / 40000) * 100))}%` }]} />
          </View>
          <View style={styles.goalFooter}>
            <Text style={styles.goalFooterText}>{Math.min(100, Math.round((balance / 40000) * 100))}% Achieved</Text>
            <Text style={styles.goalRemaining}>Remaining: ₹{Math.max(0, 40000 - balance).toLocaleString()}</Text>
          </View>
        </Surface>

        {/* Transactions List */}
        <View style={styles.historySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transaction History</Text>
            <TouchableOpacity style={styles.viewAllBtn} onPress={() => fetchWalletData()}>
              <Text style={styles.viewAllText}>Refresh</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.txnList}>
            {isLoading && transactions.length === 0 ? (
              <ActivityIndicator size="small" color="#2563EB" />
            ) : transactions.length > 0 ? (
              transactions.map(txn => (
                <TransactionItem key={txn.id} item={txn} />
              ))
            ) : (
              <Text style={{ textAlign: 'center', color: '#94A3B8', paddingVertical: 20 }}>No transactions yet.</Text>
            )}
          </View>
        </View>

        <Surface style={styles.settlementBanner} elevation={0}>
          <ShieldCheck size={20} color="#059669" />
          <Text style={styles.settlementText}>Your payments are secured by Service Connect Instant Settlement Engine</Text>
        </Surface>

      </ScrollView>
    </Layout>
  );
}
