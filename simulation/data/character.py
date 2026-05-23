"""Frank Cowperwood's character sheet — starting stats, traits, and progression."""

STARTING_ATTRIBUTES = {
    "ACUMEN": 35,
    "CUNNING": 25,
    "CHARISMA": 30,
    "STEEL": 20,
    "ERUDITION": 15,
}

TRAIT_DEFINITIONS = {
    "GREEDY": {
        "description": "Driven by an insatiable hunger for more. Profit is never enough.",
        "stat_mods": {"ACUMEN": 2},
        "opposite": "TEMPERATE",
        "chapter": "rise",
    },
    "TEMPERATE": {
        "description": "Patient and measured. Waits for the right moment rather than seizing every opportunity.",
        "stat_mods": {"ACUMEN": 1, "ERUDITION": 2},
        "opposite": "GREEDY",
        "chapter": "rise",
    },
    "AMORALIST": {
        "description": "Life is predation. The strong devour the weak. Morality is for those who can afford it.",
        "stat_mods": {"CUNNING": 3, "STEEL": 2},
        "opposite": "CONVENTIONAL",
        "chapter": "rise",
    },
    "CONVENTIONAL": {
        "description": "Respects the rules of society — not from fear, but from calculation. Appearances matter.",
        "stat_mods": {"CHARISMA": 2, "ERUDITION": 2},
        "opposite": "AMORALIST",
        "chapter": "rise",
    },
    "MAGNET": {
        "description": "An irresistible personal force. Women and men alike are drawn into Frank's orbit.",
        "stat_mods": {"CHARISMA": 3},
        "opposite": "RESERVED",
        "chapter": "crisis",
    },
    "RESERVED": {
        "description": "Keeps to himself. Business is business — personal entanglements are a liability.",
        "stat_mods": {"STEEL": 2, "CUNNING": 1},
        "opposite": "MAGNET",
        "chapter": "crisis",
    },
    "GAMBLER": {
        "description": "Fortune favors the bold. Leverage is the tool of the visionary.",
        "stat_mods": {"ACUMEN": 2, "CUNNING": 1},
        "opposite": "PRUDENT",
        "chapter": "crisis",
    },
    "PRUDENT": {
        "description": "Builds wealth slowly, on solid foundations. Survives the storms that destroy gamblers.",
        "stat_mods": {"ACUMEN": 1, "STEEL": 2},
        "opposite": "GAMBLER",
        "chapter": "crisis",
    },
    "UNBREAKABLE": {
        "description": "Prison was meant to destroy him. It did not. Something in Frank is harder than stone.",
        "stat_mods": {"STEEL": 4, "CUNNING": 1},
        "opposite": "BROKEN",
        "chapter": "prison",
    },
    "BROKEN": {
        "description": "The cell broke something that cannot be repaired. He operates now from a deeper, darker place.",
        "stat_mods": {"CUNNING": 3, "STEEL": -1},
        "opposite": "UNBREAKABLE",
        "chapter": "prison",
    },
}

STAT_DESCRIPTIONS = {
    "ACUMEN": "Financial intelligence — spotting opportunities, calculating risk, understanding markets.",
    "CUNNING": "Strategic mind — manipulation, seeing through deception, operating in gray areas.",
    "CHARISMA": "Personal magnetism — persuasion, alliance-building, attracting followers (and lovers).",
    "STEEL": "Inner fortitude — composure under pressure, endurance through crisis and adversity.",
    "ERUDITION": "Learned wisdom — knowledge of finance, law, philosophy, history. Grows with experience.",
}

STAT_MARKET_EFFECTS = {
    "ACUMEN": {
        30: "Extended price history (100 weeks)",
        60: "Trend line indicator on charts",
        80: "Market direction insight — hints about upcoming trends",
    },
    "CUNNING": {
        40: "Better trade execution prices (+2%)",
        70: "Insider information alerts before major market moves",
    },
    "CHARISMA": {
        40: "Higher credit limit (+20%)",
        70: "Political protection — reduced legal exposure from scandals",
    },
    "STEEL": {
        30: "Resist forced liquidation during panics",
        60: "Bonus profit on recovery positions held through crashes",
    },
    "ERUDITION": {
        40: "Bond yield comparison tools",
        70: "Historical pattern recognition — preview of similar past events",
    },
}
