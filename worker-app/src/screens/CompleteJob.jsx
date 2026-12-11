import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Surface, Divider, TextInput, ActivityIndicator } from 'react-native-paper';
import { CheckCircle2, Banknote, QrCode, ArrowRight, ShieldCheck, AlertTriangle, Sparkles, Wallet } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import JobInfoCard from '../components/JobInfoCard';
import { getSocket } from '../services/socket';
import api from '../services/api';

const PAYMENT_MODES = [
  { id: 'UPI', label: 'Online / Razorpay / UPI', Icon: QrCode, color: '#1D4ED8' },
  { id: 'Cash', label: 'Cash Payment', Icon: Banknote, color: '#059669' },
];

const PLATFORM_FEE = 25;

const PriceInput = ({ label, value, onChange }) => (
  <View style={styles.inputWrapper}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputFieldBox}>
      <View style={styles.currencyBox}><Text style={styles.currencyText}>₹</Text></View>
      <TextInput
        mode="flat"
        value={value}
        onChangeText={onChange}
        keyboardType="numeric"
        placeholder="0"
        style={styles.priceInputText}
        underlineColor="transparent"
        activeUnderlineColor="transparent"
        theme={{ colors: { text: '#111827' } }}
      />
    </View>
  </View>
);

export default function CompleteJob() {
  const navigation = useNavigation();
  const route = useRoute();

  const jobId = route?.params?.jobId || 'JOB123';
  const routeWorkerId = route?.params?.workerId;

  const [job, setJob] = useState(null);
  const [workerId, setWorkerId] = useState(routeWorkerId || '');
  const [isLoading, setIsLoading] = useState(true);
  const [serviceCharge, setServiceCharge] = useState('');
  const [visitCharge, setVisitCharge] = useState('0');
  const [partsAmount, setPartsAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('billing'); // 'billing' | 'awaiting_payment' | 'settled'

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${jobId}`);
        const data = res.data || res;
        if (data.success && data.job) {
          const j = data.job;
          const estTotal = j.price || 750;
          if (j.workerId) setWorkerId(j.workerId);
          setJob({
            id: j.id,
            workerName: j.worker?.name || 'Pro',
            serviceName: j.categoryName || j.category || 'Service',
            customerName: j.customer?.name || 'Customer',
            estimatedCost: estTotal,
            price: j.price,
          });

          if (j.status === 'CLOSED') {
            setStep('settled');
          } else if (j.serviceCharge != null) {
            setServiceCharge(String(j.serviceCharge));
            setVisitCharge(String(j.visitCharge || 0));
            setPartsAmount(String(j.partsAmount || 0));
            setPaymentMethod(j.paymentMethod || 'UPI');
            setStep('awaiting_payment');
          } else {
            // Pre-fill AI-estimated service charge so worker can send in 1 tap or adjust
            setServiceCharge(String(Math.max(estTotal - PLATFORM_FEE, 100)));
            setVisitCharge('0');
            setPartsAmount('0');
            setStep('billing');
          }
        }
      } catch (err) {
        console.error('[CompleteJob] Error fetching job:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchJob();
  }, [jobId]);

  useEffect(() => {
    if (!jobId) return;
    const socket = getSocket();
    socket.emit('join_job_room', { jobId });

    const handlePaymentReceived = (data) => {
      if (data?.jobId && data.jobId !== jobId) return;
      setStep('settled');
    };

    const handleJobStatusUpdate = (data) => {
      if (data?.jobId === jobId && data.status === 'CLOSED') {
        setStep('settled');
      }
    };

    socket.on('payment_received', handlePaymentReceived);
    socket.on('job_status_update', handleJobStatusUpdate);

    return () => {
      socket.emit('leave_job_room', { jobId });
      socket.off('payment_received', handlePaymentReceived);
      socket.off('job_status_update', handleJobStatusUpdate);
    };
  }, [jobId]);

  if (isLoading || !job) {
    return (
      <Layout>
        <Header title="Send Final Bill" showBack />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
          <ActivityIndicator size="large" color="#059669" />
          <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading completion details...</Text>
        </View>
      </Layout>
    );
  }

  const sCharge = parseFloat(serviceCharge) || 0;
  const vCharge = parseFloat(visitCharge) || 0;
  const pCharge = parseFloat(partsAmount) || 0;
  const total = sCharge + vCharge + pCharge + PLATFORM_FEE;
  const workerEarning = Math.max(total - PLATFORM_FEE, 0);
  const isHighAmount = total > job.estimatedCost;

  const handleSendBill = () => {
    if (sCharge <= 0) {
      Alert.alert('Missing Amount', 'Please enter a valid service charge.');
      return;
    }

    setLoading(true);
    try {
      const socket = getSocket();
      socket.emit('worker_submit_bill', {
        jobId,
        workerId: workerId || 'worker',
        serviceCharge: sCharge,
        visitCharge: vCharge,
        partsAmount: pCharge,
        paymentMethod,
        total,
      });
      setStep('awaiting_payment');
    } catch (err) {
      Alert.alert('Error', 'Failed to send bill. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCashReceived = async () => {
    setLoading(true);
    try {
      await api.post(`/jobs/${jobId}/pay-confirm`);
      setStep('settled');
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not confirm cash payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Header title={step === 'settled' ? 'Payment Settled' : 'Send Final Bill'} showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <JobInfoCard serviceName={job.serviceName} customerName={job.customerName} />

          {/* Confirmed Completion Banner */}
          <Surface style={styles.completedBanner} elevation={1}>
            <CheckCircle2 size={22} color="#059669" />
            <View style={{ flex: 1 }}>
              <Text style={styles.completedTitle}>Customer Confirmed Work Completed</Text>
              <Text style={styles.completedSub}>
                {step === 'billing'
                  ? 'Review or edit charges below and send the bill to collect payment.'
                  : step === 'awaiting_payment'
                    ? 'Bill sent to customer! Waiting for Razorpay / Cash settlement.'
                    : 'Payment received and credited to your wallet.'}
              </Text>
            </View>
          </Surface>

          {step === 'billing' && (
            <>
              <Surface style={styles.billingCard} elevation={2}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Final Bill Breakdown</Text>
                  <ShieldCheck size={18} color="#059669" />
                </View>

                <View style={styles.inputsGrid}>
                  <PriceInput label="Service Charge" value={serviceCharge} onChange={setServiceCharge} />
                  <PriceInput label="Visiting Fee" value={visitCharge} onChange={setVisitCharge} />
                  <PriceInput label="Materials / Parts (optional)" value={partsAmount} onChange={setPartsAmount} />
                </View>

                <Divider style={styles.cardDivider} />

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Platform Fee</Text>
                  <Text style={styles.summaryValue}>+ ₹{PLATFORM_FEE}</Text>
                </View>

                <View style={styles.finalTotalBox}>
                  <View>
                    <Text style={styles.totalHint}>Customer Total Bill</Text>
                    <Text style={styles.totalValueText}>₹{total}</Text>
                  </View>
                  <View style={styles.earningBadge}>
                    <Sparkles size={12} color="#059669" />
                    <Text style={styles.earningBadgeText}>You Earn ₹{workerEarning}</Text>
                  </View>
                </View>
              </Surface>

              {isHighAmount && (
                <View style={styles.warningBanner}>
                  <AlertTriangle size={18} color="#B45309" />
                  <Text style={styles.warningContent}>
                    Bill is ₹{total - job.estimatedCost} above initial estimate of ₹{job.estimatedCost}.
                  </Text>
                </View>
              )}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Preferred Payment Mode</Text>
              </View>

              <View style={styles.modeContainer}>
                {PAYMENT_MODES.map((mode) => {
                  const isSelected = paymentMethod === mode.id;
                  const Icon = mode.Icon;
                  return (
                    <TouchableOpacity
                      key={mode.id}
                      style={[styles.modeCard, isSelected && { borderColor: mode.color, backgroundColor: mode.color + '08' }]}
                      onPress={() => setPaymentMethod(mode.id)}
                    >
                      <View style={[styles.modeIconBox, { backgroundColor: isSelected ? mode.color : '#F3F4F6' }]}>
                        <Icon size={20} color={isSelected ? '#FFF' : '#6B7280'} />
                      </View>
                      <Text style={[styles.modeLabel, isSelected && { color: mode.color, fontWeight: '700' }]}>{mode.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={[styles.completeBtn, loading && styles.btnLoading]}
                onPress={handleSendBill}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <Text style={styles.completeBtnText}>Send Bill to Customer (₹{total})</Text>
                    <ArrowRight size={20} color="#FFF" />
                  </>
                )}
              </TouchableOpacity>
            </>
          )}

          {step === 'awaiting_payment' && (
            <Surface style={styles.billingCard} elevation={2}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Awaiting Customer Payment</Text>
                <ShieldCheck size={18} color="#059669" />
              </View>

              <View style={styles.finalTotalBox}>
                <View>
                  <Text style={styles.totalHint}>Bill Sent</Text>
                  <Text style={styles.totalValueText}>₹{total}</Text>
                </View>
                <View style={styles.earningBadge}>
                  <Sparkles size={12} color="#059669" />
                  <Text style={styles.earningBadgeText}>You Earn ₹{workerEarning}</Text>
                </View>
              </View>

              <Text style={{ fontSize: 13, color: '#64748B', lineHeight: 19, marginVertical: 14, textAlign: 'center' }}>
                Customer can now pay via Razorpay / UPI on their phone. This screen updates automatically once paid.
              </Text>

              <ActivityIndicator size="small" color="#2563EB" style={{ marginBottom: 14 }} />

              <TouchableOpacity
                style={[styles.completeBtn, loading && styles.btnLoading]}
                onPress={handleConfirmCashReceived}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <Banknote size={20} color="#FFF" />
                    <Text style={styles.completeBtnText}>Paid in Cash? Confirm ₹{total} Received</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.editBillBtn} onPress={() => setStep('billing')} disabled={loading}>
                <Text style={styles.editBillBtnText}>Edit Bill Amount</Text>
              </TouchableOpacity>
            </Surface>
          )}

          {step === 'settled' && (
            <Surface style={styles.billingCard} elevation={2}>
              <View style={{ alignItems: 'center', gap: 12, paddingVertical: 10 }}>
                <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' }}>
                  <Wallet size={28} color="#059669" />
                </View>
                <Text style={{ fontSize: 20, fontWeight: '900', color: '#059669' }}>₹{workerEarning} Credited to Wallet</Text>
                <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 19 }}>
                  Job closed successfully! Your earnings are available in your Service Connect wallet.
                </Text>
                <TouchableOpacity
                  style={[styles.completeBtn, { width: '100%', backgroundColor: '#1D4ED8' }]}
                  onPress={() => {
                    navigation.reset({ index: 0, routes: [{ name: 'JobFeed' }] });
                    navigation.getParent()?.navigate('WalletTab');
                  }}
                >
                  <Text style={styles.completeBtnText}>View Wallet & Continue</Text>
                  <ArrowRight size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            </Surface>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 18,
    paddingBottom: 100,
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ECFDF5',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  completedTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#065F46',
  },
  completedSub: {
    fontSize: 12,
    color: '#047857',
    marginTop: 2,
    lineHeight: 17,
  },
  billingCard: {
    padding: 24,
    backgroundColor: '#FFF',
    borderRadius: 28,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  inputsGrid: {
    gap: 14,
  },
  inputWrapper: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputFieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  currencyBox: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F3F4F6',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  currencyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },
  priceInputText: {
    flex: 1,
    height: 48,
    backgroundColor: 'transparent',
    fontSize: 18,
    fontWeight: '700',
  },
  cardDivider: {
    marginVertical: 18,
    backgroundColor: '#F3F4F6',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  finalTotalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  totalHint: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  totalValueText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
  },
  earningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  earningBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#047857',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFBEB',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningContent: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
  },
  sectionHeader: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  modeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  modeCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  modeIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '600',
    textAlign: 'center',
  },
  completeBtn: {
    flexDirection: 'row',
    backgroundColor: '#059669',
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
  },
  btnLoading: {
    opacity: 0.7,
  },
  completeBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  editBillBtn: {
    marginTop: 12,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  editBillBtnText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '700',
  },
});
