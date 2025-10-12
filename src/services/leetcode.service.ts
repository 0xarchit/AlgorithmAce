const LEETCODE_API_ENDPOINT = "https://leetcode.com/graphql";
const CACHE_DURATION = 60 * 60 * 1000;

export interface ProblemOfTheDay {
  date: string;
  link: string;
  question: {
    questionId: string;
    questionFrontendId: string;
    title: string;
    titleSlug: string;
    difficulty: "Easy" | "Medium" | "Hard";
    acRate: number;
    topicTags: { name: string; slug: string }[];
  };
}

export interface ContestData {
  contestRating: number;
  contestGlobalRanking: number;
  contestAttend: number;
  contestTopPercentage: number;
}

export interface UserStats {
  username: string;
  realName: string;
  avatar: string;
  ranking: number;
  reputation: number;
  submitStats: {
    acSubmissionNum: {
      difficulty: string;
      count: number;
      submissions: number;
    }[];
  };
  streak: number;
  activeDays: number;
  contributions: ContributionDay[];
  contestData: ContestData | null;
}

export interface Problem {
  questionId: string;
  questionFrontendId: string;
  title: string;
  titleSlug: string;
  difficulty: "Easy" | "Medium" | "Hard";
  acRate: number;
  topicTags: { name: string; slug: string }[];
  status: string | null;
}

export interface ProblemDetail {
  questionId: string;
  questionFrontendId: string;
  title: string;
  titleSlug: string;
  difficulty: "Easy" | "Medium" | "Hard";
  content: string;
  hints: string[];
  exampleTestcases: string;
  topicTags: { name: string; slug: string }[];
  acRate: number;
}

export interface RecentSubmission {
  title: string;
  titleSlug: string;
  timestamp: string;
  statusDisplay: string;
  lang: string;
}

export interface ContributionDay {
  date: string;
  count: number;
}

export interface UserProfile {
  username: string;
  realName: string;
  avatar: string;
  ranking: number;
  reputation: number;
  submitStats: {
    acSubmissionNum: {
      difficulty: string;
      count: number;
      submissions: number;
    }[];
  };
  streak: number;
  activeDays: number;
  contributions: ContributionDay[];
  recentSubmissions: RecentSubmission[];
  contestData: ContestData | null;
}

