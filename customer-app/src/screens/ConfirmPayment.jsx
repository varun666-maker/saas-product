import React, { useState, useEffect, useMemo } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { Text, Surface, Divider, ActivityIndicator, Modal, Portal } from 'react-native-paper';
import { Banknote, QrCode, Lock, CheckCircle2, CreditCard, Info, ShieldCheck, Smartphone } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import Header from '../components/Header';
import Layout from '../components/Layout';
import api from '../services/api';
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

  const [selectedMode, setSelectedMode] = useState(charges.paymentMethod === 'Cash' ? 'Cash' : 'RAZORPAY');
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [sandboxMethod, setSandboxMethod] = useState('UPI (GPay / PhonePe)');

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


  const razorpayHtml = useMemo(() => {
    if (!checkoutOrder || checkoutOrder.mode !== 'razorpay') return '';
    return `<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#F8FAFC;">
  <div style="text-align:center;color:#334155;">Opening Razorpay Test Checkout...</div>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <script>
    const options = {
      key: "${checkoutOrder.keyId}",
      amount: ${checkoutOrder.amount},
      currency: "INR",
      name: "Service Connect",
      description: "${(job.category || job.categoryName || 'Service').replace(/"/g, '')}",
      order_id: "${checkoutOrder.orderId}",
      prefill: {
        name: "${(checkoutOrder.prefill?.name || 'Customer').replace(/"/g, '')}",
        contact: "${(checkoutOrder.prefill?.contact || '').replace(/"/g, '')}"
      },
      theme: { color: "#2563EB" },
      handler: function (response) {
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'SUCCESS',
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature
        }));
      },
      modal: {
        ondismiss: function () {
          window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'DISMISSED' }));
        }
      }
    };
    const rzp = new Razorpay(options);
    rzp.open();
  </script>
</body>
</html>`;
  }, [checkoutOrder, job]);

  const openWebRazorpayCheckout = (order) => {
    const launch = () => {
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: 'INR',
        name: 'Service Connect',
        description: job.category || job.categoryName || 'Home Service',
        order_id: order.orderId,
        prefill: {
          name: order.prefill?.name || 'Customer',
          contact: order.prefill?.contact || '',
        },
        theme: { color: '#2563EB' },
        handler: (response) => {
          handleCompleteVerification({
            order,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            methodLabel: 'Razorpay',
          });
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    };

    if (typeof window !== 'undefined' && window.Razorpay) {
      launch();
      return;
    }

    if (typeof document !== 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = launch;
      script.onerror = () => {
        Alert.alert('Checkout Error', 'Unable to load Razorpay Checkout script.');
      };
      document.body.appendChild(script);
    }
  };

  const handleStartPayment = async () => {
    if (!job?.id) return;
    setCreatingOrder(true);
    try {
      const res = await api.post('/payments/create-order', {
        jobId: job.id,
        amount: charges.total,
        method: selectedMode,
      });
      const order = res.data || res;
      if (!order?.success) {
        Alert.alert('Order Failed', order?.message || 'Unable to start payment.');
        return;
      }
      setCheckoutOrder(order);
      if (Platform.OS === 'web' && order.mode === 'razorpay') {
        openWebRazorpayCheckout(order);
      } else {
        setShowCheckoutModal(true);
      }
    } catch (err) {
      Alert.alert('Payment Error', err?.response?.data?.message || 'Could not initiate payment.');
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleCompleteVerification = async ({ order: overrideOrder, paymentId, signature, methodLabel }) => {
    const activeOrder = overrideOrder || checkoutOrder;
    if (!activeOrder) return;
    setVerifying(true);
    try {
      const res = await api.post('/payments/verify', {
        jobId: job.id,
        orderId: activeOrder.orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
        method: methodLabel || selectedMode,
      });
      const data = res.data || res;
      if (data?.success) {
        setShowCheckoutModal(false);
        navigation.navigate('Success', { job, amount: charges.total, isFreshPayment: true });
      } else {
        Alert.alert('Verification Failed', data?.message || 'Could not verify payment.');
      }
    } catch (err) {
      Alert.alert('Verification Error', err?.response?.data?.message || 'Payment verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Layout>
      <Header title="Service Connect Payment" showBack />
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

        {/* Payment Gateway Selection */}
        <Surface style={styles.premiumCard} elevation={2}>
          <Text style={[styles.cardTitle, { marginBottom: 14 }]}>Select Payment Method</Text>

          <TouchableOpacity
            style={[
              localStyles.methodOption,
              selectedMode === 'RAZORPAY' && localStyles.methodOptionActive,
            ]}
            onPress={() => setSelectedMode('RAZORPAY')}
            activeOpacity={0.85}
          >
            <View style={[localStyles.methodIcon, { backgroundColor: '#EFF6FF' }]}>
              <QrCode size={20} color="#2563EB" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={localStyles.methodTitle}>Pay Online (Razorpay Test)</Text>
              <Text style={localStyles.methodSub}>UPI, Debit/Credit Card, Netbanking</Text>
            </View>
            {selectedMode === 'RAZORPAY' && <CheckCircle2 size={20} color="#2563EB" />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              localStyles.methodOption,
              selectedMode === 'Cash' && localStyles.methodOptionActive,
            ]}
            onPress={() => setSelectedMode('Cash')}
            activeOpacity={0.85}
          >
            <View style={[localStyles.methodIcon, { backgroundColor: '#ECFDF5' }]}>
              <Banknote size={20} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={localStyles.methodTitle}>Pay Cash Directly</Text>
              <Text style={localStyles.methodSub}>Hand ₹{charges.total} cash to {job.worker?.name || 'the pro'}</Text>
            </View>
            {selectedMode === 'Cash' && <CheckCircle2 size={20} color="#059669" />}
          </TouchableOpacity>

          {selectedMode === 'RAZORPAY' ? (
            <TouchableOpacity
              style={[localStyles.payNowBtn, creatingOrder && { opacity: 0.7 }]}
              onPress={handleStartPayment}
              disabled={creatingOrder}
              activeOpacity={0.88}
            >
              {creatingOrder ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <ShieldCheck size={20} color="#FFF" />
                  <Text style={localStyles.payNowBtnText}>Pay ₹{charges.total} Securely</Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <View style={{ marginTop: 14, padding: 14, borderRadius: 14, backgroundColor: '#F8FAFC', alignItems: 'center' }}>
              <ActivityIndicator size="small" color="#059669" style={{ marginBottom: 8 }} />
              <Text style={styles.waitingTitle}>Awaiting Cash Confirmation</Text>
              <Text style={styles.waitingText}>
                Hand ₹{charges.total} to {job.worker?.name || 'the pro'}. Once they tap confirm on their app, this screen updates automatically.
              </Text>
            </View>
          )}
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
          <Text style={styles.footerText}>Razorpay Protected • Service Connect</Text>
        </View>
      </ScrollView>

      <Portal>
        <Modal
          visible={showCheckoutModal}
          onDismiss={() => !verifying && setShowCheckoutModal(false)}
          contentContainerStyle={localStyles.checkoutModalContainer}
        >
          <Surface style={localStyles.checkoutCard} elevation={6}>
            {checkoutOrder?.mode === 'razorpay' && Platform.OS !== 'web' ? (
              <View style={{ height: 480, width: '100%' }}>
                <WebView
                  originWhitelist={['*']}
                  source={{ html: razorpayHtml }}
                  onMessage={(event) => {
                    try {
                      const msg = JSON.parse(event.nativeEvent.data);
                      if (msg.type === 'SUCCESS') {
                        handleCompleteVerification({
                          paymentId: msg.razorpay_payment_id,
                          signature: msg.razorpay_signature,
                          methodLabel: 'Razorpay',
                        });
                      } else if (msg.type === 'DISMISSED') {
                        setShowCheckoutModal(false);
                      }
                    } catch (e) {}
                  }}
                />
              </View>
            ) : (
              <View style={{ gap: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: '#2563EB', letterSpacing: 0.8 }}>
                      RAZORPAY TEST MODE
                    </Text>
                    <Text style={{ fontSize: 20, fontWeight: '900', color: '#0F172A' }}>
                      Service Connect Checkout
                    </Text>
                  </View>
                  <Text style={{ fontSize: 20, fontWeight: '900', color: '#059669' }}>₹{charges.total}</Text>
                </View>

                <Text style={{ fontSize: 12, color: '#64748B' }}>
                  Order ID: {checkoutOrder?.orderId}
                </Text>

                {['UPI (GPay / PhonePe)', 'Test Card (Visa 4111)', 'Netbanking (HDFC)'].map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      localStyles.methodOption,
                      sandboxMethod === opt && localStyles.methodOptionActive,
                    ]}
                    onPress={() => setSandboxMethod(opt)}
                  >
                    {opt.includes('UPI') ? <Smartphone size={18} color="#2563EB" /> : <CreditCard size={18} color="#2563EB" />}
                    <Text style={[localStyles.methodTitle, { flex: 1 }]}>{opt}</Text>
                    {sandboxMethod === opt && <CheckCircle2 size={18} color="#2563EB" />}
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  style={[localStyles.payNowBtn, verifying && { opacity: 0.7 }]}
                  disabled={verifying}
                  onPress={() =>
                    handleCompleteVerification({
                      paymentId: `pay_test_${Date.now()}`,
                      signature: 'sandbox_sig',
                      methodLabel: sandboxMethod.split(' ')[0],
                    })
                  }
                >
                  {verifying ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={localStyles.payNowBtnText}>Simulate Test Payment Success</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ alignItems: 'center', paddingVertical: 8 }}
                  disabled={verifying}
                  onPress={() => setShowCheckoutModal(false)}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B' }}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
          </Surface>
        </Modal>
      </Portal>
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

const localStyles = StyleSheet.create({
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFF',
    marginBottom: 10,
  },
  methodOptionActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  methodSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  payNowBtn: {
    marginTop: 8,
    backgroundColor: '#2563EB',
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payNowBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  checkoutModalContainer: {
    padding: 20,
  },
  checkoutCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
  },
});
