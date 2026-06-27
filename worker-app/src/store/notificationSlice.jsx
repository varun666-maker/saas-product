import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notifications: [],
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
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

export const { addNotification, markAllRead, markAsRead, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
