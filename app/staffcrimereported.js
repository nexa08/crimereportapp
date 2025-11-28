import React from 'react';
import { View, Text, ScrollView, Image, StyleSheet, Dimensions,ActivityIndicator,TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { Video } from 'expo-av';
import { getItem } from '../utils/storage';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { BASE_URL } from '@/utils/config';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
const router = useRouter();
const CARD_WIDTH = screenWidth * 0.9;  // 90% of screen width
const CARD_MEDIA_HEIGHT = screenHeight * 0.4; // fixed height for all media previews
const isImage = (url) => /\.(jpeg|jpg|png|gif|bmp|webp)$/i.test(url);
const isVideo = (url) => /\.(mp4|mov|avi|mkv)$/i.test(url);/*  */
const isDocument = (url) => /\.(pdf|docx?|pptx?|xlsx?)$/i.test(url);
const getIconByExtension = (ext) => {
  switch (ext.toLowerCase()) {
    case 'pdf': return 'document-text-outline';
    case 'doc': case 'docx': return 'document-outline';
    case 'ppt': case 'pptx': return 'albums-outline';
    case 'xls': case 'xlsx': return 'grid-outline';
    default: return 'document-text-outline';
  }
};

export default function ReportedCrimesScreen() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
  const fetchreport = async () => {
  const token = await getItem('token'); 
  const response = await fetch(`${BASE_URL}/api/staffcrimeReported`, {
    headers: { Authorization: token }
      });
  const data = await response.json();
    setReports(data);
    setLoading(false);
  
  };
    fetchreport();
},[]);
 if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
    <Text style={styles.logo}>
    <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
    <Text style={styles.logoSub}> App</Text></Text>
    <Text style={styles.subtitle}>Submitted Case Reports</Text>
     
   <View style={{ position: 'absolute', top: 40, right: 20, zIndex: 10 }}>
   <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
   <Ionicons name="arrow-back" size={20} color="#f5dd90" />
   <Text style={styles.backText}>Back</Text>
   </TouchableOpacity>
   </View>

    {reports.map((report, i) => (
    <View key={i} style={styles.card}>
    <View style={styles.row}>
    <Image source={{  uri: report.avatar_url || 'https://i.pravatar.cc/100?img=1'}} style={styles.avatar} />
    <View style={{ marginLeft: 8 }}>
    <Text style={styles.username}>{report.username}</Text>
    <Text style={styles.timestamp}>{new Date(report.created_at).toLocaleString()}</Text>
    </View>
    </View>
 {report.image_url && isVideo(report.image_url) ? (
<View style={styles.videoContainer}>
  <Video
    source={{ uri: `${BASE_URL}${report.image_url}` }}
    useNativeControls
    resizeMode="contain"
    style={styles.video}
  />
</View>

) : report.image_url && isImage(report.image_url) ? (
  <Image
    source={{ uri: `${BASE_URL}${report.image_url}` }}
    style={styles.image}
    resizeMode="contain"
  />
) : report.image_url && isDocument(report.image_url) ? (
  <TouchableOpacity
    onPress={() => WebBrowser.openBrowserAsync(`${BASE_URL}${report.image_url}`)}
    style={styles.docCard}
  >
    <Ionicons
      name={getIconByExtension(report.image_url.split('.').pop())}
      size={30}
      color="#000"
      style={{ marginRight: 12 }}
    />
    <View>
      <Text style={styles.docName}>{decodeURIComponent(report.image_url.split('/').pop())}</Text>
      <Text style={styles.docType}>{report.image_url.split('.').pop().toUpperCase()} File</Text>
    </View>
  </TouchableOpacity>
) : (
  <Image
    source={{ uri: 'https://placehold.co/600x300/111111/ffffff?text=No+Media' }}
    style={styles.image}
    resizeMode="contain"
  />
)}



 
<Text style={styles.title}>{report.title}</Text>
<Text style={styles.description}>{report.description}</Text>
<View style={styles.locationRow}>
<Ionicons name="location-outline" size={16} color="#f5dd90" />
<Text style={styles.location}>{report.location}</Text>
</View>
</View>))}
</ScrollView>
  );
}

const styles = StyleSheet.create({
scrollContainer: {
  backgroundColor: '#000',
  paddingVertical: 30,
  paddingHorizontal: 12,
  alignItems: 'center',
},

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
  
noMedia: {
  color: '#777',
  fontStyle: 'italic',
  marginBottom: 10,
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
  header: {
    fontSize: 22,
    color: '#f5dd90',
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
docCard: {
  flexDirection: 'row',
  alignItems: 'center',
  width: '100%',
  height: CARD_MEDIA_HEIGHT,
  padding: 14,
  backgroundColor: '#f5dd90',
  borderRadius: 10,
  marginBottom: 12,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.3,
  shadowRadius: 4,
  elevation: 5,
},
docName: {
  color: '#000',
  fontSize: 15,
  fontWeight: '600',
},
docType: {
  color: '#333',
  fontSize: 12,
  marginTop: 4,
  fontStyle: 'italic',
},
card: {
  width: CARD_WIDTH,
  backgroundColor: '#1e1e1e',
  borderRadius: 12,
  padding: 14,
  marginBottom: 20,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.2,
  shadowRadius: 4,
  elevation: 5,
  borderBottomWidth: 1,
  borderBottomColor: '#333',
  alignSelf: 'center', // centers each card
},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: screenWidth * 0.03,  // smaller avatar
    height: screenWidth * 0.03,
    borderRadius: screenWidth * 0.04,
    backgroundColor: '#444',
  },
  username: {
    fontSize: screenWidth * 0.013,  // slightly smaller
    color: '#fff',
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: screenWidth * 0.009,  // smaller timestamp
    color: '#aaa',
  },

previewImage: {
  width: '100%',
  height: screenHeight * 0.25,  // reduced a bit for balance
  borderRadius: 10,
  marginBottom: 12,
  resizeMode: 'cover', // ensure it maintains aspect ratio cleanly
},

  title: {
    color: '#f5dd90',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    color: '#f5dd90',
    marginLeft: 6,
  },
  image: {
  width: '100%',
 aspectRatio: 16/9,
  borderRadius: 10,
  marginBottom: 12,
  backgroundColor: '#000',
  alignSelf: 'center', 
},
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: '#000',
    alignSelf: 'center', 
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
});
