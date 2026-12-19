package io.github.matooo3.portfolio;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

/** Offline viewer shared by the two portfolio APKs. Each APK bundles one demo. */
public final class PortfolioActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String START = ORIGIN + "/app/index.html";
    private static final String SETTINGS = ORIGIN + "/app/settings.html";
    private WebView browser;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(41, 38, 38));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(
                    android.view.WindowInsets.Type.systemBars() |
                    android.view.WindowInsets.Type.displayCutout() |
                    android.view.WindowInsets.Type.ime());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return android.view.WindowInsets.CONSUMED;
            });
        }
        browser = new WebView(this);
        root.addView(browser, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        WebSettings settings = browser.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (request.isForMainFrame() && (START.equals(url) || SETTINGS.equals(url))) return false;
                // The original settings page links to ../index.html, the archive home.
                if (request.hasGesture() && request.isForMainFrame() && (ORIGIN + "/index.html").equals(url)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://matooo3.github.io/archiv/")));
                    } catch (ActivityNotFoundException ignored) {
                        // Offline devices can run the demo without an external browser.
                    }
                }
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getEncodedPath();
                if ("https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getEncodedAuthority())
                        && "GET".equals(request.getMethod()) && path != null
                        && path.matches("/app/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+[.][a-z0-9]+")) {
                    String mime = mimeType(path);
                    if (mime != null) {
                        try {
                            String encoding = mime.startsWith("text/") ? "UTF-8" : null;
                            return new WebResourceResponse(mime, encoding, getAssets().open(path.substring(1)));
                        } catch (IOException ignored) {
                            // Fall through to the local 404. Never fall back to a real network.
                        }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }
        browser.loadUrl(START);
    }

    private static String mimeType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith("/gem.png")) return "image/webp";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".mp3")) return "audio/mpeg";
        return null;
    }

    private void navigateBack() {
        if (SETTINGS.equals(browser.getUrl())) browser.loadUrl(START);
        else finish();
    }

    @Override public void onBackPressed() {
        navigateBack();
    }

    @Override protected void onDestroy() {
        ((FrameLayout) browser.getParent()).removeView(browser);
        browser.destroy();
        super.onDestroy();
    }
}
