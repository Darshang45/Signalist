import { inngest } from "@/lib/inngest/client";
import { NEWS_SUMMARY_EMAIL_PROMPT, PERSONALIZED_WELCOME_EMAIL_PROMPT } from "@/lib/inngest/prompts";
import { sendNewsSummaryEmail, sendWelcomeEmail } from "@/lib/nodemailer";
import { getAllUsersForNewsEmail } from "@/lib/actions/user.actions";
import { getWatchlistSymbolsByEmail } from "@/lib/actions/watchlist.actions";
import { getNews } from "@/lib/actions/finnhub.actions";
import { getFormattedTodayDate } from "@/lib/utils";
import { NO_MARKET_NEWS } from "@/lib/constants";

export const sendSignUpEmail = inngest.createFunction(
    {
        id: 'sign-up-email',
        triggers: [{ event: 'app/user.created' }],
    },
    async ({ event, step }) => {
        const { email, name, country, investmentGoals, riskTolerance, preferredIndustry } = event.data ?? {};

        if (!email || !name) {
            return { success: false, message: 'Missing required user email or name' };
        }

        const userProfile = `
            - Country: ${country ?? 'Not specified'}
            - Investment goals: ${investmentGoals ?? 'Not specified'}
            - Risk tolerance: ${riskTolerance ?? 'Not specified'}
            - Preferred industry: ${preferredIndustry ?? 'Not specified'}
        `;

        const prompt = PERSONALIZED_WELCOME_EMAIL_PROMPT.replace('{{userProfile}}', () => userProfile);

        // const response = await step.ai.infer('generate-welcome-intro', {
        //     model: step.ai.models.gemini({ model: 'gemini-3.5-flash-lite' }),
        //     body: {
        //         contents: [
        //             {
        //                 role: 'user',
        //                 parts: [
        //                     { text: prompt }
        //                 ]
        //             }]
        //     }
        // });

        // await step.run('send-welcome-email', async () => {
        //     const part = response.candidates?.[0]?.content?.parts?.[0];
        //     const introText = (part && 'text' in part ? part.text : null) || 'Thanks for joining Signalist. You now have the tools to track markets and make smarter moves.';

        //     return await sendWelcomeEmail({ email, name, intro: introText });
        // });
        const response = await step.ai.infer('generate-welcome-intro', {
    model: step.ai.models.gemini({
        model: 'gemini-3.5-flash-lite'
    }),
    body: {
        contents: [
            {
                role: 'user',
                parts: [
                    { text: prompt }
                ]
            }
        ]
    }
});

await step.run('send-welcome-email', async () => {
    const part = response.candidates?.[0]?.content?.parts?.[0];

    const introText =
        (part && 'text' in part ? part.text : null) ||
        'Thanks for joining Signalist. You now have the tools to track markets and make smarter moves.';

    return await sendWelcomeEmail({
        email,
        name,
        intro: introText
    });
});

        return {
            success: true,
            message: 'Welcome email sent successfully'
        };
    }
);

export const sendDailyNewsSummary = inngest.createFunction(
    {
        id: 'daily-news-summary',
        triggers: [{ event: 'app/send.daily.news' }, { cron: '0 12 * * *' }]
    },
    async ({ step }) => {
        // Step #1: Get all users for news delivery
        const users = await step.run('get-all-users', getAllUsersForNewsEmail);

        if (!users || users.length === 0) return { success: false, message: 'No users found for news email' };

        // Step #2: For each user, get watchlist symbols -> fetch news (cache general fallback once)
        const results = await step.run('fetch-user-news', async () => {
            let cachedGeneralArticles: MarketNewsArticle[] | null = null;
            const getGeneralNews = async () => {
                if (cachedGeneralArticles === null) {
                    cachedGeneralArticles = ((await getNews()) || []).slice(0, 6);
                }
                return cachedGeneralArticles;
            };

            const perUser: Array<{ user: UserForNewsEmail; articles: MarketNewsArticle[] }> = [];
            for (const user of users as UserForNewsEmail[]) {
                try {
                    const symbols = await getWatchlistSymbolsByEmail(user.email);
                    let articles = symbols.length > 0 ? await getNews(symbols) : await getGeneralNews();
                    // Enforce max 6 articles per user
                    articles = (articles || []).slice(0, 6);
                    // If still empty, fallback to general
                    if (articles.length === 0) {
                        articles = await getGeneralNews();
                    }
                    perUser.push({ user, articles });
                } catch (e) {
                    console.error('daily-news: error preparing user news', user.id, e instanceof Error ? e.message : 'Unknown error');
                    perUser.push({ user, articles: [] });
                }
            }
            return perUser;
        });

        // Step #3: Summarize news via AI
        const userNewsSummaries: { user: UserForNewsEmail; newsContent: string | null }[] = [];

        for (let i = 0; i < results.length; i++) {
            const { user, articles } = results[i];
            if (!articles || articles.length === 0) {
                userNewsSummaries.push({ user, newsContent: NO_MARKET_NEWS });
                continue;
            }

            try {
                const prompt = NEWS_SUMMARY_EMAIL_PROMPT.replace('{{newsData}}', () => JSON.stringify(articles, null, 2));
                const stepKey = user.id || `user-${i}`;

                const response = await step.ai.infer(`summarize-news-${stepKey}`, {
                    model: step.ai.models.gemini({ model: 'gemini-3.5-flash-lite' }),
                    body: {
                        contents: [{ role: 'user', parts: [{ text: prompt }] }]
                    }
                });

                const part = response.candidates?.[0]?.content?.parts?.[0];
                const newsContent = (part && 'text' in part ? part.text : null) || NO_MARKET_NEWS;

                userNewsSummaries.push({ user, newsContent });
            } catch (e) {
                console.error('Failed to summarize news for user:', user.id, e instanceof Error ? e.message : 'Unknown error');
                userNewsSummaries.push({ user, newsContent: null });
            }
        }

        // Step #4: Send the emails without retrying already-delivered users on partial failures
        const deliverySummary = await step.run('send-news-emails', async () => {
            const today = getFormattedTodayDate();
            const settled = await Promise.allSettled(
                userNewsSummaries.map(async ({ user, newsContent }) => {
                    if (!newsContent) return false;
                    await sendNewsSummaryEmail({ email: user.email, date: today, newsContent });
                    return true;
                })
            );

            let sent = 0;
            let failed = 0;
            settled.forEach((outcome, idx) => {
                if (outcome.status === 'fulfilled' && outcome.value) {
                    sent++;
                } else if (outcome.status === 'rejected') {
                    failed++;
                    console.error(
                        'Failed to send news email for user:',
                        userNewsSummaries[idx]?.user.id,
                        outcome.reason instanceof Error ? outcome.reason.message : 'Unknown error'
                    );
                }
            });

            return { sent, failed };
        });

        return {
            success: deliverySummary.failed === 0,
            message: `Daily news summary emails processed (sent: ${deliverySummary.sent}, failed: ${deliverySummary.failed})`,
        };
    }
);
