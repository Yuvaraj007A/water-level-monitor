import os

# Create the diagrams directory if it doesn't exist
output_dir = "diagrams"
os.makedirs(output_dir, exist_ok=True)

# Define Mermaid diagrams
diagrams = {
    "architecture.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart TD
    subgraph UserLayer ["Application User Layer"]
        Browser["Client Web Browser (React UI Dashboard)"]
    end

    subgraph CloudLayer ["Cloud Gateway Layer"]
        Broker["HiveMQ MQTT Broker"]
        Server["Node.js/Express Backend Server"]
        DB[(MongoDB Atlas Database)]
    end

    subgraph EdgeLayer ["Edge Hardware Layer"]
        Router["Local Wi-Fi Router (2.4GHz)"]
        SensorNode["Sensor Node (ESP32 + HC-SR04)"]
        RelayNode["Relay Node (ESP32 + 30A Relay)"]
        Pump["Physical Pump Motor"]
    end

    %% Connections
    Browser <-->|"HTTPS / REST API & WebSockets"| Server
    Server <-->|"Mongoose ODM"| DB
    Server <-->|"MQTT Protocol"| Broker

    SensorNode -->|"ESP-NOW Protocol (Offline P2P Control Loop)"| RelayNode
    SensorNode -->|"Wi-Fi Connection"| Router
    RelayNode -->|"Wi-Fi Connection"| Router
    Router <-->|"MQTT: Publish Telemetry"| Broker
    Router <-->|"MQTT: Subscribe Commands"| Broker
    RelayNode -->|"GPIO Switching Signal"| Pump""",

    "dfd_level_0.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart LR
    User["User (Human)"]
    Sensor["Sensor Node (ESP32)"]
    Relay["Relay Node (ESP32)"]
    System(("0.0\nSmart Water\nLevel System"))

    User -->|"Authentication & Manual Overrides"| System
    System -->|"Real-time Levels, Alerts & History"| User

    Sensor -->|"Raw Distance Telemetry"| System
    System -->|"Calibration & Configuration Data"| Sensor

    System -->|"Relay Control Signals"| Relay
    Relay -->|"Physical Switch Toggles"| System""",

    "dfd_level_1.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart TD
    %% Actors
    User["User"]
    Sensor["Sensor Node"]
    Relay["Relay Node"]

    %% Processes
    P1(("1.0\nUser Auth &\nSession Control"))
    P2(("2.0\nTelemetry Parsing\n& Smoothing"))
    P3(("3.0\nAuto-Switching\nEngine"))
    P4(("4.0\nConfiguration &\nCalibration"))

    %% Data Stores
    D1["[D1: Users Collection]"]
    D2["[D2: Tanks Collection]"]
    D3["[D3: Telemetry Logs]"]

    %% P1 Flows
    User -->|"Credentials"| P1
    P1 -->|"Read/Verify"| D1
    P1 -->|"Auth Token"| User

    %% P2 Flows
    Sensor -->|"Raw Distance"| P2
    P2 -->|"Query Dimensions"| D2
    D2 -->|"Calibration Data"| P2
    P2 -->|"Level Percentage"| D3

    %% P3 Flows
    D3 -->|"Current Level"| P3
    D2 -->|"Threshold Boundaries"| P3
    P3 -->|"Switch Command"| Relay
    Relay -->|"Relay Status"| D2

    %% P4 Flows
    User -->|"Configure Tank Limits"| P4
    P4 -->|"Update Document"| D2
    P4 -->|"Sync parameters"| Sensor""",

    "erd_chen.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart TD
    %% Entities
    User["User"]
    Tank["Tank"]
    Log["Log"]

    %% User Attributes
    U_id(["<u>_id</u>"])
    U_user(["username"])
    U_email(["email"])
    U_pass(["password"])
    U_role(["role"])
    U_created(["createdAt"])

    %% Tank Attributes
    T_id(["<u>_id</u>"])
    T_device(["tankId"])
    T_name(["name"])
    T_height(["totalHeight"])
    T_cap(["capacity"])
    T_low(["lowThreshold"])
    T_high(["highThreshold"])
    T_motor(["motorState"])
    T_override(["manualOverride"])
    T_updatedBy(["updatedBy"])

    %% Log Attributes
    L_id(["<u>_id</u>"])
    L_tankId(["tankId"])
    L_level(["waterLevel"])
    L_vol(["volume"])
    L_motor(["motorState"])
    L_time(["timestamp"])

    %% Relationships
    Updates{"Updates"}
    Generates{"Generates"}

    %% Connections for User
    User --- U_id
    User --- U_user
    User --- U_email
    User --- U_pass
    User --- U_role
    User --- U_created

    %% Connections for Tank
    Tank --- T_id
    Tank --- T_device
    Tank --- T_name
    Tank --- T_height
    Tank --- T_cap
    Tank --- T_low
    Tank --- T_high
    Tank --- T_motor
    Tank --- T_override
    Tank --- T_updatedBy

    %% Connections for Log
    Log --- L_id
    Log --- L_tankId
    Log --- L_level
    Log --- L_vol
    Log --- L_motor
    Log --- L_time

    %% Entity to Relationship Connections with Cardinality
    User ---|1| Updates
    Updates ---|N| Tank
    Tank ---|1| Generates
    Generates ---|N| Log""",

    "use_case.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart LR
    %% Actors
    subgraph Actors ["External Actors"]
        direction TB
        UserActor["User (Human)"]
        AdminActor["Admin (Human)"]
        SensorNodeActor["Sensor Node (System)"]
        RelayNodeActor["Relay Node (System)"]
    end

    %% System Boundary
    subgraph SystemBoundary ["System Boundary: Smart Water Level Monitoring System"]
        direction TB
        UC_Auth(["Register & Login"])
        UC_View(["View Dashboard & Telemetry"])
        UC_Config(["Configure Tank Dimensions"])
        UC_Calibrate(["Calibrate Sensor Range"])
        UC_Manual(["Toggle Manual Override"])
        UC_Auto(["Automate Motor Switching"])
        UC_Telemetry(["Publish Telemetry Logs"])
        UC_Anomalies(["Detect Anomalies & Leaks"])
        UC_AdminSys(["Manage User Accounts"])
    end

    %% Actor Relationships
    AdminActor -->|Inherits / Generalizes| UserActor

    %% User Interactions
    UserActor --> UC_Auth
    UserActor --> UC_View
    UserActor --> UC_Manual
    UserActor --> UC_Config

    %% Admin Interactions
    AdminActor --> UC_AdminSys

    %% System Actor Interactions
    SensorNodeActor --> UC_Telemetry
    SensorNodeActor --> UC_Auto
    RelayNodeActor --> UC_Auto
    RelayNodeActor --> UC_Manual

    %% Use Case Relationships
    UC_Calibrate -.->|"<<include>>"| UC_Config
    UC_Anomalies -.->|"<<extend>>"| UC_Telemetry""",

    "class_diagram.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
classDiagram
    direction TB
    
    class User {
        - name : string
        - email : string
        - password : string
        - role : string
        - createdAt : Date
        - updatedAt : Date
        + matchPassword(enteredPassword : string) : bool
    }

    class AuthController {
        + registerUser(req, res) : void
        + loginUser(req, res) : void
        + updateUserProfile(req, res) : void
    }

    class Tank {
        - userId : ObjectId
        - name : string
        - tankHeight : float
        - tankCapacityLiters : float
        - currentLevel : float
        - waterVolume : float
        - motorStatus : string
        - automationEnabled : bool
        - lowThreshold : float
        - highThreshold : float
        - lastUpdated : Date
    }

    class Log {
        - tankId : ObjectId
        - level : float
        - motorStatus : string
        - timestamp : Date
    }

    class TankController {
        + getTanks(req, res) : void
        + createTank(req, res) : void
        + updateTankConfig(req, res) : void
        + toggleMotor(req, res) : void
        + updateLevelESP32(req, res) : void
    }

    class AnalyticsController {
        + getDailyAnalytics(req, res) : void
        + getWeeklyAnalytics(req, res) : void
        + getMonthlyAnalytics(req, res) : void
    }

    class AdminController {
        + getAllUsersData(req, res) : void
        + getSystemStats(req, res) : void
        + deleteUser(req, res) : void
    }

    class SensorController {
        - trigPin : int
        - echoPin : int
        - configPin : int
        - distanceCm : float
        - waterLevelPct : float
        - relayMacAddress : uint8_t_array
        + setup() : void
        + loop() : void
        + initESPNow() : void
        + sendViaESPNow(dist : float, lvlPct : float) : void
        + reconnectMQTT() : void
        + mqttCallback(topic : string, payload : byte[], length : int) : void
    }

    class RelayController {
        - relayPin : int
        - configPin : int
        - lowThresholdPct : float
        - highThresholdPct : float
        - espNowData : espnow_message
        + setup() : void
        + loop() : void
        + initESPNow() : void
        + onDataRecv(mac_addr : uint8_t[], incomingData : uint8_t[], len : int) : void
        + mqttCallback(topic : string, payload : byte[], length : int) : void
        + reconnectMQTT() : void
    }

    class Database {
        - dbUri : string
        + connect() : void
        + save(model : string) : bool
        + find(query : object) : array
        + findOne(query : object) : object
        + updateOne(query : object, update : object) : bool
        + deleteOne(query : object) : bool
    }

    %% Top Layer Connections
    User -- AuthController
    AuthController --> TankController
    AuthController --> AnalyticsController
    AuthController --> AdminController

    %% Controller to Model Relationships
    TankController --> Tank : "manages"
    AnalyticsController --> Log : "retrieves history"
    AdminController --> User : "manages accounts"
    AdminController --> Tank : "queries stats"

    %% IoT Device Relationships
    SensorController --> RelayController : "sends telemetry (ESP-NOW)"
    SensorController --> TankController : "publishes telemetry (MQTT/HTTP)"
    TankController --> RelayController : "sends overrides (MQTT)"

    %% Realization (dashed triangle arrows pointing to database)
    Database <|.. Tank
    Database <|.. Log
    Database <|.. TankController
    Database <|.. AnalyticsController
    Database <|.. AdminController""",

    "sequence_diagram.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif',
    'actorColor': '#ffffff',
    'actorBorder': '#000000',
    'actorTextColor': '#000000',
    'actorLineColor': '#000000',
    'signalColor': '#000000',
    'signalTextColor': '#000000',
    'labelBoxBkgColor': '#ffffff',
    'labelBoxBorderColor': '#000000',
    'labelTextColor': '#000000',
    'loopLimitColor': '#000000',
    'activeBackground': '#ffffff',
    'activeBorderColor': '#000000'
  }
}}%%
sequenceDiagram
    autonumber
    actor User as User
    participant SensorNode as Sensor Node (ESP32)
    participant RelayNode as Relay Node (ESP32)
    participant Broker as HiveMQ MQTT Broker
    participant Server as Backend Server (Express)
    participant DB as MongoDB Database
    participant UI as React Dashboard UI

    Note over SensorNode: Level checks cross high threshold (>= 95%)
    SensorNode->>RelayNode: ESP-NOW: Send MOTOR_OFF payload (signed with API key)
    activate RelayNode
    RelayNode->>RelayNode: Verify API key & switch GPIO Pin 4 to LOW
    RelayNode-->>SensorNode: ESP-NOW Ack
    deactivate RelayNode

    SensorNode->>Broker: MQTT: Publish Telemetry (percent = 95, motorState = false)
    activate Broker
    Broker->>Server: MQTT: Deliver Telemetry payload to subscriber
    deactivate Broker
    activate Server
    Server->>DB: Mongoose: Log telemetry event & update Tank state
    activate DB
    DB-->>Server: Return confirmation
    deactivate DB
    Server->>UI: WebSockets: Emit 'tank_update' event (percent = 95, motorState = false)
    deactivate Server
    activate UI
    UI->>UI: Renders animated water level (95%) and Motor Status (OFF)
    UI-->>User: Visual alert displayed on screen
    deactivate UI""",

    "activity_diagram.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart TD
    subgraph SensorNodeActivity ["Sensor Node Activity Loop"]
        S_Start([Start]) --> S_Init[Initialize GPIO, Wi-Fi & ESP-NOW]
        S_Init --> S_Read[Measure raw ultrasonic distance]
        S_Read --> S_Filter[Apply Moving Average Filter (N=10)]
        S_Filter --> S_Calc[Calculate water percentage & volume]
        S_Calc --> S_CheckLow{Level <= Low Threshold\nAND Motor is OFF?}
        S_CheckLow -->|Yes| S_SendOn[Send ESP-NOW MOTOR_ON Command]
        S_CheckLow -->|No| S_CheckHigh{Level >= High Threshold\nAND Motor is ON?}
        S_CheckHigh -->|Yes| S_SendOff[Send ESP-NOW MOTOR_OFF Command]
        S_CheckHigh -->|No| S_PubMqtt[Publish Telemetry to MQTT Broker]
        S_SendOn --> S_PubMqtt
        S_SendOff --> S_PubMqtt
        S_PubMqtt --> S_Sleep[Wait/Sleep 30 seconds]
        S_Sleep --> S_Read
    end

    subgraph RelayNodeActivity ["Relay Node Activity Loop"]
        R_Start([Start]) --> R_Init[Initialize GPIO, Wi-Fi, ESP-NOW & Relay pin]
        R_Init --> R_Listen[Listen for events]
        R_Listen --> R_CheckEspNow{ESP-NOW Event?}
        R_CheckEspNow -->|Yes| R_VerifyKey{Valid API Key?}
        R_VerifyKey -->|Yes| R_ExecCmd[Switch Relay GPIO Pin &\nUpdate physical motor state]
        R_VerifyKey -->|No| R_Reject[Log & Ignore packet]
        R_CheckEspNow -->|No| R_CheckMqtt{MQTT Command?}
        R_CheckMqtt -->|Yes| R_ExecCmd
        R_CheckMqtt -->|No| R_CheckButton{Physical Button\nPressed?}
        R_CheckButton -->|Yes| R_ExecCmd
        R_CheckButton -->|No| R_Listen
        R_ExecCmd --> R_StatusPub[Publish updated motor status to MQTT]
        R_Reject --> R_Listen
        R_StatusPub --> R_Listen
    end""",

    "database_design_chen.mermaid": """%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#ffffff',
    'primaryTextColor': '#000000',
    'primaryBorderColor': '#000000',
    'lineColor': '#000000',
    'secondaryColor': '#ffffff',
    'tertiaryColor': '#ffffff',
    'fontFamily': 'Times New Roman, serif'
  }
}}%%
flowchart TD
    %% Collections (Entities in Rectangles)
    Users["Collection: Users"]
    Tanks["Collection: Tanks"]
    Logs["Collection: Logs"]

    %% Users Attributes
    U_id(["<u>_id (ObjectId, PK)</u>"])
    U_user(["username (String, Unique)"])
    U_email(["email (String, Unique)"])
    U_pwd(["password (String)"])
    U_role(["role (String)"])
    U_date(["createdAt (Date)"])

    %% Tanks Attributes
    T_id(["<u>_id (ObjectId, PK)</u>"])
    T_device(["tankId (String, Unique)"])
    T_name(["name (String)"])
    T_height(["totalHeight (Number)"])
    T_cap(["capacity (Number)"])
    T_low(["lowThreshold (Number)"])
    T_high(["highThreshold (Number)"])
    T_motor(["motorState (Boolean)"])
    T_override(["manualOverride (Boolean)"])

    %% Logs Attributes
    L_id(["<u>_id (ObjectId, PK)</u>"])
    L_tankId(["tankId (String, FK)"])
    L_level(["waterLevel (Number)"])
    L_vol(["volume (Number)"])
    L_motor(["motorState (Boolean)"])
    L_time(["timestamp (Date, Indexed)"])

    %% Relationship Diamonds
    Rel_UpdatedBy{"UpdatedBy"}
    Rel_LogFor{"LogFor"}

    %% User Connections
    Users --- U_id
    Users --- U_user
    Users --- U_email
    Users --- U_pwd
    Users --- U_role
    Users --- U_date

    %% Tank Connections
    Tanks --- T_id
    Tanks --- T_device
    Tanks --- T_name
    Tanks --- T_height
    Tanks --- T_cap
    Tanks --- T_low
    Tanks --- T_high
    Tanks --- T_motor
    Tanks --- T_override

    %% Log Connections
    Logs --- L_id
    Logs --- L_tankId
    Logs --- L_level
    Logs --- L_vol
    Logs --- L_motor
    Logs --- L_time

    %% Foreign Key Relationships (Chen style with Diamonds)
    Tanks ---|N| Rel_UpdatedBy
    Rel_UpdatedBy ---|1| Users
    
    Logs ---|N| Rel_LogFor
    Rel_LogFor ---|1| Tanks"""
}

# Write files
for filename, content in diagrams.items():
    file_path = os.path.join(output_dir, filename)
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"Written: {file_path}")

print("All standalone Mermaid files have been generated.")
