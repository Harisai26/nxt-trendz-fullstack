import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: { addressId: null as string | null },
  reducers: {
    selectAddress(state, action: PayloadAction<string | null>) {
      state.addressId = action.payload;
    },
  },
});

export const { selectAddress } = checkoutSlice.actions;
export default checkoutSlice.reducer;
