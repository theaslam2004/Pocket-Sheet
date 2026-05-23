package com.pocketsheet.expenses;

import android.app.Activity;
import android.content.ContentValues;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Environment;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.provider.MediaStore;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;

import java.util.Collections;

public class MainActivity extends Activity {
    private static final String TAG = "PocketSheetAds";
    private AdView adView;
    private LinearLayout adShell;
    private TextView adState;
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setBackgroundColor(Color.rgb(244, 241, 234));
        shell.setOnApplyWindowInsetsListener((view, insets) -> {
            // Android 15 can draw app content behind status and navigation bars.
            view.setPadding(
                    insets.getSystemWindowInsetLeft(),
                    insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(),
                    insets.getSystemWindowInsetBottom());
            return insets;
        });

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setLoadWithOverviewMode(false);
        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new AndroidBridge(), "PocketSheetAndroid");
        webView.loadUrl("file:///android_asset/index.html");
        shell.addView(
                webView,
                new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        0,
                        1f));

        adShell = new LinearLayout(this);
        adShell.setGravity(Gravity.CENTER);
        adShell.setOrientation(LinearLayout.VERTICAL);
        adShell.setPadding(0, 4, 0, 4);
        adShell.setBackgroundColor(Color.rgb(255, 253, 248));

        adState = new TextView(this);
        adState.setText("Ad test");
        adState.setTextColor(Color.rgb(97, 112, 121));
        adState.setTextSize(10);
        adState.setAlpha(0.78f);
        adShell.addView(
                adState,
                new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.WRAP_CONTENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT));

        adView = new AdView(this);
        adView.setAdSize(AdSize.BANNER);
        adView.setAdUnitId(BuildConfig.BANNER_AD_UNIT_ID);
        adView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                Log.d(TAG, "Banner loaded.");
                adState.setText("Ad test");
            }

            @Override
            public void onAdFailedToLoad(LoadAdError adError) {
                Log.e(TAG, "Banner failed: " + adError);
                adState.setText("Ad unavailable");
            }
        });
        adShell.addView(
                adView,
                new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT));
        adShell.setVisibility(View.GONE);
        shell.addView(
                adShell,
                new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT));

        setContentView(shell);
        shell.requestApplyInsets();

        if (BuildConfig.DEBUG) {
            MobileAds.setRequestConfiguration(
                    new RequestConfiguration.Builder()
                            .setTestDeviceIds(Collections.singletonList("C43A04E3882B7F7E87522F1AFB43C17D"))
                            .build());
        }
        MobileAds.initialize(this, initializationStatus -> {
            Log.d(TAG, "Mobile Ads initialized.");
            adView.loadAd(new AdRequest.Builder().build());
        });
    }

    @Override
    protected void onDestroy() {
        if (adView != null) {
            adView.destroy();
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    public class AndroidBridge {
        @JavascriptInterface
        public void showMenuAd(boolean show) {
            runOnUiThread(() -> adShell.setVisibility(show ? View.VISIBLE : View.GONE));
        }

        @JavascriptInterface
        public void saveCsv(String fileName, String csv) {
            runOnUiThread(() -> {
                try {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                    values.put(MediaStore.Downloads.MIME_TYPE, "text/csv");
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    android.net.Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);

                    if (uri == null) {
                        throw new IllegalStateException("Download location unavailable");
                    }

                    try (java.io.OutputStream output = getContentResolver().openOutputStream(uri)) {
                        if (output == null) {
                            throw new IllegalStateException("CSV output unavailable");
                        }
                        output.write(csv.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    }

                    Toast.makeText(MainActivity.this, "CSV saved to Downloads", Toast.LENGTH_SHORT).show();
                } catch (Exception error) {
                    Log.e(TAG, "CSV export failed.", error);
                    Toast.makeText(MainActivity.this, "CSV export failed", Toast.LENGTH_SHORT).show();
                }
            });
        }
    }
}
