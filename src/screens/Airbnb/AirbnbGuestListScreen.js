import { Ionicons } from "@expo/vector-icons";
import React, { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Text, TouchableOpacity, View } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import {
    checkInAirbnbGuest,
    checkOutAirbnbGuest,
    deleteAirbnbGuest,
    getActiveAirbnbGuests,
    getAirbnbGuests,
} from "../../services/api";
import AirbnbGuestCard from "./AirbnbGuestCard";
import AirbnbGuestForm from "./AirbnbGuestForm";
import styles from "./AirbnbStyles";
import BackButton from "../../components/BackButton";

export default function AirbnbGuestListScreen() {
  const { token, user } = useContext(AuthContext);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, active
  const [showForm, setShowForm] = useState(false);

  // Normalizar rol del usuario
  const normalizeRole = (role) => {
    if (!role) return "";
    return role.toLowerCase().trim();
  };

  const userRole = normalizeRole(user?.role);

  // Permisos según rol
  const canRegister = userRole === "admin" || userRole === "administrador" || userRole === "owner" || userRole === "propietario";
  const canCheckInOut = userRole === "admin" || userRole === "administrador" || userRole === "security" || userRole === "seguridad";
  const canDelete = userRole === "admin" || userRole === "administrador" || userRole === "owner" || userRole === "propietario";
  const canViewAll = userRole === "admin" || userRole === "administrador" || userRole === "owner" || userRole === "propietario";
  const canViewActive = userRole === "admin" || userRole === "administrador" || userRole === "security" || userRole === "seguridad" || userRole === "owner" || userRole === "propietario";

  const fetchGuests = async () => {
    setLoading(true);
    try {
      const data =
        filter === "active"
          ? await getActiveAirbnbGuests(token)
          : await getAirbnbGuests(token);
      setGuests(data);
    } catch (err) {
      Alert.alert("Error", err.error || "No se pudieron obtener los huéspedes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, [token, filter]);

  const handleCheckIn = async (guestId) => {
    Alert.alert(
      "Check-in",
      "¿Confirmar check-in del huésped?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              await checkInAirbnbGuest(guestId, token);
              Alert.alert("¡Listo!", "Check-in realizado correctamente.");
              fetchGuests();
            } catch (err) {
              Alert.alert("Error", err.error || "No se pudo realizar el check-in.");
            }
          },
        },
      ]
    );
  };

  const handleCheckOut = async (guestId) => {
    Alert.alert(
      "Check-out",
      "¿Confirmar check-out del huésped?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              await checkOutAirbnbGuest(guestId, token);
              Alert.alert("¡Listo!", "Check-out realizado correctamente.");
              fetchGuests();
            } catch (err) {
              Alert.alert("Error", err.error || "No se pudo realizar el check-out.");
            }
          },
        },
      ]
    );
  };

  const handleDelete = async (guestId) => {
    Alert.alert(
      "¿Eliminar huésped?",
      "Esta acción es irreversible.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAirbnbGuest(guestId, token);
              Alert.alert("¡Listo!", "Huésped eliminado correctamente.");
              fetchGuests();
            } catch (err) {
              Alert.alert("Error", err.error || "No se pudo eliminar el huésped.");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Huéspedes Airbnb</Text>

      {/* Filtros */}
      <View style={{ flexDirection: "row", marginBottom: 15 }}>
        {canViewAll && (
          <TouchableOpacity
            style={{
              backgroundColor: filter === "all" ? "#2586b8" : "#e4ebf7",
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 8,
              marginRight: 8,
            }}
            onPress={() => setFilter("all")}
          >
            <Text
              style={{
                color: filter === "all" ? "#fff" : "#004272",
                fontWeight: "bold",
              }}
            >
              Todos
            </Text>
          </TouchableOpacity>
        )}
        {canViewActive && (
          <TouchableOpacity
            style={{
              backgroundColor: filter === "active" ? "#2586b8" : "#e4ebf7",
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 8,
            }}
            onPress={() => setFilter("active")}
          >
            <Text
              style={{
                color: filter === "active" ? "#fff" : "#004272",
                fontWeight: "bold",
              }}
            >
              Activos
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {canRegister && (
        <TouchableOpacity style={styles.formButton} onPress={() => setShowForm(true)}>
          <Ionicons name="add-circle-outline" size={18} color="#fff" />
          <Text style={styles.formButtonText}>Registrar huésped</Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <AirbnbGuestForm
          onClose={() => {
            setShowForm(false);
            fetchGuests();
          }}
        />
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#2586b8" />
      ) : (
        <FlatList
          data={guests}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AirbnbGuestCard
              guest={item}
              onCheckIn={canCheckInOut ? handleCheckIn : null}
              onCheckOut={canCheckInOut ? handleCheckOut : null}
              onDelete={canDelete ? handleDelete : null}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {filter === "active"
                ? "No hay huéspedes activos."
                : "No hay huéspedes registrados."}
            </Text>
          }
        />
      )}
    </View>
  );
}




