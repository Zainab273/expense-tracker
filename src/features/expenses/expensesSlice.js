import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { supabase } from '../../supabaseClient'

// Fetch all expenses for logged-in user
export const fetchExpenses = createAsyncThunk('expenses/fetchAll', async (_, { rejectWithValue }) => {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('date', { ascending: false })
  if (error) return rejectWithValue(error.message)
  return data
})

// Add expense
export const addExpense = createAsyncThunk('expenses/add', async (expense, { rejectWithValue }) => {
  const { data, error } = await supabase.from('expenses').insert([expense]).select().single()
  if (error) return rejectWithValue(error.message)
  return data
})

// Update expense
export const updateExpense = createAsyncThunk('expenses/update', async ({ id, updates }, { rejectWithValue }) => {
  const { data, error } = await supabase.from('expenses').update(updates).eq('id', id).select().single()
  if (error) return rejectWithValue(error.message)
  return data
})

// Delete expense
export const deleteExpense = createAsyncThunk('expenses/delete', async (id, { rejectWithValue }) => {
  const { error } = await supabase.from('expenses').delete().eq('id', id)
  if (error) return rejectWithValue(error.message)
  return id
})

const expensesSlice = createSlice({
  name: 'expenses',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchExpenses.fulfilled, (state, action) => { state.loading = false; state.items = action.payload })
      .addCase(fetchExpenses.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(addExpense.fulfilled, (state, action) => { state.items.unshift(action.payload) })
      .addCase(addExpense.rejected, (state, action) => { state.error = action.payload })

      .addCase(updateExpense.fulfilled, (state, action) => {
        const idx = state.items.findIndex(e => e.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateExpense.rejected, (state, action) => { state.error = action.payload })

      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.items = state.items.filter(e => e.id !== action.payload)
      })
      .addCase(deleteExpense.rejected, (state, action) => { state.error = action.payload })
  },
})

export default expensesSlice.reducer
