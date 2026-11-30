package com.deliverypro.mobile;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.regex.Pattern;

public final class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String APP_ORIGIN = "https://" + APP_HOST;
    private static final Pattern SITE_ASSET = Pattern.compile(
        "/(?:index|login|register)\\.html|/(?:css|js(?:/vendor)?|assets/images)/[a-zA-Z0-9_.-]+\\.(?:css|js|svg)"
    );
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !isAppUrl(request.getUrl());
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (isAppUrl(url) && "GET".equals(request.getMethod())) {
                    String path = url.getPath();
                    try {
                        return new WebResourceResponse(
                            mimeType(path), "UTF-8", getAssets().open("site" + path)
                        );
                    } catch (IOException ignored) {
                        return notFound();
                    }
                }
                return notFound();
            }
        });
        webView.setDownloadListener((url, userAgent, disposition, type, length) ->
            Toast.makeText(this, "File exports are available in the web version.", Toast.LENGTH_LONG).show()
        );

        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
            webView.loadUrl(APP_ORIGIN + "/index.html");
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        String currentUrl = webView.getUrl();
        Uri currentPage = currentUrl == null ? Uri.EMPTY : Uri.parse(currentUrl);
        if ("/register.html".equals(currentPage.getPath())) {
            webView.loadUrl(APP_ORIGIN + "/login.html");
        } else if ("/index.html".equals(currentPage.getPath()) && currentPage.getFragment() != null
                && !"dashboard".equals(currentPage.getFragment())) {
            webView.evaluateJavascript("window.DP && DP.app && DP.app.navigate('dashboard')", null);
        } else {
            super.onBackPressed();
        }
    }

    private static boolean isAppUrl(Uri url) {
        String path = url.getPath();
        return "https".equals(url.getScheme()) && APP_HOST.equals(url.getHost())
            && url.getPort() == -1 && path != null && SITE_ASSET.matcher(path).matches();
    }

    private static String mimeType(String path) {
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".svg")) return "image/svg+xml";
        return "text/html";
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
            Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
}
