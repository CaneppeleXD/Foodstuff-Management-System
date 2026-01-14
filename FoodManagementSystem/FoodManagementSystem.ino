/*
**************************************************************************
* This code is used by the FoodStuffManagementSystem, it is
* responsible for measuring temperature and humidity, detect items
* being add and removed from the fridge. It also communicates with the
* Centralized System over MQTT and with the WebServer using HTTPS
* -------------------------------------------------------------------------
* This system was develop using the ESP32 library and using the board ESP32 Dev Module
* -------------------------------------------------------------------------
* This system uses the following third party libraries listed below:
*  - liquidcrystal
*  - mfrc522
*  - DHT11 sensor library by Adafruit
*  - SinricPro
*  - Arduino JSON
* -------------------------------------------------------------------------
* Instructions:
* - you will need to change the SSID and PASSWORD of the Wifi configuration
* - you will need to change the MOSQUITTO broker ip
**************************************************************************
*/

#include <WiFi.h>
#include <WiFiClient.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <ESPmDNS.h>
#include <LiquidCrystal.h>
#include <SPI.h>
#include <MFRC522.h>
#include <NetworkUdp.h>
#include <ArduinoOTA.h>
#include <ArduinoJson.h>
#include "DHT.h"
#include <PubSubClient.h>
#include <HTTPClient.h>
#include "SinricPro.h"
#include "SinricProTemperaturesensor.h"

// Sinric credentials
#define APP_KEY           "eb2baf1b-99f4-4086-b957-3e4a45319208"      // Should look like "de0bxxxx-1x3x-4x3x-ax2x-5dabxxxxxxxx"
#define APP_SECRET        "eab254d6-7eec-460a-ac90-9e935decc3d3-d404b2d9-5ada-4a8e-a0a7-aa7fae18ed67"   // Should look like "5f36xxxx-x3x7-4x3x-xexe-e86724a9xxxx-4c4axxxx-3x3x-x5xe-x9x3-333d65xxxxxx"
#define TEMP_SENSOR_ID    "67c0c4ed42d73b1d7c5a0467"    // Should look like "5dc1564130xxxxxxxxxxxxxx"

// The Fridge Name
String fridgeName = "MainFridge";

// STATE LEDs
const int greenLED = 25; // Demonstrates the system is ON and functioning well
const int redLED = 33; // Demonstrates that something went wrong, for instance, a not registered RFID tag was identified
const int blinkRedLEDRate = 500;
int nextBlinkRedLED = blinkRedLEDRate;
bool redLEDLastState = false;

// initialize the library by associating any needed LCD interface pin
const int rs = 4, en = 5, d4 = 18, d5 = 19, d6 = 21, d7 = 22;
LiquidCrystal lcd(rs, en, d4, d5, d6, d7);
String lcdCustomText = "";
int backLight = 0;
const int backLightPin = 2;

// MQTT Server
const char* MQTTServer = "192.168.0.106";
const int MQTTPort = 1883;
const char*MQTTUser = "fridge_system";
const char* MQTTPassword = "iotproject";
WiFiClient espClient;
PubSubClient client(espClient);

// Web Server Global variable
WebServer server(80);
const String ssid = "CANEPPELE";
const String password = "coxinha123";

// Temperature and humidity sensor
const int tempHumPin = 32;
int16_t temp = 0;
int8_t hum = 0;
const int sinricSendRate = 10000;
int sinricSendNext = sinricSendRate;
DHT dht(tempHumPin, DHT11);

// RFID Reader pin variables
const int RST_PIN = 26;
const int SS_PIN = 13;
const int SCK_PIN = 12;
const int MOSI_PIN = 14;
const int MISO_PIN = 27;

// Initializes the RFID reader
MFRC522 mfrc522(SS_PIN, RST_PIN); 
String uidCardRead = "";
const int delayAfterError = 10000;
const int delayAfterSuccess = 5000;
int proceedAfterEvent = 0;

// API url to send the data about the items in the fridge
const String apiUrl = "https://polecat-complete-monkfish.ngrok-free.app";

// Expire items necessary information
String itemExpiring = "";
const int checkExpiringRate = 10000;
int nextCheckExpiring = checkExpiringRate;


// The Doc to build the JSONs
DynamicJsonDocument doc(1024);

struct HTTPResponse {
  int status;
  String message;
};

enum SystemStatus {
  TurningON,
  NORMAL,
  HANDLING_TAG,
  TAG_ERROR,
  TAG_SUCCESS,
  WAITING_USER_INPUT
};
SystemStatus systemStatus = TurningON;

