import React from "react";
import { AuthProvider } from "./src/context/AuthContext";
import AppNavigator from "./src/navigation/AppNavigator";
import { registerForPushNotificationsAsync, setupNotificationListener } from "./src/services/notifications";

export default function App() {
  React.useEffect(() => {
    registerForPushNotificationsAsync();
    const unsubscribe = setupNotificationListener((notification) => {
      console.log('Notification received:', notification);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

