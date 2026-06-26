const mqtt = require('mqtt');
const mongoose = require('mongoose');
const Tank = require('../models/Tank');
const Log = require('../models/Log');

const mqttBrokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://broker.hivemq.com';
const client = mqtt.connect(mqttBrokerUrl);

client.on('connect', () => {
    console.log(`Connected to MQTT Broker: ${mqttBrokerUrl}`);
    // Subscribe to all tank levels
    client.subscribe('watermonitor/tank/+/level', (err) => {
        if (err) {
            console.error('MQTT Subscription Error:', err);
        } else {
            console.log('Subscribed to watermonitor/tank/+/level');
        }
    });
});

client.on('message', async (topic, message) => {
    // Expected topic: watermonitor/tank/<tankId>/level
    const parts = topic.split('/');
    if (parts.length === 4 && parts[0] === 'watermonitor' && parts[1] === 'tank' && parts[3] === 'level') {
        const tankId = parts[2];
        try {
            // Validate tankId format to prevent Mongoose CastError exceptions
            if (!mongoose.Types.ObjectId.isValid(tankId)) {
                console.log(`MQTT: Invalid Tank ID format in topic: "${tankId}"`);
                return;
            }

            const data = JSON.parse(message.toString());
            const distance = data.distance;
            const apiKey = data.apiKey;

            if (apiKey !== process.env.ESP32_API_KEY) {
                console.log('MQTT: Invalid API Key');
                return;
            }

            const tank = await Tank.findById(tankId);
            if (!tank) {
                console.log('MQTT: Tank not found');
                return;
            }

            // Safe height calculation to prevent Division-by-Zero errors
            const height = tank.tankHeight > 0 ? tank.tankHeight : 100;
            let levelPercent = ((height - distance) / height) * 100;
            if (levelPercent > 100) levelPercent = 100;
            if (levelPercent < 0) levelPercent = 0;

            tank.currentLevel = Math.round(levelPercent);
            tank.waterVolume = Math.round((tank.currentLevel / 100) * tank.tankCapacityLiters);
            tank.lastUpdated = Date.now();

            let motorStatusBefore = tank.motorStatus;

            if (tank.automationEnabled) {
                if (tank.currentLevel < 20 && tank.motorStatus === 'OFF') {
                    tank.motorStatus = 'ON';
                } else if (tank.currentLevel > 95 && tank.motorStatus === 'ON') {
                    tank.motorStatus = 'OFF';
                }
            }

            await tank.save();

            // Always publish motor status back to the device to keep it in sync
            client.publish(`watermonitor/tank/${tankId}/motor`, tank.motorStatus);

            // Delta Logging: Only create a log entry if:
            // 1. Motor state changes (ON <-> OFF)
            // 2. Water level shifts by 2% or more since the last log
            // 3. More than 15 minutes have elapsed since the last log (heartbeat)
            const lastLog = await Log.findOne({ tankId: tank._id }).sort({ timestamp: -1 });
            const shouldLog = !lastLog ||
                              lastLog.motorStatus !== tank.motorStatus ||
                              Math.abs(lastLog.level - tank.currentLevel) >= 2 ||
                              (Date.now() - new Date(lastLog.timestamp).getTime()) >= 15 * 60 * 1000;

            if (shouldLog) {
                await Log.create({
                    tankId: tank._id,
                    level: tank.currentLevel,
                    motorStatus: tank.motorStatus
                });
            }
        } catch (error) {
            console.error('MQTT Message Handling Error:', error.message);
        }
    }
});

module.exports = client;
