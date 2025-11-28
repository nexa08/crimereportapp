import {View, Text, TextInput, TouchableOpacity, StyleSheet, Pressable,ActivityIndicator,Modal} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {getItem, removeItem } from '../utils/storage';
import { showAlert } from '@/utils/showAlert';
import { useRouter } from 'expo-router';
import { BASE_URL } from '@/utils/config';
import { triggerLocalNotification } from '@/utils/notifications';

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisible2,setModalVisible2] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [username, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword0,setShowPassword0] = useState(false);
  const [focused, setFocused] = useState(null);
  
  useEffect(() => {
  const fetchProfile = async () => {
    try {
  const token = await getItem('token'); 
  const response = await fetch(`${BASE_URL}/api/Profile`, {
    headers: { Authorization: token }
      });
  const data = await response.json();
    setUser(data[0]);
    setFullName(data[0].username); // pre-fill input
    setEmail(data[0].email);       // pre-fill input
    setLoading(false);
    } catch (err) {
      console.log('Profile fetch error:', err);
    } 
  };
    fetchProfile();
},[]);

const handleTempProfileUdate = async () => {
  setModalVisible(true);
};

const handleProfileUpdate = async () => {
const token = await getItem('token'); 
const response = await fetch(`${BASE_URL}/api/UpdateProfile`, {
    method: 'PUT',
    headers: {
  'Content-Type': 'application/json',
  Authorization: token
},
body: JSON.stringify({email,username}),
  });
const result = await response.json();
  if (response.ok) {
    triggerLocalNotification('Success', 'Profile Update!'); 
    setModalVisible(false);
  } else {
    // Handle error
    triggerLocalNotification('Failed:',result.message);return;
  }
};
// .........profileupdate handle ends.......................
const handleTempUpdatePassword = async() =>{
setModalVisible2(true);
}

const handleUpdatePassword = async () =>{
  const isValidPassword = (pwd) =>/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{5,}$/.test(pwd);
  if (!password || !confirmPassword) {
    triggerLocalNotification('Error', 'All fields are required');return;
 }
  if (!isValidPassword(password)) {
    triggerLocalNotification('Weak Password', 'Password must have 5 characters, with atleast(1 capital & 1 small)letter & 1 number and 1 sign');return;
  }
if (password !== confirmPassword) {
    triggerLocalNotification('Mismatch', 'Passwords do not match');return;
}
  const res = await fetch(`${BASE_URL}/api/newPassword`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({email,password }),
});
 const data = await res.json();
