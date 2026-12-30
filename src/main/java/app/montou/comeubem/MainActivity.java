package app.montou.comeubem;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;

public class MainActivity extends Activity {
    // Endereço que o Android reserva para arquivos do próprio app; dá origem https, que o IndexedDB pede
    private static final String CASA = "appassets.androidplatform.net";
    private WebView pagina;
    private ValueCallback<Uri[]> escolha;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        pagina = new WebView(this);
        pagina.setBackgroundColor(getColor(R.color.barra));
        pagina.getSettings().setJavaScriptEnabled(true);
        pagina.getSettings().setDomStorageEnabled(true);
        pagina.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return CASA.equals(r.getUrl().getHost()) ? arquivo(r.getUrl().getPath()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (CASA.equals(r.getUrl().getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                } catch (ActivityNotFoundException e) {
                    // Sem navegador no aparelho: o link só não abre
                }
                return true;
            }
        });
        pagina.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> volta, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = volta;
                Intent i = p.createIntent().putExtra(Intent.EXTRA_ALLOW_MULTIPLE,
                        p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try {
                    startActivityForResult(i, 1);
                } catch (ActivityNotFoundException e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(pagina);
        if (estado == null || pagina.restoreState(estado) == null) pagina.loadUrl("https://" + CASA + "/index.html");
    }

    private WebResourceResponse arquivo(String caminho) {
        String tipo = caminho.endsWith(".html") ? "text/html" : caminho.endsWith(".js") ? "text/javascript" : caminho.endsWith(".jpg") ? "image/jpeg"
                : caminho.endsWith(".webp") ? "image/webp" : caminho.endsWith(".png") ? "image/png"
                : caminho.endsWith(".woff2") ? "font/woff2" : "text/plain";
        try {
            return new WebResourceResponse(tipo, tipo.startsWith("text/") ? "utf-8" : null, getAssets().open("www" + caminho));
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
        }
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        if (escolha == null) return;
        Uri[] fotos = null;
        if (resultado == RESULT_OK && dados != null) {
            ClipData varias = dados.getClipData();
            if (varias != null) {
                fotos = new Uri[varias.getItemCount()];
                for (int i = 0; i < fotos.length; i++) fotos[i] = varias.getItemAt(i).getUri();
            } else if (dados.getData() != null) {
                fotos = new Uri[] {dados.getData()};
            }
        }
        escolha.onReceiveValue(fotos);
        escolha = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        pagina.saveState(estado);
    }

    @Override
    public void onBackPressed() {
        if (pagina.canGoBack()) pagina.goBack();
        else super.onBackPressed();
    }
}
