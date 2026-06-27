import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, Animated, View, Platform } from 'react-native';
import { Text } from 'react-native-paper';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  // legacy 'type' prop support
  type,
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon: Icon,
  iconPosition = 'right',
}) {
  // support old 'type' prop mapped to new 'variant'
  const resolvedVariant = type === 'outline' ? 'secondary' : type === 'secondary' ? 'primary' : (type || variant);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 30,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const getContainerStyle = () => {
    if (disabled) {
      return { backgroundColor: '#E2E8F0', borderWidth: 0, opacity: 0.6 };
    }
    switch (resolvedVariant) {
      case 'primary':
        return {
          backgroundColor: '#2563EB',
          ...Platform.select({
            ios: { shadowColor: '#2563EB', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12 },
            android: { elevation: 6 },
          }),
        };
      case 'secondary':
        return { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#2563EB' };
      case 'ghost':
        return { backgroundColor: 'transparent', borderWidth: 0 };
      case 'danger':
        return {
          backgroundColor: '#EF4444',
          ...Platform.select({
            ios: { shadowColor: '#EF4444', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12 },
            android: { elevation: 4 },
          }),
        };
      default:
        return { backgroundColor: '#2563EB' };
    }
  };

  const getTextColor = () => {
    if (disabled) return '#94A3B8';
    switch (resolvedVariant) {
      case 'secondary': return '#2563EB';
      case 'ghost': return '#2563EB';
      default: return '#FFFFFF';
    }
  };

  const textColor = getTextColor();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={1}
        style={[styles.button, getContainerStyle(), style]}
      >
        {loading ? (
          <ActivityIndicator color={textColor} size="small" />
        ) : (
          <View style={styles.innerRow}>
            {Icon && iconPosition === 'left' && (
              <Icon size={18} color={textColor} style={{ marginRight: 8 }} />
            )}
            <Text style={[styles.text, { color: textColor }, textStyle]}>
              {title}
            </Text>
            {Icon && iconPosition === 'right' && (
              <Icon size={18} color={textColor} style={{ marginLeft: 8 }} />
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
