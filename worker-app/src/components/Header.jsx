import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { ChevronLeft, Bell } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';

export default function Header({
  title,
  showBack = false,
  leftAction = null,
  rightAction = null,
  hideNotifications = false,
  onBack = null,
  isHome = false,
}) {
  const navigation = useNavigation();
  const notifications = useSelector(state => state.notifications?.notifications || []);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View style={[styles.header, isHome && styles.homeHeader]}>
      <View style={styles.leftContent}>
        {showBack && (
          <TouchableOpacity
            onPress={() => (onBack ? onBack() : navigation.goBack())}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft color="#0F172A" size={22} strokeWidth={2.5} />
          </TouchableOpacity>
        )}
        {leftAction}
        {!leftAction && title ? <Text style={styles.title}>{title}</Text> : null}
      </View>
      <View style={styles.rightContent}>
        {rightAction ? (
          rightAction
        ) : !hideNotifications && (
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Bell color="#0F172A" size={20} strokeWidth={2} />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
    zIndex: 40,
  },
  homeHeader: { height: 80, paddingVertical: 12 },
  leftContent: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  rightContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backButton: {
    width: 40, height: 40, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0',
  },
  iconBtn: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    position: 'relative', backgroundColor: '#F8FAFC', borderRadius: 14,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  notificationBadge: {
    position: 'absolute', top: 4, right: 4,
    minWidth: 16, height: 16, borderRadius: 8,
    backgroundColor: '#EF4444', borderWidth: 1.5, borderColor: '#FFF',
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2,
  },
  badgeText: {
    color: '#FFF', fontSize: 9, fontWeight: '900', textAlign: 'center', lineHeight: 12,
  },
  title: { fontWeight: '800', color: '#0F172A', fontSize: 17, letterSpacing: -0.3 },
});
