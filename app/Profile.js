import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {getItem, removeItem } from '../utils/storage';
import { showAlert } from '@/utils/showAlert';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
  const fetchProfile = async () => {
    try {
  const token = await getItem('token'); 
  const response = await fetch('http://192.168.17.158:3000/api/Profile', {
    headers: { Authorization: token }
      });
  const data = await response.json();
    setUser(data[0]);
    // console.log(data.username);
    setLoading(false);
    } catch (err) {
      console.log('Profile fetch error:', err);
    } 
  };
    fetchProfile();
},[]);
  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  
  const handleLogout = async () => {
    await removeItem();
    router.push('/Logout'); // Redirect to login screen
  };

  return (
    <View style={styles.container}>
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
          onPress={() => router.push('/updateProfile')} // Navigate to edit profile screen
        >
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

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
});
