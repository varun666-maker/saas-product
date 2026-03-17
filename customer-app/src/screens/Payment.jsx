import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { Banknote, Smartphone, CreditCard, Lock, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const METHODS = [
  { id: 'cash', label: 'Cash', Icon: Banknote, desc: 'Pay directly to worker' },
  { id: 'upi', label: 'UPI', Icon: Smartphone, desc: 'GPay, PhonePe, Paytm' },
  { id: 'in-app', label: 'In-App', Icon: CreditCard, desc: 'Pay securely via app' },
];

export default function Payment({ route }) {
  const navigation = useNavigation();
  const job = route?.params?.job;
  const [selectedMethod, setSelectedMethod] = useState('upi');

  return (
    <Layout>
      <Header title="Payment" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Price Summary */}
        <Surface style={styles.card} elevation={1}>
          <Text style={styles.sectionTitle}>Price Summary</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service Charge</Text>
            <Text style={styles.priceValue}>₹450</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Visit Charge</Text>
            <Text style={styles.priceValue}>₹100</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Parts / Material</Text>
            <Text style={styles.priceValue}>₹200</Text>
          </View>
          <View style={[styles.priceRow, styles.borderTop]}>
            <Text style={styles.priceLabel}>Platform Fee</Text>
            <Text style={styles.priceValue}>₹25</Text>
          </View>
          <View style={[styles.priceRow, styles.borderTopBold]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹775</Text>
          </View>
        </Surface>

        {/* Payment Methods */}
        <View style={styles.methodsContainer}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.methodsList}>
            {METHODS.map(({ id, label, Icon, desc }) => {
              const isSelected = selectedMethod === id;
              return (
                <TouchableOpacity
                  key={id}
                  style={[styles.methodCard, isSelected ? styles.methodCardActive : styles.methodCardInactive]}
                  onPress={() => setSelectedMethod(id)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.iconBox, isSelected ? styles.iconBoxActive : styles.iconBoxInactive]}>
                    <Icon size={20} color={isSelected ? '#1D4ED8' : '#6B7280'} />
                  </View>
                  <View style={styles.methodInfo}>
                    <Text style={styles.methodLabel}>{label}</Text>
                    <Text style={styles.methodDesc}>{desc}</Text>
                  </View>
                  <View style={[styles.radioOuter, isSelected ? styles.radioOuterActive : styles.radioOuterInactive]}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity 
          style={styles.payBtn}
          onPress={() => navigation.navigate('Feedback', { job })}
        >
          <CheckCircle2 size={18} color="#FFF" />
          <Text style={styles.payBtnText}>Confirm Payment — ₹775</Text>
        </TouchableOpacity>

        <View style={styles.secureNotice}>
          <Lock size={12} color="#9CA3AF" />
          <Text style={styles.secureText}>Your payment is secure and protected</Text>
        </View>
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  priceLabel: {
    fontSize: 14,
    color: '#4B5563',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  borderTop: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  borderTopBold: {
    borderTopWidth: 2,
    borderTopColor: '#E5E7EB',
    paddingTop: 10,
    marginTop: 2,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  methodsContainer: {
    marginTop: 8,
  },
  methodsList: {
    gap: 8,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    gap: 12,
  },
  methodCardActive: {
    borderColor: '#93C5FD',
    backgroundColor: '#EFF6FF',
  },
  methodCardInactive: {
    borderColor: '#F3F4F6',
    backgroundColor: '#FFF',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: '#DBEAFE',
  },
  iconBoxInactive: {
    backgroundColor: '#F3F4F6',
  },
  methodInfo: {
    flex: 1,
  },
  methodLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  methodDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: '#1D4ED8',
  },
  radioOuterInactive: {
    borderColor: '#D1D5DB',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1D4ED8',
  },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  payBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secureNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  secureText: {
    fontSize: 10,
    color: '#9CA3AF',
  },
});
