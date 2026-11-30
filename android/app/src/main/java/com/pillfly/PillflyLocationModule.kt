package com.pillfly

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.android.gms.location.CurrentLocationRequest
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.google.android.gms.tasks.CancellationTokenSource
import java.util.concurrent.atomic.AtomicBoolean

/**
 * One location fix for JS (`NativeModules.PillflyLocation`), from Google Play's fused
 * location provider (GPS + Wi-Fi + cell, so it works indoors). Uses the one-shot
 * `getCurrentLocation` API, which needs no update listener to clean up.
 *
 * Rejects with code "permission", "unavailable" or "timeout".
 */
class PillflyLocationModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  private val client by lazy { LocationServices.getFusedLocationProviderClient(reactContext) }
  private val mainHandler = Handler(Looper.getMainLooper())

  override fun getName(): String = "PillflyLocation"

  @ReactMethod
  fun getCurrentPosition(highAccuracy: Boolean, timeoutMs: Double, promise: Promise) {
    val context = reactApplicationContext
    val fine = granted(context, Manifest.permission.ACCESS_FINE_LOCATION)
    val coarse = granted(context, Manifest.permission.ACCESS_COARSE_LOCATION)
    if (!fine && !coarse) {
      promise.reject("permission", "Location permission is not granted.")
      return
    }

    val locationManager = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
    if (locationManager == null || !LocationManagerCompat.isLocationEnabled(locationManager)) {
      promise.reject("unavailable", "Location is turned off on this phone.")
      return
    }

    val settled = AtomicBoolean(false)
    val cancellation = CancellationTokenSource()
    val timeout = Runnable {
      if (settled.compareAndSet(false, true)) {
        cancellation.cancel()
        promise.reject("timeout", "Couldn't get a location fix in time.")
      }
    }
    mainHandler.postDelayed(timeout, timeoutMs.toLong().coerceAtLeast(1000L))

    val request =
        CurrentLocationRequest.Builder()
            .setPriority(
                if (highAccuracy && fine) Priority.PRIORITY_HIGH_ACCURACY
                else Priority.PRIORITY_BALANCED_POWER_ACCURACY)
            .setMaxUpdateAgeMillis(60_000L)
            .build()

    try {
      client
          .getCurrentLocation(request, cancellation.token)
          .addOnSuccessListener { location ->
            mainHandler.removeCallbacks(timeout)
            if (!settled.compareAndSet(false, true)) {
              return@addOnSuccessListener
            }
            if (location == null) {
              promise.reject("unavailable", "No location is available right now.")
            } else {
              val result = Arguments.createMap()
              result.putDouble("latitude", location.latitude)
              result.putDouble("longitude", location.longitude)
              if (location.hasAccuracy()) {
                result.putDouble("accuracy", location.accuracy.toDouble())
              }
              promise.resolve(result)
            }
          }
          .addOnFailureListener { error ->
            mainHandler.removeCallbacks(timeout)
            if (settled.compareAndSet(false, true)) {
              promise.reject("unavailable", error.message ?: "Location request failed.", error)
            }
          }
    } catch (error: SecurityException) {
      mainHandler.removeCallbacks(timeout)
      if (settled.compareAndSet(false, true)) {
        promise.reject("permission", "Location permission is not granted.", error)
      }
    }
  }

  private fun granted(context: Context, permission: String): Boolean =
      ContextCompat.checkSelfPermission(context, permission) == PackageManager.PERMISSION_GRANTED
}
