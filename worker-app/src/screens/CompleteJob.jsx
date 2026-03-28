import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Surface, Divider, TextInput } from 'react-native-paper';
import { CheckCircle2, Banknote, QrCode, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import JobInfoCard from '../components/JobInfoCard';

const PAYMENT_MODES = [
  { id: 'UPI', label: 'UPI Payment', Icon: QrCode, color: '#1D4ED8' },
  { id: 'Cash', label: 'Cash Payment', Icon: Banknote, color: '#059669' },
];

export default function CompleteJob() {
  const navigation = useNavigation();

  const job = {
    id: 'JOB123',
    workerName: "Ramesh Singh",
    serviceName: "Electrical Installation",
    customerName: "Priya Mehta",
    expectedMin: 200,
    expectedMax: 500,
    platformFee: 25,
  };

  const [serviceCharge, setServiceCharge] = useState('450');
  const [visitCharge, setVisitCharge] = useState('100');
  const [partsAmount, setPartsAmount] = useState('200');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);

  const sCharge = parseFloat(serviceCharge) || 0;
  const vCharge = parseFloat(visitCharge) || 0;
  const pCharge = parseFloat(partsAmount) || 0;
  const total = sCharge + vCharge + pCharge + job.platformFee;

  const isHighAmount = total > job.expectedMax + 100;

  const handleSubmit = () => {
    if (!serviceCharge || !visitCharge || !paymentMethod) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.getParent().navigate('Dashboard');
    }, 800);
  };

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
          style={styles.priceInputText}
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          theme={{ colors: { text: '#111827' } }}
        />
      </View>
    </View>
  );

  return (
    <Layout>
      <Header title="Finalize Job" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Job Insight Summary */}
          <JobInfoCard
            serviceName={job.serviceName}
            customerName={job.customerName}
          />

          <Surface style={styles.billingCard} elevation={2}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Bill Generation</Text>
              <ShieldCheck size={18} color="#059669" />
            </View>

            <View style={styles.inputsGrid}>
              <PriceInput label="Service Charge" value={serviceCharge} onChange={setServiceCharge} />
              <PriceInput label="Visiting Fee" value={visitCharge} onChange={setVisitCharge} />
              <PriceInput label="Materials / Parts" value={partsAmount} onChange={setPartsAmount} />
            </View>

            <Divider style={styles.cardDivider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Platform Commission</Text>
              <Text style={styles.summaryValue}>+ ₹{job.platformFee}</Text>
            </View>

            <View style={styles.finalTotalBox}>
              <View>
                <Text style={styles.totalHint}>Final Bill Amount</Text>
                <Text style={styles.totalValueText}>₹{total}</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>READY</Text>
              </View>
            </View>
          </Surface>

          {isHighAmount && (
            <View style={styles.warningBanner}>
              <AlertTriangle size={18} color="#B45309" />
              <Text style={styles.warningContent}>
                Current bill is ₹{total - job.expectedMax} above customer's estimate range.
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
              )
            })}
          </View>

          {/* Submit Action */}
          <TouchableOpacity
            style={[styles.completeBtn, loading && styles.btnLoading]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.completeBtnText}>Submit Bill to Customer</Text>
            <ArrowRight size={20} color="#FFF" />
          </TouchableOpacity>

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
    backgroundColor: '#1E3A8A', // Deep primary blue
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
    backgroundColor: '#059669', // Emerald Green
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
  policyNotice: {
    textAlign: 'center',
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 10,
  },
});
