"""
Generic Event Bus for EVoyage system events.
Enables decoupled event-driven architecture suitable for future challenges.
"""
import asyncio
from typing import Dict, Any, List, Callable
import uuid

class EventBus:
    def __init__(self, max_history: int = 50):
        self._subscribers: List[Callable] = []
        self._history: List[Dict[str, Any]] = []
        self._max_history = max_history

    def subscribe(self, callback: Callable):
        self._subscribers.append(callback)

    def unsubscribe(self, callback: Callable):
        if callback in self._subscribers:
            self._subscribers.remove(callback)

    async def publish(self, event_type: str, timestamp: str, entity_type: str, entity_id: str, payload: Dict[str, Any] = None) -> Dict[str, Any]:
        event = {
            "event_id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
            "type": event_type,
            "timestamp": timestamp,
            "entity_type": entity_type,
            "entity_id": entity_id,
            "payload": payload or {}
        }
        self._history.insert(0, event)
        if len(self._history) > self._max_history:
            self._history.pop()

        # Notify subscribers
        for sub in self._subscribers:
            try:
                if asyncio.iscoroutinefunction(sub):
                    await sub(event)
                else:
                    sub(event)
            except Exception as e:
                print(f"[EventBus] Subscriber error: {e}")

        return event

    def get_recent_events(self, limit: int = 30) -> List[Dict[str, Any]]:
        return self._history[:limit]

# Global singleton event bus
event_bus = EventBus()
