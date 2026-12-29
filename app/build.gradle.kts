plugins {
    id("com.android.application") version "9.5.3"
}

val release = providers.gradleProperty("lema.version").get()
val keystore: String? = System.getenv("LEMA_KEYSTORE")

android {
    // trvalé označení aplikace, změna by znamenala novou aplikaci bez uloženého postupu
    namespace = "io.github.davidhoksza.lema"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.davidhoksza.lema"
        minSdk = 26
        targetSdk = 36
        versionName = release
        versionCode = release.split(".").map(String::toInt).let { (a, b, c) -> a * 10_000 + b * 100 + c }
        testInstrumentationRunner = "io.github.davidhoksza.lema.SmokeTest"
    }
    buildFeatures.buildConfig = true
    androidResources.noCompress += "lema"

    signingConfigs {
        if (keystore != null) create("release") {
            storeFile = file(keystore)
            storePassword = System.getenv("LEMA_KEYSTORE_PASSWORD")
            keyAlias = "lema"
            keyPassword = System.getenv("LEMA_KEYSTORE_PASSWORD")
        }
    }
    buildTypes {
        debug {
            // zkušební verze má jiné označení, takže se nepotká s ostrou ani s jejími daty
            applicationIdSuffix = ".zkouska"
            versionNameSuffix = "-zkouska"
        }
        release {
            signingConfig = signingConfigs.findByName("release")
        }
    }
    lint {
        abortOnError = true
        disable += setOf("OldTargetApi", "GradleDependency", "AndroidGradlePluginVersion", "SetJavaScriptEnabled")
    }
}
