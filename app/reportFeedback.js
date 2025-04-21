import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList } from 'react-native';
import { useRouter } from 'expo-router';

const feedbacks = [
  { caseNumber: 'CR123', description: 'Theft in downtown', feedbackStatus: 'Pending', id: '1' },
  { caseNumber: 'CR124', description: 'Vandalism in the park', feedbackStatus: 'Resolved', id: '2' },
  { caseNumber: 'CR125', description: 'Assault in the alley', feedbackStatus: 'InProgress', id: '3' },
];

const feedbackStatusColors = {
  Pending: '#FFCC00',    // Yellow
  Resolved: '#4CAF50',   // Green
  InProgress: '#FF9800', // Orange
};

export default function FeedbackTable() {
  const [data, setData] = useState([]);
  const router = useRouter();

  useEffect(() => {
    // For now, we're just using mock data
    setData(feedbacks);
  }, []);

  const viewDetails = (item) => {
    // For now, just alerting the details, can be replaced with a modal or new screen
    Alert.alert(
      `Case ${item.caseNumber}`,
      `Description: ${item.description}\nStatus: ${item.feedbackStatus}`,
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.tableRow}>
      <Text style={styles.tableCell}>{item.caseNumber}</Text>
      <Text style={styles.tableCell}>{item.description}</Text>
      <Text style={[styles.tableCell, { color: feedbackStatusColors[item.feedbackStatus] }]}>
        {item.feedbackStatus}
      </Text>
      <TouchableOpacity style={styles.viewButton} onPress={() => viewDetails(item)}>
        <Text style={styles.viewButtonText}>View</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>
        <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
        <Text style={styles.logoSub}> App</Text>
      </Text>

      <Text style={styles.subtitle}>Feedback on Reported Cases</Text>

      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderCell}>Case Number</Text>
          <Text style={styles.tableHeaderCell}>Description</Text>
          <Text style={styles.tableHeaderCell}>Status</Text>
          <Text style={styles.tableHeaderCell}>Action</Text>
        </View>
        
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
        />
      </View>
    </View>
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
  subtitle: {
    textAlign: 'center',
    color: '#888',
    marginVertical: 16,
    fontSize: 14,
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
  },
  tableCell: {
    flex: 1,
    color: '#fff',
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
});
