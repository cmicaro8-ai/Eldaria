package reino.eldaria;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Uma tela só: abre o jogo que está dentro do aplicativo. Nada vem da internet. */
public class Jogo extends Activity {
  static final String INICIO = "file:///android_asset/jogo/index.html?toque=1&app=1";
  WebView w;
  int quedas;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    ritmo();
    abre();
  }

  /** Pede à tela a maior taxa de atualização dela (90/120 Hz), sem trocar a resolução. */
  void ritmo() {
    android.view.Display d = getWindowManager().getDefaultDisplay();
    android.view.Display.Mode a = d.getMode(), m = a;
    for (android.view.Display.Mode x : d.getSupportedModes())
      if (x.getPhysicalWidth() == a.getPhysicalWidth() && x.getPhysicalHeight() == a.getPhysicalHeight() && x.getRefreshRate() > m.getRefreshRate()) m = x;
    WindowManager.LayoutParams p = getWindow().getAttributes();
    p.preferredDisplayModeId = m.getModeId();
    getWindow().setAttributes(p);
  }

  void abre() {
    w = new WebView(this);
    w.setBackgroundColor(0xff0c0e12);
    w.setOverScrollMode(View.OVER_SCROLL_NEVER);
    w.setHapticFeedbackEnabled(false);
    w.setLongClickable(false);
    w.setOnLongClickListener(v -> !(((WebView) v).getHitTestResult().getType() == WebView.HitTestResult.EDIT_TEXT_TYPE));
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    s.setSupportZoom(false);
    w.setWebViewClient(new Porta(this));
    setContentView(w);
    w.loadUrl(INICIO);
    tela();
  }

  void tela() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) tela(); }
  @Override public void onBackPressed() { w.evaluateJavascript("window.ELD_VOLTAR&&ELD_VOLTAR()", null); }
  @Override protected void onPause() { super.onPause(); w.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); tela(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}

/** Mantém a navegação dentro do aplicativo e cuida da falta de memória. */
class Porta extends WebViewClient {
  final Jogo j;
  Porta(Jogo j) { this.j = j; }
  @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
    return !r.getUrl().toString().startsWith("file:///android_asset/jogo/");
  }
  // se faltar memória e o Android fechar a página, abre de novo em vez de derrubar o aplicativo
  @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
    if (v != j.w) return true;
    v.destroy();
    if (++j.quedas > 2) {
      android.widget.TextView t = new android.widget.TextView(j);
      t.setText("Faltou memória neste celular para abrir Eldária.\nFeche os outros aplicativos e abra de novo.");
      t.setTextSize(20); t.setTextColor(0xffefe6d2); t.setGravity(android.view.Gravity.CENTER);
      j.w = new WebView(j);
      j.setContentView(t);
      return true;
    }
    j.abre();
    return true;
  }
}
