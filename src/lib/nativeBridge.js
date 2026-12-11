/**
 * Bridge between the web app and the Investraders Android app, which shows this
 * website inside a WebView.
 *
 * Google sign-in: Google refuses sign-in from embedded WebViews, so inside the app
 * the sign-in page is opened in the phone's own browser (Chrome Custom Tabs). Google
 * then redirects to investraders://auth-callback, the app catches that address and
 * hands it back here, and the session is created in the WebView.
 *
 * Theme: the app colours the system bars to match the page.
 */

import { supabase } from '@/lib/supabase';

export const NATIVE_REDIRECT = 'investraders://auth-callback';

export function isNativeShell() {
  return typeof window !== 'undefined' && Boolean(window.ReactNativeWebView?.postMessage);
}

function postToNative(message) {
  if (isNativeShell()) window.ReactNativeWebView.postMessage(JSON.stringify(message));
}

/** Only paths inside this site may be used as a destination after sign-in. */
export function safeNext(path) {
  return typeof path === 'string' && /^\/(?!\/)[\w\-./?=&%#]*$/.test(path) ? path : '/home';
}

/**
 * Start "Continue with Google". On the website this is the normal redirect; inside
 * the Android app it hands the sign-in address to the app, which opens it in the
 * phone's browser.
 */
export async function signInWithGoogle(next = '/home') {
  const destination = safeNext(next);
  if (!isNativeShell()) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${destination}` },
    });
    if (error) throw error;
    return;
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true },
  });
  if (error) throw error;
  try { sessionStorage.setItem('investraders_after_sign_in', destination); } catch { /* storage unavailable */ }
  postToNative({ type: 'oauth', url: data.url });
}

/** Called by the Android app with the address Google redirected to. */
async function completeNativeSignIn(callbackUrl) {
  const url = new URL(callbackUrl);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  const query = url.searchParams;
  const problem = hash.get('error_description') || query.get('error_description');
  if (problem) throw new Error(problem);

  const code = query.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
  } else {
    const access_token = hash.get('access_token');
    const refresh_token = hash.get('refresh_token');
    if (!access_token || !refresh_token) throw new Error('Google did not return a session.');
    const { error } = await supabase.auth.setSession({ access_token, refresh_token });
    if (error) throw error;
  }

  let destination = '/home';
  try { destination = safeNext(sessionStorage.getItem('investraders_after_sign_in')); sessionStorage.removeItem('investraders_after_sign_in'); } catch { /* storage unavailable */ }
  window.location.replace(destination);
}

/** Install the functions the Android app calls. Safe to call on the website too. */
export function installNativeBridge() {
  if (typeof window === 'undefined') return;
  window.__investradersAuthCallback = (callbackUrl) => {
    completeNativeSignIn(callbackUrl).catch((error) => {
      console.error('Google sign-in failed:', error);
      window.location.replace(`/login?error=${encodeURIComponent(error.message || 'Google sign-in failed')}`);
    });
  };
}

export function reportThemeToNative(isDark) {
  postToNative({ type: 'theme', dark: Boolean(isDark) });
}
