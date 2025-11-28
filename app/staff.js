import React, { useState } from 'react';
import {View, Text, TextInput, TouchableOpacity, StyleSheet, Platform,ActivityIndicator} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '@/utils/config';
import { triggerLocalNotification } from '@/utils/notifications';
import { Picker } from '@react-native-picker/picker';
  
export default function RegisterScreen() {
  const [username, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [focused, setFocused] = useState(null);
  const [location, setLocation] = useState('');
  const [loading, setLoading] =useState(false);
  const router = useRouter();

const handleRegister = async () => {
  if(handleRegister){
    setLoading(true);
  }
const userData = {
  username: username,
  email: email,
  agility: "staff",
  location: location,
  };
  console.log('info',userData);
  // Send data to backend (Node.js API)
  const response = await fetch(`${BASE_URL}/api/staff`, {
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
    // Registration successful
    triggerLocalNotification('Success', 'Staff Account created!'); 
    router.back(); 
  } else {
    // Handle error
    triggerLocalNotification('Failed:',result.message);
  }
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
        <Text style={styles.subtitle}>Staff Registration</Text>
      <View style={styles.form}>
        <TextInput
          style={getInputStyle('fullName')}
          placeholder="Police Station Name"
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
         <View style={styles.pickerContainer}>
            <Picker selectedValue={location} onValueChange={(itemValue) => setLocation(itemValue)} style={styles.picker} dropdownIconColor="#f5dd90"  >
            <Picker.Item label="Select Location" value="" color="#777" />
            <Picker.Item label="Ngarenaro" value="Ngarenaro" color="#000" />
            <Picker.Item label="Sakina" value="Sakina" color="#000" />
            <Picker.Item label="Kijenge" value="Kijenge" color="#000" />
            <Picker.Item label="Makao mapya" value="Makao mapya" color="#000" />
            <Picker.Item label="Moshono" value="Moshono" color="#000" />
            <Picker.Item label="Morombo" value="Morombo" color="#000" />
            <Picker.Item label="Majengo" value="Majengo" color="#000" />
            <Picker.Item label="Njiro" value="Njiro" color="#000" />
            <Picker.Item label="Unga Ltd" value="Unga Ltd" color="#000" />
            <Picker.Item label="Ngaramtoni" value="Ngaramtoni" color="#000" />
            <Picker.Item label="Murieth" value="Murieth" color="#000" />
            <Picker.Item label="Chekereni" value="Chekereni" color="#000" />
            <Picker.Item label="Philips" value="Philips" color="#000" />
            <Picker.Item label="Sombetini" value="Sombetini" color="#000" />
            <Picker.Item label="Tengeru" value="Tengeru" color="#000" />
            </Picker>
            </View>
        <TouchableOpacity  
          onPress={handleRegister}
          style={styles.button}
        >
          <Text style={styles.buttonText}>submit</Text>
        </TouchableOpacity>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
      <Ionicons name="arrow-back" size={20} color="#f5dd90" />
      <Text style={styles.backText}>Back</Text>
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

  button: {
    backgroundColor: '#f5dd90',
    padding: 14,
    borderRadius: 10,
    marginTop: 8,
  },
   pickerContainer: {
     backgroundColor: '#f5dd90',
     borderRadius: 10,
     borderWidth: 1,
     borderColor: '#2c2c2c',
     marginBottom: 12,
     justifyContent: 'center',
     height: 50,
     padding: 14,
     overflow: 'hidden',
   },
  picker: {
     backgroundColor: '#f5dd90', // Yellow background for the picker
   color: '#000',   // Black text for selected item
   flex: 1,
   ...Platform.select({
     android: { height: 50 },
     ios: {},
   }),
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
    backButton: {
  marginTop: 12,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
  paddingVertical: 6,
  },
  
  backText: {
  fontSize: 16,
  color: '#f5dd90',
  marginLeft: 10,
  },
});