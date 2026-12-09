import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "./services/api";

export const scanEmployeeQR = createAsyncThunk(
  "qrAttendance/scanEmployeeQR",
  async (token, { rejectWithValue }) => {
    try {
      const response = await api.post("/attendances/qr/scan", { token });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: error.message || "QR scan failed",
        },
      );
    }
  },
);

const initialState = {
  attendance: null,
  employee: null,
  action: null,
  loading: false,
  error: null,
  success: null,
  remainingSeconds: 0,
};

const qrAttendanceSlice = createSlice({
  name: "qrAttendance",
  initialState,
  reducers: {
    clearQRAttendance(state) {
      state.attendance = null;
      state.employee = null;
      state.action = null;
      state.loading = false;
      state.error = null;
      state.success = null;
      state.remainingSeconds = 0;
    },
    clearQRMessage(state) {
      state.error = null;
      state.success = null;
      state.remainingSeconds = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scanEmployeeQR.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
        state.remainingSeconds = 0;
      })
      .addCase(scanEmployeeQR.fulfilled, (state, action) => {
        state.loading = false;
        state.employee = action.payload.employee || null;
        state.attendance = action.payload.attendance || null;
        state.action = action.payload.action || null;
        state.success =
          action.payload.message || "Attendance marked successfully";
        state.error = null;
        state.remainingSeconds = 0;
      })
      .addCase(scanEmployeeQR.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "QR scan failed";
        state.action = action.payload?.action || null;
        state.remainingSeconds = action.payload?.remainingSeconds || 0;
        state.success = null;
      });
  },
});

export const { clearQRAttendance, clearQRMessage } = qrAttendanceSlice.actions;

export default qrAttendanceSlice.reducer;
