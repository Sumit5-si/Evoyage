"""
WebSocket Connection Manager.
Broadcasts real-time events and state snapshots to connected frontend clients on /ws/live.
"""
from typing import List, Dict, Any
from fastapi import WebSocket
import json

class WebSocketManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast_event(self, event_data: Dict[str, Any]):
        """Broadcasts a live event envelope."""
        message = json.dumps({
            "type": "EVENT",
            "data": event_data
        })
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                disconnected.append(connection)
        for d in disconnected:
            self.disconnect(d)

    async def broadcast_state_update(self, state_data: Dict[str, Any]):
        """Broadcasts full state snapshot."""
        message = json.dumps({
            "type": "STATE_UPDATE",
            "data": state_data
        })
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                disconnected.append(connection)
        for d in disconnected:
            self.disconnect(d)

# Global singleton WebSocket manager
ws_manager = WebSocketManager()
