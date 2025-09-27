# Wearable Pulse Monitor - Hardware Assembly

## PCB Assembly Steps:
1. Solder all SMD components (ESP32, MAX30102)
2. Attach through-hole components (battery connector)
3. Verify I2C connections with multimeter

## Power Management:
- Connect 3.7V LiPo to TP4056 input
- TP4056 output goes to ESP32 Vin

## Testing:
1. Check 3.3V output on ESP32
2. Verify I2C communication:
   ```bash
   i2cdetect -y 0