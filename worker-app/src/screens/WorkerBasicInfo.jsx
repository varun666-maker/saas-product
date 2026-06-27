import React, { useState, useRef } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Modal, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { User, ChevronDown, CheckCircle, Briefcase } from 'lucide-react-native';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Button from '../components/Button';
import InputField from '../components/InputField';
import styles from './WorkerBasicInfo.styles';

const CATEGORIES = [
  'Plumbing', 'Electrical', 'Appliance Repair', 'Carpentry',
  'Painting', 'Cleaning', 'AC Repair', 'Pest Control'
];

export default function WorkerBasicInfo() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [experience, setExperience] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const experienceRef = useRef(null);

  const handleContinue = () => {
    if (name && category && experience) {
      navigation.navigate('WorkerWorkDetails', {
        name,
        category,
        experience
      });
    }
  };

  return (
    <Layout>
      <Header title="Basic Details" showBack hideNotifications />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {/* Step Indicator */}
          <View style={styles.stepRow}>
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepDone]} />
            <View style={[styles.stepLine, styles.stepLineDone]} />
            <View style={[styles.stepDot, styles.stepActive]} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
          </View>
          <Text style={styles.stepLabel}>Step 3 of 6 • Profile Details</Text>

          <View style={styles.content}>
            <View style={styles.iconWrapper}>
              <User size={32} color="#8B5CF6" />
            </View>
            
            <Text style={styles.title}>Basic Info</Text>
            <Text style={styles.subtitle}>Tell us about yourself and your professional expertise.</Text>

            <View style={styles.formContainer}>
              <InputField
                label="Full Name"
                value={name}
                onChangeText={setName}
                placeholder="e.g. John Doe"
                returnKeyType="next"
                onSubmitEditing={() => setShowCategoryModal(true)}
              />

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Primary Service Category</Text>
                <TouchableOpacity 
                  style={styles.dropdownPicker}
                  onPress={() => setShowCategoryModal(true)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dropdownText, !category && styles.dropdownPlaceholder]}>
                    {category || 'Select a Category'}
                  </Text>
                  <ChevronDown size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <InputField
                ref={experienceRef}
                label="Years of Experience"
                value={experience}
                onChangeText={setExperience}
                placeholder="e.g. 5"
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={handleContinue}
              />
            </View>

            <Button 
              title="Save & Continue" 
              onPress={handleContinue} 
              disabled={!name || !category || !experience}
              icon={CheckCircle}
              style={styles.continueBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Internal Custom Dropdown Modal */}
      <Modal visible={showCategoryModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Text style={styles.modalCloseText}>Done</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {CATEGORIES.map((cat, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.categoryOption, category === cat && styles.categoryOptionSelected]}
                  onPress={() => {
                    setCategory(cat);
                    setShowCategoryModal(false);
                    setTimeout(() => experienceRef.current?.focus(), 400);
                  }}
                >
                  <Briefcase size={20} color={category === cat ? '#2563EB' : '#64748B'} />
                  <Text style={[styles.categoryOptionText, category === cat && styles.categoryOptionTextSelected]}>
                    {cat}
                  </Text>
                  {category === cat && <CheckCircle size={20} color="#2563EB" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Layout>
  );
}
