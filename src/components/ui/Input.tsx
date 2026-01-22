import React from 'react';
import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

interface InputProps extends Omit<TextFieldProps, 'error' | 'helperText'> {
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  ...props
}) => {
  return (
    <TextField
      label={label}
      error={!!error}
      helperText={error || helperText}
      fullWidth
      variant="outlined"
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          fontSize: '1rem',
          '& fieldset': {
            borderColor: 'grey.300',
          },
          '&:hover fieldset': {
            borderColor: 'grey.400',
          },
          '&.Mui-focused fieldset': {
            borderWidth: '2px',
          },
        },
        '& .MuiInputLabel-root': {
          fontSize: '0.9375rem',
          fontWeight: 500,
        },
        '& .MuiFormHelperText-root': {
          fontSize: '0.8125rem',
          marginTop: 0.5,
        },
      }}
      {...props}
    />
  );
};
