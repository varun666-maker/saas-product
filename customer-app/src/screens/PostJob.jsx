import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Image, Animated, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Switch, Button, Surface, Modal, Portal, Divider, ActivityIndicator } from 'react-native-paper';
import { TextInput } from 'react-native';
import { Upload, AlertTriangle, Clock, IndianRupee, Lightbulb, ArrowRight, X, CheckCircle2, Sparkles, Cpu, ShieldCheck, MapPin, Timer, ChevronRight, Info, Navigation, User } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useSelector } from 'react-redux';
import Header from '../components/Header';
import Layout from '../components/Layout';
import { SERVICE_CATEGORIES, PRICE_GUIDANCE } from '../data/mockData';
import styles from './PostJob.styles';
import api from '../services/api';

const { width } = Dimensions.get('window');

export default function PostJob({ route }) {
  const navigation = useNavigation();
  const categoryIdFromRoute = route?.params?.categoryId;
  const [category, setCategory] = useState(categoryIdFromRoute || null);
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState(false);
  const [preferredTime, setPreferredTime] = useState('ASAP');
  const [isEstimating, setIsEstimating] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [showEstimation, setShowEstimation] = useState(false);
  const [mediaList, setMediaList] = useState([]);

  const user = useSelector(state => state.user?.user || {});
  const [address, setAddress] = useState(user?.location || 'Mysore, Karnataka');
  const [coords, setCoords] = useState(
    (user?.location || '').toLowerCase().includes('mysore')
      ? { lat: 12.2958, lng: 76.6394 }
      : { lat: 19.0760, lng: 72.8777 }
  );
  const [estimate, setEstimate] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [tempAddress, setTempAddress] = useState(address);
  const [isDetecting, setIsDetecting] = useState(false);

  const handleOpenLocationModal = () => {
    setTempAddress(address);
    setShowLocationModal(true);
  };

  const handleAutoDetectLocation = async () => {
    try {
      setIsDetecting(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        setIsDetecting(false);
        return;
      }
      let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      let reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      let finalAddress = '';
      if (reverseGeocode && reverseGeocode.length > 0) {
        const addr = reverseGeocode[0];
        finalAddress = [
          addr.name, addr.streetNumber, addr.street,
          addr.subregion, addr.district, addr.city,
          addr.region, addr.postalCode, addr.country,
        ].filter(Boolean).join(', ');
      }
      if (!finalAddress || finalAddress.split(',').length < 3) {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${loc.coords.latitude}&lon=${loc.coords.longitude}&addressdetails=1`
          );
          const data = await response.json();
          if (data && data.display_name) finalAddress = data.display_name;
        } catch (e) {}
      }
      setTempAddress(finalAddress || `Lat: ${loc.coords.latitude.toFixed(6)}, Lon: ${loc.coords.longitude.toFixed(6)}`);
    } catch (error) {
      alert('Could not detect location. Please enter manually.');
    } finally {
      setIsDetecting(false);
    }
  };

  const handleUseProfileAddress = () => {
    if (user?.location) {
      setTempAddress(user.location);
    } else {
      alert('No profile location found. Setup your location in Profile.');
    }
  };

  const handleConfirmLocation = async () => {
    setAddress(tempAddress);
    setShowLocationModal(false);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(tempAddress)}`
      );
      const results = await res.json();
      if (Array.isArray(results) && results[0]?.lat && results[0]?.lon) {
        setCoords({ lat: parseFloat(results[0].lat), lng: parseFloat(results[0].lon) });
      }
    } catch (e) {}
  };

  React.useEffect(() => {
    if (categoryIdFromRoute) {
      setCategory(categoryIdFromRoute);
    }
  }, [categoryIdFromRoute]);

  const handleSubmit = async () => {
    if (!category || !description) return;
    setIsEstimating(true);
    try {
      const res = await api.post('/jobs/estimate', {
        categoryName: selectedCategory?.name || 'General',
        description,
        urgency,
        address,
      });
      const data = res.data || res;
      if (data?.success && data.estimate) {
        setEstimate(data.estimate);
      }
      setShowEstimation(true);
    } catch (error) {
      console.warn('[PostJob] AI estimate fallback:', error?.message);
      setShowEstimation(true);
    } finally {
      setIsEstimating(false);
    }
  };

  const handlePostJob = async () => {
    if (!category || !description) return;
    setIsPosting(true);
    try {
      const payload = {
        categoryId: category,
        categoryName: selectedCategory?.name || 'General',
        description,
        price: estimate?.estimatedTotal || 750,
        estimatedDuration: estimate?.duration || '60 - 90 Minutes',
        workerEstimatedEarning: estimate?.workerEstimatedEarning || 675,
        address: address,
        urgency,
        preferredTime,
        media: mediaList.map(m => m.uploadData || m.uri),
        lat: coords.lat,
        lng: coords.lng
      };
      
      const response = await api.post('/jobs', payload);
      const data = response.data || response;
      const success = response.success || response.data?.success;
      if (success && data.job) {
        setShowEstimation(false);
        navigation.navigate('WorkerMatching', { jobId: data.job.id, categoryName: selectedCategory?.name });
      } else {
        alert(data.message || 'Failed to post job request');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      alert(error.response?.data?.message || 'Error posting job request to server.');
    } finally {
      setIsPosting(false);
    }
  };

  const handleRemoveMedia = (index) => {
    setMediaList(prev => prev.filter((_, i) => i !== index));
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access library is required.');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      quality: 0.6,
      base64: true,
    });
    if (!result.canceled && result.assets) {
      const selected = result.assets.map(asset => {
        const isVideo = asset.type === 'video' || asset.uri.endsWith('.mp4') || asset.uri.endsWith('.mov');
        const uploadData = !isVideo && asset.base64
          ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
          : asset.uri;
        return {
          uri: asset.uri,
          uploadData,
          type: asset.type || (isVideo ? 'video' : 'image'),
        };
      });
      setMediaList(prev => [...prev, ...selected].slice(0, 5));
    }
  };

  const selectedCategory = SERVICE_CATEGORIES.find(c => c.id === category);

  return (
    <Layout>
      <Header title="Request Care" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Step Indicator */}
          <View style={styles.stepGroup}>
            <Text style={styles.stepTitle}>Customize Your Request</Text>
            <Text style={styles.stepSub}>Refine the details for better matching</Text>
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={styles.labelLuxury}>CORE SERVICE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
              {SERVICE_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[styles.categoryChipLuxury, category === cat.id && styles.categoryChipActive]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.categoryTextLuxury, category === cat.id && styles.categoryTextActive]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* High-Fidelity Capture Card */}
          <Surface style={styles.luxuryInputCard} elevation={2}>
            <View style={styles.inputHeaderRow}>
              <Text style={styles.labelLuxury}>DESCRIPTION</Text>
              <View style={styles.aiHelperBadge}>
                <Sparkles size={10} color="#7C3AED" />
                <Text style={styles.aiHelperText}>AI ASSIST ACTIVE</Text>
              </View>
            </View>

            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the issue in detail..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              style={styles.textAreaLuxury}
            />

            <View style={styles.mediaContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mediaHorizontalScroll}>
                {mediaList.map((item, index) => (
                  <View key={index} style={styles.mediaThumbnailBox}>
                    <Image source={{ uri: item.uri }} style={styles.mediaThumbnailImage} />
                    <TouchableOpacity style={styles.mediaDeleteBtn} onPress={() => handleRemoveMedia(index)}>
                      <X size={10} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                ))}
                {mediaList.length < 5 && (
                  <TouchableOpacity style={styles.mediaAddBtn} onPress={handlePickImage}>
                    <Upload size={18} color="#64748B" />
                    <Text style={styles.mediaAddText}>Add Media</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>
          </Surface>

          {/* Urgency & Time Section - Premium Bento Style */}
          <View style={styles.bentoSection}>
            <TouchableOpacity
              style={[styles.urgencyBento, urgency && styles.urgencyBentoActive]}
              onPress={() => {
                const nextUrgency = !urgency;
                setUrgency(nextUrgency);
                setPreferredTime(nextUrgency ? 'Urgent' : 'ASAP');
              }}
              activeOpacity={0.8}
            >
              <View style={[styles.urgencyIconCircle, urgency && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Zap size={22} color={urgency ? '#FFF' : '#EF4444'} fill={urgency ? '#FFF' : 'none'} />
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={[styles.urgencyTitle, urgency && { color: '#FFF' }]}>Urgent</Text>
                <Text style={[styles.urgencyDesc, urgency && { color: 'rgba(255,255,255,0.7)' }]}>Response &lt; 30m</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.timeBento}>
              <View style={styles.timeBentoHeader}>
                <Timer size={16} color="#64748B" />
                <Text style={styles.timeBentoTitle}>SCHEDULE</Text>
              </View>
              <View style={styles.timeOptionsContainer}>
                {['Urgent', 'ASAP', 'Today', 'Tomorrow'].map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.timeBentoChip, preferredTime === t && styles.timeBentoChipActive]}
                    onPress={() => {
                      setPreferredTime(t);
                      setUrgency(t === 'Urgent');
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.timeBentoText, preferredTime === t && styles.timeBentoTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Location Selection */}
          <TouchableOpacity style={styles.luxuryLocationCard} onPress={handleOpenLocationModal} activeOpacity={0.8}>
            <View style={styles.locIconLuxury}><MapPin size={22} color="#2563EB" /></View>
            <View style={styles.locInfoLuxury}>
              <Text style={styles.locTitleLuxury}>Deliver To</Text>
              <Text style={styles.locSubLuxury} numberOfLines={1}>{address}</Text>
            </View>
            <ChevronRight size={18} color="#CBD5E1" />
          </TouchableOpacity>

          {/* Bottom Action Area */}
          <View style={styles.actionContainer}>
            <View style={styles.securitySeal}>
              <ShieldCheck size={14} color="#059669" />
              <Text style={styles.securityText}>Verified Platform Specialists Only</Text>
            </View>

            <TouchableOpacity
              style={[styles.premiumFindBtn, (!category || !description) && styles.premiumBtnDisabled]}
              onPress={handleSubmit}
              disabled={!category || !description || isEstimating}
              activeOpacity={0.9}
            >
              {isEstimating ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Text style={styles.premiumFindBtnText}>Find Professionals</Text>
                  <View style={styles.arrowIconCircle}>
                    <ArrowRight size={18} color="#0F172A" />
                  </View>
                </>
              )}
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* AI Estimation Overlay */}
      {showEstimation && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 1000, elevation: 100 }]}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: 60, paddingBottom: 60 }}
            showsVerticalScrollIndicator={false}
          >
            <Surface style={styles.modalCard} elevation={8}>
              <View style={styles.modalGlow} />
              <View style={styles.aiBadgeLuxury}>
                <Cpu size={14} color="#FFF" />
                <Text style={styles.aiBadgeTextLuxury}>AI MARKET ANALYSIS</Text>
              </View>

              <Text style={styles.modalHeaderTitleLuxury}>AI Work & Price Analysis</Text>
              <Text style={styles.modalHeaderSubtitle}>
                {estimate?.source === 'gemini' ? 'Powered by Gemini AI' : 'Market rate estimate'} for {selectedCategory?.name}
              </Text>

              {/* Price Spectrum */}
              <View style={styles.spectrumContainer}>
                <View style={styles.spectrumItem}>
                  <Text style={styles.spectrumLabel}>LOW</Text>
                  <Text style={styles.spectrumPrice}>{estimate?.lowRange || '₹350-500'}</Text>
                </View>
                <View style={styles.spectrumSeparator} />
                <View style={[styles.spectrumItem, styles.spectrumItemActive]}>
                  <Text style={[styles.spectrumLabel, { color: '#0F172A' }]}>FAIR</Text>
                  <Text style={[styles.spectrumPrice, { color: '#0F172A' }]}>{estimate?.mediumRange || '₹600-900'}</Text>
                </View>
                <View style={styles.spectrumSeparator} />
                <View style={styles.spectrumItem}>
                  <Text style={styles.spectrumLabel}>HIGH</Text>
                  <Text style={styles.spectrumPrice}>{estimate?.highRange || '₹1k-1.5k'}</Text>
                </View>
              </View>

              <View style={styles.estimationHero}>
                <Text style={styles.estLabelLuxury}>ESTIMATED FAIR AVERAGE</Text>
                <Text style={styles.estValueLuxury}>₹{estimate?.estimatedTotal || 750}</Text>
                <View style={styles.accuracyTag}>
                  <Sparkles size={12} color="#7C3AED" />
                  <Text style={styles.accuracyText}>{estimate?.certainty || 92}% Price Certainty</Text>
                </View>
              </View>

              {/* Job Details Derived from AI */}
              <View style={styles.detailListLuxury}>
                <View style={styles.detailItemLuxury}>
                  <View style={[styles.detailIconBox, { backgroundColor: '#F0F9FF' }]}><Info size={16} color="#0369A1" /></View>
                  <View style={styles.detailTextContent}>
                    <Text style={styles.detailLabelLuxury}>AI Complexity Note</Text>
                    <Text style={styles.detailValueLuxury}>{estimate?.complexityNote || 'Standard maintenance detected'}</Text>
                  </View>
                </View>
                <View style={styles.detailItemLuxury}>
                  <View style={styles.detailIconBox}><Clock size={16} color="#64748B" /></View>
                  <View style={styles.detailTextContent}>
                    <Text style={styles.detailLabelLuxury}>Est. Duration</Text>
                    <Text style={styles.detailValueLuxury}>{estimate?.duration || '60 - 90 Minutes'}</Text>
                  </View>
                </View>
                {Array.isArray(estimate?.recommendedTools) && estimate.recommendedTools.length > 0 && (
                  <View style={styles.detailItemLuxury}>
                    <View style={[styles.detailIconBox, { backgroundColor: '#ECFDF5' }]}><ShieldCheck size={16} color="#059669" /></View>
                    <View style={styles.detailTextContent}>
                      <Text style={styles.detailLabelLuxury}>Pro Brings / Required</Text>
                      <Text style={styles.detailValueLuxury}>{estimate.recommendedTools.join(', ')}</Text>
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.modalActionsLuxury}>
                <TouchableOpacity style={styles.modalSecondaryBtn} onPress={() => setShowEstimation(false)} disabled={isPosting}>
                  <Text style={styles.modalSecondaryText}>Adjust</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalPrimaryBtn} onPress={handlePostJob} disabled={isPosting}>
                  {isPosting ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <>
                      <Text style={styles.modalPrimaryText}>Match Now</Text>
                      <ArrowRight size={18} color="#FFF" />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </Surface>
          </ScrollView>
        </View>
      )}
      {/* Location Modal */}
      <Portal>
        <Modal
          visible={showLocationModal}
          onDismiss={() => setShowLocationModal(false)}
          contentContainerStyle={styles.locationModalContainer}
        >
          <View style={styles.locationModalCard}>
            <Text style={styles.locationModalTitle}>Delivery Location</Text>
            <Text style={styles.locationModalSub}>Choose where the professional should deliver services</Text>
            
            <TextInput
              value={tempAddress}
              onChangeText={setTempAddress}
              placeholder="Enter address manually..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
              style={styles.locModalInput}
            />

            <View style={styles.locActionButtonsRow}>
              <TouchableOpacity
                style={[styles.locActionBtn, isDetecting && styles.locActionBtnActive]}
                onPress={handleAutoDetectLocation}
                disabled={isDetecting}
                activeOpacity={0.7}
              >
                <Navigation size={14} color={isDetecting ? '#2563EB' : '#475569'} />
                <Text style={[styles.locActionBtnText, isDetecting && styles.locActionBtnTextActive]}>
                  {isDetecting ? 'Detecting...' : 'GPS Detect'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.locActionBtn}
                onPress={handleUseProfileAddress}
                activeOpacity={0.7}
              >
                <User size={14} color="#475569" />
                <Text style={styles.locActionBtnText}>Use Profile</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.locationModalButtons}>
              <TouchableOpacity style={styles.locModalBackBtn} onPress={() => setShowLocationModal(false)}>
                <Text style={styles.locModalBackBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.locModalConfirmBtn}
                onPress={handleConfirmLocation}
                disabled={!tempAddress}
              >
                <Text style={styles.locModalConfirmBtnText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </Portal>

    </Layout>
  );
}

const Plus = ({ size, color, style }) => (
  <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
    <View style={{ width: 2, height: size, backgroundColor: color, position: 'absolute' }} />
    <View style={{ width: size, height: 2, backgroundColor: color, position: 'absolute' }} />
  </View>
);

const Zap = ({ size, color, fill, style }) => (
  <Svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <Polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </Svg>
);

import Svg, { Polygon } from 'react-native-svg';
