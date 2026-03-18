import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export default function Header({ title, showBack = false, leftAction = null, rightAction = null, hideNotifications = false, onBack = null }) {
  const theme = useTheme();
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <View style={styles.leftContent}>
        {showBack && (
          <TouchableOpacity
            onPress={() => (onBack ? onBack() : navigation.goBack())}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ArrowLeft color="#111827" size={24} />
          </TouchableOpacity>
        )}
        {leftAction}
        <Text variant="titleMedium" style={styles.title}>{title}</Text>
      </View>
      <View style={styles.rightContent}>
        {rightAction ? (
          rightAction
        ) : !hideNotifications && (
          <TouchableOpacity 
            style={styles.navIconBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Bell color="#111827" size={22} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 4,
    zIndex: 40,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  navIconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  title: {
    fontWeight: '800',
    color: '#111827',
    fontSize: 18,
    letterSpacing: -0.5,
  },
});
