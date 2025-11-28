import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet,Platform, Modal,ActivityIndicator, ScrollView,TextInput, Image} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getItem } from '../utils/storage';
import { BASE_URL } from '@/utils/config';
import { triggerLocalNotification } from '@/utils/notifications';
 
export default function FeedbackTable() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

 
// EFFECT: Fetch all reports
const fetchReports = async () => {
  try {
    const token = await getItem('token');
    const response = await fetch(`${BASE_URL}/api/staffresolve`, {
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


const handleApprove = async (reportId) => {
  const status = 'Resolved';
  const token = await getItem('token');
  const response = await fetch(`${BASE_URL}/api/approve/${reportId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token
    },
    body: JSON.stringify({ status }) 
  });
  const result = await response.json();
  if (response.ok) {
    triggerLocalNotification('Successful', 'Approved');
    fetchReports();
  } else {
    triggerLocalNotification('Failed!', result.message || 'Failed to approve report');
  }
};


const handleDeny = async (reportId) => {
  const status = 'Denied';
  const token = await getItem('token');
  const response = await fetch(`${BASE_URL}/api/deny/${reportId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token
    },
    body: JSON.stringify({ status }) 
  });
  const result = await response.json();
  if (response.ok) {
    triggerLocalNotification('Successful', 'Denied');
    fetchReports();
  } else {
    triggerLocalNotification('Failed!', result.message || 'Failed to deny report');
  }
};

const handleReverse = async (report) => {
  const token = await getItem('token');
  const currentStatus = report.status;
  
  // Flip logic
  const newStatus = currentStatus === 'Denied' ? 'Resolved' :
                    currentStatus === 'Resolved' ? 'Denied' :
                    null;

  if (!newStatus) {
    triggerLocalNotification('Not Reversible', 'Only Denied or Resolved statuses can be reversed');
    return;
  }

  const response = await fetch(`${BASE_URL}/api/reverse/${report.report_id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token,
    },
    body: JSON.stringify({ status: newStatus }),
  });

  const result = await response.json();

  if (response.ok) {
    triggerLocalNotification('Status Reversed', `Status changed to ${newStatus}`);
    fetchReports();
  } else {
    triggerLocalNotification('Failed', result.message || 'Could not reverse status');
  }
};


      //view details of a report
  const viewDetails = (reports) => {
    triggerLocalNotification(`Case ${reports.report_id}`,`Description: ${reports.description}\nStatus: ${reports.status}`,
      ); };
 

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

if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

return (
<ScrollView style={{ flex: 1, backgroundColor: '#121212' }}>
  <View style={styles.container}>
    <Text style={styles.logo}>
      <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
      <Text style={styles.logoSub}> App</Text>
    </Text>
    <Text style={styles.subtitle}>Feedback on Reported Cases</Text>

    {/*  Pending Cases Table*/}
    <Text style={[styles.subtitle, { color: '#f5dd90', fontWeight: 'bold', fontSize: 16 }]}>Pending Cases</Text>
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <Text style={styles.tableHeaderCell}>Case ID</Text>
        <Text style={styles.tableHeaderCell}>Description</Text>
        <Text style={styles.tableHeaderCell}>Status</Text>
        <Text style={styles.tableHeaderCell}>Action</Text>
      </View>
      {reports.filter(r => r.status.toLowerCase() === 'pending...').length === 0 ? (
        <Text style={styles.noDataText}>No pending applications yet.</Text>
      ) : (
        reports
          .filter(r => r.status.toLowerCase() === 'pending...')
          .map((report, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>CRA-CR.No{report.report_id}</Text>
              <Text style={styles.tableCell}>{report.description}</Text>
              <View style={[styles.statusBadge, getStatusStyle(report.status)]}>
                <Text style={styles.statusText}>{report.status}</Text>
              </View>
              <View style={styles.actionButtons}>
                <TouchableOpacity onPress={() => handleApprove(report.report_id)} style={styles.approveButton}>
                  <Text style={styles.viewButtonText}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeny(report.report_id)} style={styles.denyButton}>
                  <Text style={styles.viewButtonText}>Deny</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
      )}
    </View>

    {/*Solved Cases Table*/}
    <Text style={[styles.subtitle, { color: '#f5dd90', fontWeight: 'bold', fontSize: 16, marginTop: 80 }]}>
      Solved Cases
    </Text>
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <Text style={styles.tableHeaderCell}>Case ID</Text>
        <Text style={styles.tableHeaderCell}>Description</Text>
        <Text style={styles.tableHeaderCell}>Status</Text>
        <Text style={styles.tableHeaderCell}>View</Text>
      </View>
      {reports.filter(r => ['denied', 'resolved'].includes(r.status.toLowerCase())).length === 0 ? (
        <Text style={styles.noDataText}>No solved cases available.</Text>
      ) : (
        reports
          .filter(r => ['denied', 'resolved'].includes(r.status.toLowerCase()))
          .map((report, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.tableCell}>CRA-CR.No{report.report_id}</Text>
              <Text style={styles.tableCell}>{report.description}</Text>
              <View style={[styles.statusBadge, getStatusStyle(report.status)]}>
                <Text style={styles.statusText}>{report.status}</Text>
              </View>
              <TouchableOpacity onPress={() => handleReverse(report)} style={styles.reconsider}>
                <Text style={styles.viewButtonText}>Reverse</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => viewDetails(report)} style={styles.viewButton}>
                <Text style={styles.viewButtonText}>View</Text>
              </TouchableOpacity>
            </View>
          ))
      )}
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
    reconsider: {
    backgroundColor: 'darkcyan',
    padding: 6,
    borderRadius: 2,
    marginLeft: 10,
  },
 approveButton: {
    backgroundColor: 'green',
    padding: 6,
    borderRadius: 2,
    marginLeft: 10,
  },
denyButton: {
    backgroundColor: 'red',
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
