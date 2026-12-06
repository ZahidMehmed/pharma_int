import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

const handleError = (error, rejectWithValue) => {
  const data = error?.response?.data;

  return rejectWithValue({
    success: false,
    message:
      (typeof data === "string" && data) ||
      data?.message ||
      data?.error ||
      error?.message ||
      "Something went wrong",
  });
};

export const getLeaveTypes = createAsyncThunk(
  "leaveType/getLeaveTypes",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("leave-types/list", { params });
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const getLeaveTypeById = createAsyncThunk(
  "leaveType/getLeaveTypeById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/leave-types/${id}`);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const createLeaveType = createAsyncThunk(
  "leaveType/createLeaveType",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post("/leave-types", data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateLeaveType = createAsyncThunk(
  "leaveType/updateLeaveType",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/leave-types/${id}`, data);
      return response.data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const deleteLeaveType = createAsyncThunk(
  "leaveType/deleteLeaveType",
  async (id, { rejectWithValue }) => {
    try {
      console.log("Deleting Leave Type ID:", id);

      const response = await api.delete(`/leave-types/${id}`);

      console.log("Delete API Response:", response.data);

      return { ...response.data, id };
    } catch (error) {
      console.log("Delete API Error:", error.response?.data || error.message);

      return rejectWithValue({
        success: false,
        message:
          error.response?.data?.message || error.message || "Delete failed",
      });
    }
  },
);

const leaveTypeSlice = createSlice({
  name: "leaveType",
  initialState: {
    leaveTypes: [],
    leaveType: null,
    pagination: {},
    loading: false,
    actionLoading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearLeaveTypeMessages: (state) => {
      state.error = null;
      state.success = null;
    },
    clearSelectedLeaveType: (state) => {
      state.leaveType = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLeaveTypes.pending, (state) => {
        state.loading = true;
      })
      .addCase(getLeaveTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.leaveTypes = Array.isArray(action.payload?.data)
          ? action.payload.data
          : [];
        state.pagination = action.payload?.pagination || {};
      })
      .addCase(getLeaveTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch leave types";
      })

      .addCase(getLeaveTypeById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getLeaveTypeById.fulfilled, (state, action) => {
        state.loading = false;
        state.leaveType = action.payload.leaveType || null;
      })
      .addCase(getLeaveTypeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Failed to fetch leave type";
      })

      .addCase(createLeaveType.pending, (state) => {
        state.actionLoading = true;
        state.success = null;
      })
      .addCase(createLeaveType.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success =
          action.payload.message || "Leave type created successfully";

        if (action.payload.leaveType) {
          state.leaveTypes.unshift(action.payload.leaveType);
        }
      })
      .addCase(createLeaveType.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to create leave type";
      })

      .addCase(updateLeaveType.pending, (state) => {
        state.actionLoading = true;
        state.success = null;
      })
      .addCase(updateLeaveType.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success =
          action.payload.message || "Leave type updated successfully";

        const updated = action.payload.leaveType;

        if (updated) {
          state.leaveType = updated;

          state.leaveTypes = state.leaveTypes.map((item) =>
            item._id === updated._id ? updated : item,
          );
        }
      })
      .addCase(updateLeaveType.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message || "Failed to update leave type";
      })

      .addCase(deleteLeaveType.pending, (state) => {
        state.actionLoading = true;
        state.success = null;
      })
      .addCase(deleteLeaveType.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success =
          action.payload.message || "Leave type deactivated successfully";

        state.leaveTypes = state.leaveTypes.map((item) =>
          item._id === action.payload.id
            ? { ...item, status: "inactive" }
            : item,
        );
      })
      .addCase(deleteLeaveType.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload?.message || "Failed to deactivate leave type";
      });
  },
});

export const { clearLeaveTypeMessages, clearSelectedLeaveType } =
  leaveTypeSlice.actions;

export default leaveTypeSlice.reducer;
