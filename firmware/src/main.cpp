#include <Arduino.h>
#include "pulse_sensor.h"
#include "wifi_mqtt.h"

// Deep sleep time in microseconds (5 seconds)
#define SLEEP_TIME_US 5 * 1000000

PulseSensor pulseSensor;
NetworkManager network;

void setup() {
  Serial.begin(115200);
  
  // Initialize pulse sensor
  if (!pulseSensor.begin()) {
    Serial.println("Failed to initialize pulse sensor!");
    while (1);
  }

  // Connect to network
  if (!network.connect()) {
    Serial.println("Failed to connect to network!");
    esp_deep_sleep_start();
  }
}

void loop() {
  // Read and process pulse data
  float bpm = pulseSensor.readBPM();
  
  if (bpm > 0) {
    Serial.printf("BPM: %.1f\n", bpm);
    
    // Send data via MQTT
    if (!network.publishPulseData(bpm)) {
      Serial.println("Failed to send data!");
    }
  }

  // Deep sleep to conserve battery
  Serial.println("Entering deep sleep...");
  esp_sleep_enable_timer_wakeup(SLEEP_TIME_US);
  esp_deep_sleep_start();
}