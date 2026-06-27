import React, { useState, forwardRef } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Platform } from 'react-native';
import { Text } from 'react-native-paper';

const InputField = forwardRef(({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  error = null,
  prefixIcon: PrefixIcon = null,
  suffixIcon: SuffixIcon = null,
  onSuffixPress,
  secureTextEntry = false,
  editable = true,
  style,
  ...props
}, ref) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        collapsable={false}
        style={[
          styles.inputWrapper,
          focused && styles.inputWrapperFocused,
          !!error && styles.inputWrapperError,
          !editable && styles.inputWrapperDisabled,
        ]}
      >
        {PrefixIcon && (
          <View style={styles.prefixIcon}>
            <PrefixIcon size={18} color={focused ? '#2563EB' : '#94A3B8'} />
          </View>
        )}
        <TextInput
          ref={ref}
          {...props}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          secureTextEntry={secureTextEntry}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            PrefixIcon && styles.inputWithPrefix,
            SuffixIcon && styles.inputWithSuffix,
            multiline && styles.multilineInput,
            { color: '#0F172A' },
          ]}
        />
        {SuffixIcon && (
          <TouchableOpacity
            style={styles.suffixIcon}
            onPress={onSuffixPress}
            disabled={!onSuffixPress}
          >
            <SuffixIcon size={18} color={focused ? '#2563EB' : '#94A3B8'} />
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
});

export default InputField;

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
    letterSpacing: 0.1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    minHeight: 56,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0,
        shadowRadius: 0,
      },
    }),
  },
  inputWrapperFocused: {
    borderColor: '#2563EB',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  inputWrapperError: {
    borderColor: '#EF4444',
    backgroundColor: '#FFF5F5',
  },
  inputWrapperDisabled: {
    opacity: 0.5,
  },
  prefixIcon: {
    marginRight: 10,
  },
  suffixIcon: {
    marginLeft: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: Platform.OS === 'ios' ? 16 : 14,
    outlineStyle: 'none',
  },
  inputWithPrefix: {
    paddingLeft: 4,
  },
  inputWithSuffix: {
    paddingRight: 4,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
    marginLeft: 4,
  },
});
