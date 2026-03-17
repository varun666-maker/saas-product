import React from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, FileText, MessageCircle, ClipboardList, MapPin, User, Star } from 'lucide-react-native';

import CustomerHome from '../screens/CustomerHome';
import PostJob from '../screens/PostJob';
import WorkerMatching from '../screens/WorkerMatching';
import JobTracking from '../screens/JobTracking';
import Chat from '../screens/Chat';
import Payment from '../screens/Payment';
import Feedback from '../screens/Feedback';
import CustomerHistory from '../screens/CustomerHistory';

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
        name="Home"
        component={CustomerHome}
        options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tab.Screen
        name="PostJob"
        component={PostJob}
        options={{ title: 'Post Job', tabBarIcon: ({ color, size }) => <FileText color={color} size={size} /> }}
      />
      <Tab.Screen
        name="JobTracking"
        component={JobTracking}
        options={{ title: 'Active Jobs', tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} /> }}
      />
      <Tab.Screen
        name="History"
        component={CustomerHistory}
        options={{ title: 'My Bookings', tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Feedback"
        component={Feedback}
        options={{ title: 'Review', tabBarIcon: ({ color, size }) => <Star color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="MainTabs" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="WorkerMatching" component={WorkerMatching} />
        <Stack.Screen name="JobTracking" component={JobTracking} />
        <Stack.Screen name="Chat" component={Chat} />
        <Stack.Screen name="Payment" component={Payment} />
        <Stack.Screen name="Feedback" component={Feedback} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