const int inputButtonPin = 35;
bool inputButtonAction = false;
int inputButtonLastState = 0;
const int proceedButtonPin = 34;
String userInput = "";

void setup() {
  Serial.begin(9600);

  WifiConnect();
  StartWebServer();

  SetupMFRC(); // Setup RFID reader

  dht.begin(); // Begins DHT sensor

  SetupOTA(); // Setup Over-the-Air Script Loading

  SetupMQTT();

  SetupDisplay();

  PublishSelfData(); // Publishes initial data so that the centralized system knows about it

  SetupLeds();

  systemStatus = NORMAL;
  
  SetupSinricPro();

  SetupButtons();
}

void loop() {
  server.handleClient();

  SinricPro.handle();

  HandleButtons();

  ReadTempHum();

  ArduinoOTA.handle();

  HandleMQTTConnection();

  HandleFridgeItem();

  HandleMFRC();

  UpdateDisplay();

  UpdateLeds();

  HandleCheckExpiring();
}

void SetupButtons() {
  pinMode(inputButtonPin, INPUT);
  pinMode(proceedButtonPin, INPUT);
}

void HandleButtons() {
  int inputButtonState = digitalRead(inputButtonPin);
  if (inputButtonLastState == 0 && inputButtonState == 1) {
    inputButtonAction = true;
    inputButtonLastState = 1;
  } else {
    inputButtonLastState = inputButtonState;
    inputButtonAction = false; 
  }
}

void SetupSinricPro() {
  SinricProTemperaturesensor &mySensor = SinricPro[TEMP_SENSOR_ID];
  SinricPro.onConnected([](){ Serial.printf("Connected to SinricPro\r\n"); }); 
  SinricPro.onDisconnected([](){ Serial.printf("Disconnected from SinricPro\r\n"); });
  SinricPro.begin(APP_KEY, APP_SECRET);  
}

HTTPResponse sendRequestItemDetected(String uid) {
  HTTPClient http;
  http.begin(apiUrl+"/ingredients/tag/detected/"+uid+"?daysExpiration="+userInput);
  HTTPResponse response;
  response.status = http.GET();
  response.message = http.getString();
  if (response.status > 0) {
    Serial.printf("HTTP Response Code: %d\n", response.status);
    Serial.printf("Response: %s\n", response.message);
  } else {
    Serial.println("Error on HTTP request");
  }
  http.end(); 
  return response;
}

String getUID() {
  String ret = "";
  for (int i = 0; i < mfrc522.uid.size; i++) {
    ret += String(mfrc522.uid.uidByte[i]);
  }
  mfrc522.PICC_HaltA();
  return ret;
}

void PublishSelfData() {
  String data = String(temp) + ":" + String(hum) + ":" + fridgeName;
  client.publish("fridge_answer", data.c_str());
  Serial.println("Publishing Self Data: " + data);
}

void HandleMQTTConnection() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();
}

void SetupMQTT() {
  client.setServer(MQTTServer, MQTTPort);
  client.setCallback(callback);
}

void ReadTempHum() {
  temp = dht.readTemperature();
  hum = dht.readHumidity();

  if (millis() < sinricSendNext)
    return;
  SinricProTemperaturesensor &mySensor = SinricPro[TEMP_SENSOR_ID];  // get temperaturesensor device
  bool success = mySensor.sendTemperatureEvent(temp, hum); // send event
  if (success) {  // if event was sent successfuly, print temperature and humidity to serial
    Serial.printf("Temperature: %2.1f Celsius\tHumidity: %2.1f%%\r\n", temp, hum);
  } else {  // if sending event failed, print error message
    Serial.printf("Something went wrong...could not send Event to server!\r\n");
  }
  sinricSendNext = millis() + sinricSendNext;
}

void WifiConnect() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  // Wait for connection
  while (WiFi.status() != WL_CONNECTED)
  {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.print("Connected to ");
  Serial.println(ssid);
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  if (MDNS.begin("fms"))
  {
    Serial.println("MDNS responder started");
  }
}

void SetupDisplay() {
  lcd.begin(16, 2);
  pinMode(backLightPin, OUTPUT);
}

void SetupLeds() {
  pinMode(greenLED, OUTPUT);
  pinMode(redLED, OUTPUT);
}

void UpdateLeds() {
  if (systemStatus == TAG_SUCCESS) {
    digitalWrite(greenLED, HIGH);
  } else if (systemStatus == TAG_ERROR) {
    digitalWrite(redLED, HIGH);
  } else {
    if (itemExpiring != "") {
      digitalWrite(greenLED, LOW);
      if (millis() > nextBlinkRedLED) {
        digitalWrite(redLED, !redLEDLastState);
        redLEDLastState = !redLEDLastState;
        nextBlinkRedLED = millis() + blinkRedLEDRate; 
      }
    } else {
      digitalWrite(greenLED, LOW);
      digitalWrite(redLED, LOW);
    }
  }
}

