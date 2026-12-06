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

const createFormData = (data) => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  return formData;
};

export const getEmployees = createAsyncThunk(
  "employee/getEmployees",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("employees/list", { params });
      console.log("________", data);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const getEmployeeById = createAsyncThunk(
  "employee/getEmployeeById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/employees/${id}`);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const createEmployee = createAsyncThunk(
  "employee/createEmployee",
  async (employeeData, { rejectWithValue }) => {
    try {
      const formData = createFormData(employeeData);
      const { data } = await api.post("/employees/add", formData);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateEmployee = createAsyncThunk(
  "employee/updateEmployee",
  async ({ id, ...employeeData }, { rejectWithValue }) => {
    try {
      const formData = createFormData(employeeData);
      const { data } = await api.put(`/employees/update/${id}`, formData);
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const updateEmployeeStatus = createAsyncThunk(
  "employee/updateEmployeeStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/employees/${id}/status`, { status });
      return data;
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

export const deleteEmployee = createAsyncThunk(
  "employee/deleteEmployee",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/employees/${id}`);
      return { ...data, id };
    } catch (error) {
      return handleError(error, rejectWithValue);
    }
  },
);

const employeeSlice = createSlice({
  name: "employee",
  initialState: {
    employees: [],
    employee: null,
    pagination: {},
    loading: false,
    actionLoading: false,
    error: null,
    success: false,
  },
  reducers: {
    clearEmployeeError: (state) => {
      state.error = null;
    },
    clearEmployeeSuccess: (state) => {
      state.success = false;
    },
    clearSelectedEmployee: (state) => {
      state.employee = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload.data || [];
        state.pagination = action.payload.pagination || {};
        state.error = null;
      })
      .addCase(getEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      .addCase(getEmployeeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEmployeeById.fulfilled, (state, action) => {
        state.loading = false;
        state.employee = action.payload.employee || action.payload.data;
      })
      .addCase(getEmployeeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      .addCase(createEmployee.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = true;
        state.employee = action.payload.employee || action.payload.data;
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      })

      .addCase(updateEmployee.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = true;
        state.employee = action.payload.employee || action.payload.data;
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      })

      .addCase(updateEmployeeStatus.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateEmployeeStatus.fulfilled, (state) => {
        state.actionLoading = false;
        state.success = true;
      })
      .addCase(updateEmployeeStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      })

      .addCase(deleteEmployee.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.success = true;
        state.employees = state.employees.filter(
          (employee) => employee._id !== action.payload.id,
        );
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload?.message;
      });
  },
});

export const {
  clearEmployeeError,
  clearEmployeeSuccess,
  clearSelectedEmployee,
} = employeeSlice.actions;

export default employeeSlice.reducer;
