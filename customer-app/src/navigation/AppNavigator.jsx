import React from 'react';
import { View } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InAppNotificationBanner from '../components/InAppNotificationBanner';

export const navigationRef = createNavigationContainerRef();
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, FileText, MessageCircle, ClipboardList, MapPin, User, Star } from 'lucide-react-native';
import { DrawerProvider } from '../context/DrawerContext';

import CustomerHome from '../screens/CustomerHome';
import PostJob from '../screens/PostJob';
import WorkerMatching from '../screens/WorkerMatching';
import JobTracking from '../screens/JobTracking';
import Chat from '../screens/Chat';
import CustomerHistory from '../screens/CustomerHistory';
import ConfirmPayment from '../screens/ConfirmPayment';
import Dispute from '../screens/Dispute';
import Success from '../screens/Success';
import Notifications from '../screens/Notifications';
import Welcome from '../screens/Welcome';

import CustomerLogin from '../screens/CustomerLogin';
import CustomerOTP from '../screens/CustomerOTP';
import CustomerProfile from '../screens/CustomerProfile';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- Nested Stacks for Customer App ---

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomerHome" component={CustomerHome} />
      <Stack.Screen name="Chat" component={Chat} />
    </Stack.Navigator>
  );
}

function RequestStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PostJob" component={PostJob} />
      <Stack.Screen name="WorkerMatching" component={WorkerMatching} />
    </Stack.Navigator>
  );
}

function TrackingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="JobTracking" component={JobTracking} />
      <Stack.Screen name="Chat" component={Chat} />
      <Stack.Screen name="ConfirmPayment" component={ConfirmPayment} />
      <Stack.Screen name="Dispute" component={Dispute} />
      <Stack.Screen name="Success" component={Success} />
    </Stack.Navigator>
  );
}

function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomerHistory" component={CustomerHistory} />
      <Stack.Screen name="Success" component={Success} />
      <Stack.Screen name="Chat" component={Chat} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
          height: 75,
          paddingBottom: 20,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        }
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tab.Screen
        name="PostJobTab"
        component={RequestStack}
        options={{ title: 'Request', tabBarIcon: ({ color, size }) => <FileText color={color} size={size} /> }}
      />
      <Tab.Screen
        name="JobTrackingTab"
        component={TrackingStack}
        options={{ title: 'Track', tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} /> }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryStack}
        options={{ title: 'Bookings', tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }}
      />
      <Tab.Screen
        name="FeedbackTab"
        component={Success}
        options={{ title: 'Reviews', tabBarIcon: ({ color, size }) => <Star color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <DrawerProvider>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Welcome" component={Welcome} />
          <Stack.Screen name="CustomerLogin" component={CustomerLogin} />
          <Stack.Screen name="CustomerOTP" component={CustomerOTP} />
          <Stack.Screen name="CustomerProfile" component={CustomerProfile} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Notifications" component={Notifications} />
        </Stack.Navigator>
      </NavigationContainer>
      <InAppNotificationBanner />
    </DrawerProvider>
  );
}
