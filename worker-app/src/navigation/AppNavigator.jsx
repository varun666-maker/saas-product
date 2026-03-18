import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Briefcase, Wallet, User, Lightbulb, MapPin } from 'lucide-react-native';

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

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- Nested Stacks for Worker App ---

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkerDashboard" component={WorkerDashboard} />
      <Stack.Screen name="Notifications" component={Notifications} />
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
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="PartnerStores" component={PartnerStores} />
    </Stack.Navigator>
  );
}

function AccountStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="WorkerProfile" component={WorkerProfile} />
      <Stack.Screen name="PartnerStores" component={PartnerStores} />
      <Stack.Screen name="Notifications" component={Notifications} />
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
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1D4ED8',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#F3F4F6',
          height: 65,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        }
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardStack} 
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="JobFeed" 
        component={JobsStack} 
        options={{ title: 'Jobs', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="Insights" 
        component={InsightsStack} 
        options={{ tabBarIcon: ({ color, size }) => <Lightbulb color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="Wallet" 
        component={WorkerWallet} 
        options={{ title: 'Wallet', tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="Profile" 
        component={AccountStack} 
        options={{ title: 'Account', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={Welcome} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
