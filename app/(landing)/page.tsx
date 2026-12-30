'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Institution } from '@/types/index';
import LandingNavbar from '@/views/Landing/Navbar';
import HeroSection from '@/views/Landing/HeroSection';
import HowItWorksSection from '@/views/Landing/HowItWorksSection';
import FeaturesSection from '@/views/Landing/FeaturesSection';
import StudentsSection from '@/views/Landing/StudentsSection';
import FindYourSchoolSection from '@/views/Landing/FindYourSchoolSection';
import ForSchoolsSection from '@/views/Landing/ForSchoolsSection';
import RegistryHowItWorksSection from '@/views/Landing/RegistryHowItWorksSection';
import FaqSection from '@/views/Landing/FaqSection';
import FinalCtaSection from '@/views/Landing/FinalCtaSection';
import FooterSection from '@/views/Landing/FooterSection';
import SchoolSplash from '@/components/auth/SchoolSplash';

export default function LandingPage() {
    const router = useRouter();
    const [selectedSchool, setSelectedSchool] = useState<Institution | null>(null);
    const [_recentCodes, setRecentCodes] = useState<string[]>([]);

    // Load recently accessed codes from localStorage on client-side initialization
    useEffect(() => {
        try {
            const existing = localStorage.getItem('clearus_recent_schools');
            if (existing) {
                // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only hydration from localStorage; must run in an effect to avoid an SSR hydration mismatch
                setRecentCodes(JSON.parse(existing));
            } else {
                const defaultList = ['FUTO', 'UNILAG'];
                localStorage.setItem('clearus_recent_schools', JSON.stringify(defaultList));
                setRecentCodes(defaultList);
            }
        } catch (e) {
            console.error('Error reading recent schools', e);
        }
    }, []);

    const openSchool = (school: Institution) => {
        const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
        if (appDomain) {
            window.location.href = `https://${school.code.toLowerCase()}.${appDomain}/auth`;
        } else {
            router.push(`/auth/${school.code}`);
        }
    };

    const handleSelectSchool = (school: Institution) => {
        setSelectedSchool(school);
        setTimeout(() => openSchool(school), 1800);
    };

    const handleSelectWithRecent = (school: Institution) => {
        try {
            const existing = localStorage.getItem('clearus_recent_schools');
            let list: string[] = existing ? JSON.parse(existing) : [];
            list = list.filter(code => code !== school.code);
            list.unshift(school.code);
            list = list.slice(0, 3);
            localStorage.setItem('clearus_recent_schools', JSON.stringify(list));
            setRecentCodes(list);
        } catch (e) {
            console.error('Error saving recent school', e);
        }
        handleSelectSchool(school);
    };

    if (selectedSchool) {
        return <SchoolSplash code={selectedSchool.code} name={selectedSchool.name} />;
    }

    return (
        <div className="w-full min-h-screen flex flex-col bg-white">
            <div className="w-full flex flex-col items-center">
                {/* Fixed Navbar on scroll */}
                <LandingNavbar
                    onFindSchoolClick={() => {
                        const el = document.getElementById('find-school');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                />

                <main className="w-full flex flex-col">
                    {/* Section 1: Hero & Value Strip */}
                    <HeroSection
                        onFindSchoolClick={() => {
                            const el = document.getElementById('find-school');
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }}
                    />

                    {/* Section 2: How It Works [385:357] */}
                    <HowItWorksSection />

                    {/* Section 3: Features Bento Grid [385:661] */}
                    <FeaturesSection />

                    {/* Section 4: Students Section [427:3298] */}
                    <StudentsSection />

                    {/* Section 5: Find Your School [385:2134] */}
                    <FindYourSchoolSection onSelectSchool={handleSelectWithRecent} />

                    {/* Section 6: For Schools [385:2168] */}
                    <ForSchoolsSection />

                    {/* Section 7: Registry How It Works [626:2 / 630:160] */}
                    <RegistryHowItWorksSection />

                    {/* Section 8: FAQ [385:2201] */}
                    <FaqSection />

                    {/* Section 8: Final CTA [385:2233] */}
                    <FinalCtaSection
                        onFindSchoolClick={() => {
                            const el = document.getElementById('find-school');
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }}
                    />

                    {/* Section 9: Footer [385:2289] */}
                    <FooterSection />
                </main>
            </div>
        </div>
    );
}
