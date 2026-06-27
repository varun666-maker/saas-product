import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Surface, Divider, TextInput, ActivityIndicator } from 'react-native-paper';
import { CheckCircle2, Banknote, QrCode, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Svg, { Rect } from 'react-native-svg';
import Header from '../components/Header';
import Layout from '../components/Layout';
import JobInfoCard from '../components/JobInfoCard';
import { getSocket } from '../services/socket';
import { useSelector } from 'react-redux';
import api from '../services/api';

const PAYMENT_MODES = [
  { id: 'UPI', label: 'UPI Payment', Icon: QrCode, color: '#1D4ED8' },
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

  // jobId passed from ActiveJob when customer_confirmed event fires
  const jobId = route?.params?.jobId || 'JOB123';
  const workerId = route?.params?.workerId || 'mock_worker_id';

  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [serviceCharge, setServiceCharge] = useState('');
  const [visitCharge, setVisitCharge] = useState('');
  const [partsAmount, setPartsAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('billing'); // 'billing' | 'verification'

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${jobId}`);
        const data = res.data || res;
        if (data.success && data.job) {
          setJob({
            id: data.job.id,
            workerName: data.job.worker?.name || 'Pro',
            serviceName: data.job.categoryName || data.job.category || 'Service',
            customerName: data.job.customer?.name || 'Customer',
            estimatedCost: data.job.price || 750,
            price: data.job.price,
            platformFee: PLATFORM_FEE,
          });
          if (data.job.serviceCharge && data.job.serviceCharge > 0) {
            setServiceCharge(data.job.serviceCharge.toString());
            setVisitCharge(data.job.visitCharge ? data.job.visitCharge.toString() : '');
            setPartsAmount(data.job.partsAmount ? data.job.partsAmount.toString() : '');
            setPaymentMethod(data.job.paymentMethod || 'UPI');
            setStep('verification');
          } else {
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

  if (isLoading || !job) {
    return (
      <Layout>
        <Header title="Finalize Job" showBack />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
          <ActivityIndicator size="large" color="#059669" />
          <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading bill details...</Text>
        </View>
      </Layout>
    );
  }

  const sCharge = parseFloat(serviceCharge) || 0;
  const vCharge = parseFloat(visitCharge) || 0;
  const pCharge = parseFloat(partsAmount) || 0;
  const total = (step === 'verification' && job?.price && !serviceCharge && !visitCharge && !partsAmount)
    ? job.price
    : (sCharge + vCharge + pCharge + PLATFORM_FEE);

  const isHighAmount = total > job.estimatedCost;

  const handleSubmit = async () => {
    if (!serviceCharge || !visitCharge || !paymentMethod) {
      Alert.alert('Missing Details', 'Please fill in at least the service charge and visiting fee.');
      return;
    }

    setLoading(true);
    try {
      const socket = getSocket();

      // Emit the bill to the backend via socket
      // Backend saves the price and forwards 'bill_ready' to the customer
      socket.emit('worker_submit_bill', {
        jobId,
        workerId,
        serviceCharge: sCharge,
        visitCharge: vCharge,
        partsAmount: pCharge,
        paymentMethod,
        total,
      });

      console.log('[CompleteJob] Bill submitted via socket for job:', jobId);
      setLoading(false);
      setStep('verification');
    } catch (err) {
      setLoading(false);
      console.error('[CompleteJob] Submit error:', err);
      Alert.alert('Error', 'Failed to submit bill. Please try again.');
    }
  };

  const handleConfirmPaymentReceived = async () => {
    setLoading(true);
    try {
      await api.post(`/jobs/${jobId}/pay-confirm`);
      setLoading(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'JobFeed' }],
      });
      navigation.getParent()?.navigate('HomeTab');
    } catch (err) {
      setLoading(false);
      console.error('[CompleteJob] Confirm payment error:', err);
      Alert.alert('Error', 'Failed to confirm payment receipt. Please try again.');
    }
  };

  return (
    <Layout>
      <Header title="Finalize Job" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Job Insight Summary */}
          {step === 'billing' && (
            <JobInfoCard
              serviceName={job.serviceName}
              customerName={job.customerName}
            />
          )}

          {step === 'billing' ? (
            <>
              <Surface style={styles.billingCard} elevation={2}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Bill Generation</Text>
                  <ShieldCheck size={18} color="#059669" />
                </View>

                <View style={styles.inputsGrid}>
                  <PriceInput label="Service Charge" value={serviceCharge} onChange={setServiceCharge} />
                  <PriceInput label="Visiting Fee" value={visitCharge} onChange={setVisitCharge} />
                  <PriceInput label="Materials / Parts (optional)" value={partsAmount} onChange={setPartsAmount} />
                </View>

                <Divider style={styles.cardDivider} />

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Platform Commission</Text>
                  <Text style={styles.summaryValue}>+ ₹{PLATFORM_FEE}</Text>
                </View>

                <View style={styles.finalTotalBox}>
                  <View>
                    <Text style={styles.totalHint}>Final Bill Amount</Text>
                    <Text style={styles.totalValueText}>₹{total}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{total > 0 ? 'READY' : 'PENDING'}</Text>
                  </View>
                </View>
              </Surface>

              {isHighAmount && (
                <View style={styles.warningBanner}>
                  <AlertTriangle size={18} color="#B45309" />
                  <Text style={styles.warningContent}>
                    Current bill is ₹{total - job.estimatedCost} above customer's estimate of ₹{job.estimatedCost}.
                  </Text>
                </View>
              )}

              {/* Payment Method Selector */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Payment Collection Mode</Text>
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
                      <Text style={[styles.modeLabel, isSelected && { color: mode.color, fontWeight: '700' }]}>{mode.id}</Text>
                      {isSelected && <View style={[styles.selectedDot, { backgroundColor: mode.color }]} />}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Submit Action */}
              <TouchableOpacity
                style={[styles.completeBtn, loading && styles.btnLoading]}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color="#FFF" size="small" />
                  : <>
                    <Text style={styles.completeBtnText}>Submit Bill to Customer</Text>
                    <ArrowRight size={20} color="#FFF" />
                  </>
                }
              </TouchableOpacity>
            </>
          ) : (
            <Surface style={styles.billingCard} elevation={2}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>
                  {paymentMethod === 'UPI' ? 'Scan UPI QR Code' : 'Collect Cash'}
                </Text>
                <ShieldCheck size={18} color="#059669" />
              </View>

              {/* Selector removed to keep payment screen focused on selected method */}

              <View style={{ alignItems: 'center', gap: 20, marginVertical: 20 }}>
                {paymentMethod === 'UPI' ? (
                  <>
                    <Surface style={{ padding: 16, backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' }} elevation={3}>
                      <Svg width={180} height={180} viewBox="0 0 180 180">
                        <Rect x="10" y="10" width="40" height="40" stroke="#1D4ED8" strokeWidth="8" fill="none" />
                        <Rect x="20" y="20" width="20" height="20" fill="#1E3A8A" />
                        <Rect x="130" y="10" width="40" height="40" stroke="#1D4ED8" strokeWidth="8" fill="none" />
                        <Rect x="140" y="20" width="20" height="20" fill="#1E3A8A" />
                        <Rect x="10" y="130" width="40" height="40" stroke="#1D4ED8" strokeWidth="8" fill="none" />
                        <Rect x="20" y="140" width="20" height="20" fill="#1E3A8A" />
                        <Rect x="70" y="30" width="20" height="10" fill="#1E293B" />
                        <Rect x="70" y="60" width="10" height="30" fill="#1E293B" />
                        <Rect x="100" y="20" width="10" height="20" fill="#1E293B" />
                        <Rect x="100" y="70" width="30" height="10" fill="#1E293B" />
                        <Rect x="30" y="70" width="20" height="10" fill="#1E293B" />
                        <Rect x="30" y="100" width="10" height="20" fill="#1E293B" />
                        <Rect x="70" y="110" width="40" height="10" fill="#1E293B" />
                        <Rect x="70" y="130" width="10" height="30" fill="#1E293B" />
                        <Rect x="110" y="110" width="20" height="30" fill="#1E293B" />
                        <Rect x="140" y="90" width="10" height="30" fill="#1E293B" />
                        <Rect x="140" y="140" width="30" height="10" fill="#1E293B" />
                      </Svg>
                    </Surface>
                    <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', fontWeight: '600' }}>
                      Ask customer to scan the QR to pay ₹{total} via UPI
                    </Text>
                  </>
                ) : (
                  <>
                    <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' }}>
                      <Banknote size={40} color="#059669" />
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '700' }}>CASH PAYOUT AMOUNT</Text>
                      <Text style={{ fontSize: 32, fontWeight: '900', color: '#1E293B', marginTop: 4 }}>₹{total}</Text>
                    </View>
                    <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', fontWeight: '600', paddingHorizontal: 10 }}>
                      Please collect cash from the customer before confirming.
                    </Text>
                  </>
                )}
              </View>

              <Divider style={styles.cardDivider} />

              <TouchableOpacity
                style={[styles.completeBtn, loading && styles.btnLoading]}
                onPress={handleConfirmPaymentReceived}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <Text style={styles.completeBtnText}>
                      {paymentMethod === 'UPI' ? 'Confirm Payment in Wallet' : 'Confirm Cash Received'}
                    </Text>
                    <CheckCircle2 size={20} color="#FFF" />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.editBillBtn}
                onPress={() => setStep('billing')}
                disabled={loading}
              >
                <Text style={styles.editBillBtnText}>Edit Bill / Payment Method</Text>
              </TouchableOpacity>
            </Surface>
          )}

          <Text style={styles.policyNotice}>
            Submitting the bill triggers an instant payment request to the customer.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 20,
    paddingBottom: 100,
  },
  billingCard: {
    padding: 24,
    backgroundColor: '#FFF',
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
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
  inputsGrid: {
    gap: 16,
  },
  inputWrapper: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 4,
  },
  inputFieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
  },
  currencyBox: {
    paddingHorizontal: 16,
    height: 52,
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  currencyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  priceInputText: {
    flex: 1,
    height: 52,
    backgroundColor: 'transparent',
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  cardDivider: {
    marginVertical: 20,
    backgroundColor: '#F3F4F6',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
  },
  finalTotalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    padding: 20,
    borderRadius: 20,
  },
  totalHint: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  totalValueText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '900',
  },
  statusBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    padding: 14,
    borderRadius: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  warningContent: {
    flex: 1,
    fontSize: 12,
    color: '#B45309',
    fontWeight: '500',
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  modeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  modeCard: {
    flex: 1,
    height: 90,
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    position: 'relative',
  },
  modeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  selectedDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  completeBtn: {
    flexDirection: 'row',
    backgroundColor: '#059669',
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
    marginTop: 10,
  },
  btnLoading: {
    opacity: 0.7,
  },
  completeBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  editBillBtn: {
    marginTop: 12,
    height: 52,
    borderRadius: 20,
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
  policyNotice: {
    textAlign: 'center',
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 10,
  },
});
