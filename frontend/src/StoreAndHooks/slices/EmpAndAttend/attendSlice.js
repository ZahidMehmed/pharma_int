import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

const handleError = (error, rejectWithValue) => {
  const responseData = error?.response?.data;

  return rejectWithValue({
    success: false,
    message:
      (typeof responseData === "string" && responseData) ||
      responseData?.message ||
      responseData?.error ||
      error?.message ||
      "Something went wrong",
  });
};
export const getEmployeeAttendanceReport = createAsyncThunk(
  "attendance/getEmployeeAttendanceReport",
  async ({ employeeId, params = {} }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/attendances/employee/${employeeId}/report`,
        { params },
      );

      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);
export const getAttendances = createAsyncThunk(
  "attendance/getAttendances",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/attendances/list", { params });

      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const getAttendanceById = createAsyncThunk(
  "attendance/getAttendanceById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/attendances/${id}`);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const checkIn = createAsyncThunk(
  "attendance/checkIn",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post("/attendances/check-in", data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const checkOut = createAsyncThunk(
  "attendance/checkOut",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post("/attendances/check-out", data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateAttendance = createAsyncThunk(
  "attendance/updateAttendance",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/attendances/${id}`, data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    attendances: [],
    attendance: null,
    employeeAttendanceReport: null,
    pagination: {},
    loading: false,
    reportLoading: false,
    actionLoading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearAttendanceMessages: (state) => {
      state.error = null;
      state.success = null;
    },
    clearSelectedAttendance: (state) => {
      state.attendance = null;
    },
    clearEmployeeAttendanceReport: (state) => {
      state.employeeAttendanceReport = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAttendances.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAttendances.fulfilled, (state, action) => {
        state.loading = false;
        state.attendances = action.payload.data || [];
        state.pagination = action.payload.pagination || {};
      })
      .addCase(getAttendances.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch attendance";
      })

      .addCase(getAttendanceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAttendanceById.fulfilled, (state, action) => {
        state.loading = false;
        state.attendance = action.payload.attendance || null;
      })
      .addCase(getAttendanceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch attendance";
      })

      .addCase(checkIn.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(checkIn.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = action.payload.message || "Check-in successful";

        if (action.payload.attendance) {
          state.attendance = action.payload.attendance;
        }
      })
      .addCase(checkIn.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Check-in failed";
      })

      .addCase(checkOut.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(checkOut.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = action.payload.message || "Check-out successful";

        if (action.payload.attendance) {
          state.attendance = action.payload.attendance;

          const index = state.attendances.findIndex(
            (item) => item._id === action.payload.attendance._id,
          );

          if (index !== -1) {
            state.attendances[index] = action.payload.attendance;
          }
        }
      })
      .addCase(checkOut.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Check-out failed";
      })

      .addCase(updateAttendance.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updateAttendance.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success =
          action.payload.message || "Attendance updated successfully";

        if (action.payload.attendance) {
          state.attendance = action.payload.attendance;

          const index = state.attendances.findIndex(
            (item) => item._id === action.payload.attendance._id,
          );

          if (index !== -1) {
            state.attendances[index] = action.payload.attendance;
          }
        }
      })
      .addCase(updateAttendance.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to update attendance";
      })
      .addCase(getEmployeeAttendanceReport.pending, (state) => {
        state.reportLoading = true;
        state.error = null;
      })
      .addCase(getEmployeeAttendanceReport.fulfilled, (state, action) => {
        state.reportLoading = false;
        state.employeeAttendanceReport = action.payload;
      })
      .addCase(getEmployeeAttendanceReport.rejected, (state, action) => {
        state.reportLoading = false;
        state.error =
          action.payload?.message ||
          "Failed to fetch employee attendance report";
      });
  },
});

export const {
  clearAttendanceMessages,
  clearSelectedAttendance,
  clearEmployeeAttendanceReport,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
