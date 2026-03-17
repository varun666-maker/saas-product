import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  role: 'worker', // 'customer' or 'worker'
  isAuthenticated: true, // For demo purposes, true
  user: {
    name: 'John Smith',
    email: 'john@example.com',
  },
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setRole: (state, action) => {
      state.role = action.payload;
    },
    login: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
    },
  },
});

export const { setRole, login, logout } = userSlice.actions;
export default userSlice.reducer;
