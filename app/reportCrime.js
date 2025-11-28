import React, { useState } from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet,Platform} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { pickFile } from '@/utils/filepicker';
import { useRouter } from 'expo-router';
import { getItem } from '@/utils/storage';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '@/utils/config';
import SessionGuard from '@/utils/session';
import { triggerLocalNotification } from '@/utils/notifications';

export default function ReportScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [file, setFile] = useState(null);
  const router = useRouter();

const handlePickFile = async () => {
  const selectedFile = await pickFile();
  if (selectedFile) {
    setFile(selectedFile);
  }
};

const handleSubmit = async () => {
  if (!title || !description || !location) {
    triggerLocalNotification('Validation Failed', 'Please fill all fields and attach a file.');
    return;
  }

  try {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('location', location);
    formData.append('status', 'pending...');
 if (file && file.file) {
  if (file.isWeb) {
    formData.append('file', file.file, file.name); // Web: blob + filename
  } else {
    formData.append('file', file.file); // Native: proper file object
  }
}
 const token = await getItem('token');
 const response = await fetch(`${BASE_URL}/api/reportCrime`, {
      method: 'POST',
      headers: {
        Authorization: token,
        // no Content-Type header here, fetch sets it automatically
      },
      body: formData,
    });
  const result = await response.json();

    if (response.ok) {
      triggerLocalNotification('Success', 'Report submitted successfully.');
      router.push('/(tabs)');
    } else {
      triggerLocalNotification('Error', result.message || 'Failed to submit report.');
    }
  } catch (error) {
    console.error('Report submission failed:', error);
    triggerLocalNotification('Error', 'Submission failed. Try again.');
  }
};


  return (
    <SessionGuard>
    <View style={styles.container}>
    <Text style={styles.logo}>
    <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
    <Text style={styles.logoSub}> App</Text>
    </Text>
    <Text style={styles.subtitle}>Submit a Case Report</Text>
    <View style={styles.form}>
    <TextInput style={styles.input} placeholder="Case Title" placeholderTextColor="#777" onChangeText={setTitle} value={title} />
    <TextInput style={[styles.input, { height: 100 }]} placeholder="Short Description" placeholderTextColor="#777" onChangeText={setDescription} value={description}multiline />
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
    <TouchableOpacity onPress={handlePickFile}>
    <TextInput style={styles.input} placeholder="Attach Media (Image, Video, File)" placeholderTextColor="#777" value={file?.name || ''} editable={false} pointerEvents="none"/>
    </TouchableOpacity>
    <TouchableOpacity style={styles.button} onPress={handleSubmit}>
    <Text style={styles.buttonText}>Submit Report</Text>
    </TouchableOpacity>
         {/* Back Button for main screen*/}
    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
    <Ionicons name="arrow-back" size={20} color="#f5dd90" />
    <Text style={styles.backText}>Back</Text>
    </TouchableOpacity>
    </View>
    </View>
    </SessionGuard>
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
  backButton: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end', // Align it to the right (your left)
    paddingVertical: 6,
  },
  backText: {
    fontSize: 16,
    color: '#f5dd90',
    marginLeft: 10,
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
});
