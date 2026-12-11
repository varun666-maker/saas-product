import React, { useEffect, useRef } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Text } from 'react-native-paper';
import {
  CheckCircle2, Briefcase, Bell, MessageSquare, X,
} from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { markAllRead, markAsRead, clearNotifications, setNotifications } from '../store/notificationSlice';
import Header from '../components/Header';
import Layout from '../components/Layout';
import api from '../services/api';
import styles from './Notifications.styles';

function timeAgo(dateString) {
  try {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  } catch (e) {
    return 'Recently';
  }
}

const getNotificationIcon = (type, title) => {
  if (type === 'CHAT') {
    return {
      icon: MessageSquare,
      color: '#2563EB',
      bg: '#EFF6FF',
    };
  }
  if (title?.toLowerCase().includes('confirm') || title?.toLowerCase().includes('paid') || title?.toLowerCase().includes('complete')) {
    return {
      icon: CheckCircle2,
      color: '#059669',
      bg: '#ECFDF5',
    };
  }
  return {
    icon: Briefcase,
    color: '#7C3AED',
    bg: '#F5F3FF',
  };
};

function NotificationItem({ item, onPress }) {
  const { icon: Icon, color, bg } = getNotificationIcon(item.type, item.title);
  return (
    <TouchableOpacity
      style={[styles.notiCard, !item.read && styles.notiCardUnread]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {!item.read && <View style={styles.unreadBar} />}
      <View style={[styles.iconContainer, { backgroundColor: bg }]}>
        <Icon size={20} color={color} />
      </View>
      <View style={styles.notiInfo}>
        <View style={styles.notiHeader}>
          <Text style={[styles.notiTitle, !item.read && styles.notiTitleUnread]}>
            {item.title}
          </Text>
          <Text style={styles.notiTime}>{timeAgo(item.createdAt)}</Text>
        </View>
        <Text style={styles.notiBody}>{item.body}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function Notifications() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const notifications = useSelector(state => state.notifications?.notifications || []);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const syncNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        const data = res.data || res;
        if (data?.success && Array.isArray(data.notifications)) {
          dispatch(setNotifications(data.notifications));
        }
        await api.post('/notifications/read-all');
      } catch (e) {}
      dispatch(markAllRead());
    };
    syncNotifications();
    const unsubscribe = navigation.addListener('focus', syncNotifications);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
    return unsubscribe;
  }, [dispatch, navigation]);

  const handleNotificationPress = async (item) => {
    dispatch(markAsRead(item.id));
    api.patch(`/notifications/${item.id}/read`).catch(() => {});

    if (item.type === 'CHAT') {
      navigation.navigate('Chat', {
        jobId: item.jobId,
        customerName: item.senderName || 'Customer',
      });
    } else if (item.type === 'STATUS_CHANGE') {
      navigation.navigate('JobsTab', {
        screen: 'ActiveJob',
        params: { jobId: item.jobId }
      });
    } else if (item.type === 'NEW_JOB') {
      navigation.navigate('JobsTab', {
        screen: 'JobFeed'
      });
    }
  };

  const handleClearAll = async () => {
    dispatch(clearNotifications());
    api.delete('/notifications').catch(() => {});
  };

  return (
    <Layout>
      <Header
        title="Notifications"
        showBack
        rightAction={
          notifications.length > 0 ? (
            <TouchableOpacity onPress={() => dispatch(markAllRead())} style={styles.markReadBtn}>
              <Text style={styles.markReadText}>Mark all read</Text>
            </TouchableOpacity>
          ) : null
        }
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          {notifications.length > 0 ? (
            <View style={styles.groupBlock}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={styles.groupLabel}>Inbox</Text>
                <TouchableOpacity onPress={handleClearAll}>
                  <Text style={{ fontSize: 12, color: '#EF4444', fontWeight: '700' }}>Clear all</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.groupList}>
                {notifications.map(item => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    onPress={() => handleNotificationPress(item)}
                  />
                ))}
              </View>
            </View>
          ) : (
            <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 100, paddingHorizontal: 40 }}>
              <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <Bell size={36} color="#94A3B8" />
              </View>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>All Caught Up!</Text>
              <Text style={{ fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 }}>
                You don't have any notifications right now. We'll alert you when job updates arrive.
              </Text>
            </View>
          )}

          {notifications.length > 0 && (
            <View style={styles.emptyFooter}>
              <Bell size={20} color="#CBD5E1" />
              <Text style={styles.footerText}>You're all caught up!</Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </Layout>
  );
}
