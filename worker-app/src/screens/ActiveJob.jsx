import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { MapPin, Phone, MessageCircle, Navigation, CheckCircle2, User, Clock, ShieldCheck, Flag, AlertTriangle, ShieldAlert, PhoneCall } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { Modal, Portal } from 'react-native-paper';
import Header from '../components/Header';
import Layout from '../components/Layout';

export default function ActiveJob() {
  const navigation = useNavigation();
  const [showEmergencyModal, setShowEmergencyModal] = React.useState(false);

  const activeJob = {
    id: 'JOB123',
    customer: { name: 'Priya Mehta', rating: 4.9, address: 'Flat 402, Sunshine Apts, Bandra West', phone: '+91 98765 43210' },
    category: 'Electrical Installation',
    status: 'In Progress',
    startTime: '10:30 AM',
    estimate: '₹450 - ₹1,200',
  };

  return (
    <Layout>
      <Header title="Current Operation" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Customer Profile Card */}
        <Surface style={styles.customerCard} elevation={2}>
          <View style={styles.cardHeader}>
            <View style={styles.avatarBox}>
              <User size={24} color="#1D4ED8" />
            </View>
            <View style={styles.customerInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.customerName}>{activeJob.customer.name}</Text>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>{activeJob.customer.rating}</Text>
                </View>
              </View>
              <Text style={styles.jobType}>{activeJob.category}</Text>
            </View>
            <View style={styles.actionIcons}>
              <TouchableOpacity style={styles.iconBtn}><Phone size={20} color="#059669" /></TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Chat', { workerName: activeJob.customer.name })}><MessageCircle size={20} color="#1D4ED8" /></TouchableOpacity>
            </View>
          </View>
          
          <Divider style={styles.cardDivider} />
          
          <View style={styles.locationRow}>
            <MapPin size={18} color="#64748B" />
            <Text style={styles.addressText}>{activeJob.customer.address}</Text>
            <TouchableOpacity style={styles.navBtn}>
              <Navigation size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </Surface>

        {/* Job Metrics */}
        <View style={styles.metricsGrid}>
          <Surface style={styles.metricBox} elevation={1}>
            <Clock size={20} color="#1D4ED8" />
            <Text style={styles.metricVal}>{activeJob.startTime}</Text>
            <Text style={styles.metricLabel}>START TIME</Text>
          </Surface>
          <Surface style={styles.metricBox} elevation={1}>
            <ShieldCheck size={20} color="#059669" />
            <Text style={styles.metricVal}>Active</Text>
            <Text style={styles.metricLabel}>STATUS</Text>
          </Surface>
        </View>

        {/* Action Center */}
        <View style={styles.actionCenter}>
          <Text style={styles.sectionTitle}>Operational Actions</Text>
          
          <TouchableOpacity 
            style={styles.primaryActionBtn} 
            onPress={() => navigation.navigate('CompleteJob')}
            activeOpacity={0.8}
          >
            <View style={styles.primaryIconBox}>
              <CheckCircle2 size={24} color="#FFF" />
            </View>
            <View>
              <Text style={styles.primaryBtnTitle}>Mark as Completed</Text>
              <Text style={styles.primaryBtnSub}>Generate final bill for customer</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryActionBtn} 
            activeOpacity={0.7}
            onPress={() => setShowEmergencyModal(true)}
          >
            <Flag size={20} color="#EF4444" />
            <Text style={styles.secondaryBtnText}>Report an Emergency</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.platformBadge}>
          <ShieldCheck size={16} color="#64748B" />
          <Text style={styles.platformText}>INSURED BY SAFEHOME PLATFORM</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <Portal>
        <Modal
          visible={showEmergencyModal}
          onDismiss={() => setShowEmergencyModal(false)}
          contentContainerStyle={styles.emergencyModalContainer}
        >
          <View style={styles.emergencyCard}>
            <View style={styles.emergencyHeader}>
              <Surface style={styles.alertIconBox} elevation={6}>
                <AlertTriangle size={32} color="#EF4444" />
              </Surface>
              <Text style={styles.emergencyTitle}>Safety Assistance</Text>
              <Text style={styles.emergencySub}>Are you in immediate danger? Select an option below to get help.</Text>
            </View>

            <View style={styles.emergencyOptions}>
              <TouchableOpacity
                style={styles.emergencyOptionBtn}
                onPress={() => {
                  setShowEmergencyModal(false);
                  Alert.alert('SOS Dispatched', 'Platform security has been notified. An agent will contact you shortly.');
                }}
              >
                <View style={[styles.optionIconBox, { backgroundColor: '#FEF2F2' }]}>
                  <PhoneCall size={20} color="#EF4444" />
                </View>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>Call Platform Security</Text>
                  <Text style={styles.optionSub}>Dispatch SOS and connect to agent</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.emergencyOptionBtn}
                onPress={() => {
                  setShowEmergencyModal(false);
                  Alert.alert('Silent Alert Sent', 'Your team has been notified silently. Stay safe.');
                }}
              >
                <View style={[styles.optionIconBox, { backgroundColor: '#F8FAFC' }]}>
                  <ShieldAlert size={20} color="#475569" />
                </View>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>Silent Alert</Text>
                  <Text style={styles.optionSub}>Notify team without showing screen</Text>
                </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.closeEmergencyBtn}
              onPress={() => setShowEmergencyModal(false)}
            >
              <Text style={styles.closeEmergencyText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </Portal>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  customerCard: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  ratingBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#047857',
  },
  jobType: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  actionIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDivider: {
    marginVertical: 20,
    backgroundColor: '#F1F5F9',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    fontWeight: '500',
  },
  navBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  actionCenter: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    padding: 20,
    borderRadius: 28,
    alignItems: 'center',
    gap: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  primaryIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  primaryBtnSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    height: 60,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    gap: 10,
  },
  secondaryBtnText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    opacity: 0.5,
  },
  platformText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
  },
  emergencyModalContainer: {
    padding: 24,
  },
  emergencyCard: {
    backgroundColor: '#FFF',
    borderRadius: 36,
    padding: 30,
    alignItems: 'center',
  },
  emergencyHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  alertIconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#EF4444',
  },
  emergencyTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
  },
  emergencySub: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  emergencyOptions: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  emergencyOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
  },
  optionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  optionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  closeEmergencyBtn: {
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  closeEmergencyText: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '700',
  },
});
