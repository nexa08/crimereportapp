import React, { useState, useEffect } from 'react';
import {View, Text, TextInput, TouchableOpacity, StyleSheet, Pressable,ActivityIndicator} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { showAlert } from '@/utils/showAlert';
import { getItem } from '@/utils/storage';
import { goBack } from 'expo-router/build/global-state/routing';
  
export default function updateProfile() {
   const [user, setUser] = useState('');
  const [username, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [originalEmail, setOriginalEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(null);
  const [loading, setLoading] =useState(false);
  const router = useRouter();


   useEffect(() => {
    const fetchProfile = async () => {
      try {
    const token = await getItem('token'); 
    const response = await fetch('http://127.0.0.1:3000/api/Profile', {
      headers: { Authorization: token }
        });
    const data = await response.json();
      setUser(data[0]);
      } catch (err) {
        console.log('Profile fetch error:', err);
      } 
    };
      fetchProfile();
  },[]);
  

  //save button after been pressed to submit update
const handleProfileUpdate = async () => {
  if(handleProfileUpdate){
    setLoading(true);
  }
    const token = await getItem('token'); 
    const res = await fetch('http://127.0.0.1:3000/api/Profile', {
      headers: { Authorization: token }
        });
    const data = await res.json();
      setUser(data[0]);
// const OldEmail = user?.email;
// console.log(OldEmail);
const userData = {
  username: username,
  email: email,
  password: password,
  OldEmail :user?.email,
  };
const isValidPassword = (pwd) =>/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{5,}$/.test(pwd);
  if (!isValidPassword(password)) {
    showAlert('Weak Password', 'Password must have 5 characters, with atleast(1 capital & 1 small)letter & 1 number and 1 sign');return;
  };
  // Send data to backend (Node.js API)
  const response = await fetch('http://127.0.0.1:3000/api/UpdateProfile', {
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
  if (response.ok) {
    // Profile Update successful
    showAlert('Success', 'Profile Update!'); 
    router.push(goBack); // Redirect after successful registration 
  } else {
    // Handle error
    showAlert('Failed:',result.message);
  }
};
  const paswordValue=(value)=>{
    setPassword(value);
  };
  const getInputStyle = (inputName) => ({
    ...styles.input,
    borderColor: focused === inputName ? '#f5dd90' : '#2c2c2c'
  });

 if(loading) return <ActivityIndicator style={{flex: 1}} size="large" />;
   return (
    <View style={styles.container}>
      <Text style={styles.logo}>
        <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text><Text style={styles.logoSub}> App</Text></Text>
        <Text style={styles.subtitle}>Update Profile</Text>
      <View style={styles.form}>
        <TextInput
          style={getInputStyle('fullName')}
          placeholder="UserName"
          placeholderTextColor="#777"
          onChangeText={setFullName}
          value={username}
          onFocus={() => setFocused('fullName')}
          onBlur={() => setFocused(null)}
        />
        <TextInput
          style={getInputStyle('email')}
          placeholder="Email"
          placeholderTextColor="#777"
          onChangeText={setEmail}
          value={email}
          keyboardType="email"
          onFocus={() => setFocused('email')}
          onBlur={() => setFocused(null)}
        />
        <View style={{ position: 'relative' }}>
          <TextInput
            style={getInputStyle('password')}
            placeholder="Password"
            onChangeText={paswordValue}
            placeholderTextColor="#777"
            secureTextEntry={!showPassword}
            value={password}
            onFocus={() => setFocused('password')}
            onBlur={() => setFocused(null)}
          />
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#fff"
            />
          </Pressable>
        </View>
        <TouchableOpacity  
          onPress={handleProfileUpdate}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Save</Text>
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
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 16,
  },
  strengthText: {
    marginTop: -10,
    marginBottom: 10,
    fontWeight: '600',
    fontSize: 14,
    color: '#999',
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
});