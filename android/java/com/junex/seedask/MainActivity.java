package com.junex.seedask;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.InputType;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.view.Window;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * SeedAsk 壳。
 *
 * 界面本体在仓库 app/ 目录（index.html + style.css + app.js）。
 * 热更新流程：
 *   1) 取 main 最新 commit sha；
 *   2) 按 sha 从 raw.githubusercontent.com 分别取三个文件（每个 sha 不可变缓存）；
 *   3) 把 css / js 内联进一个完整 HTML，写进内部缓存文件；
 *   4) 用 loadDataWithBaseURL 渲染（不依赖远端 Content-Type，raw 返回 text/plain 也能用）。
 * 取不到就用手里的缓存，再不行就用 APK 内置的 assets。
 */
public class MainActivity extends Activity {
    private static final String REPO = "dkcoinlj/junex-seedask";
    private static final String BRANCH = "main";
    private static final String RAW = "https://raw.githubusercontent.com/" + REPO + "/";
    private static final String PREFS = "seedask_settings";
    private static final String CACHE = "seedask_online.html";

    private WebView web;

    private SharedPreferences sp() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private File cacheFile() {
        return new File(getFilesDir(), CACHE);
    }

    /* ---------- 网络 ---------- */

    private String get(String url) {
        HttpURLConnection c = null;
        try {
            URL u = new URL(url);
            c = (HttpURLConnection) u.openConnection();
            c.setConnectTimeout(8000);
            c.setReadTimeout(8000);
            c.setRequestProperty("User-Agent", "SeedAsk-App");
            if (c.getResponseCode() != 200) return null;
            InputStream in = c.getInputStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            in.close();
            return bo.toString("UTF-8");
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private String fetchLatestSha() {
        String body = get("https://api.github.com/repos/" + REPO + "/commits/" + BRANCH);
        if (body == null) return null;
        int i = body.indexOf("\"sha\"");
        if (i < 0) return null;
        int q1 = body.indexOf('"', body.indexOf(':', i));
        int q2 = body.indexOf('"', q1 + 1);
        if (q1 < 0 || q2 < 0) return null;
        String sha = body.substring(q1 + 1, q2);
        return sha.length() >= 7 ? sha : null;
    }

    /** 取三个文件，合成一个单文件 HTML。 */
    private String buildOnlineHtml(String sha) {
        String html = get(RAW + sha + "/app/index.html");
        String css = get(RAW + sha + "/app/style.css");
        String js = get(RAW + sha + "/app/app.js");
        if (html == null || css == null || js == null) return null;
        html = html.replace("<link rel=\"stylesheet\" href=\"style.css\">",
                            "<style>" + css + "</style>");
        html = html.replace("<script src=\"app.js\"></script>",
                            "<script>" + js + "</script>");
        return html;
    }

    private void saveCache(String html, String sha) {
        try {
            FileOutputStream fo = new FileOutputStream(cacheFile());
            fo.write(html.getBytes("UTF-8"));
            fo.close();
            sp().edit().putString("sha", sha).apply();
        } catch (Exception ignored) {}
    }

    private void render(String html) {
        if (html == null || html.isEmpty()) {
            renderAsset();
            return;
        }
        web.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    private String readCache() {
        try {
            File f = cacheFile();
            if (!f.exists()) return null;
            java.io.FileInputStream in = new java.io.FileInputStream(f);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            in.close();
            return bo.toString("UTF-8");
        } catch (Exception e) {
            return null;
        }
    }

    private void renderAsset() {
        web.loadUrl("file:///android_asset/index.html");
    }

    private void checkUpdate(final boolean speak) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                final String sha = fetchLatestSha();
                final String cached = sp().getString("sha", "");
                if (sha == null) {
                    if (speak) ui("取不到 GitHub，先用现有版本");
                    return;
                }
                if (sha.equals(cached)) {
                    if (speak) ui("已是最新 " + sha.substring(0, 7));
                    return;
                }
                final String html = buildOnlineHtml(sha);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (html == null) {
                            if (speak) Toast.makeText(MainActivity.this, "新版没取全，先留旧版", Toast.LENGTH_SHORT).show();
                            return;
                        }
                        saveCache(html, sha);
                        render(html);
                        if (speak) Toast.makeText(MainActivity.this, "已更新到 " + sha.substring(0, 7), Toast.LENGTH_SHORT).show();
                    }
                });
            }
        }).start();
    }

    private void ui(final String msg) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show();
            }
        });
    }

    /* ---------- 菜单 ---------- */

    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        menu.add(0, 1, 0, "检查更新");
        menu.add(0, 2, 1, "用内置离线版");
        menu.add(0, 3, 2, "指定版本号");
        return true;
    }

    @Override
    public boolean onMenuItemSelected(int featureId, MenuItem item) {
        int id = item.getItemId();
        if (id == 1) {
            Toast.makeText(this, "正在检查更新", Toast.LENGTH_SHORT).show();
            checkUpdate(true);
            return true;
        }
        if (id == 2) {
            renderAsset();
            Toast.makeText(this, "已切到内置离线版", Toast.LENGTH_SHORT).show();
            return true;
        }
        if (id == 3) {
            showShaDialog();
            return true;
        }
        return super.onMenuItemSelected(featureId, item);
    }

    private void showShaDialog() {
        final EditText input = new EditText(this);
        input.setInputType(InputType.TYPE_CLASS_TEXT);
        String cur = sp().getString("sha", "");
        input.setText(cur);
        input.setSelection(input.getText().length());
        new AlertDialog.Builder(this)
            .setTitle("指定版本号")
            .setMessage("填 GitHub 提交 sha（7 位以上）。留空则下次启动自动取最新。")
            .setView(input)
            .setPositiveButton("保存并刷新", new DialogInterface.OnClickListener() {
                @Override
                public void onClick(DialogInterface d, int which) {
                    final String v = input.getText().toString().trim();
                    sp().edit().putString("sha", v).apply();
                    if (v.isEmpty()) {
                        checkUpdate(true);
                        return;
                    }
                    new Thread(new Runnable() {
                        @Override
                        public void run() {
                            final String html = buildOnlineHtml(v);
                            runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    if (html == null) {
                                        Toast.makeText(MainActivity.this, "这个版本号取不到文件", Toast.LENGTH_SHORT).show();
                                        return;
                                    }
                                    saveCache(html, v);
                                    render(html);
                                }
                            });
                        }
                    }).start();
                }
            })
            .setNegativeButton("取消", null)
            .show();
    }

    /* ---------- 生命周期 ---------- */

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();
        w.setStatusBarColor(Color.parseColor("#12100E"));
        w.setNavigationBarColor(Color.parseColor("#12100E"));
        if (Build.VERSION.SDK_INT >= 23) {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#12100E"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                String scheme = u.getScheme() == null ? "" : u.getScheme();
                if ("file".equals(scheme) || "about".equals(scheme) || "data".equals(scheme)) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception ignored) {}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());

        if (state != null) {
            web.restoreState(state);
            return;
        }

        // 1) 先看有没有上一版在线界面，秒开
        String cached = readCache();
        if (cached != null && !cached.isEmpty()) render(cached);
        else renderAsset();

        // 2) 后台静默查新
        checkUpdate(false);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
