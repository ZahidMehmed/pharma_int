import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

const handleError = (error, rejectWithValue) =>
  rejectWithValue({
    success: false,
    message:
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Something went wrong",
  });

export const getLeaves = createAsyncThunk(
  "leave/getLeaves",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/leaves", { params });
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const getLeaveById = createAsyncThunk(
  "leave/getLeaveById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/leaves/${id}`);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const createLeave = createAsyncThunk(
  "leave/createLeave",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post("/leaves", data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateLeave = createAsyncThunk(
  "leave/updateLeave",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/leaves/${id}`, data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateLeaveStatus = createAsyncThunk(
  "leave/updateStatus",
  async (
    { id, status, rejectionReason = "", cancellationReason = "" },
    { rejectWithValue },
  ) => {
    try {
      const response = await api.patch(`/leaves/${id}/status`, {
        status,
        rejectionReason,
        cancellationReason,
      });

      const result = response.data;
      const leave =
        result?.leave || result?.data?.leave || result?.data || null;

      return {
        ...result,
        leave,
        message: result?.message || "Leave status updated successfully.",
      };
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

const getLeaveRecord = (payload) =>
  payload?.leave || payload?.data?.leave || payload?.data || null;

const leaveSlice = createSlice({
  name: "leave",
  initialState: {
    leaves: [],
    leave: null,
    pagination: {},
    loading: false,
    actionLoading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearLeaveMessages: (state) => {
      state.error = null;
      state.success = null;
    },
    clearSelectedLeave: (state) => {
      state.leave = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.leaves = Array.isArray(action.payload?.data)
          ? action.payload.data
          : Array.isArray(action.payload?.leaves)
            ? action.payload.leaves
            : [];
        state.pagination = action.payload?.pagination || {};
      })
      .addCase(getLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch leaves";
      })

      .addCase(getLeaveById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLeaveById.fulfilled, (state, action) => {
        state.loading = false;
        state.leave = getLeaveRecord(action.payload);
      })
      .addCase(getLeaveById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch leave";
      })

      .addCase(createLeave.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(createLeave.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = action.payload?.message || "Leave created successfully";

        const newLeave = getLeaveRecord(action.payload);

        if (newLeave?._id) {
          state.leaves = [
            newLeave,
            ...state.leaves.filter((item) => item._id !== newLeave._id),
          ];
        }
      })
      .addCase(createLeave.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to submit leave";
      })

      .addCase(updateLeave.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updateLeave.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = action.payload?.message || "Leave updated successfully";

        const updatedLeave = getLeaveRecord(action.payload);

        if (updatedLeave?._id) {
          state.leave = updatedLeave;
          state.leaves = state.leaves.map((item) =>
            item._id === updatedLeave._id ? updatedLeave : item,
          );
        }
      })
      .addCase(updateLeave.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to update leave";
      })

      .addCase(updateLeaveStatus.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = action.payload.message;

        const updatedLeave = action.payload.leave;

        if (updatedLeave?._id) {
          state.leave = updatedLeave;
          state.leaves = state.leaves.map((item) =>
            item._id === updatedLeave._id ? updatedLeave : item,
          );
        }
      })
      .addCase(updateLeaveStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload?.message || "Failed to update leave status";
      });
  },
});

export const { clearLeaveMessages, clearSelectedLeave } = leaveSlice.actions;

export default leaveSlice.reducer;
