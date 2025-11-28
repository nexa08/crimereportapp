import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet,Platform, Modal,ActivityIndicator, ScrollView,TextInput, Image} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { showAlert } from '@/utils/showAlert';
import { getItem } from '../utils/storage';
import { BASE_URL } from '@/utils/config';
import { Picker } from '@react-native-picker/picker';
import { pickFile } from '@/utils/filepicker';
import { triggerLocalNotification } from '@/utils/notifications';

export default function FeedbackTable() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [file, setFile] = useState(null);
  const [modalVisible, setModalVisible] = useState(false); 
  const [currentReport, setCurrentReport] = useState(null);
  const [mediaModalVisible, setMediaModalVisible] = useState(false); // media modal
  const [media, setMedia] = useState(null); // selected new media



// EFFECT: Fetch all reports
const fetchReports = async () => {
  try {
    const token = await getItem('token');
    const response = await fetch(`${BASE_URL}/api/reportFeedback`, {
      headers: { Authorization: token },
    });

    const data = await response.json();
    setReports(data);
  } catch (error) {
    console.error('Failed to fetch reports:', error);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchReports();
}, []);

//status badge styles
const getStatusStyle = (status) => {
  if (!status) return { backgroundColor: 'gray' }; // or any default style
  switch (status.toLowerCase()) {
  case 'pending...':
  return { backgroundColor: 'gold' };
  case 'denied':
  return { backgroundColor: 'red' };
  case 'resolved':
  return { backgroundColor: 'green' };
  default:
  return { backgroundColor: 'gray' };
  }
};

 
const handleTempMediaEdit = async () => {
  setMedia(reports.find(r => r.report_id === currentReport.report_id));
  setMediaModalVisible(true);
}
const handleMediaEdit = async () => {
  if (!currentReport) return;

const reportId = currentReport.report_id;
const formData = new FormData();
  if (file && file.file) {
    if (file.isWeb) {
      formData.append('file', file.file, file.name); // Web: blob + filename
    } else {
      formData.append('file', file.file); // Native: proper file object
    }
  }
   const token = await getItem('token');
   const response = await fetch(`${BASE_URL}/api/editMedia/${reportId}`, {
        method: 'PUT',
        headers: {
        Authorization: token,
          // no Content-Type header here, fetch sets it automatically
        },
        body: formData,
      });
    const result = await response.json();
  
      if (response.ok) {
        triggerLocalNotification('Success', 'Media Edited successfully.');
        setMediaModalVisible(false);  
        fetchReports(); // refresh the list
      } else {
        triggerLocalNotification('Error', result.message || 'Failed to submit report.');
      }
  
}

  //function to pick a file for the report modal
const handlePickFile = async () => {
const selectedFile = await pickFile();
    if (selectedFile) {
      setFile(selectedFile);
    }
  }; 

  // EDIT: Fill the form with current report data
const handleTempEdit = (report) => {
      if(report.status === 'Resolved' || report.status === 'Denied'){
      triggerLocalNotification('Error', 'You cannot edit  solved  reports.');
     return;
    };
  setTitle(report.title);
  setDescription(report.description);
  setLocation(report.location);
  setCurrentReport(report); 
  setModalVisible(true);
};

// SUBMIT: Handle form submission to edit report
const handleEdit = async () => {
  if (!currentReport) return;

  const reportId = currentReport.report_id;
  const token = await getItem('token');

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('location', location);
  formData.append('status', 'pending...');

  try {
    const response = await fetch(`${BASE_URL}/api/editReport/${reportId}`, {
      method: 'PUT',
      headers: {
        Authorization: token,
        
      },
      body: formData,
    });

    const result = await response.json();

    if (response.ok) {
      triggerLocalNotification('Success', 'Report edited successfully.');
      setModalVisible(false);
      fetchReports(); // refresh the list
    } else {
      triggerLocalNotification('Error', result.message || 'Failed to edit report.');
    }
  } catch (error) {
    triggerLocalNotification('Error', 'An unexpected error occurred.');
    console.error(error);
  }
};


      //view details of a report
  const viewDetails = (reports) => {
    if(reports.status ==='pending...'){
    triggerLocalNotification(`Case ${reports.report_id}`,`Description: ${reports.description}.\n STATUS: ${reports.status}.\n We are still working out, You will be informed via email. \nTHANK YOU`,
      );
    }else if(reports.status === 'Resolved'){
        triggerLocalNotification(`Case Resolved!`,`Case review is done, reach ${reports.location} POLICE STATION within 7 working days for more help,\n\n NOTE: any tool, document or any evidence are required.\n\n THANK YOU.`);
      }else{
        triggerLocalNotification('Case Denied!',`Case review is done, Any obligations please visit ${reports.location} POLICE STATION with all evidence.\n\n THANK YOU. `);
      }
    
    };

      //delete a report
  const handleDelete = async (reportId) => {
          try {
  const token = await getItem('token');
  const response = await fetch(`${BASE_URL}/api/deleteReport/${reportId}`, {
    method: 'DELETE',
    headers: {
    Authorization: token,
              }, });
  const result = await response.json();
   if (response.ok) {
    triggerLocalNotification('Deleted', 'Your report was deleted successfully.');
    setReports((prev) => prev.filter((r) => r.report_id !== reportId));
            } else {
    triggerLocalNotification('Error', result.message || 'Failed to delete report.');
            }
          } catch (error) {
    console.error('Delete Error:', error);
    triggerLocalNotification('Error', 'An error occurred while deleting the report.');
          }
};

