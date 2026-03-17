import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BarChart3, Briefcase, Wallet, User, Lightbulb, MapPin } from 'lucide-react-native';

import WorkerDashboard from '../screens/WorkerDashboard';
import JobFeed from '../screens/JobFeed';
import ActiveJob from '../screens/ActiveJob';
import WorkerProfile from '../screens/WorkerProfile';
import WorkerWallet from '../screens/WorkerWallet';
import Availability from '../screens/Availability';
import PartnerStores from '../screens/PartnerStores';
import WorkerInsights from '../screens/WorkerInsights';
import Chat from '../screens/Chat';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
        component={WorkerDashboard} 
        options={{ tabBarIcon: ({ color, size }) => <BarChart3 color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="JobFeed" 
        component={JobFeed} 
        options={{ title: 'Jobs', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="Insights" 
        component={WorkerInsights} 
        options={{ tabBarIcon: ({ color, size }) => <Lightbulb color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="Wallet" 
        component={WorkerWallet} 
        options={{ tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} /> }}
      />
      <Tab.Screen 
        name="Profile" 
        component={WorkerProfile} 
        options={{ tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="MainTabs" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="ActiveJob" component={ActiveJob} />
        <Stack.Screen name="Availability" component={Availability} />
        <Stack.Screen name="PartnerStores" component={PartnerStores} />
        <Stack.Screen name="Chat" component={Chat} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
