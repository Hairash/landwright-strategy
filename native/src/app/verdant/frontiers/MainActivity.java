package app.verdant.frontiers;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.Locale;

public class MainActivity extends Activity {
 private WebView web; private ValueCallback<Uri[]> chooser; private String pendingExport;
 private static final String ORIGIN="https://appassets.androidplatform.net";
 @Override public void onCreate(Bundle b){super.onCreate(b);getWindow().setStatusBarColor(0xff102b29);getWindow().setNavigationBarColor(0xff102b29);web=new WebView(this);web.setBackgroundColor(0xff102b29);setContentView(web);WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);web.addJavascriptInterface(new SaveBridge(),"AndroidSave");
 web.setWebViewClient(new WebViewClient(){
  @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){Uri uri=req.getUrl();if(!"https".equals(uri.getScheme())||!"appassets.androidplatform.net".equals(uri.getHost()))return blocked();String path=uri.getPath();if(path==null||!path.startsWith("/assets/")||path.contains(".."))return blocked();String asset=path.substring(8);if(asset.isEmpty())asset="index.html";String mime=asset.endsWith(".js")?"text/javascript":asset.endsWith(".css")?"text/css":asset.endsWith(".html")?"text/html":asset.endsWith(".svg")?"image/svg+xml":asset.endsWith(".png")?"image/png":asset.endsWith(".webmanifest")?"application/manifest+json":"application/octet-stream";try{return new WebResourceResponse(mime,"UTF-8",getAssets().open("public/"+asset));}catch(IOException e){return blocked();}}
  @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return !req.getUrl().toString().startsWith(ORIGIN+"/assets/");}
 });
 web.setWebChromeClient(new WebChromeClient(){@Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> callback,FileChooserParams params){if(chooser!=null)chooser.onReceiveValue(null);chooser=callback;Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("*/*");try{startActivityForResult(i,72);}catch(Exception e){chooser.onReceiveValue(null);chooser=null;Toast.makeText(MainActivity.this,"Paste save text instead",Toast.LENGTH_LONG).show();}return true;}});
 web.loadUrl(ORIGIN+"/assets/index.html");}
 private WebResourceResponse blocked(){return new WebResourceResponse("text/plain","UTF-8",404,"Not found",java.util.Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
 public class SaveBridge {@JavascriptInterface public void exportSave(final String text){if(text==null||text.length()>4000000)return;runOnUiThread(()->{pendingExport=text;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("application/json");i.putExtra(Intent.EXTRA_TITLE,"verdant-frontiers-save.json");try{startActivityForResult(i,71);}catch(Exception e){pendingExport=null;Toast.makeText(MainActivity.this,"No document picker is available",Toast.LENGTH_LONG).show();}});}}
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==72&&chooser!=null){chooser.onReceiveValue(result==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);chooser=null;}if(request==71){if(result==RESULT_OK&&data!=null&&data.getData()!=null&&pendingExport!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData())){if(out==null)throw new IOException("No output stream");out.write(pendingExport.getBytes("UTF-8"));Toast.makeText(this,"Match exported",Toast.LENGTH_SHORT).show();}catch(IOException e){Toast.makeText(this,"Export failed: "+e.getMessage(),Toast.LENGTH_LONG).show();}}pendingExport=null;}}
 @Override public void onBackPressed(){web.evaluateJavascript("(function(){if(document.querySelector('.game')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true;}return false;})()",result->{if("false".equals(result))finish();});}
 @Override protected void onPause(){super.onPause();web.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override protected void onDestroy(){if(chooser!=null)chooser.onReceiveValue(null);web.removeJavascriptInterface("AndroidSave");web.destroy();super.onDestroy();}
}
