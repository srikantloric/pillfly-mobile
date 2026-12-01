package com.pillfly

import android.content.pm.PackageManager
import android.os.Build
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.uimanager.ViewManager
import java.security.MessageDigest

/**
 * Build-time config for JS (`NativeModules.PillflyConfig`): the Google Maps key from
 * android/local.properties, plus the package name and signing-certificate SHA-1 that
 * Google web APIs need when the key is restricted to this Android app.
 */
class PillflyConfigModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "PillflyConfig"

  override fun getConstants(): Map<String, Any> =
      mapOf(
          "mapsApiKey" to BuildConfig.MAPS_API_KEY,
          "packageName" to reactApplicationContext.packageName,
          "signingCertSha1" to signingCertSha1(),
      )

  @Suppress("DEPRECATION")
  private fun signingCertSha1(): String =
      try {
        val packageManager = reactApplicationContext.packageManager
        val packageName = reactApplicationContext.packageName
        val signatures =
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
              packageManager
                  .getPackageInfo(packageName, PackageManager.GET_SIGNING_CERTIFICATES)
                  .signingInfo
                  ?.apkContentsSigners
            } else {
              packageManager.getPackageInfo(packageName, PackageManager.GET_SIGNATURES).signatures
            }
        val first = signatures?.firstOrNull()
        if (first == null) {
          ""
        } else {
          MessageDigest.getInstance("SHA-1").digest(first.toByteArray()).joinToString("") {
            "%02X".format(it)
          }
        }
      } catch (error: Exception) {
        ""
      }
}

class PillflyConfigPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
      listOf(PillflyConfigModule(reactContext), PillflyLocationModule(reactContext))

  override fun createViewManagers(
      reactContext: ReactApplicationContext
  ): List<ViewManager<*, *>> = emptyList()
}
