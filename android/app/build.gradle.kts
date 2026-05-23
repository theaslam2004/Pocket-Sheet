plugins {
    id("com.android.application")
}

val pocketSheetBuildDir = providers.gradleProperty("pocketSheetBuildDir").orNull
if (pocketSheetBuildDir != null) {
    layout.buildDirectory.set(file(pocketSheetBuildDir))
} else {
    layout.buildDirectory.set(rootProject.layout.projectDirectory.dir("../.android-build/app"))
}

android {
    namespace = "com.pocketsheet.expenses"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.pocketsheet.expenses"
        minSdk = 23
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        debug {
            manifestPlaceholders["admobAppId"] = "ca-app-pub-3940256099942544~3347511713"
            buildConfigField("String", "BANNER_AD_UNIT_ID", "\"ca-app-pub-3940256099942544/9214589741\"")
        }
        release {
            isMinifyEnabled = false
            manifestPlaceholders["admobAppId"] = "ca-app-pub-7172747490000351~7705803038"
            buildConfigField("String", "BANNER_AD_UNIT_ID", "\"ca-app-pub-7172747490000351/9757251309\"")
        }
    }

}

val syncWebAssets by tasks.registering(Copy::class) {
    from(rootProject.layout.projectDirectory.dir("..")) {
        include("index.html", "styles.css", "app.js", "assets/**")
    }
    into(layout.projectDirectory.dir("src/main/assets"))
}

tasks.named("preBuild") {
    dependsOn(syncWebAssets)
}

dependencies {
    implementation("com.google.android.gms:play-services-ads:25.2.0")
}
