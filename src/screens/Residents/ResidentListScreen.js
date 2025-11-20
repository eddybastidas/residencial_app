import { Ionicons } from "@expo/vector-icons";
import React, { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Modal, Text, TextInput, TouchableOpacity, View } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { assignUserRole, deleteUser, getUsers } from "../../services/api";
import styles from "./ResidentStyles";
import UserForm from "./UserForm";
import BackButton from "../../components/BackButton";

const RESIDENT_TYPES = [
  { key: "all", label: "Todos" },
  { key: "owner", label: "Dueño" },
  { key: "tenant", label: "Arrendatario" },
  { key: "airbnb_guest", label: "Airbnb" },
];

export default function ResidentListScreen() {
  const { token } = useContext(AuthContext);
  const [residents, setResidents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showOptions, setShowOptions] = useState(false);

  useEffect(() => {
    fetchResidents();
  }, [token]);

  const fetchResidents = async () => {
    setLoading(true);
    try {
      const data = await getUsers(token);
      setResidents(data);
    } catch (err) {
      Alert.alert("Error", err.error || "No se pudo obtener los residentes.");
    } finally {
      setLoading(false);
    }
  };

  // Actualización: filtrado compuesto
  const filteredResidents = residents.filter((r) => {
    const matchesRole = filter === "all" || r.role === filter;
    const matchesSearch = r.name.toLowerCase().includes(search.trim().toLowerCase());
    return matchesRole && matchesSearch;
  });

  const handleDelete = (userId) => {
    Alert.alert(
      "¿Eliminar usuario?",
      "Esta acción es irreversible.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteUser(userId, token);
              Alert.alert("¡Listo!", "Usuario eliminado correctamente.");
              fetchResidents();
            } catch (err) {
              Alert.alert("Error", err.error || "No se pudo eliminar el usuario.");
            }
          },
        },
      ]
    );
  };

  const handleChangeRole = (user, newRole) => {
    Alert.alert(
      "Cambiar rol",
      `¿Cambiar rol de ${user.name} a ${newRole === "owner" ? "Propietario" : newRole === "tenant" ? "Arrendatario" : newRole === "admin" ? "Administrador" : "Huésped Airbnb"}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {
            try {
              await assignUserRole(user.id, newRole, token);
              Alert.alert("¡Listo!", "Rol actualizado correctamente.");
              fetchResidents();
            } catch (err) {
              // Si el endpoint no existe (404), informar al usuario
              if (err.statusCode === 404 || err.error?.includes("no encontrada")) {
                Alert.alert(
                  "Funcionalidad no disponible",
                  "El backend no tiene configurado el endpoint para cambiar roles. Por favor, edita el usuario para cambiar su rol."
                );
              } else {
                Alert.alert("Error", err.error || "No se pudo cambiar el rol.");
              }
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Residentes del conjunto</Text>
      
      <TouchableOpacity
        style={{
          backgroundColor: "#2586b8",
          borderRadius: 10,
          paddingVertical: 12,
          alignItems: "center",
          marginBottom: 15,
          flexDirection: "row",
          justifyContent: "center",
        }}
        onPress={() => {
          setSelectedUser(null);
          setShowForm(true);
        }}
      >
        <Ionicons name="add-circle-outline" size={18} color="#fff" />
        <Text style={{ color: "#fff", fontWeight: "bold", marginLeft: 7 }}>Crear usuario</Text>
      </TouchableOpacity>

      {showForm && (
        <UserForm
          user={selectedUser}
          mode={selectedUser ? "edit" : "create"}
          onClose={() => {
            setShowForm(false);
            setSelectedUser(null);
            fetchResidents();
          }}
        />
      )}

      <View style={styles.filterBar}>
        {RESIDENT_TYPES.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[
              styles.filterBtn,
              filter === t.key && styles.filterBtnSelected
            ]}
            onPress={() => setFilter(t.key)}
          >
            <Text
              style={[
                styles.filterText,
                filter === t.key && styles.filterTextSelected
              ]}
            >{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar por nombre..."
        value={search}
        onChangeText={setSearch}
      />
      {loading ? (
        <ActivityIndicator size="large" color="#00628b" />
      ) : (
        <FlatList
          data={filteredResidents}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay residentes en esta categoría.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onLongPress={() => {
                setSelectedUser(item);
                setShowOptions(true);
              }}
            >
              <Ionicons
                name={item.role === "owner" ? "person-circle" :
                      item.role === "tenant" ? "people-circle" : 
                      item.role === "admin" ? "person-circle" : "home"}
                size={32}
                color={item.role === "owner" ? "#25b884" :
                      item.role === "tenant" ? "#e6c863" : 
                      item.role === "admin" ? "#004272" : "#009acf"}
                style={styles.cardIcon}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSub}>{item.email}</Text>
                <Text style={styles.cardType}>
                  {item.role === "owner"
                    ? "Dueño"
                    : item.role === "tenant"
                    ? "Arrendatario"
                    : item.role === "admin"
                    ? "Administrador"
                    : "Airbnb"}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal de opciones */}
      <Modal visible={showOptions} transparent animationType="fade">
        <View style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.22)",
          justifyContent: "center",
          alignItems: "center",
        }}>
          <View style={{
            backgroundColor: "#fff",
            borderRadius: 16,
            padding: 20,
            width: "80%",
            maxWidth: 300,
          }}>
            <Text style={{
              fontSize: 18,
              fontWeight: "bold",
              marginBottom: 15,
              color: "#004272",
            }}>
              Opciones de {selectedUser?.name}
            </Text>
            
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: "#e4ebf7",
              }}
              onPress={() => {
                setShowOptions(false);
                setShowForm(true);
              }}
            >
              <Ionicons name="pencil" size={20} color="#2586b8" />
              <Text style={{ marginLeft: 10, color: "#004272", fontWeight: "600" }}>
                Editar usuario
              </Text>
            </TouchableOpacity>

            {selectedUser?.role !== "admin" && (
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: "#e4ebf7",
                }}
                onPress={() => {
                  setShowOptions(false);
                  const roles = ["owner", "tenant", "airbnb_guest"];
                  const currentIndex = roles.indexOf(selectedUser.role);
                  const nextRole = roles[(currentIndex + 1) % roles.length];
                  handleChangeRole(selectedUser, nextRole);
                }}
              >
                <Ionicons name="swap-horizontal" size={20} color="#e6c863" />
                <Text style={{ marginLeft: 10, color: "#004272", fontWeight: "600" }}>
                  Cambiar rol
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 12,
                borderBottomWidth: selectedUser?.role !== "admin" ? 1 : 0,
                borderBottomColor: "#e4ebf7",
              }}
              onPress={() => {
                setShowOptions(false);
                handleDelete(selectedUser.id);
              }}
            >
              <Ionicons name="trash" size={20} color="#ed4b4b" />
              <Text style={{ marginLeft: 10, color: "#ed4b4b", fontWeight: "600" }}>
                Eliminar usuario
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                marginTop: 15,
                paddingVertical: 10,
                alignItems: "center",
              }}
              onPress={() => {
                setShowOptions(false);
                setSelectedUser(null);
              }}
            >
              <Text style={{ color: "#999", fontWeight: "600" }}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
