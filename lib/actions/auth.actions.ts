'use server';

import { auth } from "@/lib/better-auth/auth";
import { inngest } from "@/lib/inngest/client";
import { headers } from "next/headers";

export const signUpWithEmail = async ({ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry }: SignUpFormData) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = fullName.trim();

    if (!normalizedEmail || !normalizedName || password.length < 8) {
        return { success: false, error: 'Please provide valid sign-up details.' };
    }

    try {
        const response = await auth.api.signUpEmail({
            body: { email: normalizedEmail, password, name: normalizedName }
        });

        if (response) {
            try {
                await inngest.send({
                    name: 'app/user.created',
                    data: {
                        email: normalizedEmail,
                        name: normalizedName,
                        country,
                        investmentGoals,
                        riskTolerance,
                        preferredIndustry,
                    }
                });
            } catch (eventError) {
                console.error(
                    'Failed to enqueue welcome email event:',
                    eventError instanceof Error ? eventError.message : 'Unknown error'
                );
            }
        }

        return { success: true, data: response };
    } catch (e) {
        console.error('Sign up failed:', e instanceof Error ? e.message : 'Unknown error');
        return { success: false, error: 'Unable to create account. Please try again.' };
    }
};

export const signInWithEmail = async ({ email, password }: SignInFormData) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
        return { success: false, error: 'Please provide your email and password.' };
    }

    try {
        const response = await auth.api.signInEmail({
            body: { email: normalizedEmail, password }
        });

        return { success: true, data: response };
    } catch (e) {
        console.error('Sign in failed:', e instanceof Error ? e.message : 'Unknown error');
        return { success: false, error: 'Invalid email or password.' };
    }
};

export const signOut = async () => {
    try {
        await auth.api.signOut({ headers: await headers() });
        return { success: true };
    } catch (e) {
        console.error('Sign out failed:', e instanceof Error ? e.message : 'Unknown error');
        return { success: false, error: 'Sign out failed' };
    }
};
