import { useCallback, useEffect, useReducer, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import aiService from '../services/ai.service';
import { extractErrorMessage } from '../api/client';
import { STORAGE_KEYS } from '../constants/storage';
import { useAuth } from './useAuth';

/**
 * @typedef {Object} ChatMessage
 * @property {string} id           Client-side stable id.
 * @property {'user'|'assistant'} sender
 * @property {string} content
 * @property {string} timestamp    ISO string.
 * @property {boolean} [failed]    True if a user message failed to deliver.
 *
 * @typedef {Object} ChatState
 * @property {boolean} isOpen
 * @property {boolean} isMinimized
 * @property {number|null} conversationId
 * @property {ChatMessage[]} messages
 * @property {boolean} sending             A turn is in flight (drives typing indicator).
 * @property {boolean} loadingHistory      First-time history fetch in flight.
 * @property {boolean} hasLoadedHistory    History reconciliation done for current conversationId.
 * @property {string|null} error           Surface-level error message (Arabic).
 */

const MAX_PERSISTED_MESSAGES = 100;
const MAX_MESSAGE_LENGTH = 4000;

/** @type {ChatState} */
const INITIAL_STATE = {
  isOpen: false,
  isMinimized: false,
  conversationId: null,
  messages: [],
  sending: false,
  loadingHistory: false,
  hasLoadedHistory: false,
  error: null,
};

const makeId = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const readPersisted = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AI_CHAT);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      isOpen: Boolean(parsed.isOpen),
      isMinimized: Boolean(parsed.isMinimized),
      conversationId:
        typeof parsed.conversationId === 'number' ? parsed.conversationId : null,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return null;
  }
};

const writePersisted = (state) => {
  try {
    const trimmed = state.messages.slice(-MAX_PERSISTED_MESSAGES);
    localStorage.setItem(
      STORAGE_KEYS.AI_CHAT,
      JSON.stringify({
        isOpen: state.isOpen,
        isMinimized: state.isMinimized,
        conversationId: state.conversationId,
        messages: trimmed,
      }),
    );
  } catch {
    // Quota or private mode — best effort, ignore.
  }
};

const clearPersisted = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.AI_CHAT);
  } catch {
    /* noop */
  }
};

const lazyInit = () => {
  const persisted = readPersisted();
  if (!persisted) return INITIAL_STATE;
  return {
    ...INITIAL_STATE,
    isOpen: persisted.isOpen,
    isMinimized: persisted.isMinimized,
    conversationId: persisted.conversationId,
    messages: persisted.messages,
  };
};

/**
 * @param {ChatState} state
 * @param {{ type: string, payload?: any }} action
 * @returns {ChatState}
 */
function reducer(state, action) {
  switch (action.type) {
    case 'OPEN':
      return { ...state, isOpen: true, isMinimized: false, error: null };

    case 'CLOSE':
      return { ...state, isOpen: false, isMinimized: false };

    case 'TOGGLE_MINIMIZE':
      return { ...state, isMinimized: !state.isMinimized };

    case 'LOAD_HISTORY_START':
      return { ...state, loadingHistory: true, error: null };

    case 'LOAD_HISTORY_SUCCESS':
      return {
        ...state,
        loadingHistory: false,
        hasLoadedHistory: true,
        messages: action.payload.messages.map((m) => ({
          id: String(m.id),
          sender: m.sender,
          content: m.content,
          timestamp: m.timestamp,
        })),
      };

    case 'LOAD_HISTORY_ERROR':
      return {
        ...state,
        loadingHistory: false,
        hasLoadedHistory: true,
        error: action.payload.error,
      };

    case 'SEND_START':
      return {
        ...state,
        sending: true,
        error: null,
        messages: [...state.messages, action.payload.message],
      };

    case 'SEND_SUCCESS':
      return {
        ...state,
        sending: false,
        conversationId: action.payload.conversationId,
        hasLoadedHistory: true,
        messages: [...state.messages, action.payload.assistantMessage],
      };

    case 'SEND_ERROR':
      return {
        ...state,
        sending: false,
        error: action.payload.error,
        messages: state.messages.map((m) =>
          m.id === action.payload.tempId ? { ...m, failed: true } : m,
        ),
      };

    case 'NEW_CONVERSATION':
      return {
        ...INITIAL_STATE,
        isOpen: state.isOpen,
        isMinimized: state.isMinimized,
      };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    case 'RESET':
      return INITIAL_STATE;

    default:
      return state;
  }
}

