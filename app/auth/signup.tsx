/**
 * Multi-Step Signup Screen
 * Step 1: Personal Info (Name, DOB, Gender)
 * Step 2: Address with Google Places autocomplete
 */

import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeIn, SlideInLeft } from 'react-native-reanimated';
import { PrimaryButton } from '../../components/auth/PrimaryButton';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../constants/Theme';
import { useAuth } from '../../lib/hooks/useAuth';
import {
    calculateAge,
    formatDateAPI,
    GENDER_OPTIONS,
    isValidName,
    US_STATES,
} from '../../lib/utils/validation';

interface PersonalFormData {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
}

interface AddressFormData {
  street: string;
  city: string;
  state: string;
  zip_code: string;
}

export default function SignupScreen() {
  const router = useRouter();
  const { signup, state } = useAuth();
  const params = useLocalSearchParams();
  const phoneNumber = params.phone as string;

  // Form state
  const [step, setStep] = useState<1 | 2>(1);
  const [personalData, setPersonalData] = useState<PersonalFormData>({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
  });
  const [addressData, setAddressData] = useState<AddressFormData>({
    street: '',
    city: '',
    state: '',
    zip_code: '',
  });

  // UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState<any[]>([]);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);

  // Step 1 Validation
  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isValidName(personalData.first_name)) {
      newErrors.first_name = 'Please enter a valid first name';
    }
    if (!isValidName(personalData.last_name)) {
      newErrors.last_name = 'Please enter a valid last name';
    }
    if (!personalData.date_of_birth) {
      newErrors.date_of_birth = 'Please select your date of birth';
    } else if (calculateAge(personalData.date_of_birth) < 18) {
      newErrors.date_of_birth = 'You must be at least 18 years old';
    }
    if (!personalData.gender) {
      newErrors.gender = 'Please select your gender';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 2 Validation
  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!addressData.street || addressData.street.trim().length < 3) {
      newErrors.street = 'Please enter a valid street address';
    }
    if (!addressData.city || addressData.city.trim().length < 2) {
      newErrors.city = 'Please enter a city';
    }
    if (!addressData.state) {
      newErrors.state = 'Please select a state';
    }
    if (!/^\d{5}(-\d{4})?$/.test(addressData.zip_code)) {
      newErrors.zip_code = 'Please enter a valid ZIP code';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddressChange = (text: string, field: keyof AddressFormData) => {
    const newData = { ...addressData, [field]: text };
    setAddressData(newData);
    setErrors({ ...errors, [field]: '' });

    // Mock address suggestions (replace with real Google Places API)
    if (field === 'street' && text.length > 2) {
      const mockSuggestions = [
        { street: text, city: 'New York', state: 'NY', zip_code: '10001' },
        { street: text + ' Apt 2', city: 'New York', state: 'NY', zip_code: '10001' },
      ];
      setAddressSuggestions(mockSuggestions);
      setShowAddressSuggestions(true);
    } else {
      setShowAddressSuggestions(false);
    }
  };

  const handleSelectAddressSuggestion = (suggestion: any) => {
    setAddressData({
      street: suggestion.street,
      city: suggestion.city,
      state: suggestion.state,
      zip_code: suggestion.zip_code,
    });
    setShowAddressSuggestions(false);
  };

  const handleNextStep = async () => {
    if (!validateStep1()) {
      return;
    }
    setStep(2);
  };

  const handleSubmitSignup = async () => {
    if (!validateStep2()) {
      return;
    }

    try {
      await signup({
        phone: phoneNumber,
        ...personalData,
        ...addressData,
      });

      Alert.alert('Success', 'Account created successfully!');
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create account');
    }
  };

  const formatDisplayDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View style={styles.header} entering={FadeIn.duration(400)}>
            <TouchableOpacity
              onPress={() => (step === 1 ? router.back() : setStep(1))}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <MaterialIcons name="arrow-back" size={24} color={Colors.navy} />
            </TouchableOpacity>

            <Text style={styles.title}>Create Your Account</Text>
            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: step === 1 ? '50%' : '100%' },
                ]}
              />
            </View>
            <Text style={styles.stepIndicator}>
              Step {step} of 2
            </Text>
          </Animated.View>

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <Animated.View entering={SlideInLeft.duration(400)}>
              <Text style={styles.sectionTitle}>Personal Information</Text>

              {/* First Name */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.first_name && styles.inputError,
                  ]}
                  placeholder="John"
                  value={personalData.first_name}
                  onChangeText={(text) => {
                    setPersonalData({ ...personalData, first_name: text });
                    setErrors({ ...errors, first_name: '' });
                  }}
                  editable={!state.isLoading}
                />
                {errors.first_name && (
                  <Text style={styles.errorText}>{errors.first_name}</Text>
                )}
              </View>

              {/* Last Name */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Last Name *</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.last_name && styles.inputError,
                  ]}
                  placeholder="Doe"
                  value={personalData.last_name}
                  onChangeText={(text) => {
                    setPersonalData({ ...personalData, last_name: text });
                    setErrors({ ...errors, last_name: '' });
                  }}
                  editable={!state.isLoading}
                />
                {errors.last_name && (
                  <Text style={styles.errorText}>{errors.last_name}</Text>
                )}
              </View>

              {/* Date of Birth */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Date of Birth *</Text>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.datePickerButton,
                    errors.date_of_birth && styles.inputError,
                  ]}
                  onPress={() => setShowDatePicker(true)}
                  disabled={state.isLoading}
                >
                  <Text
                    style={[
                      styles.datePickerText,
                      personalData.date_of_birth &&
                        { color: Colors.navy },
                    ]}
                  >
                    {personalData.date_of_birth
                      ? formatDisplayDate(personalData.date_of_birth)
                      : 'Select date'}
                  </Text>
                  <MaterialIcons
                    name="calendar-today"
                    size={20}
                    color={Colors.orange}
                  />
                </TouchableOpacity>
                {errors.date_of_birth && (
                  <Text style={styles.errorText}>{errors.date_of_birth}</Text>
                )}
              </View>

              {/* Gender */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Gender *</Text>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.genderButton,
                    errors.gender && styles.inputError,
                  ]}
                  onPress={() => setShowGenderPicker(true)}
                  disabled={state.isLoading}
                >
                  <Text
                    style={[
                      styles.placeholderText,
                      personalData.gender && { color: Colors.navy },
                    ]}
                  >
                    {personalData.gender
                      ? GENDER_OPTIONS.find(
                          (g) => g.value === personalData.gender
                        )?.label
                      : 'Select gender'}
                  </Text>
                  <MaterialIcons
                    name="expand-more"
                    size={20}
                    color={Colors.navy}
                  />
                </TouchableOpacity>
                {errors.gender && (
                  <Text style={styles.errorText}>{errors.gender}</Text>
                )}
              </View>

              {/* Next Button */}
              <PrimaryButton
                title="Next"
                onPress={handleNextStep}
                disabled={state.isLoading}
                style={styles.stepButton}
              />
            </Animated.View>
          )}

          {/* Step 2: Address */}
          {step === 2 && (
            <Animated.View entering={SlideInLeft.duration(400)}>
              <Text style={styles.sectionTitle}>Address Information</Text>

              {/* Street Address */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Street Address *</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.street && styles.inputError,
                  ]}
                  placeholder="123 Main Street"
                  value={addressData.street}
                  onChangeText={(text) =>
                    handleAddressChange(text, 'street')
                  }
                  editable={!state.isLoading}
                />
                {errors.street && (
                  <Text style={styles.errorText}>{errors.street}</Text>
                )}

                {/* Address Suggestions */}
                {showAddressSuggestions && addressSuggestions.length > 0 && (
                  <View style={styles.suggestionsList}>
                    {addressSuggestions.map((suggestion, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.suggestionItem}
                        onPress={() =>
                          handleSelectAddressSuggestion(suggestion)
                        }
                      >
                        <MaterialIcons
                          name="location-on"
                          size={16}
                          color={Colors.orange}
                        />
                        <View style={styles.suggestionText}>
                          <Text style={styles.suggestionMainText}>
                            {suggestion.street}
                          </Text>
                          <Text style={styles.suggestionSecondaryText}>
                            {suggestion.city}, {suggestion.state}{' '}
                            {suggestion.zip_code}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* City */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={[styles.input, errors.city && styles.inputError]}
                  placeholder="New York"
                  value={addressData.city}
                  onChangeText={(text) =>
                    handleAddressChange(text, 'city')
                  }
                  editable={!state.isLoading}
                />
                {errors.city && (
                  <Text style={styles.errorText}>{errors.city}</Text>
                )}
              </View>

              {/* State Picker */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>State *</Text>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.stateButton,
                    errors.state && styles.inputError,
                  ]}
                  onPress={() => setShowStatePicker(true)}
                  disabled={state.isLoading}
                >
                  <Text
                    style={[
                      styles.placeholderText,
                      addressData.state && { color: Colors.navy },
                    ]}
                  >
                    {addressData.state
                      ? US_STATES.find((s) => s.value === addressData.state)
                          ?.label
                      : 'Select state'}
                  </Text>
                  <MaterialIcons
                    name="expand-more"
                    size={20}
                    color={Colors.navy}
                  />
                </TouchableOpacity>
                {errors.state && (
                  <Text style={styles.errorText}>{errors.state}</Text>
                )}
              </View>

              {/* ZIP Code */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>ZIP Code *</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.zip_code && styles.inputError,
                  ]}
                  placeholder="10001"
                  value={addressData.zip_code}
                  onChangeText={(text) =>
                    handleAddressChange(text, 'zip_code')
                  }
                  keyboardType="number-pad"
                  maxLength={10}
                  editable={!state.isLoading}
                />
                {errors.zip_code && (
                  <Text style={styles.errorText}>{errors.zip_code}</Text>
                )}
              </View>

              {/* Submit Button */}
              <PrimaryButton
                title="Create Account"
                onPress={handleSubmitSignup}
                loading={state.isLoading}
                disabled={state.isLoading}
                style={styles.stepButton}
              />
            </Animated.View>
          )}
        </ScrollView>

        {/* Date Picker Modal */}
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Date of Birth</Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  accessibilityRole="button"
                >
                  <MaterialIcons name="close" size={24} color={Colors.navy} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.datePickerContainer}>
                <View style={styles.dateColumn}>
                  <Text style={styles.dateColumnLabel}>Month</Text>
                  <FlatList
                    data={Array.from({ length: 12 }, (_, i) => ({
                      label: new Date(2000, i).toLocaleString('en-US', { month: 'short' }),
                      value: i,
                    }))}
                    keyExtractor={(item) => item.value.toString()}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.datePickerItem,
                          selectedDate.getMonth() === item.value &&
                            styles.datePickerItemSelected,
                        ]}
                        onPress={() => {
                          const newDate = new Date(selectedDate);
                          newDate.setMonth(item.value);
                          setSelectedDate(newDate);
                        }}
                      >
                        <Text
                          style={[
                            styles.datePickerItemText,
                            selectedDate.getMonth() === item.value &&
                              styles.datePickerItemTextSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    )}
                    scrollEnabled
                  />
                </View>

                <View style={styles.dateColumn}>
                  <Text style={styles.dateColumnLabel}>Day</Text>
                  <FlatList
                    data={Array.from({ length: 31 }, (_, i) => ({
                      label: String(i + 1).padStart(2, '0'),
                      value: i + 1,
                    }))}
                    keyExtractor={(item) => item.value.toString()}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.datePickerItem,
                          selectedDate.getDate() === item.value &&
                            styles.datePickerItemSelected,
                        ]}
                        onPress={() => {
                          const newDate = new Date(selectedDate);
                          newDate.setDate(item.value);
                          setSelectedDate(newDate);
                        }}
                      >
                        <Text
                          style={[
                            styles.datePickerItemText,
                            selectedDate.getDate() === item.value &&
                              styles.datePickerItemTextSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    )}
                    scrollEnabled
                  />
                </View>

                <View style={styles.dateColumn}>
                  <Text style={styles.dateColumnLabel}>Year</Text>
                  <FlatList
                    data={Array.from({ length: 100 }, (_, i) => ({
                      label: String(new Date().getFullYear() - i),
                      value: new Date().getFullYear() - i,
                    }))}
                    keyExtractor={(item) => item.value.toString()}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.datePickerItem,
                          selectedDate.getFullYear() === item.value &&
                            styles.datePickerItemSelected,
                        ]}
                        onPress={() => {
                          const newDate = new Date(selectedDate);
                          newDate.setFullYear(item.value);
                          setSelectedDate(newDate);
                        }}
                      >
                        <Text
                          style={[
                            styles.datePickerItemText,
                            selectedDate.getFullYear() === item.value &&
                              styles.datePickerItemTextSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    )}
                    scrollEnabled
                  />
                </View>
              </View>

              <View style={styles.datePickerButtonContainer}>
                <TouchableOpacity
                  style={[styles.datePickerButton, { backgroundColor: Colors.background }]}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={[styles.datePickerButtonText, { color: Colors.navy }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.datePickerButton, { backgroundColor: Colors.orange }]}
                  onPress={() => {
                    const age =
                      new Date().getFullYear() -
                      selectedDate.getFullYear() -
                      (new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) <
                      new Date(
                        selectedDate.getFullYear(),
                        selectedDate.getMonth(),
                        selectedDate.getDate()
                      )
                        ? 1
                        : 0);

                    if (age < 18) {
                      Alert.alert('Age Required', 'You must be at least 18 years old');
                      return;
                    }

                    const formatted = formatDateAPI(selectedDate.toISOString());
                    setPersonalData({ ...personalData, date_of_birth: formatted });
                    setErrors({ ...errors, date_of_birth: '' });
                    setShowDatePicker(false);
                  }}
                >
                  <Text style={[styles.datePickerButtonText, { color: Colors.white }]}>
                    Confirm
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Gender Picker Modal */}
        <Modal
          visible={showGenderPicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowGenderPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Gender</Text>
                <TouchableOpacity
                  onPress={() => setShowGenderPicker(false)}
                  accessibilityRole="button"
                >
                  <MaterialIcons
                    name="close"
                    size={24}
                    color={Colors.navy}
                  />
                </TouchableOpacity>
              </View>
              <FlatList
                data={GENDER_OPTIONS}
                keyExtractor={(item) => item.value}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.modalOption,
                      item.value === personalData.gender &&
                        styles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      setPersonalData({
                        ...personalData,
                        gender: item.value,
                      });
                      setShowGenderPicker(false);
                    }}
                  >
                    <Text style={styles.modalOptionText}>
                      {item.label}
                    </Text>
                    {item.value === personalData.gender && (
                      <MaterialIcons
                        name="check"
                        size={24}
                        color={Colors.orange}
                      />
                    )}
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>

        {/* State Picker Modal */}
        <Modal
          visible={showStatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowStatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select State</Text>
                <TouchableOpacity
                  onPress={() => setShowStatePicker(false)}
                  accessibilityRole="button"
                >
                  <MaterialIcons
                    name="close"
                    size={24}
                    color={Colors.navy}
                  />
                </TouchableOpacity>
              </View>
              <FlatList
                data={US_STATES}
                keyExtractor={(item) => item.value}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.modalOption,
                      item.value === addressData.state &&
                        styles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      setAddressData({
                        ...addressData,
                        state: item.value,
                      });
                      setShowStatePicker(false);
                    }}
                  >
                    <Text style={styles.modalOptionText}>
                      {item.label}
                    </Text>
                    {item.value === addressData.state && (
                      <MaterialIcons
                        name="check"
                        size={24}
                        color={Colors.orange}
                      />
                    )}
                  </TouchableOpacity>
                )}
                scrollEnabled
              />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing['2xl'],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '700',
    color: Colors.navy,
    marginBottom: Spacing.md,
  },
  progressContainer: {
    height: 4,
    backgroundColor: Colors.gray[200],
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.orange,
    borderRadius: 2,
  },
  stepIndicator: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray[600],
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '600',
    color: Colors.navy,
    marginBottom: Spacing.lg,
  },
  formGroup: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.navy,
    marginBottom: Spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.gray[300],
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.fontSize.base,
    color: Colors.navy,
    backgroundColor: Colors.white,
    ...Shadows.sm,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: Colors.error + '10',
  },
  errorText: {
    color: Colors.error,
    fontSize: Typography.fontSize.xs,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
  datePickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  datePickerText: {
    color: Colors.gray[400],
  },
  genderButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  placeholderText: {
    color: Colors.gray[400],
  },
  suggestionsList: {
    marginTop: Spacing.sm,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray[200],
  },
  suggestionText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  suggestionMainText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.navy,
  },
  suggestionSecondaryText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.gray[600],
    marginTop: Spacing.xs,
  },
  stepButton: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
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
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray[100],
  },
  modalOptionSelected: {
    backgroundColor: Colors.background,
  },
  modalOptionText: {
    fontSize: Typography.fontSize.base,
    color: Colors.navy,
    fontWeight: '500',
  },
  datePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.lg,
  },
  dateColumn: {
    flex: 1,
    alignItems: 'center',
  },
  dateColumnLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.navy,
    marginBottom: Spacing.md,
  },
  datePickerItem: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  datePickerItemSelected: {
    backgroundColor: Colors.orange + '20',
    borderRadius: BorderRadius.md,
  },
  datePickerItemText: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray[600],
    textAlign: 'center',
  },
  datePickerItemTextSelected: {
    color: Colors.orange,
    fontWeight: '600',
  },
  datePickerButtonContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  datePickerButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
  },
  datePickerButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
  },
});
