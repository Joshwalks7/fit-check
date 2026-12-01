import React, { useState } from 'react';
import { Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { signInWithEmail, signUpWithEmail, signInWithGoogle } from '../services/auth';
import { colors, createThemedStyles } from '../theme/theme.js'

export default function LoginScreen({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (isSigningUp) {
        await signUpWithEmail(email, password, fullName);
        Alert.alert('Success!', 'Account created successfully. You can now log in.');
        setIsSigningUp(false);
      } else {
        await signInWithEmail(email, password);
        // Trigger whatever callback you use to move past the login screen
        if (onLoginSuccess) onLoginSuccess();
      }
    } catch (error) {
      Alert.alert('Authentication Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isSigningUp ? 'Create Account' : 'Welcome Back'}</Text>
      
      {isSigningUp && (
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor={colors.muted}
          value={fullName}
          onChangeText={setFullName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.muted}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.muted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.buttonText}>{isSigningUp ? 'Sign Up' : 'Log In'}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsSigningUp(!isSigningUp)} style={styles.switchButton}>
        <Text style={styles.switchText}>
          {isSigningUp ? 'Already have an account? Log In' : "Don't have an account? Sign Up"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity 
          style={[styles.button, { backgroundColor: '#4285F4', marginTop: 12 }]} 
          onPress={async () => {
            try {
              await signInWithGoogle();
            } catch (error) {
              Alert.alert('Google Sign-In Failed', error.message);
            }
          }}
        >
          <Text style={styles.buttonText}>Sign In with Google</Text>
        </TouchableOpacity>
    </View>
  );
}

const styles = createThemedStyles((c) => ({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: c.surface,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
    color: c.text,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    backgroundColor: c.surfaceAlt,
    color: c.text,
    fontSize: 16,
  },
  button: {
    height: 50,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 8,
  },
  buttonText: {
    color: c.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchText: {
    color: '#007AFF',
    fontSize: 14,
  },
}));