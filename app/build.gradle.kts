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

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.activity:activity:1.10.1")
    implementation("androidx.webkit:webkit:1.12.1")
}
