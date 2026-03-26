import { useState, useEffect, useCallback, useRef } from "react";

type PermissionState = "granted" | "denied" | "default" | "unsupported";

interface UsePushNotificationsReturn {
  permission: PermissionState;
  isSupported: boolean;
  requestPermission: () => Promise<boolean>;
  showNotification: (title: string, options?: NotificationOptions) => void;
  playNotificationSound: () => void;
}

// Create a simple notification sound using Web Audio API
const createNotificationSound = (): AudioContext | null => {
  try {
    return new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  } catch {
    return null;
  }
};

export const usePushNotifications = (): UsePushNotificationsReturn => {
  const [permission, setPermission] = useState<PermissionState>("default");
  const isSupported = typeof window !== "undefined" && "Notification" in window;
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (isSupported) {
      setPermission(Notification.permission as PermissionState);
    } else {
      setPermission("unsupported");
    }
  }, [isSupported]);

  const playNotificationSound = useCallback(() => {
    try {
      // Create audio context on first use (due to browser autoplay policies)
      if (!audioContextRef.current) {
        audioContextRef.current = createNotificationSound();
      }
      
      const audioContext = audioContextRef.current;
      if (!audioContext) return;

      // Resume context if suspended (browser autoplay policy)
      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const currentTime = audioContext.currentTime;
      
      // Create a pleasant notification chime
      const oscillator1 = audioContext.createOscillator();
      const oscillator2 = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Two-tone chime (C5 and E5)
      oscillator1.frequency.setValueAtTime(523.25, currentTime); // C5
      oscillator2.frequency.setValueAtTime(659.25, currentTime); // E5

      oscillator1.type = "sine";
      oscillator2.type = "sine";

      // Envelope: quick attack, medium decay
      gainNode.gain.setValueAtTime(0, currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, currentTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.4);

      oscillator1.start(currentTime);
      oscillator2.start(currentTime);
      oscillator1.stop(currentTime + 0.4);
      oscillator2.stop(currentTime + 0.4);
    } catch (error) {
      console.error("Error playing notification sound:", error);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      console.warn("Push notifications are not supported in this browser");
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result as PermissionState);
      return result === "granted";
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }, [isSupported]);

  const showNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!isSupported || permission !== "granted") {
        return;
      }

      try {
        const notification = new Notification(title, {
          icon: "/favicon.ico",
          badge: "/favicon.ico",
          ...options,
        });

        notification.onclick = () => {
          window.focus();
          notification.close();
          if (options?.data?.url) {
            window.location.href = options.data.url;
          }
        };

        // Auto-close after 5 seconds
        setTimeout(() => notification.close(), 5000);
      } catch (error) {
        console.error("Error showing notification:", error);
      }
    },
    [isSupported, permission]
  );

  return {
    permission,
    isSupported,
    requestPermission,
    showNotification,
    playNotificationSound,
  };
};