/**
 * Chat widget controller. Encapsulates state, persistence, and API calls.
 */
export const useChat = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(reducer, undefined, lazyInit);

  // Track in-flight history fetch so we can cancel on unmount / conversation change.
  const historyRequestRef = useRef(0);

  // Persist whenever any persisted slice changes. Transient fields like
  // `sending`, `loadingHistory`, and `error` are deliberately excluded — they
  // shouldn't trigger a write, and they're recomputed on next load anyway.
  useEffect(() => {
    writePersisted(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isOpen, state.isMinimized, state.conversationId, state.messages]);

  // When the user logs out, wipe state entirely.
  useEffect(() => {
    if (!user) {
      dispatch({ type: 'RESET' });
      clearPersisted();
    }
  }, [user]);

  // Reconcile with server: if we hydrated a conversationId but haven't fetched
  // history this session, fetch it once. The server is the source of truth.
  useEffect(() => {
    if (!user || !state.conversationId || state.hasLoadedHistory || state.loadingHistory) {
      return undefined;
    }
    const requestId = ++historyRequestRef.current;
    dispatch({ type: 'LOAD_HISTORY_START' });
    aiService
      .getChatHistory(state.conversationId)
      .then((messages) => {
        if (requestId !== historyRequestRef.current) return;
        dispatch({ type: 'LOAD_HISTORY_SUCCESS', payload: { messages } });
      })
      .catch((err) => {
        if (requestId !== historyRequestRef.current) return;
        console.error(
          'Chat history fetch failed:',
          err?.response?.status,
          err?.response?.data ?? err,
        );
        dispatch({
          type: 'LOAD_HISTORY_ERROR',
          payload: { error: extractErrorMessage(err, t('chat.errors.loadHistory')) },
        });
      });
    return () => {
      // Bumping the ref invalidates the in-flight response on unmount.
      historyRequestRef.current += 1;
    };
  }, [user, state.conversationId, state.hasLoadedHistory, state.loadingHistory]);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = (rawText ?? '').trim();
      if (!text || state.sending) return;
      const truncated = text.slice(0, MAX_MESSAGE_LENGTH);
      const tempId = makeId();
      const userMessage = {
        id: tempId,
        sender: 'user',
        content: truncated,
        timestamp: new Date().toISOString(),
      };
      dispatch({ type: 'SEND_START', payload: { message: userMessage } });
      try {
        const response = await aiService.chat({
          conversationId: state.conversationId,
          message: truncated,
        });
        const assistantMessage = {
          id: makeId(),
          sender: 'assistant',
          content: response.message,
          timestamp: response.timestamp,
        };
        dispatch({
          type: 'SEND_SUCCESS',
          payload: {
            conversationId: response.conversationId,
            assistantMessage,
          },
        });
      } catch (err) {
        console.error(
          'Chat send failed:',
          err?.response?.status,
          err?.response?.data ?? err,
        );
        dispatch({
          type: 'SEND_ERROR',
          payload: {
            tempId,
            error: extractErrorMessage(err, t('chat.errors.sendFailed')),
          },
        });
      }
    },
    [state.conversationId, state.sending],
  );

  const open = useCallback(() => dispatch({ type: 'OPEN' }), []);
  const close = useCallback(() => dispatch({ type: 'CLOSE' }), []);
  const toggleMinimize = useCallback(() => dispatch({ type: 'TOGGLE_MINIMIZE' }), []);
  const newConversation = useCallback(() => {
    historyRequestRef.current += 1;
    dispatch({ type: 'NEW_CONVERSATION' });
  }, []);
  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  return {
    ...state,
    sendMessage,
    open,
    close,
    toggleMinimize,
    newConversation,
    clearError,
    maxMessageLength: MAX_MESSAGE_LENGTH,
  };
};
