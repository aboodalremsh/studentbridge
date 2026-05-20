/**
 * socket.js — Socket.io Client Singleton
 *
 * Creates a single Socket.io connection to the backend server.
 * Exported as a singleton so all components share the same connection
 * rather than each creating their own (which would waste resources).
 *
 * Usage in Chat.js:
 *   import { socket } from '../../socket';
 *   socket.emit('join', userId);          // register the user
 *   socket.on('message', (msg) => { ... }); // listen for incoming messages
 *
 * The connection is established when this module is first imported.
 * Socket.io will auto-reconnect if the connection drops.
 */
import { io } from "socket.io-client";

/**
 * socket — shared Socket.io client instance.
 * Connects to the backend server at localhost:5000.
 */
export const socket = io("http://localhost:5000");
