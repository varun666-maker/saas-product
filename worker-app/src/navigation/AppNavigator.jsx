import React from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InAppNotificationBanner from '../components/InAppNotificationBanner';

export const navigationRef = createNavigationContainerRef();
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Briefcase, Wallet, User, Lightbulb, MapPin } from 'lucide-react-native';
import { DrawerProvider } from '../context/DrawerContext';

import WorkerDashboard from '../screens/WorkerDashboard';
import JobFeed from '../screens/JobFeed';
import ActiveJob from '../screens/ActiveJob';
import WorkerProfile from '../screens/WorkerProfile';
import WorkerWallet from '../screens/WorkerWallet';
import Availability from '../screens/Availability';
import PartnerStores from '../screens/PartnerStores';
import WorkerInsights from '../screens/WorkerInsights';
import Chat from '../screens/Chat';
import CompleteJob from '../screens/CompleteJob';
import Notifications from '../screens/Notifications';
import Welcome from '../screens/Welcome';

import WorkerLogin from '../screens/WorkerLogin';
import WorkerOTP from '../screens/WorkerOTP';
import WorkerBasicInfo from '../screens/WorkerBasicInfo';
import WorkerWorkDetails from '../screens/WorkerWorkDetails';
import WorkerKYC from '../screens/WorkerKYC';
import WorkerPayment from '../screens/WorkerPayment';
import WorkerPending from '../screens/WorkerPending';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- Nested Stacks for Worker App ---

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkerDashboard" component={WorkerDashboard} />
      <Stack.Screen name="Availability" component={Availability} />
      <Stack.Screen name="PartnerStores" component={PartnerStores} />
      <Stack.Screen name="Chat" component={Chat} />
    </Stack.Navigator>
  );
}

function JobsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="JobFeed" component={JobFeed} />
      <Stack.Screen name="ActiveJob" component={ActiveJob} />
      <Stack.Screen name="Chat" component={Chat} />
      <Stack.Screen name="CompleteJob" component={CompleteJob} />
      <Stack.Screen name="PartnerStores" component={PartnerStores} />
    </Stack.Navigator>
  );
}

function AccountStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkerProfile" component={WorkerProfile} />
      <Stack.Screen name="PartnerStores" component={PartnerStores} />
    </Stack.Navigator>
  );
}

function InsightsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkerInsights" component={WorkerInsights} />
      <Stack.Screen name="PartnerStores" component={PartnerStores} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="JobsTab"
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
        name="JobsTab"
        component={JobsStack}
        options={{ title: 'Jobs', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} /> }}
      />
      <Tab.Screen
        name="HomeTab"
        component={DashboardStack}
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tab.Screen
        name="InsightsTab"
        component={InsightsStack}
        options={{ title: 'Insights', tabBarIcon: ({ color, size }) => <Lightbulb color={color} size={size} /> }}
      />
      <Tab.Screen
        name="WalletTab"
        component={WorkerWallet}
        options={{ title: 'Wallet', tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} /> }}
      />
      <Tab.Screen
        name="AccountTab"
        component={AccountStack}
        options={{ title: 'Account', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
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
          <Stack.Screen name="WorkerLogin" component={WorkerLogin} />
          <Stack.Screen name="WorkerOTP" component={WorkerOTP} />
          <Stack.Screen name="WorkerBasicInfo" component={WorkerBasicInfo} />
          <Stack.Screen name="WorkerWorkDetails" component={WorkerWorkDetails} />
          <Stack.Screen name="WorkerKYC" component={WorkerKYC} />
          <Stack.Screen name="WorkerPayment" component={WorkerPayment} />
          <Stack.Screen name="WorkerPending" component={WorkerPending} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Notifications" component={Notifications} />
        </Stack.Navigator>
      </NavigationContainer>
      <InAppNotificationBanner />
    </DrawerProvider>
  );
}
