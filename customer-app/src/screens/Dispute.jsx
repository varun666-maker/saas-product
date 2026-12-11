import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { TextInput } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AlertCircle, Send, ShieldAlert, ChevronRight, MessageSquare, Camera, Sparkles, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import RadioGroup from '../components/RadioGroup';
import styles from './Dispute.styles';

export default function Dispute() {
  const navigation = useNavigation();
  const [issue, setIssue] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [evidenceUri, setEvidenceUri] = useState(null);

  const handlePickEvidence = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) setEvidenceUri(result.assets[0].uri);
  };

  const options = [
    { label: 'Work Quality Issue', value: 'quality' },
    { label: 'Incomplete Service', value: 'incomplete' },
    { label: 'Incorrect Pricing', value: 'pricing' },
    { label: 'Behavioral Issue', value: 'behavior' },
  ];

  const handleSubmit = () => {
    if (!issue || !description) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setTimeout(() => {
        navigation.goBack();
      }, 2500);
    }, 1500);
  };

  if (submitted) {
    return (
      <Layout>
        <View style={styles.successWrapper}>
          <Surface style={styles.successCardPremium} elevation={4}>
            <View style={styles.successIconBox}>
              <CheckCircle2 size={42} color="#059669" />
            </View>
            <Text style={styles.successTitleLarge}>Report Received</Text>
            <Text style={styles.successSubLarge}>
              Our resolution team has been notified. We will review your claim and contact you within 24 hours.
            </Text>
            <View style={styles.timerLine}><View style={styles.timerFill} /></View>
            <Text style={styles.redirectLabel}>Returning to previous screen...</Text>
          </Surface>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header title="Report Concern" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Support Hero */}
          <Surface style={styles.supportHero} elevation={0}>
            <View style={styles.supportHeroHeader}>
              <View style={styles.shieldIconBox}>
                <ShieldAlert size={32} color="#FFF" />
              </View>
              <View>
                <Text style={styles.supportHeroTitle}>Service Connect Guarantee</Text>
                <Text style={styles.supportHeroSub}>Your satisfaction is our priority.</Text>
              </View>
            </View>
            <View style={styles.supportAlertBox}>
              <AlertCircle size={16} color="#DC2626" />
              <Text style={styles.supportAlertText}>All disputes are reviewed by independent moderators.</Text>
            </View>
          </Surface>

          <Surface style={styles.premiumFormCard} elevation={2}>
            <View style={styles.formZone}>
              <View style={styles.zoneHeader}>
                <Sparkles size={16} color="#2563EB" />
                <Text style={styles.zoneTitleText}>Select Primary Issue</Text>
              </View>
              <View style={styles.radioContainer}>
                <RadioGroup
                  options={options}
                  selectedValue={issue}
                  onValueChange={setIssue}
                />
              </View>
            </View>

            <Divider style={styles.formDividerPremium} />

            <View style={styles.formZone}>
              <View style={styles.zoneHeader}>
                <MessageSquare size={16} color="#2563EB" />
                <Text style={styles.zoneTitleText}>Detailed Explanation</Text>
              </View>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Please provide specifics: What went wrong? What was expected?"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={5}
                style={styles.premiumTextInputStyle}
              />
            </View>

            <TouchableOpacity 
              style={[styles.mediaUploadBtn, evidenceUri && styles.mediaUploadActive]} 
              onPress={handlePickEvidence}
              activeOpacity={0.8}
            >
              {evidenceUri ? (
                <>
                  <CheckCircle2 size={24} color="#059669" />
                  <Text style={[styles.mediaBtnText, { color: '#059669', flex: 1 }]}>Evidence Attached</Text>
                  <Text style={styles.reuploadTextInline}>Tap to change</Text>
                </>
              ) : (
                <>
                  <Camera size={20} color="#64748B" />
                  <Text style={styles.mediaBtnText}>Attach Evidence (Photos/Videos)</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.premiumSubmitBtn, (!issue || !description || loading) && styles.btnDisabled]}
              onPress={handleSubmit}
              disabled={!issue || !description || loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <Text style={styles.btnTextHeavy}>Processing...</Text>
              ) : (
                <>
                  <Text style={styles.btnTextHeavy}>Submit Official Report</Text>
                  <ChevronRight size={18} color="#FFF" />
                </>
              )}
            </TouchableOpacity>

            <Text style={styles.disclaimerText}>
              By submitting, you confirm that the information provided is accurate. False reports may result in account restriction.
            </Text>
          </Surface>

        </ScrollView>
      </KeyboardAvoidingView>
    </Layout>
  );
}
