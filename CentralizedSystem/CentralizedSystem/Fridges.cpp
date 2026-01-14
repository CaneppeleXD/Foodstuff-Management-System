#include "Fridges.h"
#include "Arduino.h"

Fridges::Fridges(int initialCapacity) {
  capacity = initialCapacity;
  size = 0;
  entries = new Fridge[capacity];
}

// Destructor to clean up the dynamically allocated memory
Fridges::~Fridges() {
  delete[] entries;
}

// Add an Fridge to the array
void Fridges::addFridge(String name, int temperature, int humidity, int unreachable) {
  if (size == capacity) {
    // Resize the array if full
    resize(capacity * 2);
  }
  Serial.println("Adding new fridge");
  entries[size].name = name;
  entries[size].temperature = temperature;
  entries[size].humidity = humidity;
  entries[size].unreachable = unreachable;
  Serial.println("New fridge added");
  size++;
}

// Resize the array when it reaches its capacity
void Fridges::resize(int newCapacity) {
  Fridge* newEntries = new Fridge[newCapacity];
  for (int i = 0; i < size; i++) {
    newEntries[i] = entries[i];
  }
  delete[] entries;
  entries = newEntries;
  capacity = newCapacity;
}

// Search for an Fridge by name
Fridge* Fridges::searchByName(const String& name) {
  for (int i = 0; i < size; i++) {
    if (entries[i].name == name) {
      return &entries[i];  // Return the pointer to the found Fridge
    }
  }
  return nullptr;  // Not found
}

// Erase an Fridge by name
bool Fridges::eraseByName(const String& name) {
  int indexToErase = -1;
  for (int i = 0; i < size; i++) {
    if (entries[i].name == name) {
      indexToErase = i;
      break;
    }
  }
  if (indexToErase == -1) {
    return false;  // Not found
  }

  return eraseByIndex(indexToErase);
}

bool Fridges::eraseByIndex(int index) {
  for (int i = index; i < size - 1; i++) {
    entries[i] = entries[i + 1];
  }
  size--;
  return true;
}

// Get the current size of the array
int Fridges::getSize() const {
  return size;
}

// Get the Fridge at a specific index
Fridge* Fridges::getFridge(int index) {
  if (index >= 0 && index < size) {
    return &entries[index];
  }
  return nullptr;  // Invalid index
}

void Fridges::removeUnreachables(int max) {
  for (int i = 0; i < size;)
    if (entries[i].unreachable >= max)
      eraseByIndex(i);
    else {
      ++entries[i].unreachable;
      ++i;
    }
}
