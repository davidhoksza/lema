package io.github.davidhoksza.lema

import android.content.Intent
import android.net.Uri
import android.provider.Settings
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

    /**
     * Asks GitHub for the latest release at most once a day and returns the remembered answer in between.
     * With [now] it always asks and an answer is only what GitHub has just said.
     */
    @JavascriptInterface
    fun latestVersion(id: String, now: Boolean) {
        val time = System.currentTimeMillis()
        val known = prefs.getString("latest", null)
        if (!now && time - prefs.getLong("asked", 0) in 0 until DAY && prefs.contains("apk")) {
            return activity.result(id, known != null, known)
        }
        Thread {
            val answer = try {
                askGitHub(time)
            } catch (_: Exception) {
                null
            } ?: known.takeIf { !now }
            activity.result(id, answer != null, answer)
        }.start()
    }

    private fun askGitHub(time: Long): String? {
        val c = URL(LATEST).openConnection() as HttpURLConnection
        c.connectTimeout = 10_000
        c.readTimeout = 10_000
        c.setRequestProperty("Accept", "application/vnd.github+json")
        c.setRequestProperty("User-Agent", "LEMA")
        try {
            if (c.responseCode != 200) return null
            val release = JSONObject(c.inputStream.bufferedReader().use { it.readText() })
            val assets = release.getJSONArray("assets")
            val apk = (0 until assets.length()).map { assets.getJSONObject(it).getString("browser_download_url") }
                .find { it.startsWith("$REPO/releases/download/") && it.endsWith(".apk") }
            // a release without an APK is still being built, offer it next time
                ?: return prefs.getString("latest", null) ?: BuildConfig.VERSION_NAME
            val tag = release.getString("tag_name")
            prefs.edit().putLong("asked", time).putString("latest", tag).putString("apk", apk).apply()
            return tag
        } finally {
            c.disconnect()
        }
    }

    /** Whether Android lets this app install, a parent allows it once in the settings. */
    @JavascriptInterface fun mayInstall(): Boolean = activity.packageManager.canRequestPackageInstalls()

    @JavascriptInterface
    fun allowInstall(id: String) = activity.launch(
        MainActivity.ALLOW, id,
        Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${activity.packageName}"))
    )

    /** Downloads the version found last and opens the system installer. The page hears back in lemaUpdate. */
    @JavascriptInterface
    fun update() {
        val apk = prefs.getString("apk", null) ?: return activity.js("lemaUpdate('error')")
        activity.updater.run(apk)
    }

    private companion object {
        const val DAY = 86_400_000L
        const val REPO = "https://github.com/davidhoksza/lema"
        const val LATEST = "https://api.github.com/repos/davidhoksza/lema/releases/latest"
    }
}
