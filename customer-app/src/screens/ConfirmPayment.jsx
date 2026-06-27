import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Text, Surface, Divider, ActivityIndicator } from 'react-native-paper';
import { Banknote, QrCode, Lock, CheckCircle2, ChevronRight, Info, ShieldCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { getSocket } from '../services/socket';

export default function ConfirmPayment({ route }) {
  const navigation = useNavigation();

  const job = route?.params?.job || { worker: { name: 'Ramesh Singh' }, category: 'Electrical Repair' };

  // charges are passed from JobTracking when the worker's bill_ready event arrives
  const rawCharges = route?.params?.charges;
  const platformFee = rawCharges?.platform ?? 25;
  const charges = {
    service: rawCharges?.service ?? job?.serviceCharge ?? 0,
    visit: rawCharges?.visit ?? job?.visitCharge ?? 0,
    parts: rawCharges?.parts ?? job?.partsAmount ?? 0,
    platform: platformFee,
    total: rawCharges?.total ?? job?.price ?? ((rawCharges?.service ?? job?.serviceCharge ?? 0) + (rawCharges?.visit ?? job?.visitCharge ?? 0) + (rawCharges?.parts ?? job?.partsAmount ?? 0) + 25),
    paymentMethod: rawCharges?.paymentMethod ?? job?.paymentMethod ?? 'UPI',
  };

  // Adjust service charge on reload if breakdown is missing
  if (charges.service === 0 && charges.visit === 0 && charges.parts === 0 && charges.total > platformFee) {
    charges.service = charges.total - platformFee;
  }

  useEffect(() => {
    const socket = getSocket();
    
    if (job?.id) {
      socket.emit('join_job_room', { jobId: job.id });
      console.log('[ConfirmPayment] Joined job room:', job.id);
    }

    const handlePaymentReceived = (data) => {
      const receivedJobId = data?.jobId;
      if (receivedJobId && receivedJobId !== job.id) return;
      console.log('[ConfirmPayment] Payment received event received! Navigating to Success...');
      navigation.navigate('Success', { job, amount: charges.total, isFreshPayment: true });
    };

    const handleJobStatusUpdate = (data) => {
      if (data.jobId === job.id && data.status === 'CLOSED') {
        console.log('[ConfirmPayment] Job status CLOSED received! Navigating to Success...');
        navigation.navigate('Success', { job, amount: charges.total, isFreshPayment: true });
      }
    };

    socket.on('payment_received', handlePaymentReceived);
    socket.on('job_status_update', handleJobStatusUpdate);

    return () => {
      if (job?.id) {
        socket.emit('leave_job_room', { jobId: job.id });
      }
      socket.off('payment_received', handlePaymentReceived);
      socket.off('job_status_update', handleJobStatusUpdate);
    };
  }, [job?.id]);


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
              <Text style={styles.jobCategoryText}>{job.category || job.categoryName}</Text>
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

        {/* Waiting for Worker Confirmation */}
        <Surface style={styles.waitingConfirmationCard} elevation={3}>
          <ActivityIndicator size="small" color="#2563EB" style={{ marginBottom: 12 }} />
          <Text style={styles.waitingTitle}>Awaiting Professional's Confirmation</Text>
          <Text style={styles.waitingText}>
            Please pay ₹{charges.total} directly to the professional via {charges.paymentMethod}. Once they confirm receipt on their device, this screen will update automatically.
          </Text>
        </Surface>

        {/* Action Container */}
        <View style={styles.actionContainer}>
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
    paddingBottom: 100,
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
  waitingConfirmationCard: {
    padding: 24,
    backgroundColor: '#FFF',
    borderRadius: 24,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  waitingTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  waitingText: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    textAlign: 'center',
    fontWeight: '500',
  },
});
