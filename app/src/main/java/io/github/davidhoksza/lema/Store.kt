package io.github.davidhoksza.lema

import java.io.File
import java.io.FileOutputStream
import java.io.IOException

/** Children's progress and imported packages in the app's private folder. App updates leave it alone. */
class Store(private val dir: File) {
    private val current = File(dir, "lema.json")
    private val previous = File(dir, "lema.previous.json")
    private val packs = File(dir, "avatars")

    @Synchronized fun load(): String? = read(current)

    @Synchronized fun loadPrevious(): String? = read(previous)

    /** Write the whole new file first, then swap: not even a dead battery halfway destroys the saved progress. */
    @Synchronized
    fun save(text: String): Boolean = attempt {
        val next = File(dir, "lema.next.json")
        write(next, text)
        if (current.exists() && !current.renameTo(previous)) throw IOException()
        if (!next.renameTo(current)) throw IOException()
    }

    /** Moves an unreadable file aside so that it can still be rescued. */
    @Synchronized
    fun quarantine() {
        current.renameTo(File(dir, "lema.bad-${System.currentTimeMillis()}.json"))
    }

    @Synchronized
    fun packages(): List<String> =
        packs.listFiles { f -> f.name.endsWith(".lema") }.orEmpty().sortedBy { it.name }.mapNotNull(::read)

    @Synchronized
    fun savePackage(id: String, text: String): Boolean = attempt {
        packs.mkdirs()
        val next = File(packs, "next")
        write(next, text)
        if (!next.renameTo(pack(id))) throw IOException()
    }

    @Synchronized fun removePackage(id: String): Boolean = attempt { pack(id).delete() }

    private fun pack(id: String): File {
        require(ID.matches(id))
        return File(packs, "$id.lema")
    }

    private fun read(f: File): String? = try { f.readText() } catch (_: IOException) { null }

    private fun write(f: File, text: String) = FileOutputStream(f).use {
        it.write(text.toByteArray())
        it.fd.sync()
    }

    private fun attempt(block: () -> Unit): Boolean =
        try { block(); true } catch (_: IOException) { false } catch (_: IllegalArgumentException) { false }

    private companion object {
        val ID = Regex("[a-z][a-z0-9-]{1,30}")
    }
}
