import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter} from 'expo-router';
import { showAlert } from '@/utils/showAlert';
import { Pressable } from 'react-native';
import { BASE_URL } from '@/utils/config';
import { triggerLocalNotification } from '@/utils/notifications';

export default function ChangePasswordScreen() {
  const [email, setEmail] = useState('');
  const [modalVisible1, setModalVisible1] = useState(false);//popup
  const [modalVisible2,setModalVisible2] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword0,setShowPassword0] = useState(false);
  const [otp, setOtp] = useState('');
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

//sendOTP handle
  const handleSendOTP = async () => {
if (!email) {
      triggerLocalNotification('Error', 'Please enter your email.');
return;
    }
try {
  const response = await fetch(`${BASE_URL}/api/sendOTP`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
});
  const result = await response.json();
if (response.ok) {
    triggerLocalNotification('Success', 'OTP sent, visit your email.'); 
    setModalVisible1(true);             
} else {
    triggerLocalNotification('Error', result.message || 'Failed to send OTP');
}
} catch (error) {
   triggerLocalNotification('Error', 'OTP Request Failed.');
}
};

  //verify OTP handle
  const handleVerifyOTP = async () => {
if (!otp) {
   triggerLocalNotification('Error', 'please enter otp to verify');return;
}  
try {
  const response = await fetch(`${BASE_URL} /api/verifyOTP`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ otp,email}),
});   
  const result = await response.json();
if (response.ok) {
   triggerLocalNotification('Success', 'OTP verified, Enter new password');
   setModalVisible2(true);           
} else {
   triggerLocalNotification('Error', result.message || 'OTP verification failed.');
}
} catch (error) {
   triggerLocalNotification('Error', 'OTP verification failed.');
}
};

  //enter new password handle
  const handlenewPassword = async () => {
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
  router.push('/');
 };
  const paswordValue=(value)=>{
    setPassword(value);
 };
  
  return (
<View style={styles.container}>
<Text style={styles.logo}>Crime Report<Text style={styles.logoSub}> App</Text></Text>
<Text style={styles.subtitle}>Reset your password</Text>
<View style={styles.form}>
<TextInput
style={styles.input}
placeholder="Email"
placeholderTextColor="#777"
onChangeText={setEmail}
value={email}/>
<TouchableOpacity style={styles.button} onPress={handleSendOTP}>
<Text style={styles.buttonText}>Reset</Text>
</TouchableOpacity>


{/* Back Button for main screen*/}
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Ionicons name="arrow-back" size={20} color="#f5dd90" />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>
</View>

{/*..................modal one start(verify OTP modal)...................... */}
  <Modal
  transparent={true}
  animationType="slide"
  visible={modalVisible1}
  onRequestClose={() => {
  showAlert('Modal has been closed.');
   setModalVisible1(!modalVisible1);
  }}> 
<View style={styles.container}>
<Text style={styles.logo}>Crime Report<Text style={styles.logoSub}> App</Text></Text>
<View style={styles.form}>
<Text style={styles.subtitle}>Enter OTP</Text>
<TextInput
 style={styles.input}
 placeholder="Enter OTP"
 placeholderTextColor="#777"
 value={otp}
 onChangeText={setOtp}
 keyboardType="numeric"/>
<TouchableOpacity style={styles.button} onPress={handleVerifyOTP}>
<Text style={styles.buttonText}>Verify OTP</Text>
</TouchableOpacity>
    {/* Back Button for OTP verification*/}
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Ionicons name="arrow-back" size={20} color="#f5dd90" />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>
</View>
</View>
</Modal>
{/* .........................modal one end.................... */}


{/* .......................modal two start (input new password modal).................. */}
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
<TouchableOpacity style={styles.button} onPress={handlenewPassword}>
<Text style={styles.buttonText}>Reset Password</Text>
</TouchableOpacity>
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Ionicons name="arrow-back" size={20} color="#f5dd90" />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>
</View>
</View>
</Modal>
{/* ..................................modal two ends..................... */}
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
