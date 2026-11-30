import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import { apiBaseUrl } from '../services/devHost';
import { getSession } from '../services/session';

export function useOrderEvents(onEvent) {
  const callback = useRef(onEvent);
  callback.current = onEvent;

  useEffect(() => {
    const session = getSession();
    if (!session?.accessToken || !session.restaurantId) return undefined;
    const base = apiBaseUrl();
    const client = new Client({
      brokerURL: `${base.replace(/^http/, 'ws')}/ws`,
      connectHeaders: { Authorization: `Bearer ${session.accessToken}` },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/restaurants/${session.restaurantId}/orders`, () => callback.current());
        callback.current();
      },
    });
    client.activate();
    return () => {
      client.deactivate();
    };
  }, []);
}
