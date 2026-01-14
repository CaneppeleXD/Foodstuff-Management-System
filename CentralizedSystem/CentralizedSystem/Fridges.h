#include "Arduino.h"

struct Fridge {
  String name;
  int temperature;
  int humidity;
  int unreachable;
};

class Fridges {
private:
  Fridge* entries;
  int capacity;
  int size;

public:
  // Constructor to initialize the array with an initial capacity
  Fridges(int initialCapacity = 10);

  // Destructor to clean up the dynamically allocated memory
  ~Fridges();

  // Add an Fridge to the array
  void addFridge(String name, int temperature, int humidity, int unreachable);

  // Resize the array when it reaches its capacity
  void resize(int newCapacity);

  // Search for an Fridge by name
  Fridge* searchByName(const String& name);

  // Erase an Fridge by name
  bool eraseByName(const String& name);

  // Get the current size of the array
  int getSize() const;

  // Get the Fridge at a specific index
  Fridge* getFridge(int index);

  void removeUnreachables(int max);

  bool eraseByIndex(int index);
};
