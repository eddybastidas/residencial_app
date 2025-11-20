import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
} from "@react-navigation/drawer";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import AdminDashboard from "../screens/AdminDashboard";
import AdminReportListScreen from "../screens/Reports/AdminReportListScreen";
import AirbnbGuestDashboard from "../screens/AirbnbGuestDashboard";
import AirbnbGuestListScreen from "../screens/Airbnb/AirbnbGuestListScreen";
import MyStayInfoScreen from "../screens/Airbnb/MyStayInfoScreen";
import ApartmentListScreen from "../screens/Apartment/ApartmentListScreen";
import EventListScreen from "../screens/Events/EventListScreen";
import LoginScreen from "../screens/Login/LoginScreen";
import MyPaymentsScreen from "../screens/Payments/MyPaymentsScreen";
import NotificationListScreen from "../screens/Notifications/NotificationListScreen";
import OwnerDashboard from "../screens/OwnerDashboard";
import PaymentListScreen from "../screens/Payments/PaymentListScreen";
import ReportListScreen from "../screens/Reports/ReportListScreen";
import ResidentListScreen from "../screens/Residents/ResidentListScreen";
import TenantDashboard from "../screens/TenantDashboard";

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

// Drawer personalizado para cerrar sesión
function CustomDrawerContent({ navigation }) {
  return (
    <DrawerContentScrollView>
      <DrawerItem
        label="Cerrar sesión"
        onPress={() => navigation.replace("Login")}
      />
    </DrawerContentScrollView>
  );
}

// Drawer para cada dashboard según el rol
function AdminDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: true }}>
      <Drawer.Screen
        name="AdminHome"
        component={AdminDashboard}
        options={{ title: "Panel Administrador" }}
      />
      <Drawer.Screen
        name="ApartmentList"
        component={ApartmentListScreen}
        options={{ title: "Apartamentos" }}
      />
      <Drawer.Screen
        name="PaymentList"
        component={PaymentListScreen}
        options={{ title: "Pagos" }}
      />
      <Drawer.Screen
        name="ResidentListScreen"
        component={ResidentListScreen}
        options={{ title: "Residentes" }}
      />
      <Drawer.Screen
        name="EventListScreen"
        component={EventListScreen}
        options={{ title: "Eventos" }}
      />
      <Drawer.Screen
        name="AdminReportListScreen"
        component={AdminReportListScreen}
        options={{ title: "Todos los Reportes" }}
      />
      <Drawer.Screen
        name="AirbnbGuestListScreen"
        component={AirbnbGuestListScreen}
        options={{ title: "Huéspedes Airbnb" }}
      />
      <Drawer.Screen
        name="NotificationListScreen"
        component={NotificationListScreen}
        options={{ title: "Notificaciones" }}
      />
    </Drawer.Navigator>
  );
}

function OwnerDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: true }}>
      <Drawer.Screen
        name="OwnerDashboard"
        component={OwnerDashboard}
        options={{ title: "Panel Propietario" }}
      />
      <Drawer.Screen
        name="ReportListScreen"
        component={ReportListScreen}
        options={{ title: "Reportes de Daño" }}
      />
      <Drawer.Screen
        name="MyPayments"
        component={MyPaymentsScreen}
        options={{ title: "Mis Pagos" }}
      />
      <Drawer.Screen
        name="NotificationListScreen"
        component={NotificationListScreen}
        options={{ title: "Notificaciones" }}
      />
    </Drawer.Navigator>
  );
}
function TenantDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: true }}>
      <Drawer.Screen
        name="TenantDashboard"
        component={TenantDashboard}
        options={{ title: "Panel Arrendatario" }}
      />
      <Drawer.Screen
        name="ReportListScreen"
        component={ReportListScreen}
        options={{ title: "Reportes" }}
      />
      <Drawer.Screen
        name="MyPayments"
        component={MyPaymentsScreen}
        options={{ title: "Mis Pagos" }}
      />
      <Drawer.Screen
        name="NotificationListScreen"
        component={NotificationListScreen}
        options={{ title: "Notificaciones" }}
      />
    </Drawer.Navigator>
  );
}
function AirbnbDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: true }}>
      <Drawer.Screen
        name="AirbnbGuestDashboard"
        component={AirbnbGuestDashboard}
        options={{ title: "Panel Huésped" }}
      />
      <Drawer.Screen
        name="MyStayInfo"
        component={MyStayInfoScreen}
        options={{ title: "Mi Estadía" }}
      />
      <Drawer.Screen
        name="EventListScreen"
        component={EventListScreen}
        options={{ title: "Eventos" }}
      />
      <Drawer.Screen
        name="NotificationListScreen"
        component={NotificationListScreen}
        options={{ title: "Notificaciones" }}
      />
    </Drawer.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="AdminDrawer" component={AdminDrawer} />
        <Stack.Screen name="OwnerDrawer" component={OwnerDrawer} />
        <Stack.Screen name="TenantDrawer" component={TenantDrawer} />
        <Stack.Screen name="AirbnbDrawer" component={AirbnbDrawer} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
