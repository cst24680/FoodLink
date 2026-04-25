
import React from 'react';
import { Box, CssBaseline } from '@mui/material';
import LandingNavbar from './components/LandingNavbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ImpactStats from './components/ImpactStats';
import HowItWorks from './components/HowItWorks';
import Features from './components/Features';
import UserRoles from './components/UserRoles';
import RealWorldImpact from './components/RealWorldImpact';


import Footer from './components/Footer';

const LandingPage = () => {
    return (
        <Box sx={{ bgcolor: 'white', overflowX: 'hidden' }}>
            <CssBaseline />
            <LandingNavbar />

            <Box component="main">
                {/* Section IDs for Navbar Anchors */}
                <Box id="home">
                    <HeroSection />
                </Box>

                <AboutSection />

                <ImpactStats />

                <Box id="how-it-works">
                    <HowItWorks />
                </Box>

                <Box id="features">
                    <Features />
                </Box>

                <Box id="roles">
                    <UserRoles />
                </Box>

                <Box id="impact">
                    <RealWorldImpact />
                </Box>




            </Box>

            <Footer />
        </Box>
    );
};

export default LandingPage;
