package com.btremote.hid

import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothHidDevice
import android.bluetooth.BluetoothHidDeviceAppQosSettings
import android.bluetooth.BluetoothHidDeviceAppSdpSettings
import android.bluetooth.BluetoothProfile
import android.content.Context
import android.os.Build
import android.util.Log
import android.webkit.JavascriptInterface
import androidx.annotation.RequiresApi
import java.util.concurrent.Executors
import kotlin.math.roundToInt

@RequiresApi(Build.VERSION_CODES.P)
class AndroidHidBridge(private val context: Context) {
    private val adapter: BluetoothAdapter? = BluetoothAdapter.getDefaultAdapter()
    private var hidDevice: BluetoothHidDevice? = null
    private var hostDevice: BluetoothDevice? = null

    private val executor = Executors.newSingleThreadExecutor()

    private val callback = object : BluetoothHidDevice.Callback() {
        override fun onAppStatusChanged(pluggedDevice: BluetoothDevice?, registered: Boolean) {
            Log.d(TAG, "HID app status changed: registered=$registered")
        }

        override fun onConnectionStateChanged(device: BluetoothDevice, state: Int) {
            Log.d(TAG, "HID state changed: ${device.address} => $state")
            if (state == BluetoothProfile.STATE_CONNECTED) {
                hostDevice = device
            } else if (state == BluetoothProfile.STATE_DISCONNECTED && hostDevice?.address == device.address) {
                hostDevice = null
            }
        }
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun connect(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            Log.e(TAG, "Bluetooth HID device requires API 28+")
            return false
        }

        val bluetoothAdapter = adapter ?: return false
        if (!bluetoothAdapter.isEnabled) {
            Log.e(TAG, "Bluetooth adapter disabled")
            return false
        }

        bluetoothAdapter.getProfileProxy(
            context,
            object : BluetoothProfile.ServiceListener {
                override fun onServiceConnected(profile: Int, proxy: BluetoothProfile) {
                    if (profile != BluetoothProfile.HID_DEVICE) return

                    hidDevice = proxy as BluetoothHidDevice
                    registerAppIfNeeded()
                    connectFirstBondedHost()
                }

                override fun onServiceDisconnected(profile: Int) {
                    if (profile == BluetoothProfile.HID_DEVICE) {
                        hidDevice = null
                        hostDevice = null
                    }
                }
            },
            BluetoothProfile.HID_DEVICE,
        )

        return true
    }

    @SuppressLint("MissingPermission")
    private fun connectFirstBondedHost() {
        val bonded = adapter?.bondedDevices ?: emptySet()
        val candidate = bonded.firstOrNull { it.bluetoothClass?.majorDeviceClass == 0x100 } ?: bonded.firstOrNull()

        if (candidate == null) {
            Log.e(TAG, "No paired host found. Pair your PC first from Android settings.")
            return
        }

        val connected = hidDevice?.connect(candidate) ?: false
        if (connected) {
            hostDevice = candidate
        }
        Log.d(TAG, "Connecting to ${candidate.name} (${candidate.address}) = $connected")
    }

