import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

export default function RadioGroup({ label, options, selectedValue, onValueChange }) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.group}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.option,
              selectedValue === option.value && styles.optionSelected
            ]}
            onPress={() => onValueChange(option.value)}
            activeOpacity={0.7}
          >
            <View style={[
              styles.radio,
              selectedValue === option.value && styles.radioSelected
            ]}>
              {selectedValue === option.value && <View style={styles.radioInner} />}
            </View>
            <Text style={[
              styles.text,
              selectedValue === option.value && styles.textSelected
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  group: {
    gap: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 12,
  },
  optionSelected: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FEE2E2',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#EF4444',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
  },
  text: {
    fontSize: 15,
    color: '#4B5563',
  },
  textSelected: {
    color: '#EF4444',
    fontWeight: '600',
  },
});
