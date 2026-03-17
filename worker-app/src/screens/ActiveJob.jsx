import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { User, MapPin, MessageCircle, Map, Play, CheckCircle2, Phone } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';

export default function ActiveJob() {
  const navigation = useNavigation();
  const [jobStarted, setJobStarted] = useState(false);

  const mockCustomer = {
    name: 'Priya Mehta',
    address: 'B-204, Green Valley Apartments, Sector 15',
    phone: '+91 98765 12345',
    description: 'Bathroom pipe burst — water leaking heavily',
    category: 'Plumbing',
  };

  const handleComplete = () => navigation.navigate('MainTabs');

  return (
    <Layout>
      <Header title="Active Job" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Customer Info */}
        <Surface style={styles.card} elevation={1}>
          <View style={styles.customerRow}>
            <View style={styles.avatarBox}>
              <User size={24} color="#1D4ED8" />
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{mockCustomer.name}</Text>
              <View style={styles.phoneRow}>
                <Phone size={12} color="#9CA3AF" />
                <Text style={styles.phoneText}>{mockCustomer.phone}</Text>
              </View>
            </View>
          </View>
          <View style={styles.addressBox}>
            <MapPin size={16} color="#9CA3AF" style={styles.addressIcon} />
            <View style={styles.addressInfo}>
              <Text style={styles.addressLabel}>Address</Text>
              <Text style={styles.addressText}>{mockCustomer.address}</Text>
            </View>
          </View>
        </Surface>

        {/* Job Details */}
        <Surface style={styles.card} elevation={1}>
          <Text style={styles.cardTitle}>Job Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>{mockCustomer.category}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Problem</Text>
            <Text style={styles.detailValueDesc} numberOfLines={2}>
              {mockCustomer.description}
            </Text>
          </View>
        </Surface>

        {/* Navigation */}
        <TouchableOpacity style={styles.navBtn}>
          <Map size={18} color="#FFF" />
          <Text style={styles.navBtnText}>Open Navigation</Text>
        </TouchableOpacity>

        {/* Chat */}
        <TouchableOpacity 
          style={styles.chatBtn}
          onPress={() => navigation.navigate('Chat')}
        >
          <MessageCircle size={18} color="#1D4ED8" />
          <Text style={styles.chatBtnText}>Chat with Customer</Text>
        </TouchableOpacity>

        {/* Action Buttons */}
        {!jobStarted ? (
          <TouchableOpacity 
            style={styles.startBtn}
            onPress={() => setJobStarted(true)}
          >
            <Play size={18} color="#FFF" fill="#FFF" />
            <Text style={styles.startBtnText}>Start Job</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.completeBtn}
            onPress={handleComplete}
          >
            <CheckCircle2 size={18} color="#FFF" />
            <Text style={styles.completeBtnText}>Complete Job</Text>
          </TouchableOpacity>
        )}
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
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  phoneText: {
    fontSize: 14,
    color: '#6B7280',
  },
  addressBox: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  addressIcon: {
    marginTop: 2,
  },
  addressInfo: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  addressText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  detailValueDesc: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    flex: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  navBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  chatBtnText: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '600',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  startBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  completeBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
