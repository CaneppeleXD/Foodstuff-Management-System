# There are 4 systems in this folder, how to run each it shortly explained below:
- Foodstuff management system: run as a normal arduino sketch, just need to change the Wifi settings and MOSQUITTO IP broker
- Centralized System: run as a normal arduino sketch, just need to change the Wifi settings and MOSQUITTO IP broker
- Tag Reader: you will need to download the last version of Flutter from their website and run the command: flutter run
- Web Server System: you will to install ngrok and then execute the following commands. After that, log in using the credentials cane@gmail.com (email) and joao (password):
    - npm install
    - npm run start-dev
    - ngrok config add-authtoken 2tadkUPaV87TbKoaHAvuUSXOYVm_227vkAD5xadca3MH4VBDC
    - ngrok http --url=polecat-complete-monkfish.ngrok-free.app 3000
- There is also a MOSQUITTO configuration at ./MosquittoConf that must be used when starting de mosquitto broker at the machine
