import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, StyleSheet, FlatList, RefreshControl} from 'react-native';
import { getItem } from '@/utils/storage';
import { BASE_URL } from '@/utils/config';
import { Ionicons } from '@expo/vector-icons';
import { triggerLocalNotification } from '@/utils/notifications';
import { useRouter } from 'expo-router';

export default function NotificationInbox() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  const fetchNotifications = async () => {
    try {
      const token = await getItem('token');
      const response = await fetch(`${BASE_URL}/api/notifications`, {
        headers: { Authorization: token },
      });

      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    const token = await getItem('token');
    await fetch(`${BASE_URL}/api/notifications/read/${id}`, {
      method: 'PUT',
      headers: { Authorization: token },
    });
  };

  const openNotification = async (notif) => {
    triggerLocalNotification(notif.title, notif.message);
    if (!notif.is_read) {
      await markAsRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: 1 } : n))
      );
    }
  };

  const handleDelete = async (id) => {
  try {
    const token = await getItem('token');
    const response = await fetch(`${BASE_URL}/api/deleteNotification/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: token,
      },
    });

    const result = await response.json();

    if (response.ok) {
      triggerLocalNotification('Deleted', 'Notification was deleted successfully.');
      setNotifications((prev) => prev.filter((n) => n.id !== id));

    } else {
      triggerLocalNotification('Error', result.message || 'Failed to delete Notification.');
    }
  } catch (error) {
    console.error('Delete Error:', error);
    triggerLocalNotification('Error', 'An error occurred while deleting the Notification.');
  }
};


  useEffect(() => {
    fetchNotifications();
  }, []);


  
  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
    <Text style={styles.logo}>
    <Text style={{ fontWeight: 'bold', fontStyle: 'italic' }}>Crime Report</Text>
    <Text style={styles.logoSub}> App</Text></Text>
    <Text style={styles.subtitle}>Notification Inbox</Text>
     
   <View style={{ position: 'absolute', top: 40, right: 500, zIndex: 10 }}>
   <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
   <Ionicons name="arrow-back" size={20} color="#f5dd90" />
   <Text style={styles.backText}>Back</Text>
   </TouchableOpacity>
   </View>

        {notifications.length === 0 ? (
          <Text style={styles.noDataText}>No notifications yet.</Text>
        ) : (
          notifications.map((notif, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.card, !notif.is_read && styles.unreadCard]}
              onPress={() => openNotification(notif)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{notif.title}</Text>
                {!notif.is_read && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Unread</Text>
                  </View>
                )}
                <TouchableOpacity onPress={() => handleDelete(notif.id)}>
                <Ionicons name="trash" size={20} color="#ef5350" style={{ marginLeft: 10 }} />
                </TouchableOpacity>

              </View>
              <Text style={styles.cardMessage} numberOfLines={1}>{notif.message}</Text>
            </TouchableOpacity>
          ))
        )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    height:'100%',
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

  card: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderColor: '#333',
    borderWidth: 1,
  },
  unreadCard: {
    borderColor: '#f5dd90',
    shadowColor: '#f5dd90',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: '#f5dd90',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cardMessage: {
    color: '#fff',
    marginTop: 6,
    fontSize: 14,
  },
  badge: {
    backgroundColor: '#f5dd90',
    paddingHorizontal: 8,
    borderRadius: 20,
  },
  badgeText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
  noDataText: {
    color: '#bbb',
    textAlign: 'center',
    marginTop: 30,
    fontStyle: 'italic',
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
