import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';

export default function StarRating({ rating, setRating, size = 'md' }) {
  const starSize = size === 'lg' ? 36 : 24;

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity
          key={star}
          onPress={() => setRating(star)}
          activeOpacity={0.8}
          hitSlop={{ top: 10, bottom: 10, left: 5, right: 5 }}
        >
          <Star
            size={starSize}
            color={star <= rating ? '#FBBF24' : '#E5E7EB'}
            fill={star <= rating ? '#FBBF24' : 'transparent'}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
  },
});
