import React, { useRef, useEffect } from 'react';
import {
  View, StyleSheet, TouchableOpacity, Animated,
  ScrollView, Platform, Dimensions, TouchableWithoutFeedback,
} from 'react-native';
import { Text } from 'react-native-paper';
import {
  X, User, Bell, Shield, HelpCircle, FileText, LogOut,
  ChevronRight, Settings, Star, Headphones, Moon, Globe,
  Info, MessageCircle, Wallet,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useDrawer } from '../context/DrawerContext';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/userSlice';
import { setAuthToken } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 360);

const MENU_SECTIONS = [
  {
    title: 'My Account',
    items: [
      { icon: User, label: 'Profile & Verification', color: '#2563EB', bg: '#EFF6FF', screen: 'WorkerProfile', tab: 'AccountTab' },
      { icon: Wallet, label: 'Earnings & Wallet', color: '#0EA5E9', bg: '#F0F9FF', tab: 'WalletTab' },
      { icon: Bell, label: 'Notifications', color: '#7C3AED', bg: '#F5F3FF', screen: 'Notifications' },
      { icon: Star, label: 'My Ratings', color: '#F59E0B', bg: '#FFFBEB', screen: 'WorkerProfile', tab: 'AccountTab' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: Settings, label: 'App Settings', color: '#0F172A', bg: '#F1F5F9' },
      { icon: Globe, label: 'Language', color: '#059669', bg: '#ECFDF5' },
      { icon: Moon, label: 'Dark Mode', color: '#6366F1', bg: '#EEF2FF', toggle: true },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: Headphones, label: 'Help & Support', color: '#0EA5E9', bg: '#F0F9FF' },
      { icon: MessageCircle, label: 'Send Feedback', color: '#10B981', bg: '#ECFDF5' },
      { icon: Shield, label: 'Privacy Policy', color: '#64748B', bg: '#F8FAFC' },
      { icon: FileText, label: 'Terms of Service', color: '#64748B', bg: '#F8FAFC' },
      { icon: Info, label: 'About Service Connect', color: '#64748B', bg: '#F8FAFC' },
    ],
  },
];

export default function AppDrawer() {
  const { open, closeDrawer } = useDrawer();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const user = useSelector(state => state.user?.user || {});
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (open) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 65, friction: 12, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -DRAWER_WIDTH, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [open]);

  if (!open) return null;

  const handleNav = (item) => {
    closeDrawer();
    setTimeout(() => {
      if (item.tab) {
        navigation.navigate(item.tab, { screen: item.screen });
      } else if (item.screen) {
        navigation.navigate(item.screen);
      }
    }, 200);
  };

  const handleLogout = () => {
    closeDrawer();
    setTimeout(() => {
      dispatch(logout());
      setAuthToken(null);
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    }, 200);
  };

  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'W';
  const displayName = user?.name || 'Pro Worker';
  const displayCategory = user?.category ? `${user.category} Professional` : 'Service Professional';
  const displayRating = user?.rating ? `${user.rating.toFixed(1)} Rating` : 'New Pro';

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={closeDrawer}>
        <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
      </TouchableWithoutFeedback>

      {/* Drawer Panel */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}>
        {/* Header */}
        <View style={styles.drawerHeader}>
          <View style={styles.drawerProfile}>
            <View style={styles.avatarBox}>
              <Text style={styles.avatarInitial}>{avatarInitial}</Text>
              <View style={styles.onlineBadge} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{displayName}</Text>
              <Text style={styles.profileRole}>{displayCategory}</Text>
              <View style={styles.ratingPill}>
                <Star size={10} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.ratingText}>{displayRating}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity onPress={closeDrawer} style={styles.closeBtn}>
            <X size={18} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {MENU_SECTIONS.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.sectionCard}>
                {section.items.map((item, idx) => {
                  const Icon = item.icon;
                  const isLast = idx === section.items.length - 1;
                  return (
                    <TouchableOpacity
                      key={item.label}
                      style={[styles.menuItem, !isLast && styles.menuItemBorder]}
                      onPress={() => handleNav(item)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.menuIconBox, { backgroundColor: item.bg }]}>
                        <Icon size={16} color={item.color} />
                      </View>
                      <Text style={styles.menuLabel}>{item.label}</Text>
                      <ChevronRight size={14} color="#CBD5E1" />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {/* Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <View style={styles.logoutIconBox}>
              <LogOut size={18} color="#EF4444" />
            </View>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>Service Connect Pro v1.0.0</Text>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  drawer: {
    width: DRAWER_WIDTH,
    height: '100%',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 30,
    shadowOffset: { width: 4, height: 0 },
    elevation: 20,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 24,
    paddingTop: Platform.OS === 'android' ? 32 : 56,
    backgroundColor: '#0F172A',
  },
  drawerProfile: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  avatarBox: {
    width: 56, height: 56, borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.15)',
  },
  avatarInitial: { fontSize: 22, fontWeight: '900', color: '#FFF' },
  onlineBadge: {
    position: 'absolute', bottom: -2, right: -2,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: '#10B981', borderWidth: 2, borderColor: '#0F172A',
  },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { fontSize: 16, fontWeight: '800', color: '#FFF' },
  profileRole: { fontSize: 11, color: 'rgba(255,255,255,0.55)', fontWeight: '600' },
  ratingPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(245,158,11,0.15)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
    alignSelf: 'flex-start', marginTop: 2,
  },
  ratingText: { fontSize: 10, color: '#F59E0B', fontWeight: '700' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  scrollContent: { padding: 16, paddingBottom: 40, gap: 20 },
  section: { gap: 8 },
  sectionTitle: {
    fontSize: 10, fontWeight: '800', color: '#94A3B8',
    letterSpacing: 1, textTransform: 'uppercase', marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: '#FFF', borderRadius: 18,
    borderWidth: 1, borderColor: '#F1F5F9',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, gap: 12,
  },
  menuItemBorder: {
    borderBottomWidth: 1, borderBottomColor: '#F8FAFC',
  },
  menuIconBox: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#0F172A' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#FFF5F5', borderRadius: 18,
    padding: 16, borderWidth: 1, borderColor: '#FEE2E2',
    marginTop: 4,
  },
  logoutIconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center',
  },
  logoutText: { fontSize: 15, fontWeight: '800', color: '#EF4444', flex: 1 },
  versionText: {
    textAlign: 'center', fontSize: 11,
    color: '#CBD5E1', fontWeight: '500', marginTop: 8,
  },
});
