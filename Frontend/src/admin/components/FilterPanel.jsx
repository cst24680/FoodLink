import React from 'react';
import { Box, Paper, TextField, MenuItem, Stack, Button, InputAdornment } from '@mui/material';
import { Search as SearchIcon, FilterList as FilterIcon, RestartAlt as ResetIcon } from '@mui/icons-material';

const FilterPanel = ({ filters, onFilterChange, onReset, searchPlaceholder = "Search..." }) => {
    return (
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                <TextField
                    fullWidth
                    size="small"
                    placeholder={searchPlaceholder}
                    name="search"
                    onChange={(e) => onFilterChange('search', e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" fontSize="small" />
                            </InputAdornment>
                        ),
                    }}
                />

                {filters.map((filter) => (
                    <TextField
                        key={filter.name}
                        select
                        size="small"
                        label={filter.label}
                        value={filter.value}
                        onChange={(e) => onFilterChange(filter.name, e.target.value)}
                        sx={{ minWidth: 150 }}
                    >
                        <MenuItem value="all">All {filter.label}</MenuItem>
                        {filter.options.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </MenuItem>
                        ))}
                    </TextField>
                ))}

                <Button
                    variant="outlined"
                    startIcon={<ResetIcon />}
                    onClick={onReset}
                    sx={{ flexShrink: 0 }}
                >
                    Reset
                </Button>
            </Stack>
        </Paper>
    );
};

export default FilterPanel;