class LeetCodeService {
  private async fetchGraphQL(
    query: string,
    variables: Record<string, any> = {}
  ) {
    try {
      console.log("Fetching GraphQL:", {
        endpoint: LEETCODE_API_ENDPOINT,
        variables,
      });

      const response = await fetch(LEETCODE_API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          query,
          variables,
        }),
        referrer: "https://leetcode.com/",
        referrerPolicy: "strict-origin-when-cross-origin",
        mode: "cors",
        credentials: "omit",
      });

      const responseText = await response.text();
      let responseData: any = null;

      try {
        responseData = responseText ? JSON.parse(responseText) : null;
      } catch (parseError) {
        console.warn("GraphQL response was not valid JSON:", responseText);
        responseData = responseText;
      }

      console.log("GraphQL Response status:", response.status);
      console.log("GraphQL Response data:", responseData);

      if (!response.ok) {
        const csrfBlocked =
          typeof responseData === "string" &&
          responseData.includes("CSRF verification failed");

        console.error("LeetCode API Error Response:", {
          status: response.status,
          statusText: response.statusText,
          data: responseData,
        });

        if (csrfBlocked) {
          throw new Error(
            "LeetCode rejected the request due to missing Referer headers."
          );
        }

        throw new Error(
          `API Error: ${response.status} - ${response.statusText || "Unknown"}`
        );
      }

      const payload = responseData;

      if (payload?.errors) {
        const errorMsg = payload.errors.map((e: any) => e.message).join(", ");
        console.error("GraphQL Error:", errorMsg);
        throw new Error(`GraphQL Error: ${errorMsg}`);
      }

      if (!payload || !payload.data) {
        console.error("No data in response:", payload);
        throw new Error("No data returned from GraphQL query");
      }

      return payload.data;
    } catch (error: any) {
      console.error(
        "Full error object:",
        JSON.stringify(error, Object.getOwnPropertyNames(error))
      );

      if (error instanceof Error) {
        console.error("LeetCode API Error Message:", error.message);
        throw error;
      }

      console.error("LeetCode API Unknown Error:", typeof error, error);
      throw new Error("Unknown error occurred while fetching data");
    }
  }

  async getProblemOfTheDay(): Promise<ProblemOfTheDay> {
    const cacheKey = "leetcode_potd";
    const cached = await this.getFromCache(cacheKey);

    if (cached) {
      return cached;
    }

    const query = `
      query questionOfToday {
        activeDailyCodingChallengeQuestion {
          date
          link
          question {
            questionId
            questionFrontendId
            title
            titleSlug
            difficulty
            acRate
            topicTags {
              name
              slug
            }
          }
        }
      }
    `;

    const data = await this.fetchGraphQL(query);
    const potd = data.activeDailyCodingChallengeQuestion;

    await this.saveToCache(cacheKey, potd);
    return potd;
  }

  async getUserStats(username: string): Promise<UserStats> {
    const cacheKey = `leetcode_user_${username}`;
    const cached = await this.getFromCache(cacheKey);

    if (cached) {
      return cached;
    }

    const profileQuery = `
      query userPublicProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile {
            realName
            userAvatar
            ranking
            reputation
          }
        }
      }
    `;

    const statsQuery = `
      query userProblemsSolved($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
        }
      }
    `;

    const calendarQuery = `
      query userProfileCalendar($username: String!, $year: Int) {
        matchedUser(username: $username) {
          userCalendar(year: $year) {
            activeYears
            streak
            totalActiveDays
            submissionCalendar
          }
        }
      }
    `;

    const contestQuery = `
      query userContestRankingInfo($username: String!) {
        userContestRanking(username: $username) {
          rating
          globalRanking
          attendedContestsCount
          topPercentage
        }
      }
    `;

    const [profileData, statsData, calendarData, contestData] =
      await Promise.all([
        this.fetchGraphQL(profileQuery, { username }),
        this.fetchGraphQL(statsQuery, { username }),
        this.fetchGraphQL(calendarQuery, { username, year: null }),
        this.fetchGraphQL(contestQuery, { username }).catch(() => null),
      ]);

    const user = profileData.matchedUser;
    const statsUser = statsData.matchedUser;
    const calendarUser = calendarData.matchedUser;
    const contestUser = contestData?.userContestRanking;

    const submissionCalendar = calendarUser?.userCalendar?.submissionCalendar
      ? JSON.parse(calendarUser.userCalendar.submissionCalendar)
      : {};

    const calendarEntries: { timestamp: number; count: number }[] =
      Object.entries(submissionCalendar)
        .map(([ts, count]) => ({
          timestamp: parseInt(ts),
          count: count as number,
        }))
        .sort((a, b) => a.timestamp - b.timestamp);

    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    const contributions: ContributionDay[] = [];
    const recentContributions = calendarEntries.filter(
      (entry) => entry.timestamp * 1000 >= thirtyDaysAgo
    );

    const contributionMap = new Map<string, number>();
    recentContributions.forEach((entry) => {
      const dateStr = new Date(entry.timestamp * 1000)
        .toISOString()
        .split("T")[0];
      contributionMap.set(
        dateStr,
        (contributionMap.get(dateStr) || 0) + entry.count
      );
    });

    for (let i = 29; i >= 0; i--) {
      const date = new Date(now - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      contributions.push({
        date: dateStr,
        count: contributionMap.get(dateStr) || 0,
      });
    }

    const parsedContestData: ContestData | null = contestUser
      ? {
          contestRating: Math.round(contestUser.rating || 0),
          contestGlobalRanking: contestUser.globalRanking || 0,
          contestAttend: contestUser.attendedContestsCount || 0,
          contestTopPercentage: parseFloat(
            contestUser.topPercentage?.toFixed(2) || "0"
          ),
        }
      : null;

    const stats: UserStats = {
      username: user.username,
      realName: user.profile.realName || username,
      avatar: user.profile.userAvatar || "",
      ranking: user.profile.ranking || 0,
      reputation: user.profile.reputation || 0,
      submitStats: statsUser.submitStatsGlobal,
      streak: calendarUser?.userCalendar?.streak || 0,
      activeDays: calendarUser?.userCalendar?.totalActiveDays || 0,
      contributions,
      contestData: parsedContestData,
    };

    await this.saveToCache(cacheKey, stats);
    return stats;
  }

  async searchProblems(
    keyword: string = "",
    difficulty: string = "",
    tags: string[] = []
  ): Promise<Problem[]> {
    const query = `
      query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
        problemsetQuestionList: questionList(
          categorySlug: $categorySlug
          limit: $limit
          skip: $skip
          filters: $filters
        ) {
          total: totalNum
          questions: data {
            questionId
            questionFrontendId
            title
            titleSlug
            difficulty
            acRate
            topicTags {
              name
              slug
            }
            status
          }
        }
      }
    `;

    const filters: any = {};
    if (difficulty) {
      filters.difficulty = difficulty.toUpperCase();
    }
    if (tags.length > 0) {
      filters.tags = tags;
    }
    if (keyword) {
      filters.searchKeywords = keyword;
    }

    const variables = {
      categorySlug: "",
      limit: 50,
      skip: 0,
      filters,
    };

    const data = await this.fetchGraphQL(query, variables);
    return data.problemsetQuestionList.questions;
  }

  async getUserProfile(username: string): Promise<UserProfile> {
    const cacheKey = `leetcode_profile_${username}`;
    const cached = await this.getFromCache(cacheKey);

    if (cached) {
      return cached;
    }

    const profileQuery = `
      query userPublicProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile {
            realName
            userAvatar
            ranking
            reputation
          }
        }
      }
    `;

    const statsQuery = `
      query userProblemsSolved($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
        }
      }
    `;

    const calendarQuery = `
      query userProfileCalendar($username: String!, $year: Int) {
        matchedUser(username: $username) {
          userCalendar(year: $year) {
            activeYears
            streak
            totalActiveDays
            submissionCalendar
          }
        }
      }
    `;

    const contestQuery = `
      query userContestRankingInfo($username: String!) {
        userContestRanking(username: $username) {
          rating
          globalRanking
          attendedContestsCount
          topPercentage
        }
      }
    `;

    const submissionsQuery = `
      query recentAcSubmissions($username: String!, $limit: Int!) {
        recentAcSubmissionList(username: $username, limit: $limit) {
          title
          titleSlug
          timestamp
          statusDisplay
          lang
        }
      }
    `;

    const [profileData, statsData, calendarData, contestData, submissionsData] =
      await Promise.all([
        this.fetchGraphQL(profileQuery, { username }),
        this.fetchGraphQL(statsQuery, { username }),
        this.fetchGraphQL(calendarQuery, { username, year: null }),
        this.fetchGraphQL(contestQuery, { username }).catch(() => null),
        this.fetchGraphQL(submissionsQuery, { username, limit: 10 }),
      ]);

    const user = profileData.matchedUser;
    const statsUser = statsData.matchedUser;
    const calendarUser = calendarData.matchedUser;
    const contestUser = contestData?.userContestRanking;
    const recentSubs = submissionsData.recentAcSubmissionList || [];

    const submissionCalendar = calendarUser?.userCalendar?.submissionCalendar
      ? JSON.parse(calendarUser.userCalendar.submissionCalendar)
      : {};

    const calendarEntries: { timestamp: number; count: number }[] =
      Object.entries(submissionCalendar)
        .map(([ts, count]) => ({
          timestamp: parseInt(ts),
          count: count as number,
        }))
        .sort((a, b) => a.timestamp - b.timestamp);

    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    const contributions: ContributionDay[] = [];
    const recentContributions = calendarEntries.filter(
      (entry) => entry.timestamp * 1000 >= thirtyDaysAgo
    );

    const contributionMap = new Map<string, number>();
    recentContributions.forEach((entry) => {
      const dateStr = new Date(entry.timestamp * 1000)
        .toISOString()
        .split("T")[0];
      contributionMap.set(
        dateStr,
        (contributionMap.get(dateStr) || 0) + entry.count
      );
    });

    for (let i = 29; i >= 0; i--) {
      const date = new Date(now - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      contributions.push({
        date: dateStr,
        count: contributionMap.get(dateStr) || 0,
      });
    }

    const parsedProfileContestData: ContestData | null = contestUser
      ? {
          contestRating: Math.round(contestUser.rating || 0),
          contestGlobalRanking: contestUser.globalRanking || 0,
          contestAttend: contestUser.attendedContestsCount || 0,
          contestTopPercentage: parseFloat(
            contestUser.topPercentage?.toFixed(2) || "0"
          ),
        }
      : null;

    const profile: UserProfile = {
      username: user.username,
      realName: user.profile.realName || username,
      avatar: user.profile.userAvatar || "",
      ranking: user.profile.ranking || 0,
      reputation: user.profile.reputation || 0,
      submitStats: statsUser.submitStatsGlobal,
      streak: calendarUser?.userCalendar?.streak || 0,
      activeDays: calendarUser?.userCalendar?.totalActiveDays || 0,
      contributions,
      recentSubmissions: recentSubs,
      contestData: parsedProfileContestData,
    };

    await this.saveToCache(cacheKey, profile);
    return profile;
  }

  private async getFromCache(key: string): Promise<any | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get([key, `${key}_timestamp`], (result) => {
        const timestamp = result[`${key}_timestamp`];
        if (timestamp && Date.now() - timestamp < CACHE_DURATION) {
          resolve(result[key]);
        } else {
          resolve(null);
        }
      });
    });
  }

  private async saveToCache(key: string, data: any): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set(
        {
          [key]: data,
          [`${key}_timestamp`]: Date.now(),
        },
        () => resolve()
      );
    });
  }

  async clearUserCache(username: string): Promise<void> {
    return new Promise((resolve) => {
      const statsKey = `leetcode_user_${username}`;
      const profileKey = `leetcode_profile_${username}`;

      chrome.storage.local.remove(
        [
          statsKey,
          `${statsKey}_timestamp`,
          profileKey,
          `${profileKey}_timestamp`,
        ],
        () => resolve()
      );
    });
  }

  async clearAllCache(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (items) => {
        const keysToRemove = Object.keys(items).filter(
          (key) =>
            key.startsWith("leetcode_user_") ||
            key.startsWith("leetcode_profile_")
        );
        chrome.storage.local.remove(keysToRemove, () => resolve());
      });
    });
  }

  async getCacheTimestamp(username: string): Promise<number | null> {
    return new Promise((resolve) => {
      const key = `leetcode_user_${username}_timestamp`;
      chrome.storage.local.get([key], (result) => {
        resolve(result[key] || null);
      });
    });
  }

  async getProblemDetail(titleSlug: string): Promise<ProblemDetail> {
    const cacheKey = `leetcode_problem_${titleSlug}`;
    const cached = await this.getFromCache(cacheKey);

    if (cached) {
      return cached;
    }

    const query = `
      query questionData($titleSlug: String!) {
        question(titleSlug: $titleSlug) {
          questionId
          questionFrontendId
          title
          titleSlug
          content
          difficulty
          exampleTestcases
          hints
          topicTags {
            name
            slug
          }
          stats
        }
      }
    `;

    const data = await this.fetchGraphQL(query, { titleSlug });
    const question = data.question;

    if (!question) {
      throw new Error("Problem not found");
    }

    const stats = JSON.parse(question.stats);
    const acRate = stats.acRate ? parseFloat(stats.acRate) : 0;

    const problemDetail: ProblemDetail = {
      questionId: question.questionId,
      questionFrontendId: question.questionFrontendId,
      title: question.title,
      titleSlug: question.titleSlug,
      difficulty: question.difficulty,
      content: question.content,
      hints: question.hints || [],
      exampleTestcases: question.exampleTestcases || "",
      topicTags: question.topicTags || [],
      acRate,
    };

    await this.saveToCache(cacheKey, problemDetail);
    return problemDetail;
  }

  async getCurrentProblemFromTab(): Promise<ProblemDetail | null> {
    return new Promise((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        const tab = tabs[0];
        if (!tab?.url) {
          resolve(null);
          return;
        }

        const match = tab.url.match(/leetcode\.com\/problems\/([^\/\?]+)/);
        if (!match) {
          resolve(null);
          return;
        }

        const titleSlug = match[1];
        try {
          const problem = await this.getProblemDetail(titleSlug);
          resolve(problem);
        } catch (error) {
          console.error("Failed to get current problem:", error);
          resolve(null);
        }
      });
    });
  }
}

export const leetCodeService = new LeetCodeService();
