import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5, MaterialIcons } from '@expo/vector-icons';

const features = [
  {
    name: 'Report Crime',
    icon: <MaterialIcons name="message" size={24} color="red" />,
    route: 'reportCrime',
  },
  {
    name: 'Feedback',
    icon: <MaterialIcons name="assessment" size={24} color="red" />,
    route: 'reportFeedback',
  },
  {
    name: 'My Profile',
    icon: <FontAwesome5 name="user" size={24} color="red" />,
    route: 'Profile',
  },
  {
    name: 'Notifications',
    icon: <FontAwesome5 name="bell" size={24} color="red" />,
    route: 'notification',
  },
];

export default function Landing() {
  const router = useRouter();
  const { width, height } = Dimensions.get('window');
  const usableHeight = height - 100;
  const boxSize = (usableHeight - 60) / 2;

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/(auth)'); // Redirect if no token
      }
      // Optional: Add backend verification for the token if needed
    };
    checkAuth();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Crime Report<Text style={styles.titleSub}> App</Text>
      </Text>
      <View style={styles.grid}>
        {features.map((item, index) => (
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 10,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    color: 'red',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  titleSub: {
    fontSize: 28,
    color: 'blue',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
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
});
