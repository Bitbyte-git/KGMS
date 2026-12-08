import { createSlice } from '@reduxjs/toolkit';

const editionSlice = createSlice({
  name: 'edition',
  initialState: {
    active: null,         // 'HONDA' | 'CUMMINS' | 'SOLAR' | null (all)
  },
  reducers: {
    setActiveEdition(state, action) {
      state.active = action.payload;
    },
    clearActiveEdition(state) {
      state.active = null;
    },
  },
});

export const { setActiveEdition, clearActiveEdition } = editionSlice.actions;
export default editionSlice.reducer;

export const selectActiveEdition = (s) => s.edition.active;