void UpdateDisplay() {
  if (Serial.available()) {
    String inputString = Serial.readString();  // Read entire input as a string
    backLight = inputString.toInt();
    Serial.print("You typed: ");
    Serial.println(inputString);
  }
  analogWrite(backLightPin, backLight);
  
  if (lcdCustomText == "") {
    if (systemStatus == NORMAL) {
      if (itemExpiring != "") {
        lcd.setCursor(0, 0);
        itemExpiring.toUpperCase();
        lcd.print(fillStringWithBlanks(itemExpiring, 16));
        lcd.setCursor(0, 1);
        lcd.print(fillStringWithBlanks("CLOSE EXPIRATION", 16));
      } else {
        lcd.setCursor(0, 0);
        lcd.print(fillStringWithBlanks("TEMPERATURE:" + String(temp) + "C", 16));
        lcd.setCursor(0, 1);
        lcd.print(fillStringWithBlanks("HUMIDITY:" + String(hum) + "%", 16));
      }
    } else if (systemStatus == WAITING_USER_INPUT) {
      lcd.setCursor(0, 0);
      lcd.print(fillStringWithBlanks("EXPIRES IN HOW", 16));
      lcd.setCursor(0, 1);
      lcd.print(fillStringWithBlanks("MANY DAYS? "+userInput, 16));
    }
  } else {
    if (lcdCustomText.length() > 16) {
      lcd.setCursor(0, 0);
      lcd.print(lcdCustomText.substring(0, 16));
      lcd.setCursor(0, 1);
      lcd.print(fillStringWithBlanks(lcdCustomText.substring(16), 16));
      lcd.setCursor(0, 0);
      lcd.print(fillStringWithBlanks(lcdCustomText, 16));
    } else {
      lcd.setCursor(0, 0);
      lcd.print(fillStringWithBlanks(lcdCustomText, 16));
      lcd.setCursor(0, 1);
      lcd.print(fillStringWithBlanks("", 16));
    }
  }
}

void HandleFridgeItem() {
  if (uidCardRead == "")
    return;

  if (systemStatus == WAITING_USER_INPUT) {
    if (inputButtonAction)
      userInput = String(userInput.toInt()+1);
    if (digitalRead(proceedButtonPin))
      systemStatus = NORMAL;
    else
      return;
  }
    

  HTTPResponse response = sendRequestItemDetected(uidCardRead);
  if (response.status == 200) {
    systemStatus = TAG_SUCCESS;
    lcdCustomText = response.message;
    proceedAfterEvent = millis() + delayAfterSuccess;
  } else {
    systemStatus = TAG_ERROR;
    lcdCustomText = response.message == "" ? "Error communicating with Server" : response.message;
    proceedAfterEvent = millis() + delayAfterError;
  }
}

void StartWebServer() {
  server.on("/", dashBoard);
  server.on("/json", jsonData);
  server.onNotFound(handleNotFound);

  server.begin();
}

void handleRoot()
{
  String responseHTML = "";
  responseHTML += "<meta http-equiv=”refresh” content=”10″>";
  
  responseHTML += "<h1>The Food Management System</h1>";
  server.send(200, "text/html", responseHTML);
}

void handleNotFound()
{
  String message = "File Not Found\n\n";
  message += "URI: ";
  message += server.uri();
  message += "\nMethod: ";
  message += (server.method() == HTTP_GET) ? "GET" : "POST";
  message += "\nArguments: ";
  message += server.args();
  message += "\n";
  for (uint8_t i = 0; i < server.args(); i++)
  {
    message += " " + server.argName(i) + ": " + server.arg(i) + "\n";
  }
  server.send(404, "text/plain", message);
}

void HandleMFRC() {
  if (systemStatus == WAITING_USER_INPUT)
    return;
  uidCardRead = "";
  if (systemStatus == TAG_ERROR) {
    if (millis() > proceedAfterEvent) {
      systemStatus = NORMAL;
      lcdCustomText = "";
    }
    return;
  } else if (systemStatus ==  TAG_SUCCESS) {
    if (millis() > proceedAfterEvent) {
      systemStatus = NORMAL;
      lcdCustomText = "";
    }
  }

  if ( mfrc522.PICC_IsNewCardPresent() && mfrc522.PICC_ReadCardSerial()) {
    Serial.println("MIFARE Ultralight detected!");
    systemStatus = HANDLING_TAG;
    uidCardRead = getUID();
    if (!itemInFridge(uidCardRead))
      systemStatus = WAITING_USER_INPUT;
    userInput = "0";
    Serial.print("UID: ");
    Serial.println(uidCardRead);
  }
}

