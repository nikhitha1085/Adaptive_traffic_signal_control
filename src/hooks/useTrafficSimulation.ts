import { useEffect, useRef, useState } from 'react';
import { TrafficSnapshot } from '../types/traffic.js';
import { api } from '../services/api.js';

export function useTrafficSimulation() {
  const [snapshot, setSnapshot] = useState<TrafficSnapshot | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const pollIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Initial fetch to immediately populate UI
    api.getSnapshot()
      .then(snap => {
        if (isMounted) {
          setSnapshot(snap);
          setError(null);
        }
      })
      .catch(err => {
        if (isMounted) setError(err.message);
      });

    // Establish WebSocket connection
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/traffic`;

    function connectWs() {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (isMounted) {
            setIsConnected(true);
            setError(null);
          }
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'SNAPSHOT' && isMounted) {
              setSnapshot(msg.data);
            }
          } catch (e) {
            console.error('Failed to parse WS snapshot:', e);
          }
        };

        ws.onclose = () => {
          if (isMounted) {
            setIsConnected(false);
            // Reconnect after 2 seconds
            setTimeout(connectWs, 2000);
          }
        };

        ws.onerror = () => {
          if (isMounted) {
            setIsConnected(false);
          }
        };
      } catch (err) {
        console.warn('WebSocket connection attempt failed, will retry.', err);
      }
    }

    connectWs();

    // Fallback polling every 1 second in case WS drops
    pollIntervalRef.current = window.setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        api.getSnapshot()
          .then(snap => {
            if (isMounted) setSnapshot(snap);
          })
          .catch(() => {});
      }
    }, 1000);

    return () => {
      isMounted = false;
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  return { snapshot, isConnected, error };
}
