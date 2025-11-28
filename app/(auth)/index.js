import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {  saveItem} from '../../utils/storage';
import { BASE_URL } from '@/utils/config';
import { triggerLocalNotification } from '../../utils/notifications';


export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const[loading, setLoading] = useState(false);

  const handleLogin = async () => {
  if(!email || !password){
    triggerLocalNotification('Warning:','Please Fill Required Fields!');return;
  }
    if(handleLogin){
      setLoading(true);
     }
  const userData = {
      email: email,
      password: password,
    };
  
    const response = await fetch(`${BASE_URL}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
  
    const result = await response.json();
    if(response){
      setLoading(false);
    }
    const token =result.token;
    if (response.ok) {
    const agility=result.user.agility;

   if(agility==="super"){
    await saveItem('token',token);  
    triggerLocalNotification('Success', ' Dear Admin Warmly Welcome!');
    router.push('/(supr)');  
   }
   else if(agility==="normad"){
   await saveItem('token',token); 
   triggerLocalNotification('Success','Welcome');
   router.push('/(tabs)');   
   }  else if(agility==="staff"){
    await saveItem('token',token);
    triggerLocalNotification('Success','Dear Admin Warmly Welcome!');
    router.push('/(staff)');
  }
    } else {
    triggerLocalNotification('Error', result.message || 'Login failed.');
    }
  };
  
  
 if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>
        <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
        <Text style={styles.logoSub}> App</Text>
      </Text>

      <Text style={styles.subtitle}>Login</Text>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#777"
          onChangeText={setEmail}
          value={email}
        />

        <View style={{ position: 'relative' }}>
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#777"
          secureTextEntry={!showPassword}
          onChangeText={setPassword}
          value={password}
        />
        <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon} >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#fff"
            />
          </Pressable></View>
        
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.link}>
            Create a new <Text style={styles.linkSub}>account!</Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/(auth)/changePassword')}>
          <Text style={styles.forgot}>Forgot your password?</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 28,
    color: 'red',
    textAlign: 'center',
  },
  logoSub: {
    color: 'darkblue',
  },
  subtitle: {
    textAlign: 'center',
    color: '#888',
    marginVertical: 16,
    fontSize: 14,
  },
  form: {
    width: '100%',
    maxWidth: 400,
  },
  input: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2c2c2c',
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 16,
  },
  button: {
    backgroundColor: '#f5dd90',
    padding: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#000',
  },
  link: {
    textAlign: 'center',
    color: '#ccc',
    marginTop: 18,
  },
  linkSub: {
    color: '#f5dd90',
  },
  forgot: {
    textAlign: 'center',
    color: '#555',
    marginTop: 10,
    fontSize: 13,
  },
});
