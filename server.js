const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
app.use(express.static('public'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on('connection', ws => {
  ws.on('message', raw => {
    try {
      const data = JSON.parse(raw.toString());

      if (data.type === 'join') {
        ws.room = String(data.room);
        return;
      }

      if (!ws.room) return;

      wss.clients.forEach(client => {
        if (
          client !== ws &&
          client.readyState === 1 &&
          client.room === ws.room
        ) {
          client.send(JSON.stringify(data));
        }
      });
    } catch (error) {
      console.log(error.message);
    }
  });
});

server.listen(process.env.PORT || 3000,
  '0.0.0.0');
