#pragma once
#include <Wire.h>
#include <MAX30105.h>
#include <heartRate.h>

class PulseSensor {
private:
  MAX30105 particleSensor;
  const byte RATE_SIZE = 4;
  byte rates[RATE_SIZE];
  byte rateSpot = 0;
  long lastBeat = 0;
  float beatsPerMinute;

public:
  bool begin() {
    if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
      return false;
    }
    
    particleSensor.setup();
    particleSensor.setPulseAmplitudeRed(0x0A);
    particleSensor.setPulseAmplitudeGreen(0);
    return true;
  }

  float readBPM() {
    long irValue = particleSensor.getIR();
    
    if (checkForBeat(irValue)) {
      long delta = millis() - lastBeat;
      lastBeat = millis();
      
      beatsPerMinute = 60 / (delta / 1000.0);
      
      if (beatsPerMinute < 255 && beatsPerMinute > 20) {
        rates[rateSpot++] = (byte)beatsPerMinute;
        rateSpot %= RATE_SIZE;
        
        // Calculate average BPM
        float avgBpm = 0;
        for (byte x = 0; x < RATE_SIZE; x++) {
          avgBpm += rates[x];
        }
        avgBpm /= RATE_SIZE;
        
        return avgBpm;
      }
    }
    return 0;
  }
};