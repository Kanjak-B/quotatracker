package expo.modules.smslistener

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony

/** Declared in the manifest, so Android delivers SMS even if the app is suspended or killed. */
class SmsReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return
    val parts = Telephony.Sms.Intents.getMessagesFromIntent(intent) ?: return
    if (parts.isEmpty()) return
    // A long SMS arrives in several parts: concatenate them in order.
    val body = parts.joinToString("") { it.messageBody ?: "" }
    if (SmsStore.capture(context, body, System.currentTimeMillis())) {
      SmsListenerModule.onSmsCaptured()
    }
  }
}
