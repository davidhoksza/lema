package io.github.davidhoksza.lema

import android.annotation.SuppressLint
import android.app.Activity
import android.app.KeyguardManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.ActivityInfo
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.window.OnBackInvokedDispatcher
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.io.InputStream

/** Jediná obrazovka: WebView s aplikací z assets/www. Vše, co potřebuje Android, jde přes [Bridge]. */
class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var bridge: Bridge

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        // telefon jen na výšku, tablet libovolně
        if (resources.configuration.smallestScreenWidthDp < 600) {
            requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        }
        edgeToEdge()
        bridge = Bridge(this)
        web = WebView(this).apply {
            setBackgroundColor(Color.rgb(0x22, 0xa7, 0xd6))
            settings.javaScriptEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.mediaPlaybackRequiresUserGesture = false
            settings.textZoom = 100
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            webViewClient = AssetClient()
            addJavascriptInterface(bridge, "LemaNative")
            setOnApplyWindowInsetsListener { _, insets -> sendInsets(insets); insets }
        }
        setContentView(web)
        web.loadUrl(ORIGIN)
        if (Build.VERSION.SDK_INT >= 33) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) { back() }
        }
    }

    @SuppressLint("GestureBackNavigation")
    @Deprecated("Používá se do Androidu 12, novější verze volají OnBackInvokedCallback")
    override fun onBackPressed() = back()

    private fun back() = js("window.lemaBack?lemaBack():LemaNative.exit()")

    override fun onPause() {
        super.onPause()
        web.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
    }

    override fun onDestroy() {
        web.destroy()
        super.onDestroy()
    }

    fun js(code: String) = runOnUiThread { if (!isDestroyed) web.evaluateJavascript(code, null) }

    /** Vrátí výsledek volání, které čekalo na uživatele nebo na síť (viz platform.js). */
    fun result(id: String, ok: Boolean, data: String?) =
        js("lemaResult(${JSONObject.quote(id)},$ok,${data?.let(JSONObject::quote) ?: "null"})")

    // ---- okraje obrazovky ----

    @Suppress("DEPRECATION")
    private fun edgeToEdge() {
        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.TRANSPARENT
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false)
        } else {
            window.decorView.systemUiVisibility = EDGE
        }
        if (Build.VERSION.SDK_INT >= 29) window.isNavigationBarContrastEnforced = false
    }

    /** Světlé, nebo tmavé ikony systémových lišt podle barvy pozadí. */
    @Suppress("DEPRECATION")
    fun bars(dark: Boolean) {
        if (Build.VERSION.SDK_INT >= 30) {
            val light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or
                WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
            window.insetsController?.setSystemBarsAppearance(if (dark) 0 else light, light)
        } else {
            window.decorView.systemUiVisibility = EDGE or
                if (dark) 0 else View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        }
    }

    @Suppress("DEPRECATION")
    private fun sendInsets(insets: WindowInsets) {
        val px = if (Build.VERSION.SDK_INT >= 30) {
            val i = insets.getInsets(
                WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime()
            )
            intArrayOf(i.top, i.right, i.bottom, i.left)
        } else {
            insets.run {
                intArrayOf(systemWindowInsetTop, systemWindowInsetRight, systemWindowInsetBottom, systemWindowInsetLeft)
            }
        }
        val d = resources.displayMetrics.density
        js("window.lemaInsets&&lemaInsets(${px.joinToString(",") { (it / d).toString() }})")
    }

    /** Stránka je připravená: poslat okraje, které mohly přijít dřív než skripty. */
    fun ready() = runOnUiThread { web.rootWindowInsets?.let(::sendInsets) }

    // ---- soubory a zámek obrazovky ----

    private var pending: Pair<String, String?>? = null

    fun launch(request: Int, id: String, intent: Intent, text: String? = null) = runOnUiThread {
        pending?.let { result(it.first, false, "cancel") }
        pending = id to text
        try {
            @Suppress("DEPRECATION")
            startActivityForResult(intent, request)
        } catch (e: ActivityNotFoundException) {
            pending = null
            result(id, false, "error")
        }
    }

    @Deprecated("Bez knihovny AndroidX jiná možnost není")
    override fun onActivityResult(request: Int, code: Int, data: Intent?) {
        val (id, text) = pending ?: return
        pending = null
        if (code != RESULT_OK) return result(id, false, "cancel")
        if (request == LOCK) return result(id, true, null)
        val uri = data?.data ?: return result(id, false, "error")
        Thread {
            try {
                if (request == SAVE) {
                    val out = contentResolver.openOutputStream(uri, "wt") ?: throw IOException()
                    out.use { it.write(text!!.toByteArray()) }
                    result(id, true, null)
                } else {
                    val input = contentResolver.openInputStream(uri) ?: throw IOException()
                    result(id, true, input.use(::readLimited))
                }
            } catch (e: Exception) {
                result(id, false, "error")
            }
        }.start()
    }

    private fun readLimited(input: InputStream): String {
        val out = ByteArrayOutputStream()
        val buffer = ByteArray(65536)
        while (true) {
            val n = input.read(buffer)
            if (n < 0) return out.toString("UTF-8")
            out.write(buffer, 0, n)
            if (out.size() > MAX_FILE) throw IOException("soubor je moc velký")
        }
    }

    @Suppress("DEPRECATION")
    fun askLock(id: String) = runOnUiThread {
        val intent = getSystemService(KeyguardManager::class.java)
            .createConfirmDeviceCredentialIntent(getString(R.string.app_name), null)
        if (intent == null) result(id, false, "none") else launch(LOCK, id, intent)
    }

    fun open(uri: Uri) = runOnUiThread {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: ActivityNotFoundException) {
        }
    }

    /** Podává soubory z assets/www na vlastní adrese a nepustí stránku nikam jinam. */
    private inner class AssetClient : WebViewClient() {
        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
            val path = request.url.path.orEmpty().trimStart('/').ifEmpty { "index.html" }
            if (request.url.host == HOST && ".." !in path) {
                try {
                    val type = TYPES[path.substringAfterLast('.')] ?: "text/plain"
                    return WebResourceResponse(type, "utf-8", assets.open("www/$path"))
                } catch (_: IOException) {
                }
            }
            return WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
        }

        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true

        // Android může při nedostatku paměti ukončit vykreslování stránky; postup je uložený, stačí začít znovu
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            recreate()
            return true
        }
    }

    companion object {
        private const val HOST = "lema.invalid"
        private const val ORIGIN = "https://$HOST/"
        private const val MAX_FILE = 20_000_000
        const val SAVE = 1
        const val OPEN = 2
        const val LOCK = 3

        @Suppress("DEPRECATION")
        private const val EDGE = View.SYSTEM_UI_FLAG_LAYOUT_STABLE or
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        private val TYPES = mapOf(
            "html" to "text/html", "js" to "text/javascript", "css" to "text/css",
            "json" to "application/json", "lema" to "application/json", "woff2" to "font/woff2"
        )
    }
}