    @SuppressLint("MissingPermission")
    private fun registerAppIfNeeded() {
        val proxy = hidDevice ?: return

        val sdp = BluetoothHidDeviceAppSdpSettings(
            "BT Remote HID",
            "Android keyboard and trackpad",
            "bt-apk-keyboard-mouse",
            BluetoothHidDevice.SUBCLASS1_COMBO,
            REPORT_DESCRIPTOR,
        )

        val qos = BluetoothHidDeviceAppQosSettings(
            BluetoothHidDeviceAppQosSettings.SERVICE_GUARANTEED,
            800,
            9,
            0,
            11250,
            BluetoothHidDeviceAppQosSettings.MAX
        )

        proxy.registerApp(sdp, null, qos, executor, callback)
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun disconnect() {
        val proxy = hidDevice ?: return
        val host = hostDevice ?: return
        proxy.disconnect(host)
        hostDevice = null
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun sendKey(key: String) {
        val keyEvent = KEY_MAP[key.uppercase()] ?: return
        sendKeyboardReport(keyEvent.modifier, keyEvent.usage)
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun moveMouse(dx: Double, dy: Double) {
        val host = hostDevice ?: return
        val proxy = hidDevice ?: return

        val boundedX = dx.roundToInt().coerceIn(-127, 127).toByte()
        val boundedY = dy.roundToInt().coerceIn(-127, 127).toByte()
        val report = byteArrayOf(0x00, boundedX, boundedY, 0x00)
        proxy.sendReport(host, MOUSE_REPORT_ID, report)
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun clickMouse(button: String) {
        val host = hostDevice ?: return
        val proxy = hidDevice ?: return

        val buttonMask: Byte = if (button.equals("right", true)) 0x02 else 0x01
        proxy.sendReport(host, MOUSE_REPORT_ID, byteArrayOf(buttonMask, 0x00, 0x00, 0x00))
        proxy.sendReport(host, MOUSE_REPORT_ID, byteArrayOf(0x00, 0x00, 0x00, 0x00))
    }

    @SuppressLint("MissingPermission")
    @JavascriptInterface
    fun isConnected(): Boolean {
        return hostDevice != null
    }

    @SuppressLint("MissingPermission")
    private fun sendKeyboardReport(modifier: Byte, usage: Byte) {
        val host = hostDevice ?: return
        val proxy = hidDevice ?: return

        val press = byteArrayOf(modifier, 0x00, usage, 0x00, 0x00, 0x00, 0x00, 0x00)
        val release = byteArrayOf(0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00)

        proxy.sendReport(host, KEYBOARD_REPORT_ID, press)
        proxy.sendReport(host, KEYBOARD_REPORT_ID, release)
    }

    companion object {
        private const val TAG = "AndroidHidBridge"
        private const val KEYBOARD_REPORT_ID = 1
        private const val MOUSE_REPORT_ID = 2

        private data class HidKey(val usage: Byte, val modifier: Byte = 0x00)

        private val KEY_MAP = mapOf(
            "A" to HidKey(0x04.toByte()),
            "B" to HidKey(0x05.toByte()),
            "C" to HidKey(0x06.toByte()),
            "D" to HidKey(0x07.toByte()),
            "E" to HidKey(0x08.toByte()),
            "F" to HidKey(0x09.toByte()),
            "G" to HidKey(0x0A.toByte()),
            "H" to HidKey(0x0B.toByte()),
            "I" to HidKey(0x0C.toByte()),
            "J" to HidKey(0x0D.toByte()),
            "K" to HidKey(0x0E.toByte()),
            "L" to HidKey(0x0F.toByte()),
            "M" to HidKey(0x10.toByte()),
            "N" to HidKey(0x11.toByte()),
            "Ñ" to HidKey(0x33.toByte()),
            "O" to HidKey(0x12.toByte()),
            "P" to HidKey(0x13.toByte()),
            "Q" to HidKey(0x14.toByte()),
            "R" to HidKey(0x15.toByte()),
            "S" to HidKey(0x16.toByte()),
            "T" to HidKey(0x17.toByte()),
            "U" to HidKey(0x18.toByte()),
            "V" to HidKey(0x19.toByte()),
            "W" to HidKey(0x1A.toByte()),
            "X" to HidKey(0x1B.toByte()),
            "Y" to HidKey(0x1C.toByte()),
            "Z" to HidKey(0x1D.toByte()),
            "1" to HidKey(0x1E.toByte()),
            "2" to HidKey(0x1F.toByte()),
            "3" to HidKey(0x20.toByte()),
            "4" to HidKey(0x21.toByte()),
            "5" to HidKey(0x22.toByte()),
            "6" to HidKey(0x23.toByte()),
            "7" to HidKey(0x24.toByte()),
            "8" to HidKey(0x25.toByte()),
            "9" to HidKey(0x26.toByte()),
            "0" to HidKey(0x27.toByte()),
            "ENTER" to HidKey(0x28.toByte()),
            "BKSP" to HidKey(0x2A.toByte()),
            "SPACE" to HidKey(0x2C.toByte()),
            "CTRL" to HidKey(0x00, 0x01),
            "SHIFT" to HidKey(0x00, 0x02),
            "ALT" to HidKey(0x00, 0x04),
            "," to HidKey(0x36.toByte()),
            "." to HidKey(0x37.toByte()),
            "-" to HidKey(0x2D.toByte()),
        )

        private val REPORT_DESCRIPTOR = byteArrayOf(
            // Keyboard report
            0x05, 0x01, // Usage Page (Generic Desktop)
            0x09, 0x06, // Usage (Keyboard)
            0xA1.toByte(), 0x01, // Collection (Application)
            0x85.toByte(), 0x01, //   Report ID (1)
            0x05, 0x07, //   Usage Page (Keyboard)
            0x19, 0xE0.toByte(), //   Usage Minimum (224)
            0x29, 0xE7.toByte(), //   Usage Maximum (231)
            0x15, 0x00, //   Logical Minimum (0)
            0x25, 0x01, //   Logical Maximum (1)
            0x75, 0x01, //   Report Size (1)
            0x95.toByte(), 0x08, //   Report Count (8)
            0x81.toByte(), 0x02, //   Input (Data, Variable, Absolute)
            0x75, 0x08, //   Report Size (8)
            0x95.toByte(), 0x01, //   Report Count (1)
            0x81.toByte(), 0x01, //   Input (Constant)
            0x19, 0x00, //   Usage Minimum (0)
            0x29, 0x65, //   Usage Maximum (101)
            0x15, 0x00, //   Logical Minimum (0)
            0x25, 0x65, //   Logical Maximum (101)
            0x75, 0x08, //   Report Size (8)
            0x95.toByte(), 0x06, //   Report Count (6)
            0x81.toByte(), 0x00, //   Input (Data, Array)
            0xC0.toByte(), // End Collection

            // Mouse report
            0x05, 0x01, // Usage Page (Generic Desktop)
            0x09, 0x02, // Usage (Mouse)
            0xA1.toByte(), 0x01, // Collection (Application)
            0x85.toByte(), 0x02, //   Report ID (2)
            0x09, 0x01, //   Usage (Pointer)
            0xA1.toByte(), 0x00, //   Collection (Physical)
            0x05, 0x09, //     Usage Page (Buttons)
            0x19, 0x01, //     Usage Minimum (1)
            0x29, 0x03, //     Usage Maximum (3)
            0x15, 0x00, //     Logical Minimum (0)
            0x25, 0x01, //     Logical Maximum (1)
            0x95.toByte(), 0x03, //     Report Count (3)
            0x75, 0x01, //     Report Size (1)
            0x81.toByte(), 0x02, //     Input (Data, Variable, Absolute)
            0x95.toByte(), 0x01, //     Report Count (1)
            0x75, 0x05, //     Report Size (5)
            0x81.toByte(), 0x03, //     Input (Constant)
            0x05, 0x01, //     Usage Page (Generic Desktop)
            0x09, 0x30, //     Usage (X)
            0x09, 0x31, //     Usage (Y)
            0x09, 0x38, //     Usage (Wheel)
            0x15, 0x81.toByte(), //     Logical Minimum (-127)
            0x25, 0x7F, //     Logical Maximum (127)
            0x75, 0x08, //     Report Size (8)
            0x95.toByte(), 0x03, //     Report Count (3)
            0x81.toByte(), 0x06, //     Input (Data, Variable, Relative)
            0xC0.toByte(), //   End Collection
            0xC0.toByte() // End Collection
        )
    }
}
