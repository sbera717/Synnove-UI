import React from 'react';
import { Autocomplete, TextField, Chip } from '@mui/material';
import type { UserInterest } from '../../types/auth';

interface MultiSelectProps {
  options: UserInterest[];
  selected: UserInterest[];
  onChange: (selected: UserInterest[]) => void;
  label?: string;
  placeholder?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  selected,
  onChange,
  label,
  placeholder = "Select interests..."
}) => {
  return (
    <Autocomplete
      multiple
      options={options}
      value={selected}
      onChange={(_, newValue) => {
        onChange(newValue);
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
        />
      )}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => (
          <Chip
            label={option}
            {...getTagProps({ index })}
            key={option}
          />
        ))
      }
      fullWidth
    />
  );
};
