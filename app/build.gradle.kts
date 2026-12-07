import java.util.Base64

plugins {
    id("com.android.application")
}

android {
    namespace = "com.myaiempire.game"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.myaiempire.game"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }

    signingConfigs {
        create("release") {
            val storePath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (!storePath.isNullOrBlank()) {
                storeFile = file(storePath)
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("ANDROID_KEY_ALIAS")
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        getByName("debug")
        getByName("release") {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (!System.getenv("ANDROID_KEYSTORE_PATH").isNullOrBlank()) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.activity:activity:1.10.1")
    implementation("androidx.webkit:webkit:1.12.1")
}

val generatedIconResDir = layout.buildDirectory.dir("generated/res/launcherIcon")
val generateLauncherIcon by tasks.registering {
    val sourceFile = layout.projectDirectory.file("src/main/icon/ic_launcher_photo.jpg.base64")
    inputs.file(sourceFile)
    outputs.dir(generatedIconResDir)
    doLast {
        val target = generatedIconResDir.get().file("drawable/ic_launcher_photo.jpg").asFile
        target.parentFile.mkdirs()
        target.writeBytes(Base64.getDecoder().decode(sourceFile.asFile.readText().trim()))
    }
}

android.sourceSets.getByName("main").res.srcDir(generatedIconResDir)
tasks.named("preBuild").configure { dependsOn(generateLauncherIcon) }
