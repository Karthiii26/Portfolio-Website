export default async function handler(req, res) {
  const username = req.query.username || req.query.handle;

  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
      userContestRanking(username: $username) {
        rating
        attendedContestsCount
      }
    }
  `;

  try {
    const response = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://leetcode.com',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: JSON.stringify({
        query,
        variables: { username }
      })
    });

    if (!response.ok) {
      throw new Error(`LeetCode GraphQL returned ${response.status}`);
    }

    const payload = await response.json();
    const matchedUser = payload?.data?.matchedUser;

    if (!matchedUser) {
      return res.status(404).json({ error: 'LeetCode user not found' });
    }

    const submissions = matchedUser.submitStats?.acSubmissionNum || [];
    const allSolved = submissions.find((item) => item.difficulty === 'All')?.count;

    if (typeof allSolved !== 'number') {
      throw new Error('Missing total solved count in LeetCode response');
    }

    const contestRating = payload?.data?.userContestRanking?.rating ?? null;

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate');
    res.status(200).json({
      totalSolved: allSolved,
      contestRating
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch LeetCode data' });
  }
}
