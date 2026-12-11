import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Platform, Vibration, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { Bell, MessageSquare, Briefcase, X } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import { getSocket } from '../services/socket';
import { addNotification, setNotifications } from '../store/notificationSlice';
import { navigationRef } from '../navigation/AppNavigator';
import api from '../services/api';
import { login } from '../store/userSlice';

const { width } = Dimensions.get('window');

export default function InAppNotificationBanner() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.user?.user);
  const isAuthenticated = useSelector(state => state.user?.isAuthenticated);
  const [currentNotif, setCurrentNotif] = useState(null);
  
  const slideAnim = useRef(new Animated.Value(-150)).current;
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;

    const initializeSocket = async () => {
      let currentUserId = user?.id;

      if (!currentUserId) {
        try {
          const res = await api.get('/workers/profile');
          const data = res.data || res;
          if (active && data.success && data.worker) {
            dispatch(login(data.worker));
            currentUserId = data.worker.id;
          }
        } catch (e) {
          console.error('[InAppNotificationBanner] Failed to fetch worker profile:', e.message);
        }
      }

      if (!active || !currentUserId) return;

      const socket = getSocket();

      // Hydrate persisted notifications from backend
      try {
        const notiRes = await api.get('/notifications');
        const notiData = notiRes.data || notiRes;
        if (active && notiData?.success && Array.isArray(notiData.notifications)) {
          dispatch(setNotifications(notiData.notifications));
        }
      } catch (e) {
        console.warn('[InAppNotificationBanner] Notification hydration skipped:', e.message);
      }

      // Register user globally on socket
      socket.emit('register', { userId: currentUserId, role: 'worker' });

      const handleNotif = (data) => {
        console.log('[Socket.io] Received notification:', data);

        // Vibrate device
        Vibration.vibrate(100);

        // Save to Redux store
        dispatch(addNotification({
          id: data.id || `noti-${Date.now()}`,
          title: data.title || 'New Notification',
          body: data.message || '',
          type: data.type || 'STATUS_CHANGE',
          jobId: data.jobId,
          senderName: data.senderName,
          createdAt: data.createdAt || new Date().toISOString(),
          read: false
        }));

        // Show in-app banner
        showBanner(data);
      };

      // Listen for notification events
      socket.off('notification');
      socket.on('notification', handleNotif);
    };

    initializeSocket();

    return () => {
      active = false;
      const socket = getSocket();
      socket.off('notification');
    };
  }, [isAuthenticated, user?.id]);

  const showBanner = (data) => {
    // Clear any existing timer
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setCurrentNotif(data);

    // Slide down
    Animated.spring(slideAnim, {
      toValue: Platform.OS === 'ios' ? 50 : 20,
      useNativeDriver: true,
      tension: 40,
      friction: 8
    }).start();

    // Auto-hide after 5 seconds
    timeoutRef.current = setTimeout(() => {
      hideBanner();
    }, 5000);
  };

  const hideBanner = () => {
    Animated.timing(slideAnim, {
      toValue: -150,
      duration: 350,
      useNativeDriver: true
    }).start(() => {
      setCurrentNotif(null);
    });
  };

  const handleBannerPress = () => {
    if (!currentNotif) return;
    
    hideBanner();

    // Direct navigation depending on type
    if (navigationRef.isReady()) {
      if (currentNotif.type === 'CHAT') {
        navigationRef.navigate('Chat', {
          jobId: currentNotif.jobId,
          customerName: currentNotif.senderName || 'Customer'
        });
      } else if (currentNotif.type === 'STATUS_CHANGE') {
        navigationRef.navigate('JobsTab', {
          screen: 'ActiveJob',
          params: { jobId: currentNotif.jobId }
        });
      } else if (currentNotif.type === 'NEW_JOB') {
        navigationRef.navigate('JobsTab', {
          screen: 'JobFeed'
        });
      }
    }
  };

  if (!currentNotif) return null;

  const isChat = currentNotif.type === 'CHAT';
  const Icon = isChat ? MessageSquare : Briefcase;
  const iconColor = isChat ? '#2563EB' : '#10B981';
  const iconBg = isChat ? '#EFF6FF' : '#ECFDF5';

  return (
    <Animated.View style={[styles.bannerContainer, { transform: [{ translateY: slideAnim }] }]}>
      <TouchableOpacity
        style={styles.bannerContent}
        onPress={handleBannerPress}
        activeOpacity={0.9}
      >
        <View style={[styles.iconWrapper, { backgroundColor: iconBg }]}>
          <Icon size={20} color={iconColor} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>{currentNotif.title}</Text>
          <Text style={styles.message} numberOfLines={2}>{currentNotif.message}</Text>
        </View>
        <TouchableOpacity style={styles.closeButton} onPress={hideBanner}>
          <X size={16} color="#94A3B8" />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bannerContainer: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    zIndex: 9999,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  bannerContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  message: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  closeButton: {
    padding: 4,
  },
});
