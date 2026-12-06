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

export const getShifts = createAsyncThunk(
  "shift/getShifts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/shifts", { params });
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const getShiftById = createAsyncThunk(
  "shift/getShiftById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/shifts/${id}`);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const createShift = createAsyncThunk(
  "shift/createShift",
  async (shiftData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/shifts", shiftData);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateShift = createAsyncThunk(
  "shift/updateShift",
  async ({ id, ...shiftData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/shifts/${id}`, shiftData);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const deleteShift = createAsyncThunk(
  "shift/deleteShift",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/shifts/${id}`);
      return { ...data, id };
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

const shiftSlice = createSlice({
  name: "shift",
  initialState: {
    shifts: [],
    shift: null,
    pagination: {},
    loading: false,
    actionLoading: false,
    error: null,
    success: false,
  },
  reducers: {
    clearShiftError: (state) => {
      state.error = null;
    },
    clearShiftSuccess: (state) => {
      state.success = false;
    },
    clearSelectedShift: (state) => {
      state.shift = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getShifts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShifts.fulfilled, (state, action) => {
        state.loading = false;
        state.shifts = action.payload.shifts || [];
        state.pagination = action.payload.pagination || {};
      })
      .addCase(getShifts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      .addCase(getShiftById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShiftById.fulfilled, (state, action) => {
        state.loading = false;
        state.shift = action.payload.shift || null;
      })
      .addCase(getShiftById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      .addCase(createShift.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createShift.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = true;
        state.shift = action.payload.shift || null;
      })
      .addCase(createShift.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      })

      .addCase(updateShift.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateShift.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = true;
        state.shift = action.payload.shift || null;
      })
      .addCase(updateShift.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      })

      .addCase(deleteShift.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deleteShift.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = true;
        state.shifts = state.shifts.map((shift) =>
          shift._id === action.payload.id
            ? { ...shift, status: "inactive" }
            : shift,
        );
      })
      .addCase(deleteShift.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      });
  },
});

export const { clearShiftError, clearShiftSuccess, clearSelectedShift } =
  shiftSlice.actions;

export default shiftSlice.reducer;
