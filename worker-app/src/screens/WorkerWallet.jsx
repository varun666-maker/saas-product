import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Wallet, ArrowUpRight, ArrowDownLeft, Calendar, ShieldCheck, ChevronRight, Zap, Target } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const TRANSACTIONS = [
  { id: 1, type: 'credit', amount: 850, date: '18 Mar, 2026', source: 'Electrical Repair - Bandra West', status: 'Settled' },
  { id: 2, type: 'credit', amount: 450, date: '17 Mar, 2026', source: 'Plumbing - Juhu', status: 'Settled' },
  { id: 3, type: 'debit', amount: 1500, date: '15 Mar, 2026', source: 'Payout to Bank (**4321)', status: 'Success' },
];

function TransactionItem({ item }) {
  const isCredit = item.type === 'credit';
  return (
    <TouchableOpacity style={styles.txnItem}>
      <View style={[styles.txnIconBox, { backgroundColor: isCredit ? '#ECFDF5' : '#F8FAFC' }]}>
        {isCredit ? <ArrowDownLeft size={16} color="#059669" /> : <ArrowUpRight size={16} color="#64748B" />}
      </View>
      <View style={styles.txnInfo}>
        <Text style={styles.txnSource}>{item.source}</Text>
        <Text style={styles.txnDate}>{item.date} • {item.status}</Text>
      </View>
      <Text style={[styles.txnAmount, { color: isCredit ? '#10B981' : '#1F2937' }]}>
        {isCredit ? '+' : '-'}₹{item.amount}
      </Text>
    </TouchableOpacity>
  );
}

export default function WorkerWallet() {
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
          <Text style={styles.balanceAmount}>₹12,450.00</Text>
          <TouchableOpacity style={styles.mainWithdrawBtn}>
            <Text style={styles.mainWithdrawBtnText}>Withdraw to Bank Account</Text>
            <ChevronRight size={18} color="#1D4ED8" />
          </TouchableOpacity>
        </Surface>

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <Surface style={styles.statBox} elevation={1}>
            <Text style={styles.statVal}>₹24,500</Text>
            <Text style={styles.statLabel}>MONTHLY EARNINGS</Text>
          </Surface>
          <Surface style={styles.statBox} elevation={1}>
            <Text style={styles.statVal}>42</Text>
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
            <View style={[styles.progressFill, { width: '62%' }]} />
          </View>
          <View style={styles.goalFooter}>
            <Text style={styles.goalFooterText}>62% Achieve - Keep going!</Text>
            <Text style={styles.goalRemaining}>Remaining: ₹15,500</Text>
          </View>
        </Surface>

        {/* Transactions List */}
        <View style={styles.historySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transaction History</Text>
            <TouchableOpacity style={styles.viewAllBtn}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.txnList}>
            {TRANSACTIONS.map(txn => (
              <TransactionItem key={txn.id} item={txn} />
            ))}
          </View>
        </View>

        <Surface style={styles.settlementBanner} elevation={0}>
          <ShieldCheck size={20} color="#059669" />
          <Text style={styles.settlementText}>Your payments are secured by SafeHome Instant Settlement Engine</Text>
        </Surface>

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
  balanceHero: {
    backgroundColor: '#1E1B4B',
    borderRadius: 32,
    padding: 30,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  heroCloud1: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  heroCloud2: {
    position: 'absolute',
    bottom: -30,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  walletBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 20,
  },
  walletBadgeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 32,
  },
  mainWithdrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#FFF',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  mainWithdrawBtnText: {
    color: '#1D4ED8',
    fontSize: 14,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    gap: 8,
  },
  statVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  goalCard: {
    padding: 24,
    backgroundColor: '#FFF',
    borderRadius: 24,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  goalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7C3AED',
    borderRadius: 5,
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalFooterText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  goalRemaining: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  historySection: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
  },
  viewAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1D4ED8',
  },
  txnList: {
    gap: 12,
  },
  txnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    gap: 16,
  },
  txnIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txnInfo: {
    flex: 1,
  },
  txnSource: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  txnDate: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
    fontWeight: '500',
  },
  txnAmount: {
    fontSize: 15,
    fontWeight: '900',
  },
  settlementBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F0F9FF',
    padding: 20,
    borderRadius: 24,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  settlementText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: '#0369A1',
    lineHeight: 16,
  },
});
