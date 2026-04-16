/**
 * Phone Input Component
 * Custom phone input with country code picker and auto-formatting
 */

import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../constants/Theme';
import { extractPhoneDigits, formatUSPhone } from '../../lib/utils/validation';

export interface PhoneInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (code: string) => void;
  containerStyle?: ViewStyle;
  error?: string;
}

const COUNTRY_CODES = [
  { code: 'US', dial: '+1', label: '🇺🇸 United States' },
  { code: 'CA', dial: '+1', label: '🇨🇦 Canada' },
  { code: 'MX', dial: '+52', label: '🇲🇽 Mexico' },
  { code: 'GB', dial: '+44', label: '🇬🇧 United Kingdom' },
];

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChangeText,
  countryCode = 'US',
  onCountryCodeChange,
  containerStyle,
  error,
  editable = true,
  ...rest
}) => {
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(
    COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0]
  );

  const handlePhoneChange = (text: string) => {
    // Format US numbers
    const formatted = formatUSPhone(text);
    onChangeText(formatted);
  };

  const handleCountrySelect = (country: (typeof COUNTRY_CODES)[0]) => {
    setSelectedCountry(country);
    onCountryCodeChange?.(country.code);
    setShowCountryPicker(false);
    // Clear phone when changing country
    onChangeText('');
  };

  const getPhoneDigits = (): string => {
    return extractPhoneDigits(value);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        {/* Country Code Picker */}
        <TouchableOpacity
          style={styles.countryCodeButton}
          onPress={() => setShowCountryPicker(true)}
          disabled={!editable}
          accessibilityRole="button"
          accessibilityLabel={`Country code ${selectedCountry.dial}`}
          accessibilityHint="Tap to select country"
        >
          <Text style={styles.countryCodeText}>{selectedCountry.dial}</Text>
          <MaterialIcons name="expand-more" size={20} color={Colors.navy} />
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Phone Input */}
        <TextInput
          style={styles.phoneInput}
          placeholder="(555) 000-0000"
          placeholderTextColor={Colors.gray[300]}
          keyboardType="phone-pad"
          value={value}
          onChangeText={handlePhoneChange}
          editable={editable}
          maxLength={14} // Length of formatted phone
          {...rest}
        />
      </View>

      {/* Error Message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Country Code Picker Modal */}
      <Modal
        visible={showCountryPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCountryPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country</Text>
              <TouchableOpacity
                onPress={() => setShowCountryPicker(false)}
                accessibilityRole="button"
                accessibilityLabel="Close country picker"
              >
                <MaterialIcons name="close" size={24} color={Colors.navy} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={COUNTRY_CODES}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.countryOption,
                    item.code === selectedCountry.code && styles.countryOptionSelected,
                  ]}
                  onPress={() => handleCountrySelect(item)}
                >
                  <Text style={styles.countryOptionText}>{item.label}</Text>
                  {item.code === selectedCountry.code && (
                    <MaterialIcons name="check" size={24} color={Colors.orange} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.gray[300],
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.white,
    ...Shadows.sm,
  },
  inputWrapperError: {
    borderColor: Colors.error,
    backgroundColor: Colors.error + '10',
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  countryCodeText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.navy,
    marginRight: Spacing.xs,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.gray[200],
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.navy,
    fontWeight: '500',
  },
  errorText: {
    color: Colors.error,
    fontSize: Typography.fontSize.sm,
    marginTop: Spacing.sm,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray[100],
  },
  modalTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '600',
    color: Colors.navy,
  },
  countryOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray[100],
  },
  countryOptionSelected: {
    backgroundColor: Colors.background,
  },
  countryOptionText: {
    fontSize: Typography.fontSize.base,
    color: Colors.navy,
    fontWeight: '500',
  },
});

export default PhoneInput;
