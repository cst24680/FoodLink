
import React from 'react';
import { Stepper, Step, StepLabel, Box, Typography } from '@mui/material';
import {
    AssignmentTurnedIn as AcceptedIcon,
    LocalShipping as PickupIcon,
    CheckCircle as DeliveredIcon
} from '@mui/icons-material';

const steps = [
    { label: 'Task Accepted', icon: <AcceptedIcon /> },
    { label: 'Pickup Completed', icon: <PickupIcon /> },
    { label: 'Delivery Completed', icon: <DeliveredIcon /> }
];

const TaskStepper = ({ activeStep }) => {
    return (
        <Box sx={{ width: '100%', py: 4 }}>
            <Stepper activeStep={activeStep} alternativeLabel>
                {steps.map((step, index) => (
                    <Step key={step.label}>
                        <StepLabel
                            StepIconComponent={(props) => (
                                <Box
                                    sx={{
                                        color: props.active || props.completed ? 'secondary.main' : 'text.disabled',
                                        display: 'flex'
                                    }}
                                >
                                    {React.cloneElement(step.icon, { fontSize: 'medium' })}
                                </Box>
                            )}
                        >
                            <Typography variant="caption" fontWeight={activeStep === index ? "bold" : "normal"}>
                                {step.label}
                            </Typography>
                        </StepLabel>
                    </Step>
                ))}
            </Stepper>
        </Box>
    );
};

export default TaskStepper;
