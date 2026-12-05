package expo.modules.smslistener

import android.Manifest
import android.content.Context
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.lang.ref.WeakReference

class SmsListenerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  @Volatile private var inForeground = true

  /** True while JS has an onSmsReceived listener (the Listen screen is mounted). */
  @Volatile private var observed = false

  override fun definition() = ModuleDefinition {
    Name("SmsListener")

    Events(EVENT)

    OnCreate { instance = WeakReference(this@SmsListenerModule) }
    OnDestroy { if (instance?.get() === this@SmsListenerModule) instance = null }
    OnActivityEntersForeground { inForeground = true }
    OnActivityEntersBackground { inForeground = false }
    OnStartObserving(EVENT) { observed = true }
    OnStopObserving(EVENT) { observed = false }

    // Resolves "granted", "denied" or "blocked" (denied permanently: Android won't ask again).
    AsyncFunction("requestPermission") { promise: Promise ->
      val permissions = appContext.permissions
      if (permissions == null) {
        promise.reject("E_NO_PERMISSIONS", "Permissions module unavailable", null)
        return@AsyncFunction
      }
      permissions.askForPermissions({ result ->
        val response = result[Manifest.permission.RECEIVE_SMS]
        promise.resolve(
          when {
            response?.status == PermissionsStatus.GRANTED -> "granted"
            response?.canAskAgain == false -> "blocked"
            else -> "denied"
          },
        )
      }, Manifest.permission.RECEIVE_SMS)
    }

    Function("startListening") { durationMs: Double, pattern: String ->
      SmsStore.startWindow(context, System.currentTimeMillis() + durationMs.toLong(), pattern)
    }

    Function("stopListening") { SmsStore.stopWindow(context) }

    Function("getPendingSms") {
      SmsStore.takePending(context)?.let { (body, receivedAt) -> toJs(body, receivedAt) }
    }
  }

  /**
   * Sends the captured SMS to JS right away when the app is visible and listening for it;
   * otherwise it stays pending for getPendingSms().
   */
  private fun emitPending() {
    if (!inForeground || !observed) return
    val (body, receivedAt) = SmsStore.takePending(context) ?: return
    sendEvent(EVENT, toJs(body, receivedAt))
  }

  companion object {
    private const val EVENT = "onSmsReceived"
    private var instance: WeakReference<SmsListenerModule>? = null

    private fun toJs(body: String, receivedAt: Long) =
      mapOf("body" to body, "receivedAt" to receivedAt.toDouble())

    /** Called by the receiver; no-op when the app process was started only for the broadcast. */
    fun onSmsCaptured() {
      instance?.get()?.emitPending()
    }
  }
}
