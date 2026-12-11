import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, BackHandler, Keyboard, Linking, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

// The app is a native shell around the Investraders web app.
const WEB_APP_URL = process.env.EXPO_PUBLIC_WEB_APP_URL || 'https://www.investraders.net';
const START_URL = `${WEB_APP_URL}${WEB_APP_URL.includes('?') ? '&' : '?'}isMobileApp=true`;

// Google sign-in runs in the phone's browser (Google refuses embedded WebViews) and
// comes back to the app through this address (see "scheme" in app.json).
const AUTH_REDIRECT = 'investraders://auth-callback';

// Colours of the areas behind the system bars, matching the web app.
const TOP_BAR = '#2563eb';
const BOTTOM_LIGHT = '#f8fafc';
const BOTTOM_DARK = '#0e141b';

const hostOf = (url) => {
  const match = /^https?:\/\/([^/?#:]+)/i.exec(url || '');
  return match ? match[1].toLowerCase() : '';
};
const APP_HOST = hostOf(WEB_APP_URL).replace(/^www\./, '');
const isAppHost = (url) => {
  const host = hostOf(url);
  return host === APP_HOST || host.endsWith(`.${APP_HOST}`);
};
const isSupabase = (url) => hostOf(url).endsWith('.supabase.co');

// Pages that may load inside the app. Anything else (partner sites, video calls,
// documents, tel:, mailto:) opens in the phone's own apps, so a link can never take
// over the shell.
const staysInApp = (url) => {
  if (!url || url.startsWith('about:') || url.startsWith('blob:') || url.startsWith('data:')) return true;
  return isAppHost(url) || isSupabase(url);
};

function Shell() {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef(null);
  const lastAuthUrl = useRef(null);
  const [errorOccurred, setErrorOccurred] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [dark, setDark] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Android back button goes back in the site before leaving the app.
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  // Android draws the app edge to edge: the keyboard covers the page unless we make room.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => setKeyboardHeight(e.endCoordinates?.height || 0));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardHeight(0));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const deliverAuthResult = useCallback((url) => {
    if (!url || !url.startsWith(AUTH_REDIRECT) || lastAuthUrl.current === url) return;
    lastAuthUrl.current = url;
    webViewRef.current?.injectJavaScript(
      `window.__investradersAuthCallback && window.__investradersAuthCallback(${JSON.stringify(url)}); true;`,
    );
  }, []);

  // Some Android browsers return through the app link rather than the auth session.
  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => deliverAuthResult(url));
    return () => subscription.remove();
  }, [deliverAuthResult]);

  const handleMessage = useCallback(async (event) => {
    // Only the Investraders site may talk to the app.
    if (!isAppHost(event.nativeEvent.url)) return;
    let message;
    try { message = JSON.parse(event.nativeEvent.data); } catch { return; }

    if (message?.type === 'theme') {
      setDark(Boolean(message.dark));
    } else if (message?.type === 'oauth' && isSupabase(message.url)) {
      try {
        const result = await WebBrowser.openAuthSessionAsync(message.url, AUTH_REDIRECT);
        if (result.type === 'success') deliverAuthResult(result.url);
      } catch (error) {
        console.warn('Sign-in browser failed:', error);
      }
    }
  }, [deliverAuthResult]);

  const handleNavigationRequest = useCallback((request) => {
    const { url } = request;
    if (staysInApp(url)) return true;
    Linking.openURL(url).catch(() => {});
    return false;
  }, []);

  const handleRetry = () => {
    setErrorOccurred(false);
    webViewRef.current?.reload();
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={{ height: insets.top, backgroundColor: TOP_BAR }} />
      <WebView
        ref={webViewRef}
        source={{ uri: START_URL }}
        // Appended to the normal user agent: the site detects the app by this name.
        applicationNameForUserAgent="InvestradersMobileApp/1.0"
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        startInLoadingState
        allowsInlineMediaPlayback
        allowsBackForwardNavigationGestures
        pullToRefreshEnabled
        setSupportMultipleWindows={false}
        mixedContentMode="never"
        originWhitelist={['https://*', 'about:*', 'blob:*', 'data:*']}
        onMessage={handleMessage}
        onShouldStartLoadWithRequest={handleNavigationRequest}
        onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
        onLoadStart={() => setErrorOccurred(false)}
        onError={(syntheticEvent) => {
          console.warn('WebView error: ', syntheticEvent.nativeEvent);
          setErrorOccurred(true);
        }}
        onHttpError={(syntheticEvent) => {
          // Only a failing page of the site itself is an outage; a 404 on an image is not.
          const { statusCode, url } = syntheticEvent.nativeEvent;
          if (statusCode >= 500 && isAppHost(url)) setErrorOccurred(true);
        }}
        onRenderProcessGone={() => webViewRef.current?.reload()}
        onContentProcessDidTerminate={() => webViewRef.current?.reload()}
        renderLoading={() => (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color="#38bdf8" />
          </View>
        )}
        renderError={() => <View style={styles.overlay} />}
      />
      <View style={{ height: keyboardHeight > 0 ? keyboardHeight : insets.bottom, backgroundColor: dark ? BOTTOM_DARK : BOTTOM_LIGHT }} />

      {errorOccurred && (
        <View style={styles.overlay}>
          <Text style={styles.errorTitle}>No connection</Text>
          <Text style={styles.errorText}>
            Investraders could not be reached.{'\n'}Check your internet connection and try again.
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry} accessibilityRole="button">
            <Text style={styles.retryButtonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: TOP_BAR,
  },
  webview: {
    flex: 1,
    backgroundColor: BOTTOM_LIGHT,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    padding: 24,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
