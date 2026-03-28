import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Surface, Divider, TextInput } from 'react-native-paper';
import { AlertCircle, Send, ShieldAlert, ChevronRight, MessageSquare, Camera, Sparkles, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import RadioGroup from '../components/RadioGroup';

export default function Dispute() {
  const navigation = useNavigation();
  const [issue, setIssue] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Support Hero */}
          <Surface style={styles.supportHero} elevation={0}>
            <View style={styles.supportHeroHeader}>
              <View style={styles.shieldIconBox}>
                <ShieldAlert size={32} color="#FFF" />
              </View>
              <View>
                <Text style={styles.supportHeroTitle}>SafeHome Guarantee</Text>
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
                <Sparkles size={16} color="#1D4ED8" />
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
                <MessageSquare size={16} color="#1D4ED8" />
                <Text style={styles.zoneTitleText}>Detailed Explanation</Text>
              </View>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Please provide specifics: What went wrong? What was expected?"
                mode="flat"
                multiline
                numberOfLines={5}
                style={styles.premiumTextInputStyle}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
            </View>

            <TouchableOpacity style={styles.mediaUploadBtn} activeOpacity={0.7}>
              <Camera size={20} color="#64748B" />
              <Text style={styles.mediaBtnText}>Attach Evidence (Photos/Videos)</Text>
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

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    gap: 20,
    paddingBottom: 100,
  },
  supportHero: {
    backgroundColor: '#1E293B',
    borderRadius: 28,
    padding: 24,
    gap: 20,
    marginBottom: 10,
  },
  supportHeroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  shieldIconBox: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EF4444',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  supportHeroTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
  },
  supportHeroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
  },
  supportAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  supportAlertText: {
    fontSize: 11,
    color: '#EF4444',
    fontWeight: '700',
    flex: 1,
  },
  premiumFormCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  formZone: {
    gap: 16,
  },
  zoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  zoneTitleText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  radioContainer: {
    marginLeft: 4,
  },
  formDividerPremium: {
    marginVertical: 24,
    backgroundColor: '#F1F5F9',
  },
  premiumTextInputStyle: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#334155',
  },
  mediaUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 60,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E2E8F0',
    marginTop: 24,
  },
  mediaBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  premiumSubmitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E1B4B',
    height: 56,
    borderRadius: 18,
    gap: 10,
    marginTop: 28,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  btnDisabled: {
    backgroundColor: '#E2E8F0',
    shadowOpacity: 0,
    elevation: 0,
  },
  btnTextHeavy: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  disclaimerText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 24,
    lineHeight: 18,
    fontWeight: '500',
    paddingHorizontal: 10,
  },
  successWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successCardPremium: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 36,
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  successIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  successTitleLarge: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
  },
  successSubLarge: {
    textAlign: 'center',
    fontSize: 15,
    color: '#64748B',
    lineHeight: 22,
    fontWeight: '500',
    marginBottom: 10,
  },
  timerLine: {
    width: '100%',
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    overflow: 'hidden',
  },
  timerFill: {
    width: '40%',
    height: '100%',
    backgroundColor: '#1D4ED8',
  },
  redirectLabel: {
    fontSize: 11,
    color: '#1D4ED8',
    fontWeight: '800',
    textTransform: 'uppercase',
    marginTop: 10,
  },
});
