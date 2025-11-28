import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet} from 'react-native';
import { useRouter } from 'expo-router';
import { BASE_URL } from '@/utils/config';
import { getItem } from '@/utils/storage';
import { Ionicons } from '@expo/vector-icons';
import { triggerLocalNotification } from '@/utils/notifications';

export default function FormScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');


  const handleSubmit = async () => {
      if (!title || !description) {
        triggerLocalNotification('Validation Failed', 'Please fill all fields required');
        return;
      }

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
 console.log('the upload data', formData);
  const token = await getItem('token');
  const response = await fetch(`${BASE_URL}/api/staffAdmin`, {
        method: 'POST',
        headers: {
        Authorization: token, 
            },
            body: formData,
          });

  const result = await response.json();
  
      if (response.ok) {
        triggerLocalNotification('Success', 'Message Sent to Admin');
        router.back();
      } else {
        triggerLocalNotification('Error', result.message || 'Failed to send message to Admin.');
      }
      
  }
   return (
  <View style={styles.container}>
  <Text style={styles.logo}>
  <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
  <Text style={styles.logoSub}> App</Text></Text>
  <Text style={styles.subtitle}>Message Admin</Text>
  <View style={styles.form}>
  <TextInput style={styles.input} placeholder="Title" placeholderTextColor="#777" onChangeText={setTitle} value={title}multiline />
  <TextInput style={[styles.input, { height: 100 }]} placeholder="Your Message" placeholderTextColor="#777" onChangeText={setDescription} value={description}multiline />
  <TouchableOpacity style={styles.button} onPress={handleSubmit}>
  <Text style={styles.buttonText}>Submit</Text>
  </TouchableOpacity>
           {/* Back Button for main screen*/}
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
    borderColor: '#2c2c2c',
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
  forgot: {
    textAlign: 'center',
    color: '#555',
    marginTop: 10,
    fontSize: 13,
  },
  link: {
    textAlign: 'center',
    color: '#ccc',
    marginTop: 18,
  },
  linkSub: {
    textAlign: 'center',
    color: '#f5dd90',
    marginTop: 18,
  },
});
