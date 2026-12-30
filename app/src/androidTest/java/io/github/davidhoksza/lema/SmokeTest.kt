package io.github.davidhoksza.lema

import android.accessibilityservice.AccessibilityService
import android.app.Activity
import android.app.Instrumentation
import android.content.Intent
import android.os.Bundle
import android.view.accessibility.AccessibilityNodeInfo
import android.webkit.WebView
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Test on real Android without extra libraries: first launch, a question, saving and reopening.
 * Run with `adb shell am instrument`; the outcome is in the `outcome` field.
 */
class SmokeTest : Instrumentation() {
    private var update = false

    override fun onCreate(arguments: Bundle?) {
        update = arguments?.getString("update") != null
        super.onCreate(arguments)
        start()
    }

    override fun onStart() {
        super.onStart()
        val out = Bundle()
        try {
            if (update) return updateItself()
            val reopened = File(targetContext.filesDir, "lema.json").exists()
            if (reopened) afterUpdate() else firstRun()
            out.putString("outcome", if (reopened) "OK after update" else "OK first run")
            finish(Activity.RESULT_OK, out)
        } catch (e: Throwable) {
            out.putString("outcome", "FAILED ${e.message}")
            finish(Activity.RESULT_CANCELED, out)
        }
    }

    private fun open(): MainActivity {
        val i = Intent(targetContext, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return startActivitySync(i) as MainActivity
    }

    private fun MainActivity.eval(code: String): String {
        val done = CountDownLatch(1)
        var value = ""
        runOnUiThread {
            findViewById<android.view.ViewGroup>(android.R.id.content).getChildAt(0).let { it as WebView }
                .evaluateJavascript(code) { value = it; done.countDown() }
        }
        check(done.await(20, TimeUnit.SECONDS)) { "the page does not respond" }
        return value
    }

    private fun MainActivity.until(what: String) {
        repeat(150) {
            if (eval("!!($what)") == "true") return
            Thread.sleep(400)
        }
        error("never happened: $what; state: ${eval("window.LEMA?LEMA.S.scr+' '+innerWidth+'x'+innerHeight:document.body.innerText.slice(0,200)")}")
    }

    private fun MainActivity.click(selector: String) {
        until("document.querySelector('$selector')")
        eval("document.querySelector('$selector').click()")
    }

    private fun firstRun() {
        val a = open()
        a.until("window.LEMA&&LEMA.S.scr==='hi'")
        a.until("getComputedStyle(document.documentElement).getPropertyValue('--it')")
        a.until("document.fonts.check('700 20px \"Baloo 2\"')")
        a.eval("document.getElementById('name').value='Ája'")
        a.click("[data-act=name]")
        a.click("[data-act=skippin]")
        a.click("[data-who=micka]")
        // choosing stays on the screen, the button leads to the path
        a.click("#main [data-act=back]")
        a.click("[data-lv=\"0\"]")
        a.until("LEMA.S.scr==='play'")
        a.eval("for(const c of String(LEMA.mode().answer(LEMA.S.q[0])))document.querySelector('[data-k=\"'+c+'\"]').click();document.querySelector('[data-k=go]').click()")
        a.until("LEMA.S.i===1")
        check(saved().contains("Ája")) { "progress was not saved" }
        // Back from a round leads to the path, not out of the app
        a.eval("lemaBack()")
        a.until("LEMA.S.scr==='home'")
        // multiplying starts with four options
        a.click("[data-sec=mul]")
        a.click("[data-lv=\"0\"]")
        a.until("document.querySelectorAll('[data-o]').length===4")
        a.eval("document.querySelector('[data-o=\"'+LEMA.mode().answer(LEMA.S.q[0])+'\"]').click()")
        a.until("LEMA.S.i===1")
        a.eval("lemaBack()")
        a.until("LEMA.S.scr==='home'")
        check(a.eval("LemaNative.savePackage('../x','{}')") == "false") { "package outside its folder" }
        check(a.eval("LemaNative.savePackage('rex','{}')&&LemaNative.packages()").contains("{}")) { "package was not saved" }
        a.eval("LemaNative.removePackage('rex')")
        // Android asks before it installs a new version and the parent can refuse
        a.offerUpdate()
        uiAutomation.performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK)
        a.until("told.includes('cancel')")
        a.until("LEMA.S.scr==='home'")
    }

    /** Installs this very APK over itself the way a downloaded one would be. Android then ends the app, and this test with it. */
    private fun updateItself() {
        open().offerUpdate()
        val button = dialog { it.isClickable && it.text?.matches(Regex("(?i)update|install")) == true }
        check(button.performAction(AccessibilityNodeInfo.ACTION_CLICK)) { "the installer button cannot be pressed" }
        Thread.sleep(60_000)
        error("the app was not replaced")
    }

    private fun MainActivity.offerUpdate() {
        until("window.LEMA&&LEMA.S.scr==='home'")
        check(eval("LemaNative.mayInstall()") == "true") { "installing is not allowed" }
        eval("window.told=[];window.lemaUpdate=x=>told.push(x)")
        val apk = File(targetContext.applicationInfo.sourceDir)
        updater.start { apk.inputStream().use { updater.install(it, apk.length()) } }
        until("told.includes('confirm')")
        check(eval("told.includes('100')") == "true") { "no progress" }
        dialog { it.isClickable && it.text?.matches(Regex("(?i)cancel")) == true }
    }

    /** Waits for a control in the window of the system installer. */
    private fun dialog(wanted: (AccessibilityNodeInfo) -> Boolean): AccessibilityNodeInfo {
        fun find(n: AccessibilityNodeInfo?): AccessibilityNodeInfo? =
            if (n == null || wanted(n)) n else (0 until n.childCount).firstNotNullOfOrNull { find(n.getChild(it)) }
        repeat(75) {
            val root = uiAutomation.rootInActiveWindow
            if (root?.packageName?.contains("packageinstaller") == true) find(root)?.let { return it }
            Thread.sleep(400)
        }
        error("the installer did not appear, in front is ${uiAutomation.rootInActiveWindow?.packageName}")
    }

    private fun afterUpdate() {
        val a = open()
        a.until("window.LEMA&&LEMA.S.scr==='home'")
        check(a.eval("Object.values(LEMA.doc.profiles)[0].name").contains("ja")) { "profile is missing" }
        check(a.eval("Object.keys(Object.values(LEMA.doc.profiles)[0].modes.S50.facts).length") == "1") { "question is missing" }
        check(a.eval("Object.keys(Object.values(LEMA.doc.profiles)[0].modes.N100.facts).length") == "1") { "multiplication is missing" }
    }

    private fun saved() = File(targetContext.filesDir, "lema.json").readText()
}
