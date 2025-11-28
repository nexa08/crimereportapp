import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Alert, Platform } from 'react-native';

// Dynamically require SweetAlert2 only on web
let Swal;
if (Platform.OS === 'web') {
  Swal = require('sweetalert2').default;
}

// Unified Web Alert
const webNotify = (title, body) => {
  if (typeof Swal !== 'undefined') {
    const text = `${title} ${body}`.toLowerCase().trim();

    let type = 'info'; // default
    if (text.includes('success') || text.includes('saved') || text.includes('done') || text.includes('resolved')) {
      type = 'success';
    } else if (text.includes('error') || text.includes('fail') || text.includes('wrong') ||text.includes('denied')) {
      type = 'error';
    } else if (text.includes('warn') || text.includes('caution')) {
      type = 'warning';
    } else if (text.includes('?') || text.includes('confirm')) {
      type = 'question';
    }else if (text.includes('Reversed') || text.includes('status reversed')){
      type = 'recycle';
    }

    console.log('Detected Icon Type:', type); // 🛠️ Debug

    Swal.fire({
      title,
      text: body,
      icon: type, // Must be one of: 'success', 'error', 'warning', 'info', 'question'
      confirmButtonText: 'OK',
    });
  } else {
    alert(`${title}\n\n${body}`);
  }
};


// 🔔 Local Notification Trigger
export const triggerLocalNotification = async (title, body) => {
  if (Platform.OS === 'web') {
    webNotify(title, body);
  } else {
 Alert.alert(title,body)
  }
};


