import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, useContext } from 'react';
import { FlatList, Text, TouchableOpacity, View, ActivityIndicator, Alert } from 'react-native';
import { getStoredNotifications } from '../../services/notifications';
import { getNotifications, markNotificationAsRead } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import NotificationForm from './NotificationForm';
import styles from './NotificationStyles';
import BackButton from '../../components/BackButton';

export default function NotificationListScreen() {
  const { token, user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    loadNotifications();
  }, [token]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      // Intentar cargar desde BD, si falla usar solo locales
      try {
        const dbNotifications = await getNotifications(token);
        setNotifications(dbNotifications);
      } catch (err) {
        // Si falla BD, usar solo locales
        const stored = await getStoredNotifications();
        setNotifications(stored);
      }
    } catch (err) {
      console.error('Error al cargar notificaciones:', err);
      const stored = await getStoredNotifications();
      setNotifications(stored);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const result = await markNotificationAsRead(notificationId, token);
      // Si el endpoint no existe (retorna null), marcamos como leída localmente
      if (result === null) {
        // Actualizar estado local sin recargar desde el servidor
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === notificationId 
              ? { ...notif, read: true, isRead: true }
              : notif
          )
        );
      } else {
        // Si funcionó, recargar desde el servidor
        loadNotifications();
      }
    } catch (err) {
      console.error('Error al marcar como leída:', err);
      // Si falla, intentamos marcar localmente de todas formas
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, read: true, isRead: true }
            : notif
        )
      );
    }
  };

  const renderNotification = ({ item }) => {
    const isRead = item.read || item.isRead;
    const notificationDate = item.createdAt || item.date || item.data?.date || Date.now();

    return (
      <TouchableOpacity
        style={[styles.notificationCard, isRead && styles.notificationCardRead]}
        onPress={() => {
          if (item.id && !isRead) {
            handleMarkAsRead(item.id);
          }
        }}
      >
        <Ionicons
          name={isRead ? 'notifications-outline' : 'notifications'}
          size={24}
          color={isRead ? '#8e92a1' : '#004272'}
          style={styles.icon}
        />
        <View style={styles.content}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.title, isRead && styles.titleRead]}>{item.title}</Text>
            {!isRead && (
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: '#2586b8',
                  marginLeft: 8,
                }}
              />
            )}
          </View>
          <Text style={styles.body}>{item.body || item.message}</Text>
          <Text style={styles.date}>{new Date(notificationDate).toLocaleDateString()}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackButton />
      <Text style={styles.header}>Notificaciones</Text>

      {isAdmin && (
        <TouchableOpacity
          style={{
            backgroundColor: '#2586b8',
            borderRadius: 10,
            paddingVertical: 12,
            alignItems: 'center',
            marginBottom: 15,
            flexDirection: 'row',
            justifyContent: 'center',
          }}
          onPress={() => setShowForm(true)}
        >
          <Ionicons name="add-circle-outline" size={18} color="#fff" />
          <Text style={{ color: '#fff', fontWeight: 'bold', marginLeft: 7 }}>
            Crear notificación
          </Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <NotificationForm
          onClose={() => {
            setShowForm(false);
            loadNotifications();
          }}
        />
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#2586b8" />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          renderItem={renderNotification}
          ListEmptyComponent={<Text style={styles.empty}>No hay notificaciones</Text>}
        />
      )}
    </View>
  );
}
