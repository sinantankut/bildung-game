#!/usr/bin/env python3
"""Batch generation script for narrative events.
Appends hand-written events to narrative_events.json.
Use: python scripts/generate_events.py
"""

import json
import os
import sys

LIBRARY_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "narrative_events.json")

# ── Event templates ─────────────────────────────────────────────────

EVENTS = [
    # ── Rise Chapter (continued from 4 existing events) ──
    {
        "event_id": "rise_05_meeting_lillian",
        "title": "The Widow Semple",
        "chapter": "rise",
        "trigger_date": "1858-03-15",
        "trigger_window_days": 30,
        "location": "Philadelphia Social Gathering",
        "scene_illustration": "cowperwood_mansion.png",
        "character_portrait": "lillian_cowperwood.png",
        "narrative": "Frank Cowperwood, now twenty-one, had begun to move in wider circles. At a modest social gathering in the home of a merchant on Spruce Street, he was introduced to Mrs. Lillian Semple — a widow, five years his senior, with a quiet dignity and a small inheritance from her late husband.\n\nShe was not beautiful in the conventional sense. Her features were regular but unremarkable, her figure unremarkable, her manner retiring. But there was something in her reserve that attracted Frank — a stillness, a patience, a quality of listening rather than speaking. She was, he thought, the kind of woman who would never embarrass a man, never demand more than he wished to give.\n\nThis was not passion. Frank understood that clearly. It was calculation of a different order — a social calculation. A wife of modest means and impeccable respectability was an asset to a young financier building his reputation.",
        "choices": [
            {
                "letter": "A",
                "text": "Court her properly. A respectable marriage will steady your reputation and open doors.",
                "hint": "A strategic union — Lillian's quiet dignity is an asset to a rising man.",
                "narrative_outcome": "Frank courted Lillian with the same methodical attention he gave to a promising stock. He called on her regularly, spoke respectfully of her late husband, and allowed his growing reputation in the financial district to speak for itself. Within six months they were engaged. The marriage brought Frank something beyond her modest inheritance: the appearance of solidity. A married man was a man to be trusted with other people's money.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 2, "CHARISMA": 3, "STEEL": 1, "ERUDITION": 1},
                "state_deltas": {"cash": 500, "reputation": 8},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Move quickly — secure the engagement before other suitors emerge.",
                "hint": "Speed shows decisiveness but may raise eyebrows.",
                "narrative_outcome": "Frank proposed within three months. Lillian, flattered and somewhat overwhelmed by the attention of this intense young financier, accepted. The speed of the courtship occasioned some comment in Philadelphia society — nothing scandalous, but enough to mark Frank as a man who moved quickly in all things. Some doors opened more slowly as a result. Others opened faster, intrigued by the young man's boldness.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 3, "CHARISMA": 2, "STEEL": 2, "ERUDITION": 0},
                "state_deltas": {"cash": 400, "reputation": 4},
                "trait_change": None
            },
            {
                "letter": "C",
                "text": "Keep the relationship informal — you are not ready to be tied down. Focus on business.",
                "hint": "Freedom has its own value. Marriage can wait.",
                "narrative_outcome": "Frank remained attentive but noncommittal. He visited Lillian when his schedule permitted, which was seldom, and made no promises. She waited, as women of her temperament did, and hoped. Frank's business absorbed him entirely — new ventures, new connections, the intoxicating momentum of a career in ascent. Whether Lillian would still be waiting when he finally looked up from his ledgers was a question he did not trouble himself to answer.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 1, "CHARISMA": -1, "STEEL": 3, "ERUDITION": 2},
                "state_deltas": {"cash": 0, "reputation": 0},
                "trait_change": None
            }
        ],
        "next_event_id": "rise_06_marriage",
        "prerequisites": {}
    },
    {
        "event_id": "rise_06_marriage",
        "title": "The Marriage of Convenience",
        "chapter": "rise",
        "trigger_date": "1860-05-01",
        "trigger_window_days": 30,
        "location": "Philadelphia Presbyterian Church",
        "scene_illustration": "cowperwood_mansion.png",
        "character_portrait": "lillian_cowperwood.png",
        "narrative": "The wedding was small and respectable. Frank Cowperwood, now twenty-three, stood at the altar of a Presbyterian church on Walnut Street and took Lillian Semple as his wife. His father, Henry Cowperwood Sr., beamed with pride. His mother wept quietly. The Waterman brothers attended, as did several figures from the Third Street exchange.\n\nLillian wore a simple gown of ivory silk. She looked serene, almost translucent in the filtered light of the church windows. Frank, in a dark coat of the finest cut, appeared every inch the rising financier — calm, contained, already looking past the ceremony toward the life that would follow.\n\nWhat Frank felt in that moment was not love, exactly, but satisfaction. The marriage was a transaction well executed. He had acquired a helpmate, a household, and the social credential of a married man. The cost — his freedom — seemed modest compared to the return. Whether this calculation would hold over the decades ahead was a question he did not ask himself.",
        "choices": [
            {
                "letter": "A",
                "text": "Embrace domestic life. A stable home is the foundation of a stable fortune.",
                "hint": "Domestic stability builds reputation and provides a base for risk-taking.",
                "narrative_outcome": "Frank and Lillian settled into a comfortable house on Buttonwood Street. He came home at reasonable hours. She kept the house in perfect order. On Sundays they walked together along the Schuylkill. It was a marriage of quiet routines and few surprises — exactly what Frank had calculated. His reputation among Philadelphia's conservative business class solidified. Here was a young man, they said, who understood the value of orderly living.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 0, "CHARISMA": 3, "STEEL": 1, "ERUDITION": 1},
                "state_deltas": {"reputation": 8},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Marriage is a formality. Your real life is on Third Street — keep it that way.",
                "hint": "Separation of domestic and business life preserves focus.",
                "narrative_outcome": "Frank was at his desk by seven each morning and rarely home before midnight. Lillian adapted, as women of her era did, filling her days with church work and the management of the household. She asked few questions about his business and received fewer answers. The marriage functioned — it produced two children, Frank Jr. and Lillian Jr. — but the distance between husband and wife grew imperceptibly, like a crack in a foundation that no one notices until the wall above it crumbles.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 2, "CHARISMA": 0, "STEEL": 2, "ERUDITION": 0},
                "state_deltas": {"reputation": 2},
                "trait_change": None
            }
        ],
        "next_event_id": "rise_07_civil_war",
        "prerequisites": {}
    },
    {
        "event_id": "rise_07_civil_war",
        "title": "The War Opportunity",
        "chapter": "rise",
        "trigger_date": "1861-04-13",
        "trigger_window_days": 30,
        "location": "Third Street Exchange",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Fort Sumter had fallen. The news reached Philadelphia by telegraph and spread through the Exchange like fire through dry timber. By noon, the floor was chaos — men shouting, prices collapsing, rumors of Confederate advances and Union counterattacks competing for dominance. The certainty that had underpinned the long boom of the 1850s had vanished in a single morning.\n\nFrank Cowperwood, now twenty-four, stood at the edge of the floor and watched. He had seen panic before — in 1857, as a junior clerk. Now he had capital, connections, and the cold nerve that had been hardening in him since the day he watched a lobster devour a squid.\n\nWar, he understood, was not merely a catastrophe. It was a reorganization. Fortunes would change hands. The question was not whether the war would be fought, but who would emerge richer from it.",
        "choices": [
            {
                "letter": "A",
                "text": "Buy government bonds. War is financed by debt, and the Union will pay.",
                "hint": "The safest war play — steady returns backed by the full faith of the government.",
                "narrative_outcome": "Frank directed his capital into the new 6% war bonds the Treasury was issuing to finance the conflict. It was not a speculative play — the returns were fixed, the risk minimal. But the volume was immense, and Frank's commissions as a broker multiplied. By the war's second year, he had built a reputation as a man who could place government paper efficiently and at scale. The profit was steady, the connections invaluable.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 1, "CHARISMA": 2, "STEEL": 1, "ERUDITION": 3},
                "state_deltas": {"cash": 800, "reputation": 6},
                "trait_change": "PRUDENT"
            },
            {
                "letter": "B",
                "text": "Speculate on war materials — coal, iron, and rail will surge with government contracts.",
                "hint": "Higher risk, higher reward. War is a furnace that consumes materials.",
                "narrative_outcome": "Frank bought heavily into Pennsylvania Coal & Iron and railroad stocks that would carry troops and matériel. The gamble paid spectacularly. As government contracts flooded the market, the stocks soared. Within two years, Frank had multiplied his capital several times over. But he had also learned the thrill of the speculative bet — the intoxicating sense that he could see further than other men, that his nerve was stronger. It was a lesson that would eventually lead him into far more dangerous territory.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 3, "CHARISMA": 2, "STEEL": 3, "ERUDITION": 1},
                "state_deltas": {"cash": 2000, "reputation": 4},
                "trait_change": "GAMBLER"
            },
            {
                "letter": "C",
                "text": "Stay liquid and watch. The war could go either way in the first year.",
                "hint": "Patience preserves capital and allows you to strike when the picture clears.",
                "narrative_outcome": "Frank held his capital in cash and short-term instruments through the war's first uncertain year. He watched other men make fortunes — and watched some of them lose everything when Confederate victories in 1862 sent markets reeling. By 1863, with the Union position strengthening, he deployed his preserved capital at excellent prices. He had missed the earliest gains, but he had also missed the panics. The men who had mocked his caution now sought his advice.",
                "attribute_deltas": {"ACUMEN": 5, "CUNNING": 2, "CHARISMA": 1, "STEEL": 3, "ERUDITION": 4},
                "state_deltas": {"cash": 1000, "reputation": 7},
                "trait_change": "TEMPERATE"
            }
        ],
        "next_event_id": "rise_08_own_brokerage",
        "prerequisites": {}
    },
    {
        "event_id": "rise_08_own_brokerage",
        "title": "Cowperwood & Co.",
        "chapter": "rise",
        "trigger_date": "1862-06-01",
        "trigger_window_days": 60,
        "location": "Third Street, Philadelphia",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Frank Cowperwood was twenty-five years old, and he was ready. The war had demonstrated his talents to the financial community. His capital had grown. His reputation — for steadiness, for insight, for the unnerving calm that never left his gray eyes — had spread beyond the clerks and junior partners who had once been his peers.\n\nHe took an office on Third Street, two doors from the Exchange, and hung a sign: COWPERWOOD & CO. — BILLS, STOCKS, AND LOANS. The office was small — a single room with two desks, a ticker, and a safe — but it was his. He was no longer an employee. He was a principal.\n\nHis father, Henry Cowperwood Sr., came to see the office on the day it opened. The old man stood in the doorway, his eyes glistening, and said nothing for a long moment. Then he shook his son's hand — not as a father to a boy, but as one man to another.",
        "choices": [
            {
                "letter": "A",
                "text": "Build slowly on a foundation of trust. Conservative service for conservative clients.",
                "hint": "The steady path — moderate returns, impeccable reputation.",
                "narrative_outcome": "Frank cultivated a clientele of merchants, widows, and small institutions who valued safety above all. He executed orders cleanly, charged fair commissions, and never recommended a security he would not buy himself. The profits were modest but consistent. Within three years, Cowperwood & Co. was the brokerage of choice for Philadelphia's prosperous middle class — not the richest house on the street, but among the most trusted.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 1, "CHARISMA": 4, "STEEL": 2, "ERUDITION": 2},
                "state_deltas": {"cash": 1500, "reputation": 10},
                "trait_change": "PRUDENT"
            },
            {
                "letter": "B",
                "text": "Chase the big fish. Cultivate wealthy clients with aggressive strategies and high returns.",
                "hint": "The bold path — bigger risks, bigger rewards, bigger names.",
                "narrative_outcome": "Frank sought out men of means and ambition — contractors, politicians, speculators who wanted their money to work as hard as they did. He offered them opportunities the conservative houses would not touch: leveraged positions, speculative railroad bonds, currency arbitrage. Some of these bets paid handsomely. Some did not. But the men who made money with Frank Cowperwood talked about it, and soon his name was circulating in the city's most powerful circles. Edward Butler, the Irish contractor turned political boss, took notice.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 4, "CHARISMA": 3, "STEEL": 3, "ERUDITION": 1},
                "state_deltas": {"cash": 2500, "reputation": 5},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rise_09_postwar_boom",
        "prerequisites": {}
    },
    {
        "event_id": "rise_09_postwar_boom",
        "title": "The Gilded Moment",
        "chapter": "rise",
        "trigger_date": "1866-01-15",
        "trigger_window_days": 30,
        "location": "Cowperwood & Co., Third Street",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The war was over, and America was rebuilding. The railroads were pushing west. The factories of Pennsylvania ran day and night. Money — paper money, gold money, borrowed money — flowed through the financial system in volumes that would have seemed fantastical a decade earlier. The postwar boom had begun.\n\nFrank Cowperwood, now twenty-eight, had positioned himself perfectly. His brokerage was thriving. His investments had multiplied. His name was known in every counting house on Third Street. He had moved his growing family to a larger house, hired servants, begun to collect the art and furnishings that would one day fill a mansion. He was not yet wealthy by the standards of the city's old families — the Drexels, the Clarks — but he was on his way.\n\nThe question now was: how fast, and by what means?",
        "choices": [
            {
                "letter": "A",
                "text": "Consolidate. Reinvest profits into safe instruments and let compound growth do its work.",
                "hint": "Wealth built slowly is wealth that survives the next panic.",
                "narrative_outcome": "Frank expanded cautiously, acquiring a portfolio of steady dividend-paying stocks and high-grade bonds. His net worth grew at ten to fifteen percent annually — unspectacular but reliable. His clients prospered. His reputation for prudence attracted the attention of the city's conservative banking establishment. The Girard National Bank extended him a line of credit on favorable terms. He was becoming, in the eyes of Philadelphia, a solid man.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 1, "CHARISMA": 3, "STEEL": 2, "ERUDITION": 3},
                "state_deltas": {"cash": 2000, "reputation": 8},
                "trait_change": "TEMPERATE"
            },
            {
                "letter": "B",
                "text": "Expand aggressively. Borrow against your positions to multiply your buying power.",
                "hint": "Leverage turns good returns into extraordinary ones — until it doesn't.",
                "narrative_outcome": "Frank began to borrow. Using his existing holdings as collateral, he acquired larger positions, bigger stakes, more speculative instruments. The returns were exhilarating — fifty percent, sixty percent, doubling his money on select bets. The leverage gauge crept upward. Frank knew the risks. He also knew, with the certainty of a young man who has never been truly tested, that he could manage them. The lobster did not fear the squid.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 3, "CHARISMA": 2, "STEEL": 4, "ERUDITION": 0},
                "state_deltas": {"cash": 5000, "reputation": 3},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rise_10_meeting_butler",
        "prerequisites": {}
    },
    {
        "event_id": "rise_10_meeting_butler",
        "title": "The Political Boss",
        "chapter": "rise",
        "trigger_date": "1866-09-01",
        "trigger_window_days": 30,
        "location": "Green's Hotel, Philadelphia",
        "scene_illustration": "butler_study.png",
        "character_portrait": "edward_butler.png",
        "narrative": "Green's Hotel was not the finest establishment in Philadelphia, but it was the most important. Here, in the smoky dining room off Chestnut Street, the men who actually ran the city — the contractors, the ward bosses, the men who delivered votes and collected favors — met to transact the real business of municipal government.\n\nIt was here that Frank Cowperwood was introduced to Edward Malia Butler.\n\nThe Irishman was in his sixties, a self-made millionaire who had risen from laborer to contractor to political boss. His hands were still rough from the work of his youth, but his eyes were sharp and calculating. He controlled the city's sewer contracts, its paving contracts, its gas lines and water mains. He delivered the Irish vote. The Big Three — Mollenhauer, Simpson, and Butler — ran Philadelphia, and of the three, Butler was the one who got things done.\n\nButler looked at the young financier with interest. Here was a man, he thought, who might be useful.",
        "choices": [
            {
                "letter": "A",
                "text": "Cultivate Butler as a patron. Political connections are the ultimate financial asset.",
                "hint": "The city runs on favors. Butler can open doors no bank can.",
                "narrative_outcome": "Frank invested time and attention in Edward Butler. He listened to the old man's stories. He offered financial advice on Butler's investments — tactfully, always deferring to the older man's judgment. He visited the Butler home in South Philadelphia and was introduced to the family: Mrs. Butler, the son Owen, and a daughter — Aileen, a striking redhead who was far too young and far too spirited to be content in her father's world. Frank noted her. But he was careful not to be seen noting her. Not yet.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 4, "CHARISMA": 5, "STEEL": 1, "ERUDITION": 2},
                "state_deltas": {"reputation": 5},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Keep Butler at arm's length. Political entanglements are dangerous for a financier.",
                "hint": "Independence preserves options. Obligation limits them.",
                "narrative_outcome": "Frank was cordial but distant. He accepted an introduction but declined the deeper relationship Butler seemed to offer. The old man shrugged and moved on — there were always young men hungry for his patronage. Frank kept his independence, but he also kept his distance from the machinery of city contracts and inside deals that would soon make other men rich. Whether this was wisdom or timidity, only the coming years would tell.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 1, "CHARISMA": 1, "STEEL": 3, "ERUDITION": 3},
                "state_deltas": {"reputation": 3},
                "trait_change": None
            }
        ],
        "next_event_id": "rise_11_city_loans",
        "prerequisites": {}
    },
    {
        "event_id": "rise_11_city_loans",
        "title": "The City Loan Scheme",
        "chapter": "rise",
        "trigger_date": "1867-03-01",
        "trigger_window_days": 30,
        "location": "City Treasurer's Office",
        "scene_illustration": "bank_interior.png",
        "character_portrait": "george_stener.png",
        "narrative": "George W. Stener was exactly the sort of man the political machine placed in public office: amiable, ambitionless, and entirely dependent on others for advice on matters he did not understand. As City Treasurer of Philadelphia, Stener controlled millions of dollars in municipal deposits — and had not the faintest idea how to manage them.\n\nFrank Cowperwood understood this the moment they met.\n\nThe city regularly issued loan certificates — essentially bonds — to finance its operations. These certificates fluctuated in price on the open market. A clever broker, acting as the city's agent, could buy them low, sell them high, and float the proceeds for weeks or months before the city required an accounting. The float — the pool of money between purchase and settlement — was the key. A man who controlled the float controlled a river of free capital.\n\nStener, blinking and grateful for Frank's patient explanations, was happy to have someone competent to handle the city's financial affairs. He did not fully understand what Frank was proposing. That was, perhaps, the point.",
        "choices": [
            {
                "letter": "A",
                "text": "Keep the scheme modest. Use the float for short-term, conservative investments.",
                "hint": "Moderation is its own protection. Small gains, small risks.",
                "narrative_outcome": "Frank managed the city's loan certificates with meticulous care. The float was modest — never more than a few hundred thousand dollars — and he invested it only in high-grade railroad bonds and government securities. The profits were steady, the risk minimal, and the arrangement could be defended as sound financial management if anyone ever looked too closely. The float gave Cowperwood & Co. a permanent base of working capital. It was not spectacular. But it was sustainable.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 3, "CHARISMA": 2, "STEEL": 1, "ERUDITION": 2},
                "state_deltas": {"cash": 3000, "reputation": 4, "leverage_gauge": 10},
                "trait_change": "PRUDENT"
            },
            {
                "letter": "B",
                "text": "Push the scheme to its limits. The float is free money — use it.",
                "hint": "Fortune favors the bold. The city will never notice.",
                "narrative_outcome": "Frank expanded the float aggressively, buying and selling city certificates at scale. The working capital available to Cowperwood & Co. swelled to nearly half a million dollars — other people's money, deployed for his own profit. He bought street-railway stocks, railroad shares, speculative positions. The returns were extraordinary. The leverage gauge ticked upward. Stener, nervous but compliant, signed whatever Frank put in front of him. The arrangement was illegal, strictly speaking — but in Philadelphia, legality was a flexible concept when the right people were being enriched.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 5, "CHARISMA": 3, "STEEL": 4, "ERUDITION": 0},
                "state_deltas": {"cash": 8000, "reputation": 2, "leverage_gauge": 40, "legal_exposure": 15},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rise_12_meeting_aileen",
        "prerequisites": {}
    },
    {
        "event_id": "rise_12_meeting_aileen",
        "title": "The Butler's Daughter",
        "chapter": "rise",
        "trigger_date": "1867-09-15",
        "trigger_window_days": 30,
        "location": "Butler Residence, South Philadelphia",
        "scene_illustration": "butler_study.png",
        "character_portrait": "aileen_butler.png",
        "narrative": "Aileen Butler was twenty-one years old, the daughter of Edward Butler's late marriage, and the most striking young woman in South Philadelphia. Her hair was a deep red-gold that caught the light like polished copper. Her figure was full and vital. Her eyes — hazel, direct, unafraid — held a quality of challenge that was unusual in a woman of her station and almost unheard of in the daughter of an Irish Catholic political boss.\n\nShe had noticed Frank Cowperwood the moment he walked into her father's parlor. He was different from the other men who came to curry favor with Edward Butler. He did not flatter. He did not bluster. He simply was — calm, centered, radiating a quiet force that made the other men in the room seem like shadows by comparison.\n\nAnd Frank — Frank, who had calculated everything in his life with the precision of a balance sheet — found himself, for perhaps the first time, not calculating at all. He looked at Aileen Butler, and something in him, something deeper than strategy, responded.",
        "choices": [
            {
                "letter": "A",
                "text": "Admire her from a distance. An affair with Butler's daughter would be catastrophic.",
                "hint": "Discipline now prevents disaster later. Butler would never forgive.",
                "narrative_outcome": "Frank was careful. He was cordial to Aileen when they met at her father's house, but no more. He did not seek her out. He did not write to her. He buried whatever impulse he felt beneath the cold weight of calculation. Butler's patronage was too valuable. Lillian, whatever her limitations as a wife, did not deserve humiliation. The decision was rational. It was also, in a way Frank could not quite articulate, a small death — the closing of a door on something vivid and dangerous that he might never find again.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 2, "CHARISMA": 0, "STEEL": 4, "ERUDITION": 2},
                "state_deltas": {"scandal_counter": 0},
                "trait_change": "RESERVED"
            },
            {
                "letter": "B",
                "text": "Pursue her. Some fires are worth the risk of burning.",
                "hint": "The affair will define Frank's life — for better and far, far worse.",
                "narrative_outcome": "Frank began to find reasons to visit the Butler home. A financial question for Edward. A document requiring a signature. And Aileen — Aileen began to find reasons to be present when he called. Their conversations grew longer, more intimate. They discovered in each other something that had been missing: for Aileen, a man who saw her as more than a decorative object; for Frank, a woman who met his intensity with her own. They began to meet away from the house — in parks, in quiet streets, eventually in the small row house on Tenth Street that Frank acquired for precisely this purpose. The scandal counter began to tick. Neither of them cared.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 3, "CHARISMA": 5, "STEEL": 2, "ERUDITION": 0},
                "state_deltas": {"scandal_counter": 30},
                "trait_change": "MAGNET"
            }
        ],
        "next_event_id": "rise_13_tenth_street",
        "prerequisites": {}
    },
    {
        "event_id": "rise_13_tenth_street",
        "title": "The Secret House",
        "chapter": "rise",
        "trigger_date": "1868-03-01",
        "trigger_window_days": 30,
        "location": "Tenth Street House",
        "scene_illustration": "tenth_street_house.png",
        "character_portrait": "aileen_butler.png",
        "narrative": "The house at 931 Tenth Street was unremarkable from the outside — a narrow brick row house identical to a dozen others on the block. Inside, it was furnished quietly but comfortably, a place designed to attract no attention. Here, away from the eyes of Philadelphia society, Frank Cowperwood and Aileen Butler met in secret.\n\nThe affair had intensified rapidly. What had begun as charged glances and whispered conversations had become a consuming passion. Aileen, reckless and defiant, gave herself entirely. Frank, who had never before lost control of anything, found the experience terrifying and exhilarating in equal measure. He was no longer calculating. He was feeling — and the feeling was stronger than any market move he had ever made.\n\nBut Philadelphia was a small city for those with secrets. The servants talked. The neighbors noticed the well-dressed man who visited the house at odd hours. And Edward Butler, who had built his empire on knowing what other men wished to hide, was not a man who would remain ignorant forever.",
        "choices": [
            {
                "letter": "A",
                "text": "Be discreet. Limit meetings, vary the schedule, keep the servants loyal.",
                "hint": "Caution can contain the scandal — for a while.",
                "narrative_outcome": "Frank managed the affair with the same precision he brought to his financial operations. Meetings were carefully scheduled, the house maintained with a small staff of trusted servants, the public appearances of Frank and Aileen kept scrupulously separate. For nearly three years, the secret held. The scandal counter crept upward, but slowly — slow enough to give Frank time to build his fortune, strengthen his political protections, and prepare for the storm he knew must eventually come.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 4, "CHARISMA": 1, "STEEL": 2, "ERUDITION": 0},
                "state_deltas": {"scandal_counter": 15},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Let passion rule. Aileen is the one thing in your life that is not a calculation.",
                "hint": "Recklessness now will accelerate the inevitable discovery.",
                "narrative_outcome": "Frank and Aileen threw caution aside. They were seen together at restaurants in Camden. They took day trips to the countryside. Frank visited the Tenth Street house at all hours, sometimes staying through the night. Aileen, drunk on love and defiance, began to speak of Frank to her friends in terms that raised eyebrows. Philadelphia society began to whisper. The scandal counter spiked. And Edward Butler's network of informants — the contractors, the ward heelers, the men who owed him favors — began to report troubling details about the financier's interest in the Butler residence that had nothing to do with city contracts.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 1, "CHARISMA": 5, "STEEL": 3, "ERUDITION": 0},
                "state_deltas": {"scandal_counter": 45},
                "trait_change": None
            }
        ],
        "next_event_id": "rise_14_street_railways",
        "prerequisites": {}
    },
    {
        "event_id": "rise_14_street_railways",
        "title": "The Street-Railway Consolidation",
        "chapter": "rise",
        "trigger_date": "1869-06-01",
        "trigger_window_days": 60,
        "location": "Third Street Exchange",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The street-railways of Philadelphia — the horse-drawn cars that carried the city's workers, shoppers, and idlers along its cobblestone streets — were a chaotic patchwork of competing lines. Seventeen different companies operated overlapping routes, each fighting for passengers and profits. The inefficiency was obvious. The opportunity was immense.\n\nFrank Cowperwood saw what no one else seemed to: that the consolidation of these lines into a single coherent system would create a monopoly of extraordinary value. He began quietly buying shares in the various lines, accumulating positions, making alliances with other investors who shared his vision. The capital required was enormous. But Frank had the city loan float. He had his growing reputation. He had Edward Butler's patronage — for now.\n\nThe consolidation was the biggest play of his career. If it succeeded, he would be a millionaire. If it failed, well — Frank did not spend much time thinking about failure.",
        "choices": [
            {
                "letter": "A",
                "text": "Consolidate methodically. Acquire lines one at a time, paying fair prices.",
                "hint": "A slower consolidation builds a more stable monopoly.",
                "narrative_outcome": "Frank proceeded with patience. He negotiated with each line's owners individually, offering fair prices and generous terms. The consolidation took longer, but by 1870 he controlled the majority of Philadelphia's street-railway system. The monopoly was not total — a few independent lines remained — but it was dominant. The shares he had accumulated at moderate prices soared in value. His net worth passed half a million dollars and kept climbing.",
                "attribute_deltas": {"ACUMEN": 5, "CUNNING": 2, "CHARISMA": 3, "STEEL": 2, "ERUDITION": 3},
                "state_deltas": {"cash": 10000, "reputation": 6, "leverage_gauge": 20},
                "trait_change": "TEMPERATE"
            },
            {
                "letter": "B",
                "text": "Use every weapon. Leverage, political pressure, hostile takeovers — win at all costs.",
                "hint": "The end justifies the means. A monopoly is worth fighting dirty for.",
                "narrative_outcome": "Frank fought the consolidation like a general waging war. He borrowed heavily to outbid rivals. He deployed Butler's political connections to block competitors' permits. He cornered shares, squeezed short-sellers, and absorbed three smaller lines through tactics that hovered at the edge of legality. By 1870, he controlled nearly the entire street-railway system. His net worth passed a million dollars. But he had made enemies — powerful men who would remember how they had been beaten, and who would not forget.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 5, "CHARISMA": 2, "STEEL": 4, "ERUDITION": 1},
                "state_deltas": {"cash": 15000, "reputation": 2, "leverage_gauge": 50, "legal_exposure": 10},
                "trait_change": "GREEDY"
            }
        ],
        "next_event_id": "rise_15_leverage_building",
        "prerequisites": {}
    },
    {
        "event_id": "rise_15_leverage_building",
        "title": "The Overextended Empire",
        "chapter": "rise",
        "trigger_date": "1870-09-01",
        "trigger_window_days": 30,
        "location": "Cowperwood Mansion, Girard Avenue",
        "scene_illustration": "cowperwood_mansion.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The mansion at 1937 Girard Avenue was the largest private residence in Philadelphia — forty rooms of Italian marble, French furniture, and English paintings. The gardens stretched for half a block. The stables housed six horses. The servants numbered nearly a dozen. Frank Cowperwood, who had started with thirty-two dollars and a case of soap, had arrived.\n\nBut the mansion was built on leverage. The street-railway consolidation had consumed enormous capital, most of it borrowed. The city loan float, once a manageable stream of working capital, had become a flood — nearly a million dollars in city funds passing through Cowperwood & Co.'s accounts. The leverage gauge had crept past sixty. The interest payments alone required a constant flow of new profits, new loans, new floats. Frank was walking a financial tightrope, and he knew it.\n\nWhat he did not know — what no one knew — was that in exactly one year, the city of Chicago would catch fire, and the rope would snap.",
        "choices": [
            {
                "letter": "A",
                "text": "Reduce leverage. Sell assets, pay down loans, build reserves against the unexpected.",
                "hint": "A smaller empire that survives is worth more than a large one that collapses.",
                "narrative_outcome": "Frank looked at his balance sheet and saw the danger. He began quietly selling positions, reducing his leverage, building a cash reserve. The process was painful — it meant shrinking his operations, declining attractive deals, watching other men seize opportunities he could have taken. But when the crisis came, Frank Cowperwood would be one of the few financiers on Third Street with cash on hand and minimal debt. The lobster survived by knowing when to retreat.",
                "attribute_deltas": {"ACUMEN": 5, "CUNNING": 2, "CHARISMA": 1, "STEEL": 3, "ERUDITION": 4},
                "state_deltas": {"cash": 8000, "reputation": 5, "leverage_gauge": -30},
                "trait_change": "PRUDENT"
            },
            {
                "letter": "B",
                "text": "Press forward. The boom still has room to run. Caution is for smaller men.",
                "hint": "Maximum leverage means maximum returns — and maximum vulnerability.",
                "narrative_outcome": "Frank doubled down. He borrowed more, expanded his positions, and extended the city loan float to its absolute limit. By the summer of 1871, his paper net worth approached one and a quarter million dollars. But his leverage gauge had passed eighty. His cash reserves could cover perhaps two weeks of margin calls. The mansion on Girard Avenue glittered with art and ambition. And in Chicago, a cow kicked over a lantern in a barn on DeKoven Street, and the wind began to blow.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 3, "CHARISMA": 2, "STEEL": 5, "ERUDITION": 0},
                "state_deltas": {"cash": 3000, "reputation": 1, "leverage_gauge": 30},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rise_16_peak_wealth",
        "prerequisites": {}
    },
    {
        "event_id": "rise_16_peak_wealth",
        "title": "The Summit",
        "chapter": "rise",
        "trigger_date": "1871-07-01",
        "trigger_window_days": 30,
        "location": "Cowperwood Mansion, Girard Avenue",
        "scene_illustration": "cowperwood_mansion.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Summer 1871. Frank Algernon Cowperwood, age thirty-four, stands at the window of his mansion on Girard Avenue and surveys his domain. Below him, the carriages of Philadelphia's elite pass along the broad, tree-lined street. Behind him, a Gainsborough portrait hangs above a marble fireplace. In his study, ledgers record assets of over a million dollars. In his stables, thoroughbred horses stamp and snort. In a modest house on Tenth Street, the most beautiful woman in Philadelphia waits for his next visit.\n\nHe has everything a man of his era could want. Wealth. Power. A family. A lover. The respect — or at least the attention — of the men who run the city. He has built an empire from nothing, using only his mind, his nerve, and his willingness to see the world as it actually is rather than as it ought to be.\n\nAnd he has no way of knowing that in three months, the Chicago Fire will trigger a chain of events that will destroy everything he has built. The lobster is about to discover that there are creatures in the tank larger than himself.",
        "choices": [
            {
                "letter": "A",
                "text": "Enjoy the moment. Whatever comes, you have already achieved what few men dare to attempt.",
                "hint": "Savor the summit. The view from the top is worth the climb.",
                "narrative_outcome": "Frank permitted himself a rare moment of satisfaction. He walked through the rooms of his mansion, touching the paintings, the furniture, the objects he had acquired with the same hunter's instinct that had guided his financial career. He knew — somewhere in the calculating machinery of his mind — that fortunes could reverse as quickly as they were made. But that knowledge did not diminish this moment. He had climbed the mountain. Whatever came next, no one could take that from him.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 0, "CHARISMA": 2, "STEEL": 3, "ERUDITION": 2},
                "state_deltas": {"reputation": 3},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Stay vigilant. The higher you climb, the further you can fall.",
                "hint": "Paranoia is a form of intelligence at this altitude.",
                "narrative_outcome": "Frank did not allow himself the luxury of satisfaction. He studied his positions. He reviewed his debts. He calculated the scenarios that could destroy him — a panic, a political shift, a personal betrayal — and began quietly preparing for each. The vigilance did nothing to prevent the catastrophe that was coming, but it sharpened his understanding of what he would need to survive it. When the fire came, he would not be surprised. He would be, as always, calculating.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 3, "CHARISMA": 0, "STEEL": 4, "ERUDITION": 3},
                "state_deltas": {"cash": 500, "reputation": 1},
                "trait_change": None
            }
        ],
        "next_event_id": "crisis_01_chicago_fire",
        "prerequisites": {}
    },
    # ── Crisis Chapter (Oct–Dec 1871) ──
    {
        "event_id": "crisis_01_chicago_fire",
        "title": "Chicago Burns",
        "chapter": "crisis",
        "trigger_date": "1871-10-09",
        "trigger_window_days": 3,
        "location": "Third Street Exchange",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "October 8, 1871. A fire breaks out in a barn on DeKoven Street in Chicago. By the following morning, three square miles of the city are ash. The telegraph wires hum with the news. On the floor of the Philadelphia Stock Exchange, the ticker begins to print prices that make no sense — prices that reflect not value but pure, animal panic.\n\nInsurance stocks collapse first. Continental Insurance, American Fire Insurance — the names that had been blue-chip investments a day earlier are now death warrants. Then the railroads. Then the banks. The chain of credit that had sustained the postwar boom snaps link by link.\n\nFrank Cowperwood watches the carnage and feels the cold hand of his own leverage closing around his throat. The city loan float — nearly a million dollars of other people's money — is suddenly at risk. The margin calls have begun.",
        "choices": [
            {
                "letter": "A",
                "text": "Sell everything. Preserve what capital you can and prepare to survive.",
                "hint": "A fighting retreat is still a retreat — but you live to fight again.",
                "narrative_outcome": "Frank moved with desperate speed. He sold positions at whatever price the market would offer, accepting losses that would have seemed catastrophic a week earlier. By the time the worst of the panic passed, his fortune had been cut in half — but he still had assets, still had cash, still had options. Many of his peers could not say the same. Survival was its own kind of victory.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 2, "CHARISMA": -1, "STEEL": 4, "ERUDITION": 2},
                "state_deltas": {"cash": -2000, "reputation": -5, "leverage_gauge": -30},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Hold your positions. The panic will pass — it always does.",
                "hint": "Steel nerves in a crisis. But leverage does not forgive.",
                "narrative_outcome": "Frank held. He was confident that the panic would pass, that the underlying values of his holdings would reassert themselves. But in the days that followed, the credit markets froze completely. His loans were called. His collateral was demanded. The leverage that had multiplied his gains now multiplied his losses. By the time he was forced to sell, his positions were worth a fraction of what he had paid. The damage was catastrophic — but he had proven something to himself about his nerve.",
                "attribute_deltas": {"ACUMEN": -1, "CUNNING": 1, "CHARISMA": 0, "STEEL": 8, "ERUDITION": 0},
                "state_deltas": {"cash": -5000, "reputation": -10, "leverage_gauge": -10},
                "trait_change": None
            }
        ],
        "next_event_id": "crisis_02_sixty_thousand",
        "prerequisites": {}
    },
    {
        "event_id": "crisis_02_sixty_thousand",
        "title": "The $60,000 Check",
        "chapter": "crisis",
        "trigger_date": "1871-10-20",
        "trigger_window_days": 10,
        "location": "City Treasurer's Office",
        "scene_illustration": "bank_interior.png",
        "character_portrait": "george_stener.png",
        "narrative": "The margin calls kept coming. Frank's positions were hemorrhaging value, and every hour brought new demands from his creditors. His cash reserves were exhausted. His credit lines were frozen. The only source of immediate funds was the city loan float — the pool of municipal money that passed through Cowperwood & Co.'s accounts.\n\nGeorge Stener, the City Treasurer, sat across from Frank in the fading afternoon light. His face was pale, his hands trembling. He knew what Frank was about to ask. He knew it was illegal. He knew, with the instinct of a weak man sensing disaster, that this moment would define the rest of his life.\n\n'I need sixty thousand dollars,' Frank said. His voice was calm. 'The city has the certificates. I can cover it when the market stabilizes.'\n\nStener's mouth opened and closed. The checkbook lay on the desk between them.",
        "choices": [
            {
                "letter": "A",
                "text": "Write the check. It's a loan, not a theft — and you'll repay it when the panic passes.",
                "hint": "The check saves your empire. It also makes you a criminal.",
                "narrative_outcome": "Stener signed. The check — sixty thousand dollars drawn on city funds — passed into Frank's hands. It was irregular. It was, strictly speaking, larceny. But in that moment, it was survival. Frank used the funds to meet his most urgent margin calls, buying time. The question of repayment would haunt him for the rest of his life. But without the check, there would have been no rest of his life to speak of — only ruin, immediate and total.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 5, "CHARISMA": -2, "STEEL": 5, "ERUDITION": 0},
                "state_deltas": {"cash": 5000, "legal_exposure": 30, "reputation": -10},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Refuse to involve Stener. Find another way — or accept the consequences.",
                "hint": "Integrity now means destruction now. But it also means a clean conscience at trial.",
                "narrative_outcome": "Frank closed the checkbook. He would not drag Stener — or the city — into his crisis. Instead, he sold everything. The Girard Avenue mansion. The furniture. The art. The horses. The street-railway shares. By the time he was finished, he had nothing left but a small house on Buttonwood Street and a reputation in ruins. But his hands were clean — or clean enough. When the prosecutors came, they would find no forged checks, no city funds diverted. Only a man who had overreached and been destroyed by forces beyond his control.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 0, "CHARISMA": 3, "STEEL": 3, "ERUDITION": 3},
                "state_deltas": {"cash": -4000, "legal_exposure": 5, "reputation": 5},
                "trait_change": None
            }
        ],
        "next_event_id": "crisis_03_butler_discovers",
        "prerequisites": {}
    },
    {
        "event_id": "crisis_03_butler_discovers",
        "title": "The Father's Wrath",
        "chapter": "crisis",
        "trigger_date": "1871-11-15",
        "trigger_window_days": 14,
        "location": "Butler Residence, South Philadelphia",
        "scene_illustration": "butler_study.png",
        "character_portrait": "edward_butler.png",
        "narrative": "The anonymous letter arrived at Edward Butler's door on a gray November morning. It was brief, specific, and devastating: his daughter Aileen was conducting an adulterous affair with Frank Algernon Cowperwood. The writer — a rejected suitor, a jealous rival, or simply someone who hated Frank — could not be identified. The facts could not be denied.\n\nButler read the letter in his study. His hands, those enormous laborer's hands that had lifted him from poverty to power, trembled with a rage he had not felt in decades. He hired Pinkerton detectives. Within a week, they had confirmed everything: the Tenth Street house, the secret meetings, the duration and intensity of the affair.\n\nThat evening, Butler confronted Aileen. She did not deny it. She did not apologize. She stood before her father, her red-gold hair catching the lamplight, and declared that she loved Frank Cowperwood and would not give him up. Butler raised his hand to strike her — and stopped. The damage was beyond blows. He turned and walked out of the room. He would destroy Frank Cowperwood. It was now the central purpose of his life.",
        "choices": [
            {
                "letter": "A",
                "text": "Try to negotiate with Butler. The old man can be reasoned with — or bought.",
                "hint": "Butler is a pragmatist. Perhaps there is a price for his forgiveness.",
                "narrative_outcome": "Frank sought a meeting with Butler at Green's Hotel. The old man received him in stony silence. Frank spoke of markets, of mutual interests, of the value of maintaining their business relationship. Butler listened without expression. When Frank finished, the old man leaned forward. 'You have taken my daughter,' he said, 'and you speak to me of business. There is no business between us, Cowperwood. There is only what is going to happen to you.' He stood and walked out. There was no price Butler would accept. Some wounds were beyond the reach of money.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 3, "CHARISMA": -3, "STEEL": 3, "ERUDITION": 1},
                "state_deltas": {"reputation": -5, "scandal_counter": 20},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Accept that Butler is now your mortal enemy. Prepare for war.",
                "hint": "There is no reasoning with a father's rage. Only survival matters now.",
                "narrative_outcome": "Frank did not waste time trying to placate Butler. He understood — with the same cold clarity that had guided his financial decisions — that the old man would never forgive. The affair with Aileen had been a choice, and choices had consequences. Frank began preparing for the legal and political assault he knew was coming. He moved assets. He consulted lawyers. He told Aileen the truth: her father would try to destroy him, and the battle ahead would be brutal.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 4, "CHARISMA": -1, "STEEL": 6, "ERUDITION": 1},
                "state_deltas": {"reputation": -8, "scandal_counter": 25},
                "trait_change": "AMORALIST"
            }
        ],
        "next_event_id": "crisis_04_big_three",
        "prerequisites": {}
    },
    {
        "event_id": "crisis_04_big_three",
        "title": "The Machine Decides",
        "chapter": "crisis",
        "trigger_date": "1871-11-25",
        "trigger_window_days": 10,
        "location": "Private Dining Room, Green's Hotel",
        "scene_illustration": "butler_study.png",
        "character_portrait": "henry_mollenhauer.png",
        "narrative": "The three men who controlled Philadelphia met in a private room at Green's Hotel. Henry Mollenhauer, the aristocratic German, cold and detached. Mark Simpson, the senator, refined and calculating. Edward Butler, the Irishman, trembling with barely suppressed rage.\n\nThey had tolerated Frank Cowperwood's independence because he was useful. But now Butler demanded his destruction. The other two listened. They did not share Butler's passion — Mollenhauer was incapable of passion, Simpson of anything that did not serve his interests. But the calculation was clear: Butler was one of them. Cowperwood was not. The machine would sacrifice the financier to preserve the boss.\n\nThe district attorney would be instructed. The newspapers would be briefed. The $60,000 check — if it existed — would become the basis of a criminal prosecution. Frank Cowperwood's career in Philadelphia was over. He simply did not know it yet.",
        "choices": [
            {
                "letter": "A",
                "text": "When you learn of the conspiracy, flee Philadelphia. Start over elsewhere.",
                "hint": "A strategic retreat preserves your freedom — and your future.",
                "narrative_outcome": "Word of the Big Three's decision reached Frank through a friendly clerk in the district attorney's office. He had perhaps forty-eight hours before the indictment was filed. He could leave — take Aileen, take what cash he could gather, and begin again in New York or Chicago or points west. The thought tempted him. But Frank Cowperwood had never run from anything in his life. He would not start now.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 3, "CHARISMA": 0, "STEEL": 5, "ERUDITION": 1},
                "state_deltas": {"legal_exposure": 20},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Stay and fight. You built your empire in Philadelphia — you will defend it here.",
                "hint": "A legal battle against the machine is nearly unwinnable. But 'nearly' is not 'certainly.'",
                "narrative_outcome": "Frank called Harper Steger, the sharpest criminal lawyer in the city. 'They're coming for me,' Frank said. Steger listened, asked questions, and began mapping a defense. It would be expensive. It would be brutal. It would drag Frank's name through every newspaper and every courtroom in the state. But it was the only play that allowed him to keep his self-respect. Whatever happened, he would make them fight for it.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 4, "CHARISMA": 2, "STEEL": 6, "ERUDITION": 2},
                "state_deltas": {"cash": -1000, "legal_exposure": 25, "reputation": -10},
                "trait_change": None
            }
        ],
        "next_event_id": "crisis_05_arrest",
        "prerequisites": {}
    },
    {
        "event_id": "crisis_05_arrest",
        "title": "The Arrest",
        "chapter": "crisis",
        "trigger_date": "1871-12-15",
        "trigger_window_days": 7,
        "location": "Cowperwood Residence, Buttonwood Street",
        "scene_illustration": "cowperwood_mansion.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The sheriff's deputies came on a gray December morning, their boots loud on the wooden steps of the small house on Buttonwood Street where Frank had moved his family after the collapse. Frank received them in his study, calm as always, and asked for a moment to speak with his father.\n\nHenry Cowperwood Sr. stood in the corner of the room, his face ashen. The old man had built his entire life on the foundation of his son's success. Now that foundation was rubble, and the weight of the collapse was crushing him. He watched as they led Frank away, and something in him broke that would never fully heal.\n\nThe charge was larceny. The specific allegation: that Frank Algernon Cowperwood had, through the instrument of a check for sixty thousand dollars drawn on city funds, stolen from the treasury of the City of Philadelphia. The penalty upon conviction: up to twelve years in the Eastern Penitentiary.",
        "choices": [
            {
                "letter": "A",
                "text": "Maintain perfect composure. Your dignity is the only asset they cannot seize.",
                "hint": "In the theater of public opinion, demeanor is evidence.",
                "narrative_outcome": "Frank walked out of his house with the same calm he would have shown walking onto the floor of the Exchange. He did not bow his head. He did not hide his face. The newspapers the next day noted his composure, and some readers — those who understood the difference between a criminal and a man caught in the machinery of power — began to wonder whether the prosecution was as clear-cut as the district attorney claimed.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 1, "CHARISMA": 2, "STEEL": 6, "ERUDITION": 1},
                "state_deltas": {"reputation": 5},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Make a statement to the press. The public deserves to hear your side.",
                "hint": "The court of public opinion can influence the court of law.",
                "narrative_outcome": "Before the deputies could stop him, Frank turned to the reporters who had gathered outside. 'I have conducted my business honestly and in good faith,' he said. 'The charge against me is a political weapon wielded by men who fear independence. I will be vindicated.' The statement was bold, perhaps reckless. The district attorney would use it to paint Frank as arrogant and unrepentant. But the public, or a portion of it, heard something else: the voice of a man who refused to be destroyed quietly.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 2, "CHARISMA": 4, "STEEL": 5, "ERUDITION": 1},
                "state_deltas": {"reputation": 3, "legal_exposure": 5},
                "trait_change": None
            }
        ],
        "next_event_id": "crisis_06_bankruptcy",
        "prerequisites": {}
    },
    {
        "event_id": "crisis_06_bankruptcy",
        "title": "The Ruin",
        "chapter": "crisis",
        "trigger_date": "1871-12-30",
        "trigger_window_days": 7,
        "location": "Buttonwood Street House",
        "scene_illustration": "tenth_street_house.png",
        "character_portrait": "lillian_cowperwood.png",
        "narrative": "The sheriff's sale was conducted on a cold December morning. The paintings Frank had collected, the furniture Lillian had chosen, the books and silver and carpets — all of it went under the auctioneer's hammer for pennies on the dollar. The mansion on Girard Avenue was sold to satisfy creditors. The street-railway shares were liquidated. The firm of Cowperwood & Co. ceased to exist.\n\nLillian watched the sale in silence, her face pale and immobile. She had not asked for this life. She had not asked to be the wife of a man who would risk everything — including her security, her reputation, her children's future — on the dream of a financial empire. She had been chosen, and now she was being destroyed, and she bore it with the same quiet patience with which she bore everything.\n\nFrank, released on bail pending trial, sat in the small house on Buttonwood Street and took stock. His fortune was gone. His reputation was shredded. His marriage was a shell. Only two things remained: Aileen's devotion, and his own unbroken will. Whether those would be enough, neither he nor anyone else could say.",
        "choices": [
            {
                "letter": "A",
                "text": "Focus on the trial. Legal vindication is the first step to rebuilding everything else.",
                "hint": "Win in court, and the financial world may eventually forgive.",
                "narrative_outcome": "Frank threw himself into the preparation of his defense. He met with Steger daily. He reviewed every document, every transaction, every legal precedent that might support his case. He ignored the newspapers, the whispering, the former friends who crossed the street to avoid greeting him. The trial was the only thing that mattered now. Everything else — money, reputation, even Aileen — would have to wait.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 3, "CHARISMA": 0, "STEEL": 5, "ERUDITION": 4},
                "state_deltas": {"reputation": -5},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Lean on Aileen. In the wreckage of your public life, she is the one thing that remains real.",
                "hint": "Emotional dependence on Aileen will deepen the bond — and the scandal.",
                "narrative_outcome": "In the dark weeks after the bankruptcy, Frank found himself turning to Aileen not merely for passion but for solace. She visited him at the Buttonwood Street house, braving the neighbors' stares. She wrote him letters when they could not meet. Her defiance — her absolute refusal to be shamed or silenced — became the fuel that kept Frank's spirit burning. Lillian noticed, of course. The marriage, already hollow, grew colder. But Frank, staring at the ruins of his empire, found that he did not care as much as he should.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 1, "CHARISMA": 4, "STEEL": 3, "ERUDITION": 0},
                "state_deltas": {"scandal_counter": 20, "reputation": -8},
                "trait_change": None
            }
        ],
        "next_event_id": "trial_01_arraignment",
        "prerequisites": {}
    },
    # ── Trial Chapter (Jan–Jun 1872) ──
    {
        "event_id": "trial_01_arraignment",
        "title": "The Arraignment",
        "chapter": "trial",
        "trigger_date": "1872-01-15",
        "trigger_window_days": 14,
        "location": "Court of Quarter Sessions, Chestnut Street",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The Court of Quarter Sessions on Chestnut Street was a gray stone building that smelled of old wood, tobacco, and the peculiar mustiness of institutional justice. Frank Cowperwood stood before Judge Payderson — known to the bar as 'Maximum Payderson' for his enthusiasm for harsh sentences — and listened to the charges against him: larceny, embezzlement, and misappropriation of city funds.\n\nHarper Steger, Frank's defense attorney, entered a plea of not guilty and moved for bail. The district attorney, a political appointee who owed his position to the machine, opposed the motion. Judge Payderson, who owed his judgeship to the same machine, set bail at an amount calculated to be nearly impossible to meet.\n\nFrank looked around the courtroom. Butler was not present, but his presence was everywhere — in the judge's cold expression, in the prosecutor's confidence, in the reporters' notebooks poised to record his destruction.",
        "choices": [
            {
                "letter": "A",
                "text": "Accept the situation with quiet dignity. Let Steger do his work.",
                "hint": "In court, silence can be more powerful than speech.",
                "narrative_outcome": "Frank stood silently as the bail was set, his expression betraying nothing. He nodded to Steger, glanced once at the judge, and allowed the bailiffs to lead him away. The reporters noted his composure. Some of them — the more thoughtful — began to wonder whether the prosecution's case was as overwhelming as the district attorney claimed. A man facing ruin who showed no fear was either innocent or something more interesting than guilty.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 1, "CHARISMA": 2, "STEEL": 5, "ERUDITION": 1},
                "state_deltas": {"reputation": 3},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Challenge the bail as punitive. Force the court to justify its bias on the record.",
                "hint": "Aggressive legal tactics may annoy the judge but build the appeal record.",
                "narrative_outcome": "Steger, at Frank's instruction, challenged the bail amount as excessive and politically motivated. Judge Payderson's face reddened. The exchange was heated, and Frank's defiance earned him a night in Moyamensing Prison while bail was arranged. But the exchange was recorded. If the case went to appeal — and it would — the trial record would show judicial bias. Frank had lost the skirmish but planted a flag for the longer war.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 4, "CHARISMA": -2, "STEEL": 4, "ERUDITION": 3},
                "state_deltas": {"reputation": -2, "legal_exposure": 5},
                "trait_change": None
            }
        ],
        "next_event_id": "trial_02_defense",
        "prerequisites": {}
    },
    {
        "event_id": "trial_02_defense",
        "title": "Building the Defense",
        "chapter": "trial",
        "trigger_date": "1872-03-01",
        "trigger_window_days": 14,
        "location": "Steger's Law Office",
        "scene_illustration": "butler_study.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Harper Steger's office was a chaos of law books, depositions, and financial records. The defense strategy was taking shape, and it was bold: Frank Cowperwood had not stolen from the city — he had borrowed against certificates in the normal course of business, with the full knowledge and consent of the City Treasurer. The $60,000 check was not theft but a temporary accommodation, one of hundreds that passed through Cowperwood & Co.'s accounts in the ordinary course of municipal finance.\n\nIt was a strong argument — if the jury could be made to understand the complexities of 19th-century municipal finance. The weakness was George Stener. The City Treasurer, terrified and facing his own prosecution, had agreed to testify against Frank in exchange for leniency. Stener would say whatever the prosecution wanted. The machine had seen to that.",
        "choices": [
            {
                "letter": "A",
                "text": "Build a technical defense. The law is about definitions — define 'theft' narrowly.",
                "hint": "A jury may not understand municipal finance, but an appeals court will.",
                "narrative_outcome": "Steger constructed a defense based on the technical definition of larceny. Frank had not 'taken' the certificates — they had been issued by the City Treasurer in the normal course of business. The question was not whether the transaction was irregular, but whether it met the legal standard for theft. Steger believed it did not. The argument was legally sound but emotionally cold — a defense of the head, not the heart.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 3, "CHARISMA": 0, "STEEL": 2, "ERUDITION": 5},
                "state_deltas": {"reputation": 1},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Build an emotional defense. Make the jury see the human being behind the charges.",
                "hint": "Juries are moved by stories, not statutes.",
                "narrative_outcome": "Steger, at Frank's urging, built the defense around character. He would call witnesses to testify to Frank's honesty, his business integrity, his standing in the community. He would paint the prosecution as a political vendetta orchestrated by a powerful man — Edward Butler — whose personal animus had nothing to do with justice. The strategy was risky: it opened the door to questions about WHY Butler wanted Frank destroyed. The affair with Aileen might enter the record. But the jury would understand the human dimension of the case.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 4, "CHARISMA": 5, "STEEL": 2, "ERUDITION": 1},
                "state_deltas": {"reputation": 3, "scandal_counter": 10},
                "trait_change": None
            }
        ],
        "next_event_id": "trial_03_prosecution",
        "prerequisites": {}
    },
    {
        "event_id": "trial_03_prosecution",
        "title": "The People's Case",
        "chapter": "trial",
        "trigger_date": "1872-05-01",
        "trigger_window_days": 7,
        "location": "Court of Quarter Sessions",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "george_stener.png",
        "narrative": "George Stener took the stand like a man walking to his own execution. His face was gray. His voice trembled. The prosecutor led him through his testimony with the gentleness of a shepherd guiding a lamb: yes, Mr. Cowperwood had managed the city's funds; yes, Mr. Cowperwood had written checks on those funds; no, Mr. Stener had not fully understood what was happening to the money.\n\nIt was a devastating performance — not because Stener was convincing, but because he was pitiable. The jury saw a weak man who had been manipulated by a stronger one. Frank's defense team tried to cross-examine, but Stener was too frightened to contradict himself. He simply repeated what he had been told to say.\n\nThe prosecution's case was thin on legal substance but heavy on political theater. Butler's revenge was being enacted in procedural form, and the form was holding.",
        "choices": [
            {
                "letter": "A",
                "text": "Keep your composure. Any display of anger will be used against you.",
                "hint": "The jury watches the defendant more than the witnesses.",
                "narrative_outcome": "Frank sat motionless as Stener testified, his gray eyes fixed on the witness with an expression of calm disappointment rather than anger. The jury noted it. The reporters noted it. In the gallery, Frank's father wept silently. But Frank himself gave them nothing to use — no outburst, no visible rage, no crack in the facade. The prosecution had Stener. Frank had himself.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 2, "CHARISMA": 3, "STEEL": 7, "ERUDITION": 0},
                "state_deltas": {"reputation": 4},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Cross-examine Stener aggressively. Expose his contradictions and his cowardice.",
                "hint": "Destroying Stener on the stand may win the jury — or alienate them.",
                "narrative_outcome": "Steger, at Frank's instruction, cross-examined Stener with surgical precision. He exposed the Treasurer's ignorance of basic finance. He revealed that Stener had approved dozens of similar transactions without objection. He forced Stener to admit, in open court, that he did not actually understand what he was accusing Frank of doing. The testimony was effective — too effective. The jury saw Stener as a fool, but they also saw Frank as the predator who had exploited that foolishness.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 5, "CHARISMA": -2, "STEEL": 4, "ERUDITION": 2},
                "state_deltas": {"reputation": -3},
                "trait_change": None
            }
        ],
        "next_event_id": "trial_04_verdict",
        "prerequisites": {}
    },
    {
        "event_id": "trial_04_verdict",
        "title": "The Verdict",
        "chapter": "trial",
        "trigger_date": "1872-06-01",
        "trigger_window_days": 7,
        "location": "Court of Quarter Sessions",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The jury deliberated for six hours. When they filed back into the courtroom, their faces gave nothing away. Frank stood. Steger's hand was on his arm. In the gallery, Henry Cowperwood Sr. clutched his hat with white fingers.\n\nThe foreman read the verdict: guilty on all counts.\n\nThe courtroom erupted. Reporters scrambled for the doors. Lillian, who had attended every day of the trial in silent support, lowered her head. Frank's mother sobbed. Henry Sr. did not move — he seemed to have turned to stone in his seat, a man whose entire life had just been rendered meaningless by a single word.\n\nJudge Payderson sentenced Frank Algernon Cowperwood to four years and three months in the Eastern State Penitentiary. The maximum allowable. 'Maximum Payderson' had lived up to his name. Frank's face did not change. He nodded once to Steger, once to his father, and allowed the bailiffs to lead him away.",
        "choices": [
            {
                "letter": "A",
                "text": "Accept the verdict with stoic grace. There will be an appeal.",
                "hint": "Dignity in defeat is the mark of a man who will rise again.",
                "narrative_outcome": "Frank turned to his family before the bailiffs could take him. 'This is not the end,' he said, his voice steady. 'This is an interlude.' He squeezed his father's shoulder, met his mother's eyes, and walked out of the courtroom as though he were leaving a business meeting rather than beginning a prison sentence. The reporters, who had expected rage or tears, wrote about his composure for days afterward.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 1, "CHARISMA": 3, "STEEL": 8, "ERUDITION": 1},
                "state_deltas": {"reputation": 5},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Let the mask slip — just for a moment. Even Frank Cowperwood is human.",
                "hint": "Vulnerability is not weakness. Sometimes it is the beginning of wisdom.",
                "narrative_outcome": "For one moment — one brief, terrible moment — Frank's composure cracked. His jaw tightened. His eyes, those steady gray eyes that had never wavered, filled with something that was not quite tears and not quite rage. Then the mask returned. But everyone in the courtroom had seen it: the flash of a man who understood, fully and finally, what had been done to him. The reporters wrote about that moment too. It made Frank human in a way that all his financial triumphs never had.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 0, "CHARISMA": 5, "STEEL": -2, "ERUDITION": 3},
                "state_deltas": {"reputation": 2},
                "trait_change": None
            }
        ],
        "next_event_id": "trial_05_appeal",
        "prerequisites": {}
    },
    {
        "event_id": "trial_05_appeal",
        "title": "The Supreme Court",
        "chapter": "trial",
        "trigger_date": "1872-06-15",
        "trigger_window_days": 14,
        "location": "Pennsylvania Supreme Court",
        "scene_illustration": "bank_interior.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Harper Steger filed the appeal within a week of the verdict. The Pennsylvania Supreme Court would review the case, and Steger believed they had strong grounds: judicial bias, prosecutorial misconduct, and a jury instruction that had all but directed the verdict. The appeal was Frank's last legal hope.\n\nFor six months, the case sat in the high court's docket while Frank remained in Moyamensing Prison awaiting transfer. The delay was both torture and opportunity — every day gave Steger more time to build the appellate record, and every day reminded Frank of what he had lost.\n\nWhen the decision finally came, it was a knife in the dark: the Supreme Court upheld the conviction by a vote of three to two. One justice. One vote. Frank Cowperwood's fate had been decided by a single man who had probably never executed a trade or managed a balance sheet in his life.",
        "choices": [
            {
                "letter": "A",
                "text": "Accept the decision and prepare for prison. The legal road is closed.",
                "hint": "Some battles are lost. The war continues in other forms.",
                "narrative_outcome": "Frank received the news in his cell at Moyamensing and felt something shift inside him — not despair, but a colder, harder determination. The law had failed him. Society had failed him. From this point forward, he would rely on no institution and no authority. He would rely only on himself. The prison would try to break him. It would fail.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 3, "CHARISMA": 0, "STEEL": 8, "ERUDITION": 2},
                "state_deltas": {"legal_exposure": 5},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Write publicly about the injustice. Use your case to expose the machine.",
                "hint": "A public campaign may not free you, but it shapes how history remembers.",
                "narrative_outcome": "Frank wrote a long letter — published in the Philadelphia Press — detailing the political machinations behind his prosecution. He named no names, but the implications were clear. The letter caused a sensation. Butler was furious. Mollenhauer and Simpson were annoyed. But the public began to see Frank Cowperwood not as a criminal but as a man crushed by the machine for the crime of independence. The letter did not shorten his sentence, but it planted something that would grow long after the prison doors closed behind him.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 4, "CHARISMA": 5, "STEEL": 4, "ERUDITION": 3},
                "state_deltas": {"reputation": 6},
                "trait_change": None
            }
        ],
        "next_event_id": "prison_01_intake",
        "prerequisites": {}
    },
    # ── Prison Chapter (Jul 1872–Mar 1873) ──
    {
        "event_id": "prison_01_intake",
        "title": "Eastern State Penitentiary",
        "chapter": "prison",
        "trigger_date": "1872-07-15",
        "trigger_window_days": 14,
        "location": "Eastern State Penitentiary, Fairmount",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Eastern State Penitentiary rose from the fields of Fairmount like a medieval fortress transported to the 19th century. Its stone walls were thirty feet high. Its cells were designed according to the 'Pennsylvania System' — solitary confinement, absolute silence, absolute isolation. The theory was that solitude would lead the prisoner to penitence. The reality was that it led most men to madness.\n\nThe intake was a ritual of degradation. Frank's clothes were taken. His hair was cut. He was issued a rough wool uniform and assigned a cell — eight feet by twelve, with a single window too high to see through, a cot, a stool, and a Bible. The door closed behind him with a sound unlike anything he had ever heard: the solid, final thud of stone on stone. He was alone. He would be alone for most of the next thirteen months.",
        "choices": [
            {
                "letter": "A",
                "text": "Accept the solitude. Use it — read, think, strengthen your mind.",
                "hint": "A prison cell can be a library if you fill it with ideas.",
                "narrative_outcome": "Frank requested books — history, philosophy, finance, natural science. He read with the same intensity he had once brought to the Exchange floor. The cell became a study. The solitude became a resource. He emerged from prison not broken but educated — sharper, more learned, more dangerous to the men who had tried to destroy him. The lobster had spent its confinement growing a new claw.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 1, "CHARISMA": 0, "STEEL": 5, "ERUDITION": 6},
                "state_deltas": {"reputation": -5},
                "trait_change": "UNBREAKABLE"
            },
            {
                "letter": "B",
                "text": "Work the system from inside. Cultivate the guards, the warden — find leverage.",
                "hint": "Even in prison, relationships are currency.",
                "narrative_outcome": "Frank studied the prison hierarchy with the same analytical eye he had once turned on the Philadelphia political machine. He identified Warden Desmas as a practical man who could be reasoned with. He was polite, cooperative, useful. Within months, he had earned privileges — better food, occasional visits, even permission to keep a small garden in the prison yard. He was still a prisoner, but he was no longer powerless. The machine inside the walls, like the machine outside, could be navigated by a man who understood how it worked.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 5, "CHARISMA": 4, "STEEL": 3, "ERUDITION": 1},
                "state_deltas": {"reputation": -2},
                "trait_change": None
            }
        ],
        "next_event_id": "prison_02_solitary",
        "prerequisites": {}
    },
    {
        "event_id": "prison_02_solitary",
        "title": "The Cell",
        "chapter": "prison",
        "trigger_date": "1872-09-01",
        "trigger_window_days": 14,
        "location": "Eastern State Penitentiary",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Three months of solitary confinement. The silence was absolute — no voices, no footfalls, no human sound except the prisoner's own breathing. The only interruptions were the slot opening in the door for meals and the weekly visit from the prison chaplain, who spoke of sin and redemption in a voice that had long since lost any conviction.\n\nFrank had discovered something about himself in the silence: he did not break. Other men in the cell block talked to themselves, wept, screamed at night. Frank did none of these things. He read. He exercised. He thought about markets — the patterns, the rhythms, the mistakes that had destroyed him. He was already planning his return.\n\nBut the solitude was doing something to him that he could not fully perceive. It was hardening him in ways that would only become visible later — in his relationships, in his capacity for trust, in the faint crust of ice that had begun to form over the part of him that had once been capable of uncalculated feeling.",
        "choices": [
            {
                "letter": "A",
                "text": "Embrace the hardening. The world is a tank, and the strong survive by becoming harder.",
                "hint": "Steel is forged in fire. The prison is your forge.",
                "narrative_outcome": "Frank accepted the transformation. The part of him that had loved Aileen without calculation, that had felt a son's tenderness toward his father, that had once believed in fairness or justice — he let it go. What remained was purer, colder, more effective. He was becoming something beyond human frailty. Whether this was transcendence or damage, he did not trouble himself to decide.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 3, "CHARISMA": -2, "STEEL": 8, "ERUDITION": 2},
                "state_deltas": {"reputation": 0},
                "trait_change": "UNBREAKABLE"
            },
            {
                "letter": "B",
                "text": "Resist the hardening. Hold onto the part of yourself that can still feel.",
                "hint": "Strength without humanity is just another kind of prison.",
                "narrative_outcome": "Frank fought to preserve something softer inside himself. He wrote letters to Aileen that were not merely strategic. He thought of his father, whose health was failing under the weight of disgrace. He allowed himself to grieve — not for his fortune, but for the damage his fall had done to the people who loved him. It was harder than hardening. It always is. But Frank Cowperwood emerged from prison not only unbroken but still recognizably human.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 1, "CHARISMA": 5, "STEEL": 4, "ERUDITION": 3},
                "state_deltas": {"reputation": 2},
                "trait_change": None
            }
        ],
        "next_event_id": "prison_03_aileen_visits",
        "prerequisites": {}
    },
    {
        "event_id": "prison_03_aileen_visits",
        "title": "Aileen's Visit",
        "chapter": "prison",
        "trigger_date": "1872-11-01",
        "trigger_window_days": 14,
        "location": "Eastern State Penitentiary, Visiting Room",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "aileen_butler.png",
        "narrative": "The visiting room at Eastern State was a long gallery divided by iron grating. Prisoners stood on one side, visitors on the other, speaking through the bars in voices that echoed against the stone. It was here, in this cathedral of punishment, that Aileen Butler came to see Frank Cowperwood.\n\nShe wore a dark dress and a veil, but her red-gold hair could not be entirely hidden. Her eyes, when she saw him in his prison uniform, filled with tears that she refused to shed. She pressed her hands against the grating, and Frank placed his against the other side, their fingers almost — but not quite — touching.\n\nIt was the first time they had seen each other since the conviction. It was also the moment when Frank Cowperwood, who had not wept at the verdict, who had not wept at the intake, who had not wept through months of solitary silence — broke down and cried.",
        "choices": [
            {
                "letter": "A",
                "text": "Tell her to wait for you. Whatever happens, you will find your way back to her.",
                "hint": "A promise made in prison is a promise tested by time.",
                "narrative_outcome": "Frank made the promise, and meant it. Aileen, through the bars, made the same promise back. For the remaining months of his confinement, her letters arrived weekly — defiant, passionate, unwavering. She had given up her family, her social standing, her future in Philadelphia society. All she had left was Frank. And Frank, in the darkness of his cell, began to understand that some debts could not be calculated on a balance sheet.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 0, "CHARISMA": 5, "STEEL": 3, "ERUDITION": 0},
                "state_deltas": {"scandal_counter": 10},
                "trait_change": "MAGNET"
            },
            {
                "letter": "B",
                "text": "Tell her to move on. You cannot ask her to sacrifice her life for a convicted felon.",
                "hint": "Love sometimes means letting go — even when it destroys you.",
                "narrative_outcome": "Frank looked at Aileen through the grating and told her, with the calm he had maintained through everything, that she should not wait. She was young. She could rebuild her life without the stain of his conviction. Aileen's eyes flashed. 'You don't decide that for me,' she said, her voice rising. 'I decide.' She did not leave him. She never would. But the moment — the attempt to push her away — became something between them that would not fully heal.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 0, "CHARISMA": -1, "STEEL": 5, "ERUDITION": 2},
                "state_deltas": {"scandal_counter": 5},
                "trait_change": None
            }
        ],
        "next_event_id": "prison_04_lillian_leaves",
        "prerequisites": {}
    },
    {
        "event_id": "prison_04_lillian_leaves",
        "title": "The End of the Marriage",
        "chapter": "prison",
        "trigger_date": "1873-01-01",
        "trigger_window_days": 30,
        "location": "Buttonwood Street House",
        "scene_illustration": "tenth_street_house.png",
        "character_portrait": "lillian_cowperwood.png",
        "narrative": "Lillian Cowperwood had endured everything — the financial collapse, the public humiliation, the whispered scandal of her husband's affair. She had attended the trial every day, her face a mask of dutiful suffering. She had managed the household on nothing, sold the last of her jewelry, and explained to their children why their father was in a place called the Eastern Penitentiary.\n\nBut the newspaper story about Aileen's prison visit broke something that could not be repaired. Lillian had known of the affair, in the way that wives of unfaithful husbands often know — not through evidence but through the thousand small absences and evasions that constitute a marriage in decline. Seeing it in print, with the details laid out for every neighbor and shopkeeper to read, was a different order of wound.\n\nShe came to the prison to tell Frank she was leaving. She did not rage. She did not accuse. She simply stated, in her quiet voice, that she would be taking the children to her family in the country, and that Frank should not contact her. Then she turned and walked out of the visiting room, and Frank understood that he had lost something he would never get back.",
        "choices": [
            {
                "letter": "A",
                "text": "Let her go quietly. You have already caused her enough pain.",
                "hint": "Some endings are beyond repair. Grace in accepting them is all that remains.",
                "narrative_outcome": "Frank watched Lillian walk away and did not call after her. He understood — with the cold clarity that was both his greatest gift and his deepest flaw — that she was right to leave. He had not loved her, not truly. He had used her as he used everything: as a means to an end. The bill had come due. He paid it in silence.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 0, "CHARISMA": -2, "STEEL": 5, "ERUDITION": 3},
                "state_deltas": {"reputation": -5},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Fight for the marriage — or at least for access to your children.",
                "hint": "A father's rights, even a disgraced father's, are worth defending.",
                "narrative_outcome": "Frank instructed Steger to negotiate a separation agreement that preserved his legal rights to see his children. Lillian, exhausted and unwilling to fight, agreed to terms that gave Frank limited visitation upon his release. It was a small victory, almost invisible against the scale of his losses. But Frank, alone in his cell afterward, realized that the children would grow up with a stranger for a father — and that no legal agreement could change that.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 3, "CHARISMA": 1, "STEEL": 4, "ERUDITION": 2},
                "state_deltas": {"reputation": -3},
                "trait_change": None
            }
        ],
        "next_event_id": "prison_05_father_decline",
        "prerequisites": {}
    },
    {
        "event_id": "prison_05_father_decline",
        "title": "The Father's Fall",
        "chapter": "prison",
        "trigger_date": "1873-02-01",
        "trigger_window_days": 14,
        "location": "Third National Bank, Philadelphia",
        "scene_illustration": "bank_interior.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Henry Cowperwood Sr. had worked at the Third National Bank for thirty years. He had risen from clerk to cashier through diligence, honesty, and the quiet pride of a man who believed that hard work would be rewarded. Then his son was convicted of larceny, and Henry Cowperwood Sr. was called into the president's office and informed that his services were no longer required.\n\nThe bank could not employ the father of a convicted felon. It was nothing personal — it was simply business. The president shook Henry's hand, wished him well, and had security escort him to the door.\n\nHenry was sixty-two years old. He had no savings to speak of, no prospects, and a name that had become a liability in every financial institution in Philadelphia. He found work as a clerk in a small insurance office, at a fraction of his former salary. He took to reading the Bible in the evenings. He aged ten years in six months. And Frank, in his cell, received his mother's letters describing his father's decline and understood, with a guilt that cut deeper than any verdict, that his ambition had destroyed not only his own life but the lives of those he loved.",
        "choices": [
            {
                "letter": "A",
                "text": "Write to your father. Tell him you will make this right — somehow.",
                "hint": "A son's promise, even from prison, means more than anyone outside can understand.",
                "narrative_outcome": "Frank wrote a long letter to his father — the most personal words he had ever committed to paper. He took responsibility. He promised to rebuild. He asked his father to hold on, to trust that the son he had raised would find a way back. Henry Cowperwood Sr. read the letter at his small desk in the insurance office and wept. He would not live to see Frank's full redemption, but he lived long enough to know that his son had not forgotten him.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 0, "CHARISMA": 3, "STEEL": 2, "ERUDITION": 2},
                "state_deltas": {"reputation": 1},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Accept that some damage cannot be repaired. Focus on what you can still control.",
                "hint": "Guilt is a luxury the imprisoned cannot afford.",
                "narrative_outcome": "Frank absorbed the news in silence. His father's fate was a consequence, and consequences had to be borne. He filed the guilt away in the same mental compartment where he kept his other losses — the mansion, the fortune, the respect of his peers — and turned his attention to what remained within his power: his legal strategy, his prison survival, his plans for the future. The coldness of this response disturbed even Frank himself. But coldness was what had kept him alive in the tank, and he could not shed it now without shedding everything else.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 2, "CHARISMA": -3, "STEEL": 6, "ERUDITION": 1},
                "state_deltas": {"reputation": -3},
                "trait_change": "AMORALIST"
            }
        ],
        "next_event_id": "prison_06_butler_dies",
        "prerequisites": {}
    },
    {
        "event_id": "prison_06_butler_dies",
        "title": "The Death of Edward Butler",
        "chapter": "prison",
        "trigger_date": "1873-03-01",
        "trigger_window_days": 7,
        "location": "Butler Residence, South Philadelphia",
        "scene_illustration": "butler_study.png",
        "character_portrait": "edward_butler.png",
        "narrative": "Edward Malia Butler died of heart failure on a rainy night in March 1873. His health had been failing since the scandal broke — the humiliation of his daughter's affair, the bitterness of his vengeance, the hollow satisfaction of having destroyed Frank Cowperwood only to find that destruction brought no peace. He died in his bed, surrounded by his family, with Aileen conspicuously absent.\n\nThe death of Butler removed the most powerful obstacle to Frank's pardon. Mollenhauer and Simpson, who had only ever acted out of political calculation rather than personal vendetta, were now open to a quiet resolution. The machine had gotten what it wanted: Frank's ruin and imprisonment. A pardon, after sufficient time served, would cost them nothing.\n\nIn his cell, Frank received the news with a complex mixture of emotions — relief, certainly, but also something stranger. Butler had been his patron, then his enemy, and now was simply gone. The tank had claimed another victim.",
        "choices": [
            {
                "letter": "A",
                "text": "Instruct Steger to begin the pardon process immediately.",
                "hint": "Political obstacles dissolve when the men who created them die.",
                "narrative_outcome": "Steger moved quickly, leveraging the changed political landscape. Within weeks, the pardon application was filed and progressing through the necessary channels. Frank's release was now a matter of when, not if. The machine had lost interest in his destruction. The path out of the penitentiary was opening.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 4, "CHARISMA": 1, "STEEL": 2, "ERUDITION": 1},
                "state_deltas": {"legal_exposure": -20},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Wait. Let Butler's death settle before moving. Rushing looks desperate.",
                "hint": "Patience is a form of power, even in prison.",
                "narrative_outcome": "Frank waited. He understood that a pardon granted too quickly after Butler's death would look like political manipulation. Better to serve a few more months, let the memory of the scandal fade, and emerge into a world that had already begun to forget. The strategy was coldly rational. It was also effective. When the pardon finally came, it was greeted with a collective shrug rather than outrage.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 5, "CHARISMA": 0, "STEEL": 4, "ERUDITION": 2},
                "state_deltas": {"legal_exposure": -15, "reputation": 3},
                "trait_change": None
            }
        ],
        "next_event_id": "rebound_01_release",
        "prerequisites": {}
    },
    # ── Rebound Chapter (Mar 1873–Dec 1876) ──
    {
        "event_id": "rebound_01_release",
        "title": "Free Man",
        "chapter": "rebound",
        "trigger_date": "1873-03-15",
        "trigger_window_days": 14,
        "location": "Eastern State Penitentiary Gates",
        "scene_illustration": "eastern_penitentiary.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "The gates of the Eastern Penitentiary opened on a gray March morning, and Frank Algernon Cowperwood walked out a free man. Thirteen months and thirteen days after he had entered. The pardon had been granted.\n\nHe was thirty-six years old. He had no money, no business, no reputation in the city that had once been his. His marriage was over. His father was broken. His name was a synonym for financial scandal. But he was alive, and he was free, and the same mind that had built an empire from nothing was still intact — sharper, if anything, for the long months of solitary reading and reflection.\n\nThe world outside the walls was still the same tank he had left. The lobster was hungry. And somewhere in the financial currents swirling through the nation's markets, there was an opportunity that no one else could see.",
        "choices": [
            {
                "letter": "A",
                "text": "Rebuild quietly. Start small, stay invisible, let the scandal fade.",
                "hint": "A slow rebuild on a solid foundation outlasts a flashy comeback.",
                "narrative_outcome": "Frank took a room in a boarding house and began the slow work of reconstruction. He did small trades for old contacts who still trusted him. He accepted terms that would have insulted him a year earlier. He stayed out of the newspapers. Gradually, almost imperceptibly, the stain of the conviction began to fade. Philadelphia has a short memory for scandal when the man at the center of it keeps his head down and his trades profitable.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 2, "CHARISMA": 1, "STEEL": 3, "ERUDITION": 3},
                "state_deltas": {"cash": 200, "reputation": 3},
                "trait_change": "PRUDENT"
            },
            {
                "letter": "B",
                "text": "Make a visible return. Let the financial world know Frank Cowperwood is back.",
                "hint": "Boldness after disgrace signals that you are not ashamed — and not afraid.",
                "narrative_outcome": "Frank walked onto the floor of the Philadelphia Stock Exchange within a week of his release. The room went quiet. Men who had once been his peers stared at the convicted felon in their midst. Frank met their eyes, nodded, and began to trade. The audacity was breathtaking. Some were offended. Others — the ones who understood that in the market, past disgrace was irrelevant if present trades were profitable — were impressed. Frank was back. Everyone knew it.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 4, "CHARISMA": 5, "STEEL": 6, "ERUDITION": 0},
                "state_deltas": {"cash": 300, "reputation": -2},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rebound_02_rebuilding",
        "prerequisites": {}
    },
    {
        "event_id": "rebound_02_rebuilding",
        "title": "Starting from Nothing",
        "chapter": "rebound",
        "trigger_date": "1873-06-01",
        "trigger_window_days": 30,
        "location": "Small Office, Third Street",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "Summer 1873. Frank operated from a single rented desk in a back office on Third Street, a humbling echo of the firm he had once commanded. His capital consisted of a few hundred dollars scraped together from old associates who still believed in him — or who were willing to bet on his talent even if they no longer trusted his character.\n\nBut the market was changing. The postwar boom was running out of momentum. Railroad construction had overshot demand. Jay Cooke's Northern Pacific bond issue — the great financial operation of the age — was struggling to find buyers. Frank, studying the same data that everyone else on the Street was seeing, noticed something they did not: the numbers did not add up. Cooke was overextended. The bonds were overpriced. The entire structure was balanced on a knife's edge.\n\nThe Panic of 1873 was coming. And Frank Cowperwood was one of the few men in Philadelphia positioned to profit from it.",
        "choices": [
            {
                "letter": "A",
                "text": "Begin accumulating cash. When the panic comes, cash will be king.",
                "hint": "Liquidity is the weapon of the prepared. Buy when others are forced to sell.",
                "narrative_outcome": "Frank liquidated what small positions he had and held cash. When the Panic of 1873 struck — when Jay Cooke & Co. collapsed, when the Exchange suspended trading, when the nation's credit system imploded — Frank was ready. He bought assets for pennies on the dollar while others sold in desperation. The strategy that had failed in 1871, when he was overleveraged and exposed, now succeeded because he had learned the most important lesson of his life: in a panic, the survivor is king.",
                "attribute_deltas": {"ACUMEN": 5, "CUNNING": 3, "CHARISMA": 0, "STEEL": 5, "ERUDITION": 3},
                "state_deltas": {"cash": 1000, "reputation": 3},
                "trait_change": "TEMPERATE"
            },
            {
                "letter": "B",
                "text": "Begin shorting railroad stocks. If the market crashes, you profit from the fall.",
                "hint": "Short selling in 1873 is the trade of a lifetime — if you have the nerve.",
                "narrative_outcome": "Frank took his few hundred dollars and began building short positions in the most vulnerable railroad stocks. It was an audacious bet — short selling was viewed as unpatriotic, even immoral, by the conservative financial establishment. But Frank had been called worse. When the panic hit and the market collapsed, his shorts generated profits of nearly half a million dollars. In three months, he had gone from penniless ex-convict to one of the wealthiest men on the Street.",
                "attribute_deltas": {"ACUMEN": 4, "CUNNING": 5, "CHARISMA": -2, "STEEL": 6, "ERUDITION": 2},
                "state_deltas": {"cash": 5000, "reputation": -5},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rebound_03_panic_1873",
        "prerequisites": {}
    },
    {
        "event_id": "rebound_03_panic_1873",
        "title": "The Panic of 1873",
        "chapter": "rebound",
        "trigger_date": "1873-09-18",
        "trigger_window_days": 7,
        "location": "Third Street Exchange",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "September 18, 1873. Jay Cooke & Co. closed its doors. The great banking house — the very institution that had financed the Union war effort — was bankrupt. The news hit the Exchange like an artillery shell. Within hours, the market was in freefall. The New York Stock Exchange suspended trading for ten days — the first time in American history. Banks failed by the dozen. Railroads defaulted. The nation's credit system simply ceased to function.\n\nAnd Frank Cowperwood, the convicted felon who had been released from prison six months earlier with nothing but the clothes on his back, was perfectly positioned. Whether through cash reserves or short positions — the result of choices made in the months before — he was one of the few men on Third Street who profited from the catastrophe.\n\nThe panic that destroyed a generation of financiers made Frank Cowperwood's second fortune. The irony was not lost on him. The lobster, released from its cage, had found the tank in chaos — and chaos was opportunity for those who knew how to swim.",
        "choices": [
            {
                "letter": "A",
                "text": "Take your profits and rebuild conservatively. You've learned the price of overreach.",
                "hint": "A second fortune should be protected more carefully than the first.",
                "narrative_outcome": "Frank banked his profits and began constructing a new financial operation — smaller than his first empire, but built on a foundation of cash rather than leverage. He would never again allow himself to be as vulnerable as he had been in 1871. The lesson of the Chicago Fire had been learned, and learned permanently. Slow, steady, solvent — the new Frank Cowperwood would be harder to destroy.",
                "attribute_deltas": {"ACUMEN": 5, "CUNNING": 2, "CHARISMA": 2, "STEEL": 3, "ERUDITION": 5},
                "state_deltas": {"cash": 3000, "reputation": 5, "leverage_gauge": -40},
                "trait_change": "PRUDENT"
            },
            {
                "letter": "B",
                "text": "Press your advantage. The panic has created opportunities that will not come again.",
                "hint": "Fortune favors the bold — especially when the competition is bankrupt.",
                "narrative_outcome": "Frank used his panic profits to acquire assets at fire-sale prices — railroad shares, real estate, entire companies that had been wiped out by the crash. By the time the economy stabilized, he controlled a portfolio worth over half a million dollars. He was not merely back — he was bigger than before. But the leverage gauge had begun to tick upward again. The old patterns were reasserting themselves. Whether Frank had truly learned the lesson of his fall remained to be seen.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 4, "CHARISMA": 3, "STEEL": 5, "ERUDITION": 1},
                "state_deltas": {"cash": 5000, "reputation": -2, "leverage_gauge": 20},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rebound_04_new_life",
        "prerequisites": {}
    },
    {
        "event_id": "rebound_04_new_life",
        "title": "A New Beginning",
        "chapter": "rebound",
        "trigger_date": "1874-06-01",
        "trigger_window_days": 30,
        "location": "Philadelphia Courthouse",
        "scene_illustration": "cowperwood_mansion.png",
        "character_portrait": "aileen_butler.png",
        "narrative": "The divorce from Lillian was finalized in a brief, undramatic proceeding. Frank did not attend. Shortly afterward, in a private ceremony with no family present, Frank Cowperwood married Aileen Butler. The woman who had waited for him through scandal, trial, and imprisonment was finally, legally, his.\n\nIt was not a triumphant wedding. Aileen's family had disowned her. Frank's reputation, while recovering in financial circles, remained toxic in Philadelphia society. They were two people who had burned their bridges and now stood together on the far shore, looking at the smoke.\n\nBut Aileen was radiant. Frank, watching her walk toward him in a simple ivory dress — so different from the grand ceremony that had united him with Lillian fifteen years earlier — felt something that his calculating mind could not quite categorize. It might have been happiness. It might have been hope. Whatever it was, it was real, and it was the first uncalculated thing he had allowed himself to feel in years.",
        "choices": [
            {
                "letter": "A",
                "text": "Commit fully to Aileen. She has earned your loyalty a hundred times over.",
                "hint": "A partnership forged in fire is stronger than one built on calculation.",
                "narrative_outcome": "Frank made a vow to himself — quieter than the public vows at the altar, but more binding — that he would be worthy of Aileen's devotion. Whatever else he was, whatever cold calculations and moral shortcuts his career required, he would not betray the one person who had never betrayed him. It was a limited redemption, but it was real. Aileen, who had never asked for more than Frank could give, finally had all of him.",
                "attribute_deltas": {"ACUMEN": 0, "CUNNING": 0, "CHARISMA": 5, "STEEL": 2, "ERUDITION": 2},
                "state_deltas": {"reputation": 3},
                "trait_change": None
            },
            {
                "letter": "B",
                "text": "Keep some distance. Complete vulnerability is a luxury no financier can afford.",
                "hint": "Even love has its limits — and Frank has learned that everything can be lost.",
                "narrative_outcome": "Frank gave Aileen as much of himself as he was capable of giving, but the core remained guarded. The prison had taught him that anything could be taken — wealth, freedom, reputation, even love. The part of himself that he held back was not a rejection of Aileen but a defense against a world that had already demonstrated its capacity for destruction. Aileen sensed the distance and accepted it, as she had accepted everything else. But something between them remained incomplete — a door not quite closed, not quite open.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 2, "CHARISMA": -1, "STEEL": 5, "ERUDITION": 1},
                "state_deltas": {"reputation": 0},
                "trait_change": None
            }
        ],
        "next_event_id": "rebound_05_chicago_calling",
        "prerequisites": {}
    },
    {
        "event_id": "rebound_05_chicago_calling",
        "title": "Westward",
        "chapter": "rebound",
        "trigger_date": "1875-06-01",
        "trigger_window_days": 60,
        "location": "Cowperwood Residence, Philadelphia",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "By 1875, Frank Cowperwood had rebuilt his fortune. His new firm was profitable, his investments were sound, and his reputation, while permanently scarred, no longer prevented him from operating in the city's financial markets. He could have stayed in Philadelphia — prospered, even — for the rest of his career.\n\nBut Philadelphia was a city that remembered. Every door that opened to him did so with hesitation. Every deal required extra justification. The stain of the conviction, while faded, would never fully disappear. And beyond the Alleghenies, a different city was rising — Chicago, raw and chaotic and hungry, a place where no one cared who your father was or what scandal had followed you out of the East.\n\nFrank stood at his office window, looking down at the familiar streets of Third Street, and understood that the next chapter of his life would not be written here.",
        "choices": [
            {
                "letter": "A",
                "text": "Stay in Philadelphia. Rebuild fully — prove that you cannot be driven out.",
                "hint": "There is dignity in refusing to be exiled from your own city.",
                "narrative_outcome": "Frank made the decision to stay. Philadelphia was his city — the scene of his triumphs and his destruction — and he would not be driven from it. He rebuilt his firm, expanded his operations, and slowly, painstakingly, reconstructed his reputation. It was the harder path. But Frank Cowperwood had never chosen the easy path in his life. He would not start now.",
                "attribute_deltas": {"ACUMEN": 2, "CUNNING": 2, "CHARISMA": 3, "STEEL": 6, "ERUDITION": 2},
                "state_deltas": {"reputation": 5},
                "trait_change": "UNBREAKABLE"
            },
            {
                "letter": "B",
                "text": "Go to Chicago. The West is the future, and the future does not care about your past.",
                "hint": "A new city means a clean slate — and unlimited opportunity.",
                "narrative_outcome": "Frank packed his remaining assets, took Aileen's hand, and boarded a train for Chicago. The city that rose from the ashes of the 1871 fire was rebuilding with a ferocity that matched his own. In Chicago, no one asked about the Philadelphia scandal. They asked only what you could do, what you could build, what you were willing to risk. Frank Cowperwood, at thirty-eight, began his third act — and it would be the greatest of them all.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 3, "CHARISMA": 4, "STEEL": 5, "ERUDITION": 2},
                "state_deltas": {"reputation": 0, "chapter_phase": "chicago"},
                "trait_change": "GAMBLER"
            }
        ],
        "next_event_id": "rebound_06_finale",
        "prerequisites": {}
    },
    {
        "event_id": "rebound_06_finale",
        "title": "The End of the Beginning",
        "chapter": "rebound",
        "trigger_date": "1876-12-01",
        "trigger_window_days": 30,
        "location": "Train Platform, Philadelphia",
        "scene_illustration": "exchange_floor.png",
        "character_portrait": "frank_cowperwood.png",
        "narrative": "December 1876. Frank Algernon Cowperwood stands on the platform of the Pennsylvania Railroad station as the westbound train builds steam. Behind him: Philadelphia, the city of his birth, his rise, his destruction, and his rebirth. Ahead: Chicago, the future, the unknown, the next chapter.\n\nHe is thirty-nine years old. He has been a clerk, a broker, a financier, a millionaire, a convict, a pauper, a millionaire again. He has loved two women — one with calculation, one with passion — and been faithful to neither in the conventional sense. He has learned that the world is a tank, that the strong devour the weak, that justice is a word the powerful use to justify their power. He has also learned — in the darkness of a prison cell, in the light of Aileen's devotion, in the quiet dignity of his father's suffering — that strength is not the only measure of a life.\n\nThe train whistle sounds. Aileen squeezes his hand. Frank Cowperwood — the financier, the amoralist, the survivor — steps forward into the next life.\n\nThis is not the end of his story. It is only the end of the beginning.",
        "choices": [
            {
                "letter": "A",
                "text": "Look forward. The past is a closed ledger.",
                "hint": "Everything that came before was preparation.",
                "narrative_outcome": "Frank did not look back as the train pulled away from the platform. Philadelphia — its triumphs and its humiliations, its exchanges and its courtrooms, its mansions and its prison cells — receded into the gray winter distance. Whatever came next, it would be built on the foundation of everything he had learned. The financier was ready. The city was waiting. The world was large, and Frank Cowperwood intended to take his share of it.",
                "attribute_deltas": {"ACUMEN": 3, "CUNNING": 2, "CHARISMA": 2, "STEEL": 5, "ERUDITION": 3},
                "state_deltas": {"reputation": 5},
                "trait_change": "UNBREAKABLE"
            },
            {
                "letter": "B",
                "text": "Take one last look at Philadelphia. This city made you — and unmade you.",
                "hint": "Honoring where you came from is not weakness. It is completion.",
                "narrative_outcome": "Frank stood at the window of the train car and watched Philadelphia until the last spire disappeared below the horizon. He thought of his father, counting coins in the bank. He thought of the lobster and the squid. He thought of the soap auction, fifty years ago — a boy with thirty-two dollars and a vision. He had lost everything, more than once. He had hurt people he loved. He had done things that could not be justified. But he had also built, and endured, and risen again. Whatever judgment history would pass on Frank Algernon Cowperwood, no one could say he had not lived.",
                "attribute_deltas": {"ACUMEN": 1, "CUNNING": 1, "CHARISMA": 4, "STEEL": 4, "ERUDITION": 5},
                "state_deltas": {"reputation": 3},
                "trait_change": None
            }
        ],
        "next_event_id": "",
        "prerequisites": {}
    },
]

def append_events():
    if not os.path.exists(LIBRARY_PATH):
        print(f"Library not found at {LIBRARY_PATH}")
        sys.exit(1)

    with open(LIBRARY_PATH) as f:
        library = json.load(f)

    existing_ids = {e["event_id"] for e in library["events"]}
    new_events = [e for e in EVENTS if e["event_id"] not in existing_ids]

    if not new_events:
        print("No new events to add.")
        return

    library["events"].extend(new_events)
    library["event_library_version"] = f"1.{len(library['events'])}"

    with open(LIBRARY_PATH, "w") as f:
        json.dump(library, f, indent=2)

    print(f"Added {len(new_events)} events. Library now has {len(library['events'])} events.")
    for e in new_events:
        print(f"  + {e['event_id']}: {e['title']}")


if __name__ == "__main__":
    append_events()
