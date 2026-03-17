import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { IndianRupee, CheckCircle2, Clock, TrendingUp, Gift, ArrowRight } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';

// Using some local mock text
const earnings = {
  totalMonth: 28500,
  bonuses: 1500,
  commissionsDeducted: 2400,
  pendingSettlement: 4850,
  settlementHistory: [
    { id: 1, date: '10 Mar 2026', amount: 8400, status: 'settled' },
    { id: 2, date: '03 Mar 2026', amount: 7200, status: 'settled' },
    { id: 3, date: 'Pending', amount: 4850, status: 'processing' },
  ],
};

function WalletLedger({ history }) {
  return (
    <View style={styles.ledgerList}>
      {history.map(item => {
        const isSettled = item.status === 'settled';
        return (
          <Surface key={item.id} style={styles.ledgerCard} elevation={0}>
            <View style={styles.ledgerInfoRow}>
              <View style={[styles.ledgerIconBox, isSettled ? styles.iconBoxSettled : styles.iconBoxPending]}>
                {isSettled ? (
                  <CheckCircle2 size={16} color="#059669" />
                ) : (
                  <Clock size={16} color="#D97706" />
                )}
              </View>
              <View>
                <Text style={styles.ledgerDate}>{item.date}</Text>
                <Text style={styles.ledgerStatus}>{item.status}</Text>
              </View>
            </View>
            <Text style={[styles.ledgerAmount, isSettled ? styles.amountSettled : styles.amountPending]}>
              ₹{item.amount.toLocaleString()}
            </Text>
          </Surface>
        );
      })}
    </View>
  );
}

export default function WorkerWallet() {
  return (
    <Layout>
      <Header title="Wallet" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceCircle} />
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>₹{earnings.pendingSettlement.toLocaleString()}</Text>
          <TouchableOpacity style={styles.withdrawBtn}>
            <Text style={styles.withdrawBtnText}>Withdraw Funds</Text>
            <ArrowRight size={14} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryBox, styles.summaryBoxEmerald]}>
            <View style={styles.summaryBoxHeader}>
              <TrendingUp size={12} color="#059669" />
              <Text style={styles.summaryBoxLabelEmerald}>Earnings</Text>
            </View>
            <Text style={styles.summaryBoxValueEmerald}>₹{earnings.totalMonth.toLocaleString()}</Text>
          </View>
          <View style={[styles.summaryBox, styles.summaryBoxBlue]}>
            <View style={styles.summaryBoxHeader}>
              <Gift size={12} color="#1D4ED8" />
              <Text style={styles.summaryBoxLabelBlue}>Bonuses</Text>
            </View>
            <Text style={styles.summaryBoxValueBlue}>₹{earnings.bonuses.toLocaleString()}</Text>
          </View>
          <View style={[styles.summaryBox, styles.summaryBoxRed]}>
            <View style={styles.summaryBoxHeader}>
              <IndianRupee size={12} color="#DC2626" />
              <Text style={styles.summaryBoxLabelRed}>Commission</Text>
            </View>
            <Text style={styles.summaryBoxValueRed}>-₹{earnings.commissionsDeducted.toLocaleString()}</Text>
          </View>
        </View>

        {/* Settlement History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Settlement History</Text>
          <WalletLedger history={earnings.settlementHistory} />
        </View>

      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 80,
  },
  balanceCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    overflow: 'hidden',
  },
  balanceCircle: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 50,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    fontWeight: '500',
  },
  balanceAmount: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 4,
  },
  withdrawBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  withdrawBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  summaryBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 4,
  },
  summaryBoxEmerald: {
    backgroundColor: '#ECFDF5',
    borderColor: '#D1FAE5',
  },
  summaryBoxLabelEmerald: {
    fontSize: 12,
    fontWeight: '500',
    color: '#059669',
  },
  summaryBoxValueEmerald: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#047857',
  },
  summaryBoxBlue: {
    backgroundColor: '#EFF6FF',
    borderColor: '#DBEAFE',
  },
  summaryBoxLabelBlue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1D4ED8',
  },
  summaryBoxValueBlue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E40AF',
  },
  summaryBoxRed: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FEE2E2',
  },
  summaryBoxLabelRed: {
    fontSize: 12,
    fontWeight: '500',
    color: '#DC2626',
  },
  summaryBoxValueRed: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#B91C1C',
  },
  historySection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  ledgerList: {
    gap: 8,
  },
  ledgerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  ledgerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ledgerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSettled: {
    backgroundColor: '#ECFDF5',
  },
  iconBoxPending: {
    backgroundColor: '#FFFBEB',
  },
  ledgerDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  ledgerStatus: {
    fontSize: 12,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  ledgerAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  amountSettled: {
    color: '#059669',
  },
  amountPending: {
    color: '#D97706',
  },
});
