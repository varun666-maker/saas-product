import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Bell, ShieldCheck, Zap, Info, Clock, MessageCircle, Star, BadgeCheck, CheckCircle2 } from 'lucide-react-native';
import Header from '../components/Header';
import Layout from '../components/Layout';

const NOTIFICATIONS = [
  {
    id: 1,
    title: 'Service Completed',
    body: 'Ramesh Singh has finished the Electrical Installation. Please review.',
    time: '2 mins ago',
    type: 'success',
    icon: CheckCircle2,
    color: '#059669',
    read: false,
  },
  {
    id: 2,
    title: 'Provider Arrived',
    body: 'Your plumber is at your location. Please provide the OTP if required.',
    time: '1 hour ago',
    type: 'info',
    icon: ShieldCheck,
    color: '#1D4ED8',
    read: true,
  },
  {
    id: 3,
    title: 'Special Offer',
    body: 'Get 20% off on your next AC servicing. Valid for 3 days.',
    time: '5 hours ago',
    type: 'promo',
    icon: Zap,
    color: '#F59E0B',
    read: true,
  },
  {
    id: 4,
    title: 'Safety Update',
    body: 'Our COVID safety protocols have been updated for your protection.',
    time: '1 day ago',
    type: 'alert',
    icon: BadgeCheck,
    color: '#7C3AED',
    read: true,
  },
];

export default function Notifications() {
  return (
    <Layout>
      <Header title="Notifications" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Updates</Text>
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
                {!item.read && <View style={styles.unreadTag}><Text style={styles.unreadTagText}>NEW</Text></View>}
              </View>
            </Surface>
          ))}
        </View>

        <View style={styles.emptyFooter}>
          <Text style={styles.footerText}>That's all for now!</Text>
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
    borderColor: '#1D4ED820',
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
    backgroundColor: '#1D4ED8',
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
