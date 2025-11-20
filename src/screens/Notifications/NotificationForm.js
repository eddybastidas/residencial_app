import { Ionicons } from '@expo/vector-icons';
import { useContext, useState, useEffect } from 'react';
import { Alert, Modal, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { createNotification, sendNotificationToUsers } from '../../services/api';
import { getUsers } from '../../services/api';
import { Picker } from '@react-native-picker/picker';
import styles from './NotificationStyles';

export default function NotificationForm({ onClose }) {
  const { token, user } = useContext(AuthContext);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetRole, setTargetRole] = useState('all'); // all, admin, owner, tenant, airbnb_guest
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const fetchUsers = async () => {
    try {
      const data = await getUsers(token);
      setUsers(data);
    } catch (err) {
      console.error('Error al obtener usuarios:', err);
    }
  };

  const handleSubmit = async () => {
    if (!title || !body) {
      Alert.alert('Campos obligatorios', 'Debes completar título y mensaje.');
      return;
    }

    try {
      const notificationData = {
        title,
        body,
        userId: user?.id,
      };

      // Si se seleccionó un rol específico, enviar a ese rol
      if (targetRole !== 'all') {
        await sendNotificationToUsers(
          {
            title,
            body,
            targetRoles: [targetRole],
          },
          token
        );
      } else {
        // Crear notificación general
        await createNotification(notificationData, token);
      }

      Alert.alert('¡Listo!', 'Notificación creada correctamente.');
      setTitle('');
      setBody('');
      setTargetRole('all');
      onClose && onClose();
    } catch (err) {
      Alert.alert('Error', err.error || 'No se pudo crear la notificación.');
    }
  };

  return (
    <Modal visible animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            <Ionicons name="notifications-outline" size={19} color="#2586b8" /> Crear notificación
          </Text>
          <ScrollView style={{ width: '100%' }} keyboardShouldPersistTaps="handled">
            <Text style={styles.inputLabel}>Título *</Text>
            <TextInput
              style={styles.input}
              placeholder="Título de la notificación"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.inputLabel}>Mensaje *</Text>
            <TextInput
              style={styles.input}
              placeholder="Mensaje de la notificación"
              value={body}
              onChangeText={setBody}
              multiline
              numberOfLines={4}
            />

            <Text style={styles.inputLabel}>Enviar a</Text>
            <View style={[styles.input, { marginBottom: 10 }]}>
              <Picker selectedValue={targetRole} onValueChange={setTargetRole} style={{ width: '100%' }}>
                <Picker.Item label="Todos los usuarios" value="all" />
                <Picker.Item label="Administradores" value="admin" />
                <Picker.Item label="Propietarios" value="owner" />
                <Picker.Item label="Arrendatarios" value="tenant" />
                <Picker.Item label="Huéspedes Airbnb" value="airbnb_guest" />
              </Picker>
            </View>

            <TouchableOpacity style={styles.formButton} onPress={handleSubmit}>
              <Ionicons name="send" size={18} color="#fff" />
              <Text style={styles.formButtonText}>Enviar notificación</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

