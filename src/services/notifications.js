import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as Notifications from 'expo-notifications';
import API_BASE_URL from '../config/api';

const API = API_BASE_URL; 


// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Register for push notifications
export const registerForPushNotificationsAsync = async () => {
  let token;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    alert('Failed to get push token for push notification!');
    return;
  }
  token = (await Notifications.getExpoPushTokenAsync()).data;
  console.log(token);

  // Store token locally
  await AsyncStorage.setItem('expoPushToken', token);

  return token;
};

// Send notification to specific users
export const sendNotification = async (to, title, body, data = {}) => {
  const message = {
    to,
    sound: 'default',
    title,
    body,
    data,
  };

  try {
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
    return response;
  } catch (error) {
    console.error('Error sending notification:', error);
  }
};

// Get user tokens from backend
export const getUserTokens = async (userIds, token) => {
  try {
    const res = await axios.post(`${API}/api/notifications/tokens`, { userIds }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data.data;
  } catch (err) {
    console.error('Error getting user tokens:', err);
    return [];
  }
};

// Notify users when event is created (admin -> tenant/owner)
export const notifyEventCreation = async (event, token) => {
  // Obtener tokens de todos los usuarios con rol tenant y owner
  try {
    // El backend debe devolver tokens de usuarios con roles 'tenant' y 'owner'
    const tenantTokens = await getUserTokens(['tenant'], token);
    const ownerTokens = await getUserTokens(['owner'], token);
    const allTokens = [...tenantTokens, ...ownerTokens];
    
    const promises = allTokens.map(pushToken =>
      sendNotification(pushToken, 'Nuevo Evento', `Se ha creado un evento: ${event.title}`, {
        type: 'event',
        eventId: event.id
      })
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('Error notifying event creation:', error);
  }
};

// Notify admin when report is created (tenant/owner -> admin)
export const notifyReportCreation = async (report, token) => {
  // Obtener tokens de todos los usuarios con rol admin
  try {
    const adminTokens = await getUserTokens(['admin'], token);
    const promises = adminTokens.map(pushToken =>
      sendNotification(pushToken, 'Nuevo Reporte', `Se ha creado un reporte: ${report.title}`, {
        type: 'report',
        reportId: report.id
      })
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('Error notifying report creation:', error);
  }
};

// Get stored notifications
export const getStoredNotifications = async () => {
  try {
    const notifications = await AsyncStorage.getItem('notifications');
    return notifications ? JSON.parse(notifications) : [];
  } catch (error) {
    console.error('Error getting stored notifications:', error);
    return [];
  }
};

// Store notification locally
export const storeNotification = async (notification) => {
  try {
    const notifications = await getStoredNotifications();
    notifications.unshift(notification);
    await AsyncStorage.setItem('notifications', JSON.stringify(notifications.slice(0, 50))); // Keep last 50
  } catch (error) {
    console.error('Error storing notification:', error);
  }
};

// Listen for incoming notifications
export const setupNotificationListener = (callback) => {
  const subscription = Notifications.addNotificationReceivedListener(notification => {
    storeNotification(notification.request.content);
    if (callback) callback(notification);
  });

  const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
    console.log('Notification response:', response);
  });

  return () => {
    subscription.remove();
    responseSubscription.remove();
  };
};
