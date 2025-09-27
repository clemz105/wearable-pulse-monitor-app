#pragma once
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

class NetworkManager {
private:
  WiFiClient wifiClient;
  PubSubClient mqttClient;
  
  const char* ssid = WIFI_SSID;
  const char* password = WIFI_PASS;
  const char* mqttServer = MQTT_SERVER;
  const int mqttPort = MQTT_PORT;
  const char* deviceId = DEVICE_ID;

  // Unique topic format
  String getTopic() {
    return String("pulse/data/") + deviceId; 
  }

public:
  NetworkManager() : mqttClient(wifiClient) {
    mqttClient.setServer(mqttServer, mqttPort);
    mqttClient.setBufferSize(2048); // For larger JSON payloads
  }

  bool connect() {
    // WiFi Connection
    WiFi.begin(ssid, password);
    for(int i = 0; i < 20 && WiFi.status() != WL_CONNECTED; i++) {
      delay(500);
      Serial.print(".");
    }
    if(WiFi.status() != WL_CONNECTED) return false;

    // MQTT Connection
    if (!mqttClient.connect(deviceId)) {
      Serial.println("MQTT connection failed!");
      return false;
    }
    return true;
  }

  bool publishPulseData(float bpm) {
    if (!mqttClient.connected() && !connect()) {
      return false;
    }

    StaticJsonDocument<200> doc;
    doc["deviceId"] = deviceId;
    doc["bpm"] = bpm;
    doc["timestamp"] = millis();

    char payload[200];
    serializeJson(doc, payload);

    bool success = mqttClient.publish(getTopic().c_str(), payload);
    if (!success) {
      Serial.println("Publish failed!");
    }
    return success;
  }
};