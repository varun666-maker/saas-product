import React from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';

export default function Button({ title, onPress, type = 'primary', disabled = false, loading = false, style, textStyle, icon: Icon }) {
  const getBackgroundColor = () => {
    if (disabled) return '#F3F4F6';
    if (type === 'primary') return '#1D4ED8';
    if (type === 'secondary') return '#059669';
    if (type === 'danger') return '#EF4444';
    if (type === 'outline') return 'transparent';
    return '#1D4ED8';
  };

  const getTextColor = () => {
    if (disabled) return '#9CA3AF';
    if (type === 'outline') return '#1D4ED8';
    return '#FFFFFF';
  };

  const getBorderColor = () => {
    if (disabled) return '#E5E7EB';
    if (type === 'outline') return '#1D4ED8';
    return 'transparent';
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        { 
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: type === 'outline' ? 1.5 : 0
        },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {Icon && <Icon size={18} color={getTextColor()} style={{ marginRight: 8 }} />}
          <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
});
