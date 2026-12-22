import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  AppState,
  BackHandler,
  Image,
  Linking,
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

SplashScreen.preventAutoHideAsync().catch(() => {});

const WEBSITE_URL = 'https://sweetsoulsmatrimony.in/?app=1';
const API_BASE = 'https://sweetsoulsmatrimony.in';
const CHROME_MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

// Show in-app foreground notification banner + sound + badge
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('sweet-souls-alerts', {
      name: 'Sweet Souls Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#ec0075',
    });
  }

  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    return null;
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    const tokenRes = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    return tokenRes.data;
  } catch {
    return null;
  }
}

export default function App() {
  const webViewRef = useRef<WebView | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [webUrl, setWebUrl] = useState(WEBSITE_URL);
  const [appReady, setAppReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [offlineError, setOfflineError] = useState(false);
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [inAppBanner, setInAppBanner] = useState<{ title: string; body: string } | null>(null);
  const lastSyncedJwt = useRef<string | null>(null);

  // 0. Configure Native Google Sign-In once on startup
  useEffect(() => {
    if (Platform.OS !== 'web') {
      GoogleSignin.configure({
        webClientId:
          process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
          '68030438992-hlo8i737657flbhbvgu14nli7vvag9nb.apps.googleusercontent.com',
        offlineAccess: true,
        forceCodeForRefreshToken: true,
        scopes: ['profile', 'email'],
      });
    }
  }, []);

  const handleNativeGoogleSignIn = async () => {
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      await GoogleSignin.signOut().catch(() => {});
      const userInfo = await GoogleSignin.signIn();
      const idToken = (userInfo as any)?.data?.idToken || (userInfo as any)?.idToken || null;
      if (!idToken) {
        Alert.alert('Google Sign-In', 'No ID token received from Google. Please try again.');
        return;
      }
      const res = await fetch(`${API_BASE}/api/user/auth/google-native`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        Alert.alert('Google Sign-In Failed', data?.error || 'Could not verify Google account.');
        return;
      }
      if (expoPushToken) {
        syncPushTokenToBackend(data.token, expoPushToken);
      }
      const nextUrl = `${API_BASE}/?app=1&googleToken=${encodeURIComponent(data.token)}`;
      webViewRef.current?.injectJavaScript(`window.location.href = ${JSON.stringify(nextUrl)}; true;`);
    } catch (error: any) {
      if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
        return;
      } else if (error?.code === statusCodes.IN_PROGRESS) {
        return;
      } else if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Google Play Services', 'Google Play Services is not available or outdated.');
      } else if (String(error?.code) === '10' || String(error?.message || '').includes('DEVELOPER_ERROR')) {
        Alert.alert(
          'Google Sign-In Config (DEVELOPER_ERROR)',
          'SHA-1 fingerprint or Web Client ID mismatch in Google Cloud Console.'
        );
      } else {
        Alert.alert('Google Sign-In Error', error?.message || 'Unable to sign in with Google.');
      }
    }
  };

  // 1. Register Expo Push Notifications & listeners (In-App + External)
  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      if (token) setExpoPushToken(token);
    });

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const content = notification.request.content;
      setInAppBanner({
        title: content.title || 'Sweet Souls Matrimony',
        body: content.body || 'You have a new update',
      });
      setTimeout(() => setInAppBanner(null), 4500);
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      if (data?.type === 'message') {
        webViewRef.current?.injectJavaScript(`window.location.href = '${WEBSITE_URL}/chats'; true;`);
      } else {
        webViewRef.current?.injectJavaScript(`window.location.href = '${WEBSITE_URL}/home'; true;`);
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  // 2. Android Hardware Back Button -> WebView Back
  useEffect(() => {
    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [canGoBack]);

  // 2.5 Handle Deep Links (e.g. Forgot Password ?resetToken=... opened in app)
  useEffect(() => {
    const handleUrl = (incomingUrl: string | null) => {
      if (!incomingUrl) return;
      if (incomingUrl.includes('resetToken=')) {
        const sep = incomingUrl.includes('?') ? '&' : '?';
        const target = incomingUrl.includes('app=1') ? incomingUrl : `${incomingUrl}${sep}app=1`;
        setWebUrl(target);
      }
    };
    Linking.getInitialURL().then(handleUrl).catch(() => {});
    const sub = Linking.addEventListener('url', (ev) => handleUrl(ev.url));
    return () => sub.remove();
  }, []);

  // 2.6 Refresh WebView user/subscription when returning from external UPI / Razorpay browser
  const openedExternalPayment = useRef(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && openedExternalPayment.current) {
        openedExternalPayment.current = false;
        webViewRef.current?.injectJavaScript(`window.location.href = '${API_BASE}/?app=1'; true;`);
      }
    });
    return () => sub.remove();
  }, []);

  // 3. Bridge JWT from WebView -> Register Expo Push Token on shared backend
  const syncPushTokenToBackend = async (jwtToken: string, pushToken: string) => {
    if (!jwtToken || !pushToken || lastSyncedJwt.current === `${jwtToken}:${pushToken}`) return;
    try {
      await fetch(`${API_BASE}/api/messaging/push-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({ expoPushToken: pushToken }),
      });
      lastSyncedJwt.current = `${jwtToken}:${pushToken}`;
    } catch {
      // retry on next navigation
    }
  };

  // Safety fallback: never stay stuck on splash longer than 3.5s even on slow network
  useEffect(() => {
    const fallback = setTimeout(() => setAppReady(true), 3500);
    return () => clearTimeout(fallback);
  }, []);

  // Seamless full-bleed splash fade-out ONLY after React inside WebView paints (APP_READY)
  useEffect(() => {
    if (!appReady) return;
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setSplashDone(true);
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [appReady, fadeAnim]);

  const handleWebMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg?.type === 'APP_READY') {
        setAppReady(true);
      } else if (msg?.type === 'AUTH_TOKEN' && msg.token && expoPushToken) {
        syncPushTokenToBackend(msg.token, expoPushToken);
      } else if (msg?.type === 'GOOGLE_SIGNIN_REQUEST') {
        handleNativeGoogleSignIn();
      }
    } catch {
      // ignore non-JSON messages
    }
  };

  // Skip web 5s curtain inside native app (native app uses image copy.png splash) & bridge auth token
  const injectedBeforeLoadJs = `
    (function() {
      try {
        sessionStorage.setItem('sweetSoulsIntroPlayed', 'true');
      } catch (e) {}
    })();
    true;
  `;

  const injectedBridgeJs = `
    (function() {
      function sendAuth() {
        try {
          var t = localStorage.getItem('sweet_souls_user_token');
          if (t && window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'AUTH_TOKEN', token: t }));
          }
        } catch (e) {}
      }
      sendAuth();
      setInterval(sendAuth, 5000);
    })();
    true;
  `;

  return (
    <SafeAreaProvider style={styles.root}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <RNStatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
        <StatusBar style="dark" backgroundColor="#fdf2f8" />

        {/* In-App Notification Banner */}
        {inAppBanner && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setInAppBanner(null);
              webViewRef.current?.injectJavaScript(`window.location.href='${WEBSITE_URL}/chats'; true;`);
            }}
            style={styles.banner}
          >
            <Text style={styles.bannerTitle}>{inAppBanner.title}</Text>
            <Text style={styles.bannerBody} numberOfLines={2}>
              {inAppBanner.body}
            </Text>
          </TouchableOpacity>
        )}

        {offlineError ? (
          <View style={styles.offlineBox}>
            <Text style={styles.offlineTitle}>Unable to Connect</Text>
            <Text style={styles.offlineText}>
              Please check your internet connection and try again.
            </Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => {
                setOfflineError(false);
                setAppReady(false);
                setSplashDone(false);
                fadeAnim.setValue(1);
                webViewRef.current?.reload();
              }}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <WebView
            ref={webViewRef}
            source={{ uri: webUrl }}
            style={styles.webview}
            userAgent={CHROME_MOBILE_UA}
            setSupportMultipleWindows={false}
            javaScriptEnabled
            javaScriptCanOpenWindowsAutomatically
            domStorageEnabled
            cacheEnabled
            cacheMode="LOAD_NO_CACHE"
            androidLayerType="hardware"
            mixedContentMode="compatibility"
            allowsBackForwardNavigationGestures
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            injectedJavaScriptBeforeContentLoaded={injectedBeforeLoadJs}
            injectedJavaScript={injectedBridgeJs}
            onMessage={handleWebMessage}
            onError={() => {
              SplashScreen.hideAsync().catch(() => {});
              setAppReady(true);
              setSplashDone(true);
              setOfflineError(true);
            }}
            onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
            onShouldStartLoadWithRequest={(req) => {
              const url = req.url || '';
              if (url.startsWith('https://rzp.io/') || url.startsWith('https://pages.razorpay.com/')) {
                openedExternalPayment.current = true;
                Linking.openURL(url).catch(() => {});
                return false;
              }
              if (url.startsWith('intent://')) {
                const schemeMatch = url.match(/scheme=([^;]+)/);
                const fallbackMatch = url.match(/S\.browser_fallback_url=([^;]+)/);
                const scheme = schemeMatch ? schemeMatch[1] : 'upi';
                const cleanUrl = `${scheme}://${url.slice('intent://'.length).split('#Intent;')[0]}`;
                Linking.openURL(cleanUrl).catch(() => {
                  if (fallbackMatch?.[1]) {
                    Linking.openURL(decodeURIComponent(fallbackMatch[1])).catch(() => {});
                  }
                });
                return false;
              }
              if (
                url.startsWith('tel:') ||
                url.startsWith('mailto:') ||
                url.startsWith('whatsapp:') ||
                url.startsWith('upi:') ||
                url.startsWith('tez:') ||
                url.startsWith('phonepe:') ||
                url.startsWith('paytmmp:') ||
                url.startsWith('gpay:') ||
                url.startsWith('bhim:')
              ) {
                Linking.openURL(url).catch(() => {});
                return false;
              }
              return true;
            }}
          />
        )}

        {!splashDone && !offlineError && (
          <Animated.View
            pointerEvents="none"
            onLayout={() => {
              // Hand off from OS splash to full-bleed JS splash immediately with zero white flash
              SplashScreen.hideAsync().catch(() => {});
            }}
            style={[styles.splashOverlay, { opacity: fadeAnim }]}
          >
            <Image
              source={require('./assets/splash.png')}
              style={styles.splashImage}
              resizeMode="cover"
            />
          </Animated.View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fdf2f8' },
  container: { flex: 1, backgroundColor: '#fdf2f8' },
  webview: { flex: 1, backgroundColor: '#fdf2f8' },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fdf2f8',
    zIndex: 99,
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
  banner: {
    position: 'absolute',
    top: 48,
    left: 14,
    right: 14,
    zIndex: 99,
    backgroundColor: '#0c1f57',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#ec0075',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  bannerTitle: { color: '#ff7ec0', fontWeight: '800', fontSize: 12 },
  bannerBody: { color: '#ffffff', fontWeight: '600', fontSize: 12, marginTop: 2 },
  offlineBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  offlineTitle: { fontSize: 18, fontWeight: '800', color: '#0c1f57' },
  offlineText: { fontSize: 13, color: '#475569', textAlign: 'center', marginTop: 8 },
  retryBtn: {
    marginTop: 16,
    backgroundColor: '#ec0075',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 999,
  },
  retryText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
