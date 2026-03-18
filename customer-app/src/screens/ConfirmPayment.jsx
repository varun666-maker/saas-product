import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Banknote, QrCode, Lock, CheckCircle2, ChevronRight, Info } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const METHODS = [
  { id: 'upi', label: 'UPI Payment', Icon: QrCode, desc: 'Google Pay, PhonePe, Paytm', color: '#1D4ED8' },
  { id: 'cash', label: 'Cash on Delivery', Icon: Banknote, desc: 'Pay after service is done', color: '#059669' },
];

export default function ConfirmPayment({ route }) {
  const navigation = useNavigation();
  
  const job = route?.params?.job || { worker: { name: 'Ramesh Singh' }, category: 'Electrical Repair' };
  const charges = {
    service: 450,
    visit: 100,
    parts: 200,
    platform: 25,
    total: 775
  };

  const [selectedMethod, setSelectedMethod] = useState('upi');

  return (
    <Layout>
      <Header title="Final Payment" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Order Details Header */}
        <View style={styles.orderSummaryHeader}>
          <View style={styles.workerBrief}>
            <View style={styles.workerAvatarPlaceholder}>
              <Text style={styles.avatarInitial}>{job.worker?.name?.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.workerNameText}>{job.worker?.name}</Text>
              <Text style={styles.jobCategoryText}>{job.category}</Text>
            </View>
          </View>
          <View style={styles.statusChip}>
            <View style={styles.dot} />
            <Text style={styles.statusLabel}>Awaiting Payment</Text>
          </View>
        </View>

        {/* Price Summary Card */}
        <Surface style={styles.premiumCard} elevation={2}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Bill Details</Text>
            <Info size={16} color="#9CA3AF" />
          </View>
          
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service Charge</Text>
            <Text style={styles.priceValue}>₹{charges.service}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Visiting Fee</Text>
            <Text style={styles.priceValue}>₹{charges.visit}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Spare Parts & Materials</Text>
            <Text style={styles.priceValue}>₹{charges.parts}</Text>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.priceRow}>
            <View style={styles.labelWithIcon}>
              <Text style={styles.priceLabel}>Platform Convenience Fee</Text>
            </View>
            <Text style={styles.priceValue}>₹{charges.platform}</Text>
          </View>
          
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Amount to Pay</Text>
            <Text style={styles.totalValue}>₹{charges.total}</Text>
          </View>
        </Surface>

        {/* Payment Methods Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          <Text style={styles.sectionSubtitle}>100% safe & secure payments</Text>
        </View>

        <View style={styles.methodsList}>
          {METHODS.map(({ id, label, Icon, desc, color }) => {
            const isSelected = selectedMethod === id;
            return (
              <TouchableOpacity
                key={id}
                style={[styles.methodCard, isSelected && styles.methodCardActive]}
                onPress={() => setSelectedMethod(id)}
                activeOpacity={0.7}
              >
                <View style={[styles.methodIconBox, { backgroundColor: isSelected ? color + '15' : '#F9FAFB' }]}>
                  <Icon size={22} color={isSelected ? color : '#6B7280'} />
                </View>
                <View style={styles.methodInfo}>
                  <Text style={[styles.methodLabel, isSelected && { color: color }]}>{label}</Text>
                  <Text style={styles.methodDesc}>{desc}</Text>
                </View>
                <View style={[styles.radioOuter, isSelected && { borderColor: color }]}>
                  {isSelected && <View style={[styles.radioInner, { backgroundColor: color }]} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={styles.mainPayBtn}
            onPress={() => navigation.navigate('Success', { job, amount: charges.total, isFreshPayment: true })}
          >
            <View style={styles.payBtnLeft}>
              <Text style={styles.payAmountText}>₹{charges.total}</Text>
              <Text style={styles.payLabelText}>Total Payable</Text>
            </View>
            <View style={styles.payBtnRight}>
              <Text style={styles.payActionText}>Confirm Payment</Text>
              <ChevronRight size={20} color="#FFF" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.disputeLink}
            onPress={() => navigation.navigate('Dispute')}
          >
            <Text style={styles.disputeLinkText}>Have an issue with the bill?</Text>
            <Text style={styles.disputeHighlight}>Raise a Dispute</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerNotice}>
          <Lock size={14} color="#10B981" />
          <Text style={styles.footerText}>Secure SSL Encrypted Payment</Text>
        </View>
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  orderSummaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  workerBrief: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  workerAvatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  workerNameText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  jobCategoryText: {
    fontSize: 12,
    color: '#6B7280',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D97706',
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
    textTransform: 'uppercase',
  },
  premiumCard: {
    padding: 24,
    backgroundColor: '#FFF',
    borderRadius: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  priceLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  divider: {
    marginVertical: 16,
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#F9FAFB',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1D4ED8',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  methodsList: {
    gap: 12,
    marginBottom: 32,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#F3F4F6',
    gap: 16,
  },
  methodCardActive: {
    borderColor: '#1D4ED8',
    backgroundColor: '#F0F7FF',
  },
  methodIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodInfo: {
    flex: 1,
  },
  methodLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
  },
  methodDesc: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  actionContainer: {
    gap: 16,
  },
  mainPayBtn: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#111827', // Obsidian Black for premium feel
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  payBtnLeft: {
    flex: 1,
    backgroundColor: '#1d4fd890', // Primary Blue
    justifyContent: 'center',
    paddingLeft: 20,
  },
  payAmountText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
  },
  payLabelText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  payBtnRight: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payActionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  disputeLink: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  disputeLinkText: {
    fontSize: 13,
    color: '#6B7280',
  },
  disputeHighlight: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '700',
    textDecorationLine: 'underline',
    marginTop: 2,
  },
  footerNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    opacity: 0.6,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    letterSpacing: 0.5,
  },
});
