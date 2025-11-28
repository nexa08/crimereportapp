import React, { useEffect, useState, useRef } from 'react';
import {View,Text,StyleSheet,TouchableOpacity,Dimensions,Animated,Easing,FlatList,RefreshControl} from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import SessionGuard from '@/utils/session';
import BellWithBadge from '../bellbadge';
import { getItem,removeItem} from '../../utils/storage';
import { BASE_URL } from '@/utils/config';

export default function Landing() {
  const router = useRouter();
  const { width, height } = Dimensions.get('window');
  const usableHeight = height - 120;
  const boxSize = (usableHeight - 130) / 2;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-250)).current;
  const [unreadCount, setUnreadCount] = useState(0);

 useEffect(() => {
  const fetchUnreadCount = async () => {
    try {
      const token = await getItem('token');
      const res = await fetch(`${BASE_URL}/api/notification`, {
        method: 'GET',
        headers: { Authorization: token },
      });
      const data = await res.json();

    const unread = data.filter(n => n.is_read == 0).length;
      setUnreadCount(unread);
    } catch (e) {
      console.error('Fetch failed:', e);
    }
  };

  fetchUnreadCount();
}, []);


  const toggleDrawer = () => {
    if (drawerOpen) {
      Animated.timing(slideAnim, {
        toValue: -250,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start(() => setDrawerOpen(false));
    } else {
      setDrawerOpen(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    }
  };

  const handleLogout = async () => {
    await removeItem('token');
    router.replace('/(auth)');
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getItem('token');
      if (!token) {
        router.replace('/(auth)');
      }
    };
    checkAuth();
  }, []);

  const mainFeatures = [
    {
      name: 'Review Complaints',
      icon: <MaterialIcons name="mail" size={24} color="red" />,
      route: 'complaints',
    },
    {
      name: 'Review Reports',
      icon: <FontAwesome5 name="folder-open" size={24} color="red" />,
      route: 'crimereported',
    },
    {
      name: 'Notifications',
      icon: <BellWithBadge count={unreadCount} />,
      route: 'notification',
    },
    {
      name: 'Resolve Cases',
      icon: <FontAwesome5 name="check-circle" size={24} color="red" />,
      route: 'resolve',
    },
  ];

  const drawerItems = [
    {
      name: 'Review Reports',
      icon: <FontAwesome5 name="folder-open" size={24} color="red" />,
      route: 'crimereported',
    },
    {
      name: 'Resolve Cases',
      icon: <FontAwesome5 name="check-circle" size={24} color="red" />,
      route: 'reportFeedback',
    },
    {
      name: 'Message Staff',
      icon: <MaterialIcons name="edit" size={24} color="red" />,
      route: 'adminStaff',
    },
        {
      name: 'Notifications',
      icon: <BellWithBadge count={unreadCount}/>,
      route: 'notification',
    },
           {
      name: 'Add Staff',
      icon: <FontAwesome5 name="plus" size={24} color="red" />,
      route: 'staff',
    },
           {
      name: "Staff Messages",
      icon: <MaterialIcons name="mail" size={24} color="red" />,
      route: 'adminStaffConsult',
    },
       {
      name: 'My Profile',
      icon: <FontAwesome5 name="user" size={24} color="red" />,
      route: 'Profile',
    },

  ];

  return (
    <SessionGuard>
      <View style={styles.container}>
        {drawerOpen && (
          <TouchableOpacity style={styles.backdrop} onPress={toggleDrawer} />
        )}

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={toggleDrawer}>
            <MaterialIcons name="menu" size={28} color="white" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('Profile')}>
            <FontAwesome5 name="user-circle" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* App Title */}
        <Text style={styles.title}>Crime Report<Text style={styles.titleSub}> App</Text> </Text>

        {/* Grid */}
        <View style={styles.grid}>
          {mainFeatures.map((item, index) => (
            <TouchableOpacity
              key={item.name}
              style={[
                styles.card,
                {
                  width: width / 2 - 20,
                  height: boxSize,
                  marginRight: index % 2 === 0 ? 10 : 0,
                  marginBottom: 20,
                },
              ]}
              onPress={() => router.push(item.route)}
            >
              {item.icon}
              <Text style={styles.label}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Side Drawer */}
        <Animated.View style={[styles.drawer, { left: slideAnim }]}>
          <View style={styles.drawerTop}>
            <Text style={styles.drawerHeader}>Menu</Text>
            <TouchableOpacity onPress={toggleDrawer}>
              <MaterialIcons name="close" size={26} color="white" />
            </TouchableOpacity>
          </View>

          {drawerItems.map((item) => (
            <TouchableOpacity
              key={item.name}
              style={styles.drawerCard}
              onPress={() => {
                router.push(item.route);
                toggleDrawer();
              }}
            >
              {item.icon}
              <Text style={styles.drawerLabel}>{item.name}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.drawerCard} onPress={handleLogout}>
            <MaterialIcons name="logout" size={24} color="red" />
            <Text style={styles.drawerLabel}>Logout</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SessionGuard>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 10,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcome: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    color: 'red',
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  titleSub: {
    fontSize: 24,
    color: 'blue',
    fontWeight: 'bold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#f5dd90',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
  },
  label: {
    marginTop: 10,
    fontWeight: '600',
    color: 'darkblue',
    textAlign: 'center',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 250,
    backgroundColor: '#1a1a1a',
    padding: 20,
    zIndex: 999,
  },
  drawerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  drawerHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  drawerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5dd90',
    borderRadius: 15,
    padding: 10,
    marginBottom: 15,
  },
  drawerLabel: {
    marginLeft: 10,
    fontWeight: '600',
    color: 'darkblue',
    fontSize: 16,
  },
    subtitle: {
    textAlign: 'center',
    color: '#888',
    marginVertical: 16,
    fontSize: 14,
  },
  backdrop: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.4)',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 998,
  },
});
