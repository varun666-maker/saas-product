import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Bell, ShieldCheck, Zap, Info, Clock, MessageCircle, Star, BadgeCheck, CheckCircle2, TrendingUp, DollarSign } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const NOTIFICATIONS = [
  {
    id: 1,
    title: 'New Job Offer',
    body: 'Electrical Installation available in Bandra West for ₹450-₹1200.',
    time: '5 mins ago',
    type: 'success',
    icon: Zap,
    color: '#059669',
    read: false,
  },
  {
    id: 2,
    title: 'Payment Received',
    body: '₹775 has been credited to your SafeHome wallet for job #342.',
    time: '2 hours ago',
    type: 'info',
    icon: DollarSign,
    color: '#1D4ED8',
    read: true,
  },
  {
    id: 3,
    title: 'Profile Boost',
    body: 'You moved into Top 5% of professionals this week! Keep it up.',
    time: '6 hours ago',
    type: 'promo',
    icon: TrendingUp,
    color: '#F59E0B',
    read: true,
  },
  {
    id: 4,
    title: 'New Message',
    body: 'Priya Mehta: "Please let me know when you arrive at the gate"',
    time: '1 day ago',
    type: 'alert',
    icon: MessageCircle,
    color: '#7C3AED',
    read: true,
  },
];

export default function Notifications() {
  return (
    <Layout>
      <Header title="Your Notifications" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Operations Feed</Text>
          <TouchableOpacity>
            <Text style={styles.markReadText}>Mark all as read</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.notiList}>
          {NOTIFICATIONS.map((item) => (
            <Surface 
              key={item.id} 
              style={[styles.notiCard, !item.read && styles.notiCardUnread]} 
              elevation={item.read ? 1 : 2}
            >
              <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
                <item.icon size={22} color={item.color} />
              </View>
              <View style={styles.notiInfo}>
                <View style={styles.notiHeader}>
                  <Text style={styles.notiTitle}>{item.title}</Text>
                  <Text style={styles.notiTime}>{item.time}</Text>
                </View>
                <Text style={styles.notiBody}>{item.body}</Text>
                {!item.read && <View style={styles.unreadTag}><Text style={styles.unreadTagText}>NEW OFFER</Text></View>}
              </View>
            </Surface>
          ))}
        </View>

        <View style={styles.emptyFooter}>
          <Text style={styles.footerText}>Stay active to get more opportunities!</Text>
        </View>
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  markReadText: {
    fontSize: 13,
    color: '#1D4ED8',
    fontWeight: '700',
  },
  notiList: {
    gap: 12,
  },
  notiCard: {
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    gap: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  notiCardUnread: {
    borderColor: '#05966920',
    backgroundColor: '#F8FAFC',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notiInfo: {
    flex: 1,
    gap: 4,
  },
  notiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notiTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  notiTime: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  notiBody: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    fontWeight: '500',
    marginTop: 2,
  },
  unreadTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 8,
  },
  unreadTagText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: '900',
  },
  emptyFooter: {
    alignItems: 'center',
    marginTop: 40,
    opacity: 0.5,
  },
  footerText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    fontStyle: 'italic',
  },
});
