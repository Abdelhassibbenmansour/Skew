/**
 * Fictional detail content for the mock home articles, keyed by article id.
 * Used until Supabase is wired up. No real people, outlets, or quotes.
 */

export type MockArticleDetailContent = {
  rawText: string;
  summary: string;
  sentimentScore: number;
  framingNotes: string;
  loadedTerms: string[];
  analyzedAt: string;
  hasEmbedding: boolean;
};

export const MOCK_DISCLAIMER =
  "Framing percentages and labels are AI-estimated from the article text only. They are not an objective measure of truth or of the publisher's overall stance.";

export const MOCK_MODEL = "gpt-4.1-mini";

function paragraphs(...items: string[]): string {
  return items.join("\n\n");
}

function lines(...items: string[]): string {
  return items.join("\n");
}

export const mockArticleDetails: Record<string, MockArticleDetailContent> = {
  "mock-01": {
    rawText: paragraphs(
      "The city council of a mid-sized coastal city voted on Tuesday to approve a revised flood defense plan, ending months of debate over how to protect low-lying neighborhoods from rising seas and increasingly frequent storm surges.",
      "The plan, which passed by a narrow margin, combines a raised sea wall along the harbor with new drainage channels and a buyout program for homeowners in the most exposed streets. Supporters said the package balanced engineering protection with long-term planning, while critics argued it leaves some districts underprotected.",
      "The revised version cuts the original budget by roughly a fifth, largely by phasing construction over twelve years instead of eight. Council members who backed the change said the slower timeline makes the project affordable without new property taxes.",
      "Opponents warned that stretching the schedule could expose residents to several more storm seasons without full protection. A coalition of neighborhood groups said it would continue to push for the faster timeline at upcoming budget hearings.",
      "City engineers will now begin detailed design work on the first phase, focused on the harbor wall. Public consultations on the buyout program are expected to start later this year.",
    ),
    summary: lines(
      "The council narrowly approved a revised flood defense plan after months of debate.",
      "The plan combines a raised harbor wall, new drainage channels, and a voluntary buyout program.",
      "The budget was reduced by phasing construction over twelve years instead of eight.",
      "Neighborhood groups say the slower timeline leaves residents exposed for longer.",
    ),
    sentimentScore: -0.05,
    framingNotes:
      "The article gives more space to fiscal arguments for the slower timeline, describing the cuts as making the project \"affordable\". Opponents' safety concerns are reported but placed later in the piece.",
    loadedTerms: ["underprotected", "affordable", "exposed"],
    analyzedAt: "2026-06-01T10:05:00Z",
    hasEmbedding: true,
  },
  "mock-02": {
    rawText: paragraphs(
      "A team of nutrition researchers has published a review arguing that grapes deserve a place among so-called superfoods, citing a growing body of studies on their antioxidant content and potential benefits for heart and brain health.",
      "The review pooled findings from dozens of earlier studies, most of them small or conducted in laboratory settings. The authors said the evidence points toward modest benefits for blood pressure and inflammation markers when grapes are eaten regularly as part of a balanced diet.",
      "Independent nutritionists welcomed the attention on whole fruit but cautioned against overstating the results. Several noted that many of the underlying studies used concentrated extracts rather than fresh fruit, making it difficult to translate the findings into everyday eating advice.",
      "The review also acknowledged funding from an agricultural industry group, though the authors stated the funders had no role in the analysis or conclusions.",
      "Researchers called for larger, longer-term trials in people to confirm whether the effects seen in smaller studies hold up.",
    ),
    summary: lines(
      "A research review argues grapes offer modest heart and brain health benefits.",
      "Most underlying studies were small or used concentrated extracts rather than fresh fruit.",
      "Independent nutritionists cautioned against overstating the findings.",
      "The review disclosed industry funding and called for larger human trials.",
    ),
    sentimentScore: 0.42,
    framingNotes:
      "The headline framing (\"superfood\") is more enthusiastic than the body, which includes substantial caveats from independent experts and discloses industry funding.",
    loadedTerms: ["superfood"],
    analyzedAt: "2026-06-01T08:40:00Z",
    hasEmbedding: true,
  },
  "mock-03": {
    rawText: paragraphs(
      "Physicists at a major international research laboratory have reported a statistically significant hint of a particle that does not fit within the Standard Model, the framework that has described fundamental particles and forces for decades.",
      "The signal emerged from several years of collision data and reached a significance level that researchers described as strong but not yet conclusive. The team stressed that the result must be confirmed by an independent experiment before it can be considered a discovery.",
      "If confirmed, the finding could point toward new physics that helps explain open questions such as the nature of dark matter. Theorists have already begun proposing models that might account for the anomaly.",
      "Other physicists urged caution, recalling previous anomalies that disappeared once more data was collected. The laboratory plans to resume data-taking with upgraded detectors next year, which should allow a definitive test.",
      "The results have been submitted to a peer-reviewed journal and presented at a scientific conference this week.",
    ),
    summary: lines(
      "Physicists reported a strong but inconclusive hint of a particle beyond the Standard Model.",
      "The team says independent confirmation is needed before claiming a discovery.",
      "Some physicists recall past anomalies that faded with more data.",
      "Upgraded detectors next year should allow a definitive test.",
    ),
    sentimentScore: 0.35,
    framingNotes:
      "Balanced science reporting: the potential significance is presented alongside clear statements of uncertainty and skeptical voices. No political framing is evident.",
    loadedTerms: [],
    analyzedAt: "2026-06-01T08:15:00Z",
    hasEmbedding: true,
  },
  "mock-04": {
    rawText: paragraphs(
      "A prominent regional opposition figure has been released after nearly three years in detention, according to family members and a legal representative who confirmed the release on Sunday evening.",
      "The detainee had been held on charges that supporters described as politically motivated and that authorities said related to public order offenses. No formal trial verdict had been issued during the period of detention.",
      "Human rights organizations welcomed the release but said dozens of other detainees remain in custody under similar charges. Several groups called for an independent review of all pending cases.",
      "Government officials did not comment publicly on the reasons for the release. A statement from the interior ministry said only that the decision followed standard legal procedures.",
      "Supporters gathered outside the family home as news of the release spread, and the former detainee is expected to make a public statement in the coming days.",
    ),
    summary: lines(
      "A regional opposition figure was released after nearly three years in detention.",
      "Supporters called the charges politically motivated; authorities cited public order offenses.",
      "Rights groups say many similar detainees remain in custody.",
      "Officials said the release followed standard legal procedures.",
    ),
    sentimentScore: -0.3,
    framingNotes:
      "Supporters' and rights groups' perspectives receive more space and appear first; the government position is limited to a brief ministry statement, partly because officials declined to comment.",
    loadedTerms: ["politically motivated", "detainee"],
    analyzedAt: "2026-05-31T22:50:00Z",
    hasEmbedding: true,
  },
  "mock-05": {
    rawText: paragraphs(
      "The international security council has scheduled an emergency meeting for Monday after a sharp escalation of tensions along a contested border, diplomats said on Saturday.",
      "The request for the meeting came from several member states following reports of troop movements and artillery exchanges in the region over the past 48 hours. Both sides have accused each other of initiating the latest clashes.",
      "Diplomats said the session would focus on de-escalation and humanitarian access for civilians in affected towns. Aid agencies have reported growing numbers of displaced families.",
      "Some member states are expected to push for a statement calling for an immediate ceasefire, while others favor language that emphasizes the right to self-defense. Agreement on a joint statement is uncertain.",
      "Regional mediators have offered to host direct talks, but neither party has publicly accepted the offer.",
    ),
    summary: lines(
      "An emergency security council meeting was scheduled after border clashes escalated.",
      "Both sides accuse each other of starting the latest fighting.",
      "The session will focus on de-escalation and humanitarian access.",
      "Members are divided over ceasefire versus self-defense language.",
    ),
    sentimentScore: -0.45,
    framingNotes:
      "Both sides' accusations are reported, but self-defense language is presented in more detail than ceasefire calls, giving a slight tilt toward security-focused framing.",
    loadedTerms: ["escalation", "self-defense"],
    analyzedAt: "2026-05-31T20:10:00Z",
    hasEmbedding: true,
  },
  "mock-06": {
    rawText: paragraphs(
      "Oil prices edged lower on Friday as a group of major producers weighed a possible increase in output at a time when global demand appears to be softening.",
      "Benchmark crude fell a little over one percent during the trading session. Analysts said markets were reacting to reports that several producers favored raising production quotas at their next meeting.",
      "Weak manufacturing data from several large economies has added to concerns that fuel demand could slow in the second half of the year. Inventories in some regions have also risen above seasonal averages.",
      "Some producers argue that higher output would stabilize prices and help consumers, while others prefer to hold production steady to protect revenues.",
      "The producer group is expected to announce its decision at the end of next week.",
    ),
    summary: lines(
      "Oil prices fell slightly as producers considered raising output.",
      "Weak manufacturing data has raised concerns about softer fuel demand.",
      "Producers are split between raising output and holding steady.",
      "A decision is expected at the end of next week.",
    ),
    sentimentScore: -0.1,
    framingNotes:
      "Straightforward market reporting that presents both producer positions with similar weight and relies on data rather than opinion.",
    loadedTerms: ["softening"],
    analyzedAt: "2026-05-31T16:40:00Z",
    hasEmbedding: true,
  },
  "mock-07": {
    rawText: paragraphs(
      "A private rocket company completed a test flight of its newest launch vehicle on Friday, a milestone the company says brings it closer to its long-term deep space ambitions.",
      "The rocket lifted off shortly after dawn and reached its planned altitude before the upper stage separated as intended. The booster attempted a controlled return but was lost shortly before landing.",
      "The company described the flight as a success, noting that the main test objectives were achieved. Independent space analysts said the result was encouraging but highlighted the remaining challenges in reusability.",
      "Environmental groups have raised concerns about the frequency of launches from the site and their impact on nearby wildlife habitats. Regulators are currently reviewing an application for additional launches this year.",
      "The company said it hopes to conduct its next test flight within three months.",
    ),
    summary: lines(
      "A private company completed a test flight of its newest rocket.",
      "The upper stage separated as planned, but the booster was lost before landing.",
      "Analysts called the result encouraging with reusability challenges remaining.",
      "Environmental groups have raised concerns about launch frequency.",
      "The next test flight is targeted within three months.",
    ),
    sentimentScore: 0.3,
    framingNotes:
      "The company's \"success\" framing leads the piece, with analysts' caveats and environmental concerns included later. Mixed signals produce a low-confidence framing estimate.",
    loadedTerms: ["milestone", "success"],
    analyzedAt: "2026-05-31T13:50:00Z",
    hasEmbedding: true,
  },
  "mock-08": {
    rawText: paragraphs(
      "A major consumer technology maker unveiled a set of AI-powered features on Thursday that will roll out across its phones, tablets, and laptops later this year.",
      "The features include on-device text summarization, improved photo editing tools, and a redesigned voice assistant. The company said most processing will happen on the device itself, which it argues improves privacy.",
      "Industry analysts said the announcement positions the company to compete more directly with rivals that have already introduced similar tools. Some noted that several features will only be available on the newest models.",
      "Privacy advocates welcomed the emphasis on on-device processing but asked for more detail on which requests would still be sent to cloud servers.",
      "The features will be available in a public beta in the coming weeks, with a full release expected in the autumn.",
    ),
    summary: lines(
      "A tech maker announced AI features for its phones, tablets, and laptops.",
      "Most processing will happen on-device, which the company says improves privacy.",
      "Some features will only work on the newest models.",
      "Privacy advocates asked for more detail on cloud processing.",
    ),
    sentimentScore: 0.38,
    framingNotes:
      "Largely descriptive product coverage. The company's privacy claims are noted along with a request for more detail from advocates.",
    loadedTerms: ["redesigned"],
    analyzedAt: "2026-05-31T11:30:00Z",
    hasEmbedding: true,
  },
  "mock-09": {
    rawText: paragraphs(
      "This year is on track to rank among the three hottest on record, according to a regional climate monitoring service that published its mid-year assessment on Thursday.",
      "The service said average global surface temperatures for the first five months were well above the long-term baseline, driven by persistent heat across several continents and unusually warm ocean surfaces.",
      "Scientists linked the readings to long-term warming trends combined with natural climate variability. They noted that several regions experienced record-breaking heatwaves in the spring.",
      "The assessment also highlighted uncertainty in the second half of the year, as shifting ocean patterns could either amplify or moderate temperatures.",
      "The service will publish its full annual report early next year.",
    ),
    summary: lines(
      "A climate service says this year is on track to be among the three hottest on record.",
      "Global temperatures in the first five months were well above the baseline.",
      "Scientists cite long-term warming combined with natural variability.",
      "Ocean patterns create uncertainty for the rest of the year.",
    ),
    sentimentScore: -0.4,
    framingNotes:
      "The article relies on data from a single monitoring service. Evidence of political framing is weak, so the framing label is unclear and confidence is low.",
    loadedTerms: ["record-breaking"],
    analyzedAt: "2026-05-30T22:00:00Z",
    hasEmbedding: false,
  },
  "mock-10": {
    rawText: paragraphs(
      "The central bank held its benchmark interest rate steady on Wednesday and signaled caution about the outlook for inflation and economic growth.",
      "In a statement, policymakers said inflation has eased from its peak but remains above target, while recent data point to a gradual slowdown in hiring and business investment.",
      "Most economists had expected the decision. Several said the bank's language suggests it is in no hurry to cut rates, though markets continue to price in a reduction later in the year.",
      "Business groups urged the bank to begin lowering rates to support investment, while consumer advocates emphasized the need to keep inflation in check.",
      "The bank's next policy meeting is scheduled for six weeks from now.",
    ),
    summary: lines(
      "The central bank held rates steady and signaled caution.",
      "Inflation has eased but remains above target; hiring is slowing.",
      "Economists see no rush to cut rates, though markets expect a cut later this year.",
      "Business groups and consumer advocates pushed in opposite directions.",
    ),
    sentimentScore: -0.12,
    framingNotes:
      "Balanced economic reporting that includes both business and consumer perspectives. Slight emphasis on inflation risk.",
    loadedTerms: ["no hurry"],
    analyzedAt: "2026-05-30T18:20:00Z",
    hasEmbedding: true,
  },
  "mock-11": {
    rawText: paragraphs(
      "The home side won the continental final on Saturday after a dramatic second-half comeback, overturning a two-goal deficit in front of a sold-out stadium.",
      "The visitors dominated the first half and led comfortably at the break. The home team's manager made two substitutions shortly after halftime, and the changes quickly shifted momentum.",
      "The equalizer came in the 78th minute, and the winning goal followed in stoppage time from a set piece. Fans celebrated long after the final whistle.",
      "The visiting manager praised his side's first-half display but said lapses in concentration proved costly. Several players were visibly emotional at the end of the match.",
      "The victory secures the home team a place in next season's intercontinental competition.",
    ),
    summary: lines(
      "The home side won the final after overturning a two-goal deficit.",
      "Second-half substitutions shifted momentum.",
      "The winning goal came in stoppage time from a set piece.",
      "The win secures a place in next season's intercontinental competition.",
    ),
    sentimentScore: 0.7,
    framingNotes:
      "Sports reporting with celebratory tone toward the home side. The right-leaning estimate reflects language patterns rather than political content, which is why confidence is low.",
    loadedTerms: ["dramatic", "dominated", "costly"],
    analyzedAt: "2026-05-30T15:50:00Z",
    hasEmbedding: true,
  },
  "mock-12": {
    rawText: paragraphs(
      "Thousands of residents were ordered to evacuate across several western provinces on Friday as wildfires spread rapidly in hot, dry, and windy conditions.",
      "Officials said more than a dozen fires were burning out of control, with several threatening small towns and major highways. Emergency shelters have opened in nearby cities.",
      "Firefighting crews from neighboring regions have been deployed, and water bombers are operating where visibility allows. Officials warned that changing winds could quickly shift the fires' direction.",
      "Some local leaders questioned whether forest management budgets had kept pace with the growing fire risk. Provincial officials said funding has increased in recent years and that conditions this season are exceptional.",
      "Weather forecasters expect little rain over the next week, and residents in nearby areas have been told to prepare for possible evacuation.",
    ),
    summary: lines(
      "Wildfires forced thousands to evacuate across several western provinces.",
      "More than a dozen fires are burning out of control.",
      "Crews from neighboring regions have been deployed.",
      "Local leaders questioned forest management funding; officials cite exceptional conditions.",
    ),
    sentimentScore: -0.65,
    framingNotes:
      "Primarily emergency reporting. Provincial officials' defense of funding levels is given the final word in the policy dispute, tilting slightly toward the government position.",
    loadedTerms: ["out of control", "exceptional"],
    analyzedAt: "2026-05-30T09:45:00Z",
    hasEmbedding: true,
  },
};