if (!res.ok) throw new Error(data.message || 'Something went wrong');
   triggerLocalNotification('Success', 'Password has been reset');
  setModalVisible2(false);
};


  const paswordValue=(value)=>{
    setPassword(value);
  };

  const emailValue =(value)=>{
    setEmail(value);
  }
  const getInputStyle = (inputName) => ({
    ...styles.input,
    borderColor: focused === inputName ? '#f5dd90' : '#2c2c2c'
  });

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  
  const handleLogout = async () => {
    await removeItem();
    router.push('/Logout'); // Redirect to login screen
  };

  return (
    
    <View style={styles.container}>
   <View style={{ position: 'absolute', top: 40, left: 20, zIndex: 10 }}>
  <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
    <Ionicons name="arrow-back" size={20} color="#f5dd90" />
    <Text style={styles.backText}>Back</Text>
  </TouchableOpacity>
</View>

    <View style={styles.profileHeader}>
    <Ionicons name="person-circle-outline" size={100} color="#f5dd90" />
    <Text style={styles.username}>{user?.username|| 'User'}</Text>
    <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>
    </View>
    <View style={styles.profileDetails}>
    <Text style={styles.profileItem}>Full Name: {user?.username}</Text>
    <Text style={styles.profileItem}>Email: {user?.email}</Text>
    <TouchableOpacity
      style={styles.editButton}
      onPress={handleTempProfileUdate}>
    <Text style={styles.editButtonText}>Edit Profile</Text>
    </TouchableOpacity>
    </View>
{/* ..............modal begins(update profile modal)........................ */}
    <Modal
      transparent={true}
      animationType="slide"
      visible={modalVisible}
      onRequestClose={() => {
      showAlert('Modal has been closed.');
      setModalVisible(!modalVisible);}}> 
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
      onBlur={() => setFocused(null)}/>
    <TextInput
      style={getInputStyle('email')}
      placeholder="Email"
      placeholderTextColor="#777"
      onChangeText={setEmail}
      value={email}
      keyboardType="email"
      onFocus={() => setFocused('email')}
      onBlur={() => setFocused(null)}/>
    <TouchableOpacity  
      onPress={handleProfileUpdate}
      style={styles.button}>
    <Text style={styles.buttonText}>Save</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={handleTempUpdatePassword} style={styles.backButton}>
    <Text style={styles.backText}>Update Password</Text>
    </TouchableOpacity>
    </View>
    </View>
    </Modal>
    {/* ...........................update password modal start................ */}
    <Modal
      transparent={true}
      animationType="slide"
      visible={modalVisible2}
      onRequestClose={() => {
      showAlert('Modal has been closed.');
      setModalVisible2(!modalVisible2);}}> 
    
     <View style={styles.container}>
    <Text style={styles.logo}>Crime Report<Text style={styles.logoSub}> App</Text></Text>
    <Text style={styles.subtitle}>Enter your new password</Text>
    <View style={styles.form}>
    <View style={{position: 'relative'}} >
    <TextInput
      style={styles.input}
      placeholder="New Password"
      placeholderTextColor="#777"
      secureTextEntry={!showPassword0}
      value={password}
      onChangeText={paswordValue}/>
    <Pressable
      onPress={() => setShowPassword0(!showPassword0)}
      style={styles.eyeIcon}>
    <Ionicons
      name={showPassword0 ? 'eye-off-outline' : 'eye-outline'}
      size={22}
      color="#fff"/>
    </Pressable>
    </View>
    <View style={{position: 'relative'}}>
    <TextInput
      style={styles.input}
      placeholder="Confirm Password"
      placeholderTextColor="#777"
      secureTextEntry={!showPassword}
      value={confirmPassword}
      onChangeText={setConfirmPassword}/>
    <Pressable
      onPress={() => setShowPassword(!showPassword)}
      style={styles.eyeIcon}>
    <Ionicons
      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
      size={22}
      color="#fff"/>
    </Pressable>
    </View>
    <TouchableOpacity style={styles.button} onPress={handleUpdatePassword}>
    <Text style={styles.buttonText}>Save</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
    <Ionicons name="arrow-back" size={20} color="#f5dd90" />
    <Text style={styles.backText}>Back</Text>
    </TouchableOpacity>
    </View>
    </View>
    </Modal>

    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
    <Text style={styles.logoutText}>Logout</Text>
    </TouchableOpacity>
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
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  username: {
    fontSize: 22,
    color: '#f5dd90',
    fontWeight: 'bold',
    marginTop: 12,
  },
  email: {
    fontSize: 14,
    color: '#888',
  },
  profileDetails: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 30,
  },
  profileItem: {
    fontSize: 16,
    color: '#fff',
    marginVertical: 8,
  },
  editButton: {
    backgroundColor: '#f5dd90',
    padding: 14,
    borderRadius: 10,
    marginTop: 16,
  },
  editButtonText: {
    color: '#000',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#ff4444',
    padding: 14,
    borderRadius: 10,
  },
  logoutText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
   logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'red',
    textAlign: 'center',
  },
  logoSub: {
    color: 'blue',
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
    justifyContent: 'flex-end', // Align it to the right (your left)
    paddingVertical: 6,
  },
  backText: {
    fontSize: 16,
    color: '#f5dd90',
    marginLeft: 10,
  },
  buttonClose : {
    fontSize: 16,
    color: '#f5dd90',
    marginLeft: 15,
  },
  textStyle :{
    color: 'fff'
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 16,
  },
});