if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

return (
<ScrollView style={{ flex: 1, backgroundColor: '#121212' }}>
<View style={styles.container}>
<Text style={styles.logo}>
<Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
<Text style={styles.logoSub}> App</Text>
</Text>
<Text style={styles.subtitle}>Feedback on Reported Cases</Text>
<View style={styles.table}>
<View style={styles.tableHeader}>
<Text style={styles.tableHeaderCell}>Case ID</Text>
<Text style={styles.tableHeaderCell}>Description</Text>
<Text style={styles.tableHeaderCell}>Status</Text>
<Text style={styles.tableHeaderCell}>Action</Text>
</View>{reports.length === 0 ? (
<Text style={styles.noDataText}>You have not made any applications yet.</Text> ) : (reports.map((report, i) => (
<View key={i} style={styles.tableRow}>
<Text style={styles.tableCell}>CRA-CR-No {report.report_id}</Text>
<Text style={styles.tableCell}>{report.description}</Text>
<View style={[styles.statusBadge, getStatusStyle(report.status)]}>
<Text style={styles.statusText}>{report.status}</Text>
</View>
<View style={styles.actionButtons}>
<TouchableOpacity onPress={() => viewDetails(report)}>
<Ionicons name="eye" size={20} color="#f5dd90" />
</TouchableOpacity>
<TouchableOpacity onPress={() => handleTempEdit(report)}>
<Ionicons name="create" size={20} color="#90caf9" style={{ marginLeft: 10 }} />
</TouchableOpacity>
<Modal transparent={true} animationType="slide" visible={modalVisible} onRequestClose={() => {showAlert('Modal has been closed.');      setModalVisible(!modalVisible);}}> 
<View style={styles.container}>
<Text style={styles.logo}>
<Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text><Text style={styles.logoSub}> App</Text></Text>
<Text style={styles.subtitle}>Edit Report</Text>
<View style={styles.form}>
<TextInput style={styles.input} placeholder="Case Title" placeholderTextColor="#777" onChangeText={setTitle} value={title}/>
<TextInput style={[styles.input, { height: 100 }]} placeholder="Short Description" placeholderTextColor="#777" onChangeText={setDescription} value={description} multiline /> 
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
<TouchableOpacity style={styles.button} onPress={handleEdit}>
<Text style={styles.buttonText}>Edit</Text>
</TouchableOpacity> 
<View style={styles.mediaHeader}>
<TouchableOpacity onPress={handleTempMediaEdit} style={styles.backButton}>
<Text style={styles.backText}>📎 Edit Media</Text>
</TouchableOpacity>
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Ionicons name="arrow-back" size={20} color="#f5dd90" />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>
</View>
</View>
</View>
</Modal>
    
<Modal transparent={true} animationType="slide" visible={mediaModalVisible} onRequestClose={() => {showAlert('Modal has been closed.');      setMediaModalVisible(!mediaModalVisible);}}> 
<View style={styles.container}>
<Text style={styles.logo}>
<Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text><Text style={styles.logoSub}> App</Text></Text>
<Text style={styles.subtitle}>Edit Media</Text>
<View style={styles.form}>
<TouchableOpacity onPress={handlePickFile}>
<TextInput style={styles.input} placeholder="Attach Media (Image, Video, File)" placeholderTextColor="#777" value={file?.name || ''} editable={false} pointerEvents="none"/>
</TouchableOpacity>
<TouchableOpacity style={styles.button} onPress={handleMediaEdit}>
<Text style={styles.buttonText}>Edit Media</Text>
</TouchableOpacity>
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Ionicons name="arrow-back" size={20} color="#f5dd90" />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>
</View>
</View>
</Modal>
<TouchableOpacity onPress={() => handleDelete(report.report_id)}>
<Ionicons name="trash" size={20} color="#ef5350" style={{ marginLeft: 10 }} />
</TouchableOpacity>
</View>
</View>)))};
<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
<Ionicons name="arrow-back" size={20} color="#f5dd90" />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>
</View>
</View>
</ScrollView>

);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 24,
    justifyContent: 'flex-start',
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
  statusBadge: {
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 70,
},
statusText: {
  color: '#fff',
  fontWeight: 'bold',
  textAlign: 'center',
  fontSize: 12,
},
actions: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  flex: 1,
},
  subtitle: {
    textAlign: 'center',
    color: '#888',
    marginVertical: 16,
    fontSize: 14,
  },
  actionButtons: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
},

  table: {
    width: '100%',
    maxWidth: 450,
    marginTop: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 1,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#2c2c2c',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 7,
    borderColor: '#444',
  },
  tableHeaderCell: {
    flex: 1,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
 tableRow: {
  flexDirection: 'row',
  paddingVertical: 12,
  paddingHorizontal: 20,
  borderBottomWidth: 1,
  borderColor: '#444',
  alignItems: 'center',
},
  tableCell: {
    flex: 1,
    color: '#fff',
    textAlign: 'center',
  },
noDataText: {
  color: '#bbb',
  fontStyle: 'italic',
  padding: 20,
  textAlign: 'center',
},

  viewButton: {
    backgroundColor: '#f5dd90',
    padding: 6,
    borderRadius: 2,
    marginLeft: 10,
  },
  viewButtonText: {
    color: '#000',
    fontWeight: 'bold',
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
  mediaHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 16,
  marginBottom: 10,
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