bool itemInFridge(String uid) {
  HTTPClient http;
  http.begin(apiUrl+"/ingredients/infridge/"+uid);
  HTTPResponse response;
  response.status = http.GET();
  response.message = http.getString();
  bool ret = false;
  if (response.status > 0) {
    ret = response.message == "true";
  }
  http.end(); 
  return ret;
}

void SetupMFRC() {
  SPI.begin(SCK_PIN, MISO_PIN, MOSI_PIN, SS_PIN);
  mfrc522.PCD_Init();
  mfrc522.PCD_DumpVersionToSerial();
}

void SetupOTA() {
  ArduinoOTA
    .onStart([]() {
      String type;
      if (ArduinoOTA.getCommand() == U_FLASH) {
        type = "sketch";
      } else {  // U_SPIFFS
        type = "filesystem";
      }

      // NOTE: if updating SPIFFS this would be the place to unmount SPIFFS using SPIFFS.end()
      Serial.println("Start updating " + type);
    })
    .onEnd([]() {
      Serial.println("\nEnd");
    })
    .onProgress([](unsigned int progress, unsigned int total) {
      Serial.printf("Progress: %u%%\r", (progress / (total / 100)));
    })
    .onError([](ota_error_t error) {
      Serial.printf("Error[%u]: ", error);
      if (error == OTA_AUTH_ERROR) {
        Serial.println("Auth Failed");
      } else if (error == OTA_BEGIN_ERROR) {
        Serial.println("Begin Failed");
      } else if (error == OTA_CONNECT_ERROR) {
        Serial.println("Connect Failed");
      } else if (error == OTA_RECEIVE_ERROR) {
        Serial.println("Receive Failed");
      } else if (error == OTA_END_ERROR) {
        Serial.println("End Failed");
      }
    });

  ArduinoOTA.begin();  
}

void HandleCheckExpiring() {
  if (systemStatus != NORMAL) {
    itemExpiring = "";
    return;
  }
  if (millis() > nextCheckExpiring) {
    HTTPClient http;
    http.begin(apiUrl+"/ingredients/close/expiration?range=5");
    HTTPResponse response;
    response.status = http.GET();
    response.message = http.getString();
    if (response.status == 200) {
      itemExpiring = response.message;
    } else {
      itemExpiring = "";
    }
    Serial.println("Consulted item expiring and returned: " + itemExpiring);
    http.end(); 
    nextCheckExpiring = millis() + checkExpiringRate;
  }
}

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message arrived [");
  Serial.print(topic);
  Serial.print("] ");
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);
  if (String(topic) == "calling_fridges") {
    Serial.println("Received Calling");
    PublishSelfData();
  }
}

void reconnect() {
  // Loop until we're reconnected
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    // Create a random client ID
    String clientId = "CentralizedSystem";
    clientId += String(random(0xffff), HEX);
    // Attempt to connect
    if (client.connect(clientId.c_str(),  MQTTUser, MQTTPassword)) {
      Serial.println("connected");
      // Once connected, publish an announcement...
      client.publish("outTopic", "hello world");
      // ... and resubscribe
      client.subscribe("calling_fridges");
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      // Wait 5 seconds before retrying
      delay(5000);
    }
  }
}

String fillStringWithBlanks(String str, int finalLength) {
  if (str.length() >= finalLength)
    return str;

  str.reserve(finalLength);
  for (int i = str.length(); i < finalLength; ++i) {
    str += " ";
  }
  return str;
}

void dashBoard() {
  String responseHTML = "";
  responseHTML += "<meta http-equiv=”refresh” content=”10″>";
  
  responseHTML += "<h1>The "+fridgeName+" Dashboard</h1>";
  responseHTML += "<p>Temperature: "+String(temp)+"</p>";
  responseHTML += "<p>Humidity: "+String(hum)+"</p>";
  server.send(200, "text/html", responseHTML);
}

void jsonData() {
  doc["Content-Type"] = "application/json";
  doc["Status"] = 200;

  JsonObject obj = doc.createNestedObject("sensors");
  
  obj["name"] = fridgeName;
  obj["temperature"] = temp;
  obj["humidity"] = hum;

  String jsonStr;
  serializeJsonPretty(doc, jsonStr);

  server.send(200, "application/json", jsonStr);
}
