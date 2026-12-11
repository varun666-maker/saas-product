import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notifications: [],
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotifications: (state, action) => {
      state.notifications = Array.isArray(action.payload)
        ? action.payload.map(n => ({
            ...n,
            body: n.body || n.message || '',
            createdAt: n.createdAt || new Date().toISOString(),
          }))
        : [];
    },
    addNotification: (state, action) => {
      // Prevents duplicates
      const exists = state.notifications.find(n => n.id === action.payload.id);
      if (!exists) {
        state.notifications.unshift({
          ...action.payload,
          read: action.payload.read ?? false,
          createdAt: action.payload.createdAt || new Date().toISOString(),
        });
      }
    },
    markAllRead: (state) => {
      state.notifications.forEach(n => {
        n.read = true;
      });
    },
    markAsRead: (state, action) => {
      const noti = state.notifications.find(n => n.id === action.payload);
      if (noti) {
        noti.read = true;
      }
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const { setNotifications, addNotification, markAllRead, markAsRead, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
