import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  BackHandler,
  ActivityIndicator,
  Animated,
  Platform,
  Vibration,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as SplashScreen from 'expo-splash-screen';
import { Asset } from 'expo-asset';

// Keep splash visible until we're ready
SplashScreen.preventAutoHideAsync();

// ─── Colours (match the PWA theme) ─────────────────────────────────────────
const C = {
  bg:           '#0A0F2E',
  surface:      '#0D1535',
  surfaceDark:  '#070D24',
  border:       '#1E2D5A',
  purple:       '#7C3AED',
  purpleLight:  '#A78BFA',
  text:         '#E2E8F0',
  textMuted:    '#4A4A64',
  textBlue:     '#A5B4FC',
  orange:       '#F97316',
  green:        '#22C55E',
  red:          '#EF4444',
};

export default function App() {
  const webViewRef       = useRef(null);
  const fadeAnim         = useRef(new Animated.Value(1)).current;
  const [appReady,       setAppReady]       = useState(false);
  const [webViewReady,   setWebViewReady]   = useState(false);
  const [isOffline,      setIsOffline]      = useState(false);
  const [canGoBack,      setCanGoBack]      = useState(false);

  // ── Load assets & hide native splash ──────────────────────────────────
  useEffect(() => {
    async function prepare() {
      try {
        // Pre-load the PWA HTML from assets
        await Asset.loadAsync(require('../pwa/index.html'));
      } catch (e) {
        // non-fatal
      } finally {
        setAppReady(true);
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appReady) {
      await SplashScreen.hideAsync();
    }
  }, [appReady]);

  // ── Android back button ────────────────────────────────────────────────
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true; // consumed
      }
      return false;  // let system handle (exit)
    });
    return () => subscription.remove();
  }, [canGoBack]);

  // ── Fade in WebView once loaded ────────────────────────────────────────
  const handleWebViewLoad = () => {
    setWebViewReady(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  };

  // ── JavaScript injected into the WebView ──────────────────────────────
  // Exposes a ReactNativeBridge object so the PWA can call native features
  const INJECTED_JS = `
    (function() {
      window.ReactNativeBridge = {
        isNativeApp: function() { return true; },
        platform: 'android',
        vibrate: function(ms) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'vibrate', ms: ms || 50
          }));
        },
        isOnline: function() { return navigator.onLine; },
      };

      // Suppress the PWA install banner (not needed in native app)
      window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
      });

      // Tell the app we're running natively (hides the install banner)
      window.IS_NATIVE_APP = true;

      console.log('[HWTracker] Native bridge injected');
    })();
    true;
  `;

  // ── Handle messages from JS ────────────────────────────────────────────
  const handleMessage = (event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'vibrate') {
        Vibration.vibrate(Math.min(msg.ms || 50, 500));
      }
    } catch (_) {}
  };

  if (!appReady) return null;

  return (
    <View style={styles.root} onLayout={onLayoutRootView}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.surfaceDark}
        translucent={false}
      />

      {/* ── WebView ─────────────────────────────────────────────────── */}
      <Animated.View style={[styles.webViewContainer, { opacity: fadeAnim }]}>
        <WebView
          ref={webViewRef}
          // Load the bundled PWA HTML from assets
          source={
            Platform.OS === 'android'
              ? { uri: 'file:///android_asset/pwa/index.html' }
              : require('../pwa/index.html')
          }
          style={styles.webView}

          // Settings
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowFileAccess={true}
          allowUniversalAccessFromFileURLs={true}
          allowFileAccessFromFileURLs={true}
          originWhitelist={['*']}
          mixedContentMode="always"
          cacheEnabled={true}
          cacheMode="LOAD_DEFAULT"

          // Appearance
          backgroundColor={C.bg}

          // Meta viewport & scrolling
          scalesPageToFit={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"

          // Injection
          injectedJavaScriptBeforeContentLoaded={INJECTED_JS}

          // Callbacks
          onLoad={handleWebViewLoad}
          onLoadStart={() => setWebViewReady(false)}
          onNavigationStateChange={(navState) => {
            setCanGoBack(navState.canGoBack);
          }}
          onMessage={handleMessage}
          onError={() => setIsOffline(true)}
          onHttpError={() => {}}
          onContentProcessDidTerminate={() => webViewRef.current?.reload()}
        />
      </Animated.View>

      {/* ── Loading overlay ──────────────────────────────────────────── */}
      {!webViewReady && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <View style={styles.splashIcon}>
            <Text style={styles.splashCheck}>✓</Text>
          </View>
          <Text style={styles.splashTitle1}>HOMEWORK</Text>
          <Text style={styles.splashTitle2}>TRACKER</Text>
          <ActivityIndicator
            color={C.purple}
            size="large"
            style={{ marginTop: 40 }}
          />
        </View>
      )}

      {/* ── Offline banner ───────────────────────────────────────────── */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>⚠  No internet — running offline</Text>
          <TouchableOpacity
            onPress={() => {
              setIsOffline(false);
              webViewRef.current?.reload();
            }}
          >
            <Text style={styles.retryText}>RETRY</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: C.bg,
  },
  webView: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // Loading overlay
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: C.surfaceDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashIcon: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#0D1A4A',
    borderWidth: 1,
    borderColor: '#3730A3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  splashCheck: {
    fontSize: 34,
    color: C.purpleLight,
  },
  splashTitle1: {
    fontSize: 26,
    fontWeight: 'bold',
    color: C.purpleLight,
    letterSpacing: 1.5,
  },
  splashTitle2: {
    fontSize: 26,
    fontWeight: 'bold',
    color: C.text,
    letterSpacing: 1.5,
  },

  // Offline
  offlineBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(30,45,90,0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  offlineText: {
    flex: 1,
    color: C.text,
    fontSize: 12,
  },
  retryText: {
    color: C.purpleLight,
    fontWeight: 'bold',
    fontSize: 12,
    paddingLeft: 12,
  },
});
