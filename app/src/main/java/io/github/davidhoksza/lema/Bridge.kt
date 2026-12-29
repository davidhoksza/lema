package io.github.davidhoksza.lema

import android.content.Intent
import android.net.Uri
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/** What the page may ask of Android. The counterpart is assets/www/js/platform.js. */
class Bridge(private val activity: MainActivity) {
    private val store = Store(activity.filesDir)
    private val prefs = activity.getSharedPreferences("updates", 0)

    @JavascriptInterface fun load(): String? = store.load()

    @JavascriptInterface fun loadPrevious(): String? = store.loadPrevious()

    @JavascriptInterface fun save(text: String): Boolean = store.save(text)

    @JavascriptInterface fun quarantine() = store.quarantine()

    @JavascriptInterface fun packages(): String = JSONArray(store.packages()).toString()

    @JavascriptInterface fun savePackage(id: String, text: String): Boolean = store.savePackage(id, text)

    @JavascriptInterface fun removePackage(id: String): Boolean = store.removePackage(id)

    @JavascriptInterface
    fun saveFile(id: String, name: String, text: String) = activity.launch(
        MainActivity.SAVE, id,
        Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json").putExtra(Intent.EXTRA_TITLE, name),
        text
    )

    @JavascriptInterface
    fun openFile(id: String) = activity.launch(
        MainActivity.OPEN, id,
        Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
    )

    @JavascriptInterface fun deviceLock(id: String) = activity.askLock(id)

    @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME

    @JavascriptInterface fun bars(dark: Boolean) = activity.bars(dark)

    @JavascriptInterface fun ready() = activity.ready()

    @JavascriptInterface fun exit() = activity.runOnUiThread { activity.finish() }

    @JavascriptInterface fun openReleases() = activity.open(Uri.parse("$REPO/releases/latest"))

    /** Asks GitHub for the latest release at most once a day and returns the remembered answer in between. */
    @JavascriptInterface
    fun latestVersion(id: String) {
        val now = System.currentTimeMillis()
        val known = prefs.getString("latest", null)
        if (now - prefs.getLong("asked", 0) in 0 until DAY) return activity.result(id, known != null, known)
        Thread {
            val tag = try {
                val c = URL(LATEST).openConnection() as HttpURLConnection
                c.connectTimeout = 10_000
                c.readTimeout = 10_000
                c.setRequestProperty("Accept", "application/vnd.github+json")
                c.setRequestProperty("User-Agent", "LEMA")
                try {
                    if (c.responseCode == 200) {
                        // a release without an APK is still being built, offer it next time
                        JSONObject(c.inputStream.bufferedReader().use { it.readText() })
                            .takeIf { it.getJSONArray("assets").length() > 0 }?.getString("tag_name")
                    } else null
                } finally {
                    c.disconnect()
                }
            } catch (_: Exception) {
                null
            }
            if (tag != null) prefs.edit().putLong("asked", now).putString("latest", tag).apply()
            val answer = tag ?: known
            activity.result(id, answer != null, answer)
        }.start()
    }

    private companion object {
        const val DAY = 86_400_000L
        const val REPO = "https://github.com/davidhoksza/lema"
        const val LATEST = "https://api.github.com/repos/davidhoksza/lema/releases/latest"
    }
}
