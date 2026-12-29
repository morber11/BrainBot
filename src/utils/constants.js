const CONSTANTS = {
    EMOJI: {
        BRAIN: "\uD83E\uDDE0",
        REGIONAL_SIGN_B: "\uD83C\uDDE7",
        REGIONAL_SIGN_R: "\uD83C\uDDF7",
        REGIONAL_SIGN_A: "\uD83C\uDDE6",
        REGIONAL_SIGN_I: "\uD83C\uDDEE",
        REGIONAL_SIGN_N: "\uD83C\uDDF3",
        THINKING: "\uD83E\uDD14",
        ONE_HUNDRED: "\uD83D\uDCAF",
        MILK: "🥛",
        SALUTE: "\u{1FAE1}",
        SALUTE_EMOJI: ":saluting_face:",
        HEART: "❤️",
        BLUE_HEART: "💙",
        GREEN_HEART: "💚",
    },
    BRAIN: {
        MAX_BRAINS: 330,
    },
    CLIENT: {
        CLIENT_ID: process.env.CLIENT_ID || "713026155929665569",
    },
    POINT_VALUES: {
        MAX_DESPAIR: 10,
        DESPAIR_DECREMENT: -2,
    },
    CRON: {
        HANDLE_DESPAIR: "*/5 * * * *",
        PATRIOT_ACT: "16 19 * * *",
        PATRIOT_ACT_DELAY_PERIOD: 30000,
        DEBUG: "* * * * *",
        REMINDER_POLL: "*/5 * * * *",
        POLL_EXPIRY: "*/5 * * * *",
        BIRTHDAY: "0 8 * * *",
    },
    REMINDER: {
        DEFAULT_ALERT_MINUTES: 15,
        // matches CRON.REMINDER_POLL so every reminder gets a timer before it is due
        LOOKAHEAD_MS: 5 * 60 * 1000,
    },
    GENERAL_CHANNEL: "general",
    RESPONSE_WINDOW: {
        SALUTE: "salute",
        REPLY: "reply",
    },
    POLL: {
        DEFAULT_DURATION_HOURS: 24,
        BAR_LENGTH: 10,
        REFRESH_DEBOUNCE_MS: 1500,
        MESSAGE_CHAR_LIMIT: 2000,
        MAX_QUESTION_LENGTH: 256,
        MAX_ANSWER_LENGTH: 100,
        FORM_TIMEOUT_MS: 10 * 60 * 1000,
        IMAGE_TYPES: ["image/png", "image/jpeg", "image/gif", "image/webp"],
        MAX_IMAGE_BYTES: 10 * 1024 * 1024,
        // matches CRON.POLL_EXPIRY so every poll gets a timer before it is due
        EXPIRY_LOOKAHEAD_MS: 5 * 60 * 1000,
        EMOJIS: [
            "1\uFE0F\u20E3", "2\uFE0F\u20E3", "3\uFE0F\u20E3", "4\uFE0F\u20E3", "5\uFE0F\u20E3",
            "6\uFE0F\u20E3", "7\uFE0F\u20E3", "8\uFE0F\u20E3", "9\uFE0F\u20E3", "\uD83D\uDD1F",
            // there are no number emojis above 10, so 11 to 15 use letters
            "\uD83C\uDDE6", // 11: A
            "\uD83C\uDDE7", // 12: B
            "\uD83C\uDDE8", // 13: C
            "\uD83C\uDDE9", // 14: D
            "\uD83C\uDDEA", // 15: E
        ],
    },
    STATS: {
        PATRIOT_ACT: "patriot_act",
        SALUTES_GIVEN: "salutes_given",
        RAVEN: "raven",
        MILK: "milk",
        JIGSAW: "jigsaw",
        BRAIN: "brain",
        DIDNT_ASK: "didnt_ask",
        GADGET: "gadget",
        SPOOKS_WISDOM: "spooks_wisdom",
        USER_STATS: "queried_stats",
        FACT_OR_FICTION: "fact_or_fiction",
        MARIO_JUDAH_MISS_THE_RAGE: "mario_judah_miss_the_rage",
        BANE: "bane",
    },
    // names shown by /stats and /system-stats, keyed by the STATS values above
    STAT_NAMES: {
        patriot_act: "times i've saluted",
        salutes_given: "country pride shown",
        raven: "lives lost",
        milk: "armored cores",
        jigsaw: "choices made",
        brain: "total brains",
        didnt_ask: "times i didn't ask",
        gadget: "gadgets used",
        spooks_wisdom: "received wisdom from master gregory",
        queried_stats: "queried stats",
        fact_or_fiction: "figured it out",
        mario_judah_miss_the_rage: "missed rage",
        bane: "why does he wear the mask?",
    },
    COMMANDS: {
        PATRIOT_ACT: "patriot_act",
        DIDNT_ASK: "didnt_ask",
        BIRTHDAY: "birthday",
    },
    MAGIC_BALL: {
        RESPONSES: [
            "Yes",
            "No",
            "Ask again later",
            "Cannot predict now",
            "Very likely",
            "Don't count on it",
            "Yes, definitely",
            "My sources say no",
            "Outlook good",
            "Signs point to yes",
            "Reply hazy, try again",
            "Most likely",
            "Better not tell you now",
            "Yes, but not right now",
            "Very doubtful",
            "Without a doubt",
            "Don't hold your breath",
            "Definitely not",
            "Yes, but it will take time",
            "The future is unclear",
            "Ask me again in a few minutes",
            "All signs point to yes",
            "My reply is no",
            "Cannot say for sure",
            "Most likely not",
            "The answer is in the stars",
            "Definitely!",
            "Looks like a no",
            "Very probable",
            "I can't say right now"
        ]
    },
    FACT_OR_FICTION: {
        VALUES: {
            FACT: "fact",
            FICTION: "fiction"
        },
        RESPONSES: [
            {
                "response": "Is it possible? Maybe. But is it true? Absolutely not. It's fiction",
                "category": "fiction"
            },
            {
                "response": "It's a wild story, but stranger things have happened. True? I'm not so sure. We made this one up.",
                "category": "fiction"
            },
            {
                "response": "Could it be the truth? Not this time. Absolutely no evidence. It's made up.",
                "category": "fiction"
            },
            {
                "response": "That sounds like a tall tale. But then again, truth is stranger than fiction, right? This time however, it's false.",
                "category": "fiction"
            },
            {
                "response": "Did you believe this strange story? You shouldn't. It was a creative story from our writers.",
                "category": "fiction"
            },
            {
                "response": "Is it true? Not this time. We got you.",
                "category": "fiction"
            },
            {
                "response": "Could it have happened? Absolutely. Did it? No. A complete fabrication.",
                "category": "fiction"
            },
            {
                "response": "Hmm. Well, it's a story, that's for sure. One cooked up by our writers.",
                "category": "fiction"
            },
            {
                "response": "A fascinating tale, but it's nothing but smoke and mirrors.",
                "category": "fiction"
            },
            {
                "response": "Could this really have happened? Maybe you heard a similar story, but this ones made up by our writers.",
                "category": "fiction"
            },
            {
                "response": "This one can't be possible right? If you thought this was from the mind of one of our writers, you'd be wrong. It happened.",
                "category": "fact"
            },
            {
                "response": "Did you believe this story? You should have. It's true.",
                "category": "fact"
            },
            {
                "response": "This story has a ring of truth  to it. But is it really fact? Yes. It happened.",
                "category": "fact"
            },
            {
                "response": "Have you heard of this story? you might have, it happened.",
                "category": "fact"
            },
            {
                "response": "Did this really happen? Yes.",
                "category": "fact"
            },
            {
                "response": "Seems impossible right? This story is actually fact. It happened.",
                "category": "fact"
            },
            {
                "response": "It's too absurd to be true, right? If you think this was a lie you'd be wrong, it's fact.",
                "category": "fact"
            },
            {
                "response": "Sounds unbelievable? According to our researchers, it's true.",
                "category": "fact"
            },
            {
                "response": "It has to be false right? Wrong. It's true.",
                "category": "fact"
            },
            {
                "response": "It couldn't have possibly happened. If you thought it did, you'd be right. ",
                "category": "fact"
            }
        ]
    }
}

module.exports = CONSTANTS
