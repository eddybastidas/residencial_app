import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./AirbnbStyles";

export default function AirbnbGuestCard({ guest, onCheckIn, onCheckOut, onDelete }) {
  const getStatusColor = (status) => {
    switch (status) {
      case "checked_in":
        return "#39c079";
      case "checked_out":
        return "#8e92a1";
      case "pending":
        return "#eac73f";
      default:
        return "#8e92a1";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "checked_in":
        return "Check-in realizado";
      case "checked_out":
        return "Check-out realizado";
      case "pending":
        return "Pendiente";
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <View style={styles.card}>
      <Ionicons
        name="person-circle-outline"
        size={32}
        color={getStatusColor(guest.status)}
        style={styles.cardIcon}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>
          {guest.name || guest.guestName || "Sin nombre"}
        </Text>
        <Text style={styles.cardDesc}>
          {guest.email || guest.guestEmail || "Sin email"}
        </Text>
        {guest.cedula || guest.identification ? (
          <Text style={styles.cardMeta}>
            Cédula: {guest.cedula || guest.identification}
          </Text>
        ) : null}
        {guest.numberOfGuests || guest.guestCount ? (
          <Text style={styles.cardMeta}>
            Número de huéspedes: {guest.numberOfGuests || guest.guestCount}
          </Text>
        ) : null}
        {guest.apartment && (
          <Text style={styles.cardMeta}>
            Apto: Torre {guest.apartment.tower}, #{guest.apartment.number}
          </Text>
        )}
        <View style={{ flexDirection: "row", marginTop: 8, alignItems: "center" }}>
          <View
            style={{
              backgroundColor: getStatusColor(guest.status),
              paddingVertical: 4,
              paddingHorizontal: 8,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 11 }}>
              {getStatusLabel(guest.status)}
            </Text>
          </View>
        </View>
        <Text style={styles.cardMeta}>
          Check-in: {formatDate(guest.checkInDate || guest.checkInDate)} • Check-out:{" "}
          {formatDate(guest.checkOutDate || guest.checkOutDate)}
        </Text>
        {guest.checkInDate && !guest.checkOutDate && (
          <Text style={[styles.cardMeta, { color: "#eac73f" }]}>
            Huésped activo
          </Text>
        )}

        {/* Botones de acción */}
        <View style={{ flexDirection: "row", marginTop: 10, flexWrap: "wrap" }}>
          {guest.status !== "checked_in" && onCheckIn && (
            <TouchableOpacity
              style={{
                backgroundColor: "#39c079",
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 6,
                marginRight: 8,
                marginBottom: 8,
              }}
              onPress={() => onCheckIn(guest.id)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 12 }}>
                Check-in
              </Text>
            </TouchableOpacity>
          )}
          {guest.status === "checked_in" && onCheckOut && (
            <TouchableOpacity
              style={{
                backgroundColor: "#2586b8",
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 6,
                marginRight: 8,
                marginBottom: 8,
              }}
              onPress={() => onCheckOut(guest.id)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 12 }}>
                Check-out
              </Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={{
                backgroundColor: "#ed4b4b",
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 6,
                marginBottom: 8,
              }}
              onPress={() => onDelete(guest.id)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 12 }}>
                Eliminar
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}




