/*
**************************************************************************
* This code is used by the Centralized System, it is
* responsible for calling fridges and displaying the 
* data from the ones that answered the calling
* -------------------------------------------------------------------------
* This system was develop using the ESP32 library and using the board ESP32 Dev Module
* -------------------------------------------------------------------------
* This system uses the following third party librarieslisted below:
*  - Adafruit SSD1306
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
#include <ESPmDNS.h>
#include <PubSubClient.h>
#include <SPI.h>
#include <Wire.h>
#include <ArduinoJson.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "Fridges.h"

// Web Server Global variable
WebServer server(80);
const String ssid = "CANEPPELE";
const String password = "coxinha123";

// MQTT Server
const char* MQTTServer = "192.168.0.106";
const int MQTTPort = 1883;
const char*MQTTUser = "fridge_system";
const char* MQTTPassword = "iotproject";
WiFiClient espClient;
PubSubClient client(espClient);

// Status LED pins
const int redLED = 18;
const int yellowLED = 19;
const int greenLED = 213;

// SPI pins
const int sda = 22;
const int sck = 23;

// OLED Display
const int resetPin = -1;
const uint8_t oledAddress = 0x3C;
const int SCREEN_WIDTH = 128;
const int SCREEN_HEIGHT = 32;
int currentScreen = 0;
int screenCount = 1;
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, resetPin);

// Action button pin
const int buttonPin = 4;
bool buttonAction = false;
int lastButtonState = 0;

// Sensor values
int temperature = 0;
int humidity = 0;

// Fridges currently active
Fridges fridges; 
const int fridgesRefreshRate = 10000;
int nextFridgesRefresh = fridgesRefreshRate;
const int maxUnreachableCount = 5; 

// The Doc to build the JSONs
DynamicJsonDocument doc(1024);

void setup() {
  Serial.begin(9600);
  
  WifiConnect();
  StartWebServer();

  Wire.begin(sda, sck);
  SetupDisplay();

  SetupLEDs();

  SetupMQTT();

  SetupButton();

  SetupLEDs();

  display.display();
  display.clearDisplay();
  display.setCursor(0, 0);
  
  display.setTextSize(2);  
  display.print(("Teeemp: " + temperature));
  display.display();
}

void loop() {
  server.handleClient();
  
  HandleMQTTConnection();
  
  client.loop();

  UpdateFridges();

  HandleButton();

  UpdateDisplay();
}

void UpdateFridges() {
  if (millis() < nextFridgesRefresh)
    return;

  nextFridgesRefresh += fridgesRefreshRate;

  Serial.println("Calling Fridges");
  client.publish("calling_fridges", "");
  fridges.removeUnreachables(maxUnreachableCount);
}

void HandleFridgeAnswer(String message) {
  int count;
  String* data = splitString(message, ':', count); // 0: temperature | 1: humidity | 2: name
  Fridge* fridge = fridges.searchByName(data[2]);
  Serial.println("Received Answer from " + data[2]);
  if (fridge == nullptr)
    fridges.addFridge(data[2], data[0].toInt(), data[1].toInt(), 0);
  else {
    fridge->temperature = data[0].toInt();
    fridge->humidity = data[1].toInt();
    fridge->unreachable = 0;
  }
  delete[] data;
}

void HandleButton() {
  int buttonState = digitalRead(buttonPin);
  if (lastButtonState == 0 && buttonState == 1) {
    buttonAction = true;
    lastButtonState = 1;
    return;
  }

  lastButtonState = buttonState;
  buttonAction = false;
  
}

void UpdateDisplay() {
  display.clearDisplay();

  screenCount = 1 + fridges.getSize();

  if (buttonAction) 
    currentScreen ++;
  if (currentScreen >= screenCount)
    currentScreen = 0;

  if (currentScreen == 0) {
    display.setTextSize(1);  
    display.setCursor(0, 0);
    display.print(("*********************"));
    display.setCursor(0, 8);
    display.print(("     Centralized     "));
    display.setTextSize(1);  
    display.setCursor(0, 18);
    display.print(("       System        "));
    display.display();
    digitalWrite(greenLED, LOW);
  } else {
    int targetFridge = currentScreen -1;
    Fridge* fridge = fridges.getFridge(targetFridge);
    

    if (fridge == nullptr)
      return;

      display.setTextSize(1);  
      display.setCursor(0, 0);
      display.print((fridge->name));
      display.setTextSize(1);  
      display.setCursor(0, 12);
      display.print(("Temperature: " + String(fridge->temperature) + " C"));
      display.setCursor(0, 22);
      display.print(("Humidity: " + String(fridge->humidity) + " %"));
      display.display();
      digitalWrite(greenLED, HIGH);
  }
}

void SetupDisplay() {
  if(!display.begin(SSD1306_SWITCHCAPVCC, oledAddress)) {
    Serial.println(F("SSD1306 allocation failed"));
  }
  display.setTextColor(SSD1306_WHITE);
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

void SetupLEDs() {
  pinMode(redLED, OUTPUT);
  pinMode(yellowLED, OUTPUT);
  pinMode(greenLED, OUTPUT);
}

void SetupButton() {
  pinMode(buttonPin, INPUT);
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

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message arrived [");
  Serial.print(topic);
  Serial.print("] ");
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);
  if (String(topic) == "fridge_answer") {
    Serial.println("Received Fridge Answer");
    HandleFridgeAnswer(message);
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
      client.subscribe("fridge_answer");
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      // Wait 5 seconds before retrying
      delay(5000);
    }
  }
}

String* splitString(String input, char delimiter, int &count) {
    count = 1;  // At least one element
    for (char c : input) {
        if (c == delimiter) count++;
    }

    String* result = new String[count]; // Use new[] instead of malloc
    int start = 0, end, index = 0;

    while ((end = input.indexOf(delimiter, start)) != -1) {
        result[index++] = input.substring(start, end);
        start = end + 1;
    }

    result[index] = input.substring(start);
    return result;
}

void dashBoard() {
  String responseHTML = "";
  responseHTML += "<meta http-equiv=”refresh” content=”10″>";
  
  responseHTML += "<h1>The Centralized System Dashboard</h1>";
  responseHTML += "<h2>Fridges Connected:</h2>";
  responseHTML += "<ol>";
  for (int i = 0; i < fridges.getSize(); ++i) {
    responseHTML += "<li><ul>";
    responseHTML += "<li>Fridge Name: "+fridges.getFridge(i)->name;+"</li>";
    responseHTML += "<li>Temperature: "+String(fridges.getFridge(i)->temperature)+"</li>";
    responseHTML += "<li>Humidity: "+String(fridges.getFridge(i)->humidity)+"</li>";
    responseHTML += "<li>Unreachable: "+String(fridges.getFridge(i)->unreachable)+"</li>";
    responseHTML += "</ul></li>";
  }
  responseHTML += "</ol>";
  server.send(200, "text/html", responseHTML);
}

void jsonData() {
  doc["Content-Type"] = "application/json";
  doc["Status"] = 200;

  JsonArray sensorsArray = doc.createNestedArray("Fridges");
  for (int i = 0; i < fridges.getSize(); ++i) {
    JsonObject obj = sensorsArray.createNestedObject();
    obj["name"] = fridges.getFridge(i)->name;
    obj["temperature"] = fridges.getFridge(i)->temperature;
    obj["humidity"] = fridges.getFridge(i)->humidity;
    obj["unreachable"] = fridges.getFridge(i)->unreachable;
  }

  String jsonStr;
  serializeJsonPretty(doc, jsonStr);

  server.send(200, "application/json", jsonStr);
}
