package io.github.davidhoksza.lema

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL

/**
 * Downloads the APK of a new version and hands it to Android, which asks the user before installing it.
 * Android itself refuses an APK of another app or with another signature.
 */
class Updater(private val activity: MainActivity) {
    /** Tells the page the percentage downloaded, or how it ended: confirm, cancel, offline, error. */
    private fun tell(what: String) = activity.js("window.lemaUpdate&&lemaUpdate('$what')")

    @Volatile private var running = false

    fun run(url: String) = start {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 15_000
        c.readTimeout = 30_000
        c.setRequestProperty("User-Agent", "LEMA")
        try {
            if (c.responseCode != 200) throw IOException()
            c.inputStream.use { install(it, c.contentLengthLong) }
        } finally {
            c.disconnect()
        }
    }

    /** One download at a time, away from the main thread. */
    fun start(work: () -> Unit) {
        if (running) return
        running = true
        Thread {
            try {
                work()
            } catch (_: IOException) {
                tell("offline")
            } catch (_: Exception) {
                tell("error")
            } finally {
                running = false
            }
        }.start()
    }

    fun install(apk: InputStream, size: Long) {
        val installer = activity.packageManager.packageInstaller
        // leftovers of an earlier attempt would only take up space
        for (s in installer.mySessions) try { installer.abandonSession(s.sessionId) } catch (_: SecurityException) { }
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
        params.setAppPackageName(activity.packageName)
        if (size > 0) params.setSize(size)
        val id = installer.createSession(params)
        installer.openSession(id).use { session ->
            try {
                session.openWrite("lema.apk", 0, size).use { out ->
                    val buffer = ByteArray(65536)
                    var done = 0L
                    var shown = -1L
                    while (true) {
                        val n = apk.read(buffer)
                        if (n < 0) break
                        out.write(buffer, 0, n)
                        done += n
                        val percent = if (size > 0) done * 100 / size else 0
                        if (percent != shown) tell(percent.toString())
                        shown = percent
                    }
                    if (size > 0 && done != size) throw IOException("incomplete download")
                    session.fsync(out)
                }
                listener = ::answer
                session.commit(answerTo(activity, id))
            } catch (e: Exception) {
                session.abandon()
                throw e
            }
        }
    }

    private fun answer(status: Int, confirm: Intent?) = when (status) {
        PackageInstaller.STATUS_PENDING_USER_ACTION -> {
            if (confirm != null) activity.startActivity(confirm)
            tell(if (confirm != null) "confirm" else "error")
        }
        PackageInstaller.STATUS_SUCCESS -> Unit
        PackageInstaller.STATUS_FAILURE_ABORTED -> tell("cancel")
        else -> tell("error")
    }

    /** Android reports here how the installation goes. Not exported, so no other app can send it an intent. */
    class Receiver : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            val confirm = if (Build.VERSION.SDK_INT >= 33) {
                intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
            } else {
                @Suppress("DEPRECATION") intent.getParcelableExtra(Intent.EXTRA_INTENT)
            }
            listener?.invoke(intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE), confirm)
        }
    }

    fun close() {
        listener = null
    }

    private companion object {
        @Volatile var listener: ((Int, Intent?) -> Unit)? = null

        // Android adds the status to the intent, so it has to be mutable
        fun answerTo(context: Context, id: Int) = PendingIntent.getBroadcast(
            context, id, Intent(context, Receiver::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0
        ).intentSender
    }
}
