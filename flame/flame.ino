#include <WiFi.h>
#include <HTTPClient.h>

const int FLAME_PIN = 34;        // pin analog flame sensor (A0 ADC)
const char* ssid = "HEND";
const char* password = "forgetpassword";

const char* serverName = "http://172.20.10.8:3000/flame"; // endpoint khusus flame

unsigned long lastSend = 0;
const unsigned long SEND_INTERVAL = 500; // respon cepat (0.5 detik)

// --------------------------------------------
// KONVERSI ADC → STATUS API
// Flame HW-484 biasanya:
// - Nilai kecil = API terdeteksi
// - Nilai besar = AMAN
// Tapi tiap modul beda, bisa kamu balik kalau perlu.
// --------------------------------------------
int flameStatus(int rawValue) {
  // batas default (bisa kamu tuning nanti):
  if (rawValue < 1000) return 0;  // API TERDETEKSI
  else return 1;                  // AMAN
}

// --------------------------------------------
// SETUP
// --------------------------------------------
void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(FLAME_PIN, INPUT);

  Serial.println("📶 Connecting WiFi...");
  WiFi.begin(ssid, password);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 20) {
    delay(500);
    Serial.print(".");
    retry++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected");
    Serial.print("IP ESP32: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi failed");
  }
}

// --------------------------------------------
// LOOP
// --------------------------------------------
void loop() {
  if (millis() - lastSend < SEND_INTERVAL) return;
  lastSend = millis();

  int rawValue = analogRead(FLAME_PIN);
  int status = flameStatus(rawValue);

  Serial.print("Raw Flame: ");
  Serial.print(rawValue);
  Serial.print("  |  Status: ");
  Serial.println(status == 0 ? "🔥 API!" : "AMAN");

  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;

    http.begin(client, serverName);
    http.addHeader("Content-Type", "application/json");

    // JSON
    String payload = "{\"raw\": ";
    payload += String(rawValue);
    payload += ", \"status\": ";
    payload += String(status);
    payload += "}";

    int httpCode = http.POST(payload);
    Serial.print("Send: "); Serial.println(httpCode);

    http.end();
  }
}
