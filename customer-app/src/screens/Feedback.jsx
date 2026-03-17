import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, TextInput, Surface } from 'react-native-paper';
import { CheckCircle2, User, Camera, Star, ArrowLeft } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import Layout from '../components/Layout';
import StarRating from '../components/StarRating';
import { MOCK_JOBS } from '../data/mockData';

export default function Feedback({ route }) {
  const navigation = useNavigation();
  const [selectedJob, setSelectedJob] = useState(route?.params?.job || null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [photoAdded, setPhotoAdded] = useState(false);

  const completedJobs = MOCK_JOBS.filter(j => j.status === 'completed' && j.worker);

  const handlePickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setPhotoAdded(true);
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    }, 2000);
  };

  if (submitted) {
    return (
      <Layout>
        <View style={styles.successContainer}>
          <View style={styles.successIconBox}>
            <CheckCircle2 size={40} color="#10B981" />
          </View>
          <Text style={styles.successTitle}>Thank You!</Text>
          <Text style={styles.successSubtitle}>
            Your feedback helps out {selectedJob?.worker?.name} and builds trust in the community.
          </Text>
          <Text style={styles.redirectText}>Redirecting to home...</Text>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <Header 
        title={selectedJob ? `Review ${selectedJob.worker?.name}` : "Rate Your Experience"} 
        leftAction={selectedJob ? (
          <TouchableOpacity 
            onPress={() => { setSelectedJob(null); setRating(0); setComment(''); }}
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 20,
              backgroundColor: '#F3F4F6',
            }}
          >
            <ArrowLeft size={26} color="#111827" />
          </TouchableOpacity>
        ) : null}
        showBack={!selectedJob}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!selectedJob ? (
          <>
            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>Recent Services</Text>
              <Text style={styles.listSubtitle}>Select a past worker to leave a review</Text>
            </View>
            <View style={styles.workerList}>
              {completedJobs.map(job => (
                <TouchableOpacity 
                  key={job.id} 
                  style={styles.workerCard}
                  onPress={() => setSelectedJob(job)}
                  activeOpacity={0.7}
                >
                  <View style={styles.workerAvatar}>
                    <User size={24} color="#1D4ED8" />
                  </View>
                  <View style={styles.workerInfo}>
                    <Text style={styles.workerName}>{job.worker?.name}</Text>
                    <Text style={styles.workerService}>{job.category} · {job.date}</Text>
                  </View>
                  <View style={styles.reviewAction}>
                    <Star size={16} color="#F59E0B" />
                    <Text style={styles.reviewActionText}>Review</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={styles.headerBox}>
              <View style={styles.avatarBox}>
                <User size={32} color="#1D4ED8" />
              </View>
              <Text style={styles.headerTitle}>How was {selectedJob.worker?.name}?</Text>
              <Text style={styles.headerSubtitle}>{selectedJob.category} Service</Text>
            </View>

            <View style={styles.ratingBox}>
              <StarRating rating={rating} setRating={setRating} size="lg" />
              {rating > 0 && (
                <Text style={styles.ratingFeedback}>
                  {rating <= 2 ? "We'll improve!" : rating <= 4 ? "Good experience!" : "Excellent!"}
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Write a review (optional)</Text>
              <TextInput
                value={comment}
                onChangeText={setComment}
                placeholder="Tell us about your experience..."
                mode="outlined"
                multiline
                numberOfLines={4}
                outlineColor="#E5E7EB"
                activeOutlineColor="#1D4ED8"
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Upload photo or clip (optional)</Text>
              <TouchableOpacity 
                style={[styles.uploadBox, photoAdded && styles.uploadBoxActive]} 
                activeOpacity={0.7}
                onPress={handlePickImage}
              >
                {photoAdded ? (
                  <>
                    <CheckCircle2 size={20} color="#1D4ED8" />
                    <Text style={[styles.uploadText, { color: '#1D4ED8', fontWeight: '500' }]}>Photo attached</Text>
                  </>
                ) : (
                  <>
                    <Camera size={20} color="#9CA3AF" />
                    <Text style={styles.uploadText}>Add photo/video</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.noticeBox}>
              <Star size={16} color="#F59E0B" fill="#F59E0B" />
              <Text style={styles.noticeText}>Verified feedback improves worker reputation.</Text>
            </View>

            <TouchableOpacity 
              style={[styles.submitBtn, rating > 0 ? styles.submitBtnActive : styles.submitBtnInactive]}
              disabled={!rating}
              onPress={handleSubmit}
            >
              <Text style={[styles.submitBtnText, rating > 0 ? styles.submitBtnTextActive : styles.submitBtnTextInactive]}>
                Submit Feedback
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successIconBox: {
    width: 80,
    height: 80,
    backgroundColor: '#ECFDF5',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  successSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  redirectText: {
    fontSize: 12,
    color: '#1D4ED8',
    fontWeight: '500',
    marginTop: 16,
  },
  scrollContent: {
    padding: 16,
    gap: 24,
    paddingBottom: 40,
  },
  listHeader: {
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  listSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  workerList: {
    gap: 12,
  },
  workerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 18,
    borderRadius: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 4,
  },
  workerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workerInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  workerService: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  reviewAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  reviewActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#BE123C',
  },
  headerBox: {
    alignItems: 'center',
  },
  avatarBox: {
    width: 64,
    height: 64,
    backgroundColor: '#EFF6FF',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  ratingBox: {
    alignItems: 'center',
    gap: 12,
  },
  ratingFeedback: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1D4ED8',
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    backgroundColor: '#F9FAFB',
  },
  uploadBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 64,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E5E7EB',
    borderRadius: 12,
  },
  uploadBoxActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#93C5FD',
    borderStyle: 'solid',
  },
  uploadText: {
    fontSize: 12,
    color: '#6B7280',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    gap: 8,
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#B45309',
    flex: 1,
  },
  submitBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  submitBtnActive: {
    backgroundColor: '#1D4ED8',
  },
  submitBtnInactive: {
    backgroundColor: '#E5E7EB',
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitBtnTextActive: {
    color: '#FFF',
  },
  submitBtnTextInactive: {
    color: '#9CA3AF',
  },
});
