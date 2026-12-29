package io.github.davidhoksza.lema

import android.app.Activity
import android.app.Instrumentation
import android.content.Intent
import android.os.Bundle
import android.webkit.WebView
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Zkouška na skutečném Androidu bez knihoven navíc: první spuštění, příklad, uložení a znovuotevření.
 * Spouští se přes `adb shell am instrument`, výsledek je v poli `vysledek`.
 */
class SmokeTest : Instrumentation() {
    override fun onCreate(arguments: Bundle?) {
        super.onCreate(arguments)
        start()
    }

    override fun onStart() {
        super.onStart()
        val out = Bundle()
        try {
            val reopened = File(targetContext.filesDir, "lema.json").exists()
            if (reopened) afterUpdate() else firstRun()
            out.putString("vysledek", if (reopened) "OK po aktualizaci" else "OK prvni spusteni")
            finish(Activity.RESULT_OK, out)
        } catch (e: Throwable) {
            out.putString("vysledek", "CHYBA ${e.message}")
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
        check(done.await(20, TimeUnit.SECONDS)) { "stránka neodpovídá" }
        return value
    }

    private fun MainActivity.until(what: String) {
        repeat(150) {
            if (eval("!!($what)") == "true") return
            Thread.sleep(400)
        }
        error("nenastalo: $what; stav: ${eval("window.LEMA?LEMA.S.scr+' '+innerWidth+'x'+innerHeight:document.body.innerText.slice(0,200)")}")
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
        a.click("[data-lv=\"0\"]")
        a.until("LEMA.S.scr==='play'")
        a.eval("for(const c of String(LEMA.mode().answer(LEMA.S.q[0])))document.querySelector('[data-k=\"'+c+'\"]').click();document.querySelector('[data-k=go]').click()")
        a.until("LEMA.S.i===1")
        check(saved().contains("Ája")) { "postup se neuložil" }
        // Zpět z kola vede na cestu, ne ven z aplikace
        a.eval("lemaBack()")
        a.until("LEMA.S.scr==='home'")
        check(a.eval("LemaNative.savePackage('../x','{}')") == "false") { "balíček mimo složku" }
        check(a.eval("LemaNative.savePackage('rex','{}')&&LemaNative.packages()").contains("{}")) { "balíček se neuložil" }
        a.eval("LemaNative.removePackage('rex')")
    }

    private fun afterUpdate() {
        val a = open()
        a.until("window.LEMA&&LEMA.S.scr==='home'")
        check(a.eval("Object.values(LEMA.doc.profiles)[0].name").contains("ja")) { "profil chybí" }
        check(a.eval("Object.keys(Object.values(LEMA.doc.profiles)[0].modes.S50.facts).length") == "1") { "příklad chybí" }
    }

    private fun saved() = File(targetContext.filesDir, "lema.json").readText()
}
