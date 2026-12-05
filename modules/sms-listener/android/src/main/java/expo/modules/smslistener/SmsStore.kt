package expo.modules.smslistener

import android.content.Context

/** Listening window and captured SMS, persisted so they survive the app being suspended. */
internal object SmsStore {
  private const val PREFS = "quotatracker.sms_listener"
  private const val KEY_LISTEN_UNTIL = "listenUntil"
  private const val KEY_PATTERN = "pattern"
  private const val KEY_BODY = "pendingBody"
  private const val KEY_RECEIVED_AT = "pendingReceivedAt"

  private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun startWindow(context: Context, listenUntil: Long, pattern: String) {
    prefs(context).edit()
      .putLong(KEY_LISTEN_UNTIL, listenUntil)
      .putString(KEY_PATTERN, pattern)
      .remove(KEY_BODY)
      .remove(KEY_RECEIVED_AT)
      .commit()
  }

  fun stopWindow(context: Context) {
    prefs(context).edit().remove(KEY_LISTEN_UNTIL).remove(KEY_PATTERN).commit()
  }

  /**
   * Stores the SMS only if a window is open and the body matches the pattern, then closes
   * the window (one SMS per window). Non-matching SMS are neither stored nor logged.
   */
  fun capture(context: Context, body: String, receivedAt: Long): Boolean {
    val p = prefs(context)
    val pattern = p.getString(KEY_PATTERN, null) ?: return false
    if (receivedAt > p.getLong(KEY_LISTEN_UNTIL, 0)) return false
    val matches = runCatching { Regex(pattern, RegexOption.IGNORE_CASE).containsMatchIn(body) }
    if (matches.getOrDefault(false) != true) return false
    p.edit()
      .putString(KEY_BODY, body)
      .putLong(KEY_RECEIVED_AT, receivedAt)
      .remove(KEY_LISTEN_UNTIL)
      .remove(KEY_PATTERN)
      .commit()
    return true
  }

  /** Returns and clears the captured SMS, if any. */
  fun takePending(context: Context): Pair<String, Long>? {
    val p = prefs(context)
    val body = p.getString(KEY_BODY, null) ?: return null
    val receivedAt = p.getLong(KEY_RECEIVED_AT, 0)
    p.edit().remove(KEY_BODY).remove(KEY_RECEIVED_AT).commit()
    return body to receivedAt
  }
}
