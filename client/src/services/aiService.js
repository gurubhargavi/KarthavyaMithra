/**
 * aiService.js — KartavyaMithra AI Engine
 *
 * Architecture:
 *  - processMessage(input, context) is the single public entry point.
 *  - context = { user, activities, communities }
 *  - Right now it runs rule-based logic locally.
 *  - To plug in Gemini / OpenAI: replace the body of processMessage()
 *    with an API call and return its response string.  Nothing else changes.
 *
 * Future Gemini integration point (see bottom of file).
 */

// ─── Knowledge Base ────────────────────────────────────────────────────────────

export const APP_KB = {
  name: 'KartavyaMithra',
  tagline: 'Youth Social Impact Platform',
  mission:
    'Empower young Indians to create measurable social impact by connecting them with NGOs, communities, and volunteer activities across the country.',
  vision:
    'A nation where every youth contributes at least 10 hours per month to community service, driving grassroots transformation.',
  description:
    'KartavyaMithra connects young volunteers with NGOs, communities, and social-impact activities across India. ' +
    'Join communities, participate in activities, earn impact points, and track your entire volunteer journey on one platform.',
  features: [
    'Join and create volunteer communities',
    'Register for impact activities near you',
    'Earn impact points, badges, and rank up',
    'Track volunteer hours on your Dashboard',
    'Chat live with community members',
    'Personalised activity recommendations',
    'NGO and community leader tools',
  ],
  ranks: ['Bronze', 'Silver', 'Gold', 'Platinum'],
  rankRequirements: { Bronze: 0, Silver: 100, Gold: 300, Platinum: 600 },
  pages: {
    Home: '/',
    Communities: '/communities',
    Activities: '/activities',
    Dashboard: '/dashboard',
    Profile: '/profile',
    Impact: '/impact',
    Assistant: '/assistant',
  },
};

// ─── Intent matcher helpers ────────────────────────────────────────────────────

const is = (msg, ...patterns) => patterns.some((p) => p.test(msg));

// ─── Response builders ─────────────────────────────────────────────────────────

function greetingResponse(user) {
  return user
    ? `Namaste, **${user.name.split(' ')[0]}**! 🙏\n\nI'm your KartavyaMithra Volunteer Guide. Ask me anything about the platform — communities, activities, your impact score, or how everything works.\n\nWhat can I help you with today?`
    : `Namaste! 🙏 I'm your **KartavyaMithra Volunteer Guide**.\n\nI can help you:\n• Understand the platform\n• Find communities and activities\n• Learn how to earn impact\n• Navigate every feature\n\nWhat would you like to know?`;
}

function aboutResponse() {
  return (
    `**${APP_KB.name}** — ${APP_KB.tagline}\n\n` +
    `📌 **Mission:** ${APP_KB.mission}\n\n` +
    `🔭 **Vision:** ${APP_KB.vision}\n\n` +
    `✨ **What you can do:**\n${APP_KB.features.map((f) => `• ${f}`).join('\n')}`
  );
}

function howItWorksResponse() {
  return (
    `Here's how KartavyaMithra works:\n\n` +
    `1️⃣ **Register** — Create your account. Add your skills and interests so we can personalise your experience.\n\n` +
    `2️⃣ **Explore Communities** — Browse communities by category (Education, Environment, Health, etc.) and join the ones that match your passion.\n\n` +
    `3️⃣ **Join Activities** — Find volunteer activities nearby, filter by category or location, and click **Join Activity** to register.\n\n` +
    `4️⃣ **Earn Impact** — When an organiser marks an activity complete, your volunteer hours and impact points are credited automatically.\n\n` +
    `5️⃣ **Level Up** — Climb from **Bronze → Silver → Gold → Platinum** rank as your impact score grows.\n\n` +
    `6️⃣ **Track Progress** — Your **Dashboard** shows all stats, upcoming events, badges, and monthly charts.\n\nNeed help with a specific step?`
  );
}

function registerLoginResponse() {
  return (
    `**How to Register:**\n` +
    `1. Click **Register** in the top-right navbar\n` +
    `2. Enter your name, email, and password\n` +
    `3. Add your skills and interests (used for recommendations)\n` +
    `4. Click **Create Account** — you're in!\n\n` +
    `**How to Login:**\n` +
    `1. Click **Login** in the navbar\n` +
    `2. Enter your email and password\n` +
    `3. You'll be redirected to your Dashboard\n\n` +
    `💡 Tip: Keep your skills and interests updated in Profile for the best recommendations.`
  );
}

function joinCommunityResponse() {
  return (
    `**How to join a community:**\n\n` +
    `1. Go to **Communities** in the navbar\n` +
    `2. Browse or search by category\n` +
    `3. Click **Join** on any community card\n` +
    `4. You're instantly a member — access the community **Chat** anytime\n\n` +
    `💡 Your joined communities appear on your **Dashboard**.`
  );
}

function leaveCommunityResponse() {
  return (
    `**How to leave a community:**\n\n` +
    `1. Go to the **Communities** page\n` +
    `2. Find the community (the button will say **Leave**)\n` +
    `3. Click **Leave** to remove yourself\n\n` +
    `⚠️ If you are the only leader, consider finding a replacement before leaving.`
  );
}

function createCommunityResponse() {
  return (
    `**How to create a community:**\n\n` +
    `1. Go to the **Communities** page\n` +
    `2. Click **Create Community**\n` +
    `3. Fill in: name, category, description, and optional banner image\n` +
    `4. Submit — you become the community leader automatically\n\n` +
    `As a leader you can organise activities, moderate chat, and grow your community.`
  );
}

function joinActivityResponse(activities) {
  const upcoming = Array.isArray(activities)
    ? activities.filter((a) => a.status === 'upcoming').slice(0, 4)
    : [];
  const list = upcoming.length
    ? `\n\n🔥 **Currently available:**\n${upcoming.map((a) => `• **${a.title}** — ${a.location}`).join('\n')}`
    : '';
  return (
    `**How to join an activity:**\n\n` +
    `1. Go to **Activities** in the navbar\n` +
    `2. Filter by category, location, or search by keyword\n` +
    `3. Click **Join Activity** on any card\n` +
    `4. You're registered — the organiser will see your name${list}\n\n` +
    `Your joined activities show up under **Upcoming Events** on your Dashboard.`
  );
}

function leaveActivityResponse() {
  return (
    `Currently, activity participation is managed by the **organiser**.\n\n` +
    `If you need to withdraw from an activity, please contact the organiser via the **Activity Chat** on that activity's card.\n\n` +
    `Go to **Activities** → find the activity → click **Activity Chat** to message the organiser.`
  );
}

function impactResponse(user) {
  if (user) {
    const score = user.impactScore ?? 0;
    const hours = user.volunteerHours ?? 0;
    const rank = user.rank || 'Silver';
    const nextRank = APP_KB.ranks[APP_KB.ranks.indexOf(rank) + 1];
    const needed = nextRank ? Math.max(0, APP_KB.rankRequirements[nextRank] - score) : 0;
    return (
      `**Your Impact Stats:**\n\n` +
      `🏆 Impact Score: **${score} pts**\n` +
      `⏰ Volunteer Hours: **${hours} hrs**\n` +
      `🎖️ Current Rank: **${rank}**\n` +
      (nextRank ? `📈 Points to **${nextRank}**: ${needed} pts\n` : `🥇 You've reached the **Platinum** rank!\n`) +
      `\n**How to earn more:**\n` +
      `• Join & complete activities → +10 pts/hour\n` +
      `• Tree plantation → +3 pts/tree\n` +
      `• Teaching sessions → +5 pts/hour\n\n` +
      `Visit the **Impact** page for platform-wide stats.`
    );
  }
  return (
    `**How impact works:**\n\n` +
    `• Complete volunteer activities to earn **Impact Points** and **Volunteer Hours**\n` +
    `• Tree plantation: +3 pts per tree 🌱\n` +
    `• Teaching hours: +5 pts per hour 📚\n` +
    `• General activities: +10 pts per hour ⚡\n\n` +
    `**Ranks:** Bronze (0) → Silver (100) → Gold (300) → Platinum (600)\n\n` +
    `Login to track your personal score!`
  );
}

function dashboardResponse(user) {
  return (
    `**Your Dashboard** shows everything in one place:\n\n` +
    `📊 Volunteer hours & impact score\n` +
    `🎯 Activities joined and completed\n` +
    `🤝 Your communities\n` +
    `📅 Upcoming events\n` +
    `🏆 Badges and achievements\n` +
    `📈 Monthly progress charts\n\n` +
    (user
      ? `You can access it via the **Dashboard** link in the navbar.`
      : `Login first to access your personal Dashboard.`)
  );
}

function profileResponse() {
  return (
    `**How to update your profile:**\n\n` +
    `1. Click your **avatar** in the top-right navbar\n` +
    `2. Select **Profile**\n` +
    `3. Edit: name, bio, avatar URL, skills, or interests\n` +
    `4. Click **Save Changes**\n\n` +
    `💡 Keeping skills and interests up-to-date improves your activity and community recommendations significantly.`
  );
}

function notificationsResponse() {
  return (
    `**Notifications** keep you updated on:\n\n` +
    `• New activities in your communities\n` +
    `• Activity completion confirmations\n` +
    `• Community announcements\n` +
    `• Impact milestones\n\n` +
    `Click the **bell icon** 🔔 in the navbar to view all notifications.\n` +
    `You can mark individual notifications as read, or clear all at once.`
  );
}

function ngoWorkflowResponse() {
  return (
    `**NGO Workflow on KartavyaMithra:**\n\n` +
    `1️⃣ Register with role **NGO**\n` +
    `2️⃣ Create communities that align with your mission\n` +
    `3️⃣ Post activities (Tree Plantation, Health Camps, etc.)\n` +
    `4️⃣ Volunteers join your activities automatically\n` +
    `5️⃣ Mark activities **Complete** to credit hours to participants\n` +
    `6️⃣ Track volunteer participation via the NGO Dashboard\n\n` +
    `NGOs can create unlimited communities and activities.\n` +
    `Use the **Activity Chat** and **Community Chat** to coordinate volunteers.`
  );
}

function leaderWorkflowResponse() {
  return (
    `**Community Leader Workflow:**\n\n` +
    `1️⃣ Register or get promoted to **Community Leader** role\n` +
    `2️⃣ Create communities around your area of interest\n` +
    `3️⃣ Organise activities within your community\n` +
    `4️⃣ Engage members via **Community Chat**\n` +
    `5️⃣ Mark completed activities to update member stats\n\n` +
    `Leaders appear on the community page and can post discussions.`
  );
}

function volunteerWorkflowResponse() {
  return (
    `**Volunteer Journey on KartavyaMithra:**\n\n` +
    `1️⃣ **Sign Up** — Register with your skills and interests\n` +
    `2️⃣ **Explore** — Browse communities and activities\n` +
    `3️⃣ **Join** — Register for activities that excite you\n` +
    `4️⃣ **Participate** — Attend and contribute\n` +
    `5️⃣ **Earn** — Organiser marks activity complete → hours & points added\n` +
    `6️⃣ **Grow** — Earn badges, level up your rank, build your profile\n` +
    `7️⃣ **Lead** — Top volunteers can become Community Leaders\n\n` +
    `Track everything on your personal **Dashboard**.`
  );
}

function navigationResponse() {
  return (
    `**Platform Navigation:**\n\n` +
    `🏠 **Home** (/) — Welcome page and platform overview\n` +
    `🤝 **Communities** (/communities) — Browse and join communities\n` +
    `🎯 **Activities** (/activities) — Find volunteer activities\n` +
    `📊 **Dashboard** (/dashboard) — Your personal stats *(login required)*\n` +
    `📈 **Impact** (/impact) — Platform-wide impact metrics\n` +
    `👤 **Profile** (/profile) — Edit your details *(login required)*\n` +
    `🤖 **AI Assistant** (/assistant) — This page!\n\n` +
    `All links are in the **top navigation bar**.`
  );
}

function contactSupportResponse() {
  return (
    `**Need help?**\n\n` +
    `• For activity questions → use **Activity Chat** on the activity card\n` +
    `• For community questions → use **Community Chat** on the community page\n` +
    `• To reach an NGO → join their community and message via chat\n` +
    `• For account issues → update details in your **Profile**\n\n` +
    `You can also ask me anything — I'm always here! 🤖`
  );
}

function recommendationsResponse(user, activities, communities) {
  if (!user) {
    return (
      `To get **personalised recommendations**, please **login** first.\n\n` +
      `Once logged in, I'll match activities and communities to your skills and interests.`
    );
  }
  const interests = Array.isArray(user.interests) ? user.interests : [];
  const skills = Array.isArray(user.skills) ? user.skills : [];
  const joinedCommunityIds = new Set(
    Array.isArray(communities) ? communities.filter((c) => Array.isArray(c.members) && c.members.includes(user.uid)).map((c) => c.id) : []
  );

  // Activity recommendations
  const recActivities = Array.isArray(activities)
    ? activities
        .filter((a) => {
          if (a.status !== 'upcoming') return false;
          if (Array.isArray(a.participants) && a.participants.includes(user.uid)) return false;
          const catMatch = interests.some((i) => a.category?.toLowerCase().includes(i.toLowerCase()));
          const skillMatch = skills.some((s) => a.title?.toLowerCase().includes(s.toLowerCase()) || a.description?.toLowerCase().includes(s.toLowerCase()));
          const communityMatch = a.communityId && joinedCommunityIds.has(a.communityId);
          return catMatch || skillMatch || communityMatch;
        })
        .slice(0, 4)
    : [];

  // Community recommendations
  const recCommunities = Array.isArray(communities)
    ? communities
        .filter((c) => {
          if (Array.isArray(c.members) && c.members.includes(user.uid)) return false;
          return interests.some((i) => c.category?.toLowerCase().includes(i.toLowerCase()) || c.name?.toLowerCase().includes(i.toLowerCase()));
        })
        .slice(0, 3)
    : [];

  const name = user.name.split(' ')[0];
  let resp = `Hi **${name}**! Here are your personalised recommendations:\n\n`;
  resp += `*(Based on your interests: ${interests.join(', ') || 'none set'} | skills: ${skills.join(', ') || 'none set'})*\n\n`;

  if (recActivities.length) {
    resp += `🎯 **Recommended Activities:**\n`;
    recActivities.forEach((a) => {
      resp += `• **${a.title}** — ${a.location} *(${a.category})*\n`;
    });
    resp += '\n';
  } else {
    resp += `🎯 No activity matches yet.\n\n`;
  }

  if (recCommunities.length) {
    resp += `🤝 **Recommended Communities:**\n`;
    recCommunities.forEach((c) => {
      resp += `• **${c.name}** *(${c.category})* — ${c.membersCount || (c.members?.length ?? 0)} members\n`;
    });
    resp += '\n';
  } else {
    resp += `🤝 No community matches yet.\n\n`;
  }

  if (!recActivities.length && !recCommunities.length) {
    resp += `💡 Update your **skills and interests** in Profile for better matches!`;
  } else {
    resp += `💡 Visit **Activities** or **Communities** pages to join these now!`;
  }

  return resp;
}

function recommendCommunitiesResponse(user, communities) {
  const interests = Array.isArray(user?.interests) ? user.interests : [];
  const all = Array.isArray(communities) ? communities : [];
  const joined = new Set(all.filter((c) => Array.isArray(c.members) && c.members.includes(user?.uid)).map((c) => c.id));
  const recs = all.filter((c) => !joined.has(c.id) && interests.some((i) => c.category?.toLowerCase().includes(i.toLowerCase()))).slice(0, 5);

  if (!user) return `Login to get personalised community recommendations!`;
  if (!recs.length) {
    const top = all.filter((c) => !joined.has(c.id)).sort((a, b) => (b.membersCount || 0) - (a.membersCount || 0)).slice(0, 4);
    return (
      `You haven't set interests yet, so here are the **most popular communities**:\n\n` +
      (top.length ? top.map((c) => `• **${c.name}** *(${c.category})* — ${c.membersCount || (c.members?.length ?? 0)} members`).join('\n') : 'No communities found.') +
      `\n\n💡 Update your **interests** in Profile for better recommendations!`
    );
  }
  return (
    `Based on your interests **(${interests.join(', ')})**, I recommend:\n\n` +
    recs.map((c) => `🤝 **${c.name}** *(${c.category})* — ${c.membersCount || (c.members?.length ?? 0)} members\n   ${c.description?.slice(0, 80)}...`).join('\n\n') +
    `\n\nGo to **Communities** to join them!`
  );
}

function recommendActivitiesResponse(user, activities) {
  const interests = Array.isArray(user?.interests) ? user.interests : [];
  const skills = Array.isArray(user?.skills) ? user.skills : [];
  const all = Array.isArray(activities) ? activities : [];
  const upcoming = all.filter((a) => a.status === 'upcoming' && !(Array.isArray(a.participants) && a.participants.includes(user?.uid)));
  const recs = upcoming
    .filter((a) => interests.some((i) => a.category?.toLowerCase().includes(i.toLowerCase())) || skills.some((s) => a.title?.toLowerCase().includes(s.toLowerCase())))
    .slice(0, 4);

  if (!user) return `Login to get personalised activity recommendations!`;
  if (!recs.length) {
    const top = upcoming.slice(0, 4);
    return (
      `Here are **upcoming activities** you haven't joined yet:\n\n` +
      (top.length ? top.map((a) => `• **${a.title}** — ${a.location} *(${a.category})*`).join('\n') : 'No upcoming activities.') +
      `\n\n💡 Update your **skills and interests** in Profile for personalised picks!`
    );
  }
  return (
    `Based on your profile, here are activities perfect for you:\n\n` +
    recs
      .map((a) => {
        const reason = interests.find((i) => a.category?.toLowerCase().includes(i.toLowerCase()));
        const skillReason = skills.find((s) => a.title?.toLowerCase().includes(s.toLowerCase()));
        const why = reason
          ? `You're interested in **${reason}**`
          : skillReason
          ? `Your skill **${skillReason}** matches`
          : 'Matches your profile';
        return `🎯 **${a.title}**\n   📍 ${a.location} | 📅 ${a.date}\n   💡 ${why}`;
      })
      .join('\n\n') +
    `\n\nGo to **Activities** to join these now!`
  );
}

function badgesResponse(user) {
  const earned = Array.isArray(user?.badges) ? user.badges : [];
  if (!user) {
    return (
      `**Badges** are special achievements earned by hitting milestones:\n\n` +
      `🌲 Tree Champion — Plant 50+ trees\n` +
      `📚 Education Mentor — 100+ teaching hours\n` +
      `🤝 Community Builder — Create 3+ communities\n` +
      `⭐ Impact Leader — 500+ impact score\n` +
      `❤️ Blood Hero — 5+ blood donation drives\n` +
      `✨ Consistency Star — 4 weeks streak\n\n` +
      `Login and start earning!`
    );
  }
  return (
    `You have **${earned.length} badge${earned.length !== 1 ? 's' : ''}**${earned.length ? `: ${earned.join(', ')}` : ''}.\n\n` +
    `**Earn more badges:**\n` +
    `🌲 Tree Champion — Plant 50+ trees\n` +
    `📚 Education Mentor — 100+ teaching hours\n` +
    `🤝 Community Builder — Create 3+ communities\n` +
    `⭐ Impact Leader — 500+ impact score\n` +
    `❤️ Blood Hero — 5 blood donation drives\n` +
    `✨ Consistency Star — 4 weeks streak\n\n` +
    `Keep participating to unlock them all!`
  );
}

function fallbackResponse() {
  return (
    `I can help you with:\n\n` +
    `🏠 **About the app** — What KartavyaMithra is and how it works\n` +
    `🤝 **Communities** — Join, leave, create, find\n` +
    `🎯 **Activities** — Find, join, leave activities\n` +
    `📊 **Dashboard** — What it shows and how to use it\n` +
    `👤 **Profile** — How to update your details\n` +
    `🏆 **Impact & Points** — How scoring and ranks work\n` +
    `🎖️ **Badges** — How to earn achievements\n` +
    `🔔 **Notifications** — How they work\n` +
    `💡 **Recommendations** — Personalised suggestions\n` +
    `🧭 **Navigation** — Where everything is\n\n` +
    `Just ask — or tap a **Quick Action** below!`
  );
}

// ─── Main intent router ────────────────────────────────────────────────────────

/**
 * processMessage — public entry point.
 *
 * @param {string} input    — raw user message
 * @param {object} context  — { user, activities, communities }
 * @returns {Promise<string>} — formatted markdown-ish response string
 *
 * FUTURE GEMINI / OPENAI INTEGRATION:
 *   Replace the entire function body below with:
 *
 *   const result = await fetch('https://generativelanguage.googleapis.com/v1beta/...', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GEMINI_KEY}` },
 *     body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(input, context) }] }] })
 *   });
 *   const json = await result.json();
 *   return json.candidates?.[0]?.content?.parts?.[0]?.text ?? fallbackResponse();
 */
export async function processMessage(input, context = {}) {
  const { user = null, activities = [], communities = [] } = context;
  const msg = input.toLowerCase().trim();

  // Simulate network latency for natural feel (remove when using real API)
  await new Promise((r) => setTimeout(r, 380 + Math.random() * 300));

  // ── Greetings ────────────────────────────────────────────────────────────────
  if (is(msg, /^(hi|hello|hey|namaste|hola|yo)\b/, /^good\s*(morning|evening|afternoon|day)/)) {
    return greetingResponse(user);
  }

  // ── About / Mission / Vision ─────────────────────────────────────────────────
  if (is(msg, /what is kartavya/, /about kartavya/, /tell me about/, /mission/, /vision/, /purpose of/)) {
    return aboutResponse();
  }

  // ── How it works / Get started ───────────────────────────────────────────────
  if (is(msg, /how.*work/, /how.*use/, /get started/, /how.*platform/, /how do i start/, /explain.*app/)) {
    return howItWorksResponse();
  }

  // ── Register / Login ─────────────────────────────────────────────────────────
  if (is(msg, /how.*register/, /how.*sign.?up/, /how.*creat.*account/, /how.*login/, /how.*log.?in/, /sign.*in/)) {
    return registerLoginResponse();
  }

  // ── Volunteer workflow ───────────────────────────────────────────────────────
  if (is(msg, /volunteer.*guide/, /volunteer.*workflow/, /how.*volunteer/, /volunteer journey/)) {
    return volunteerWorkflowResponse();
  }

  // ── NGO workflow ─────────────────────────────────────────────────────────────
  if (is(msg, /ngo.*guide/, /ngo.*workflow/, /ngo.*work/, /how.*ngo/, /i am.*ngo/, /join.*ngo/, /contact.*ngo/, /reach.*ngo/)) {
    return ngoWorkflowResponse();
  }

  // ── Leader workflow ──────────────────────────────────────────────────────────
  if (is(msg, /leader.*guide/, /leader.*workflow/, /community leader/, /leader.*work/)) {
    return leaderWorkflowResponse();
  }

  // ── Create community ─────────────────────────────────────────────────────────
  if (is(msg, /create.*communit/, /start.*communit/, /new.*communit/)) {
    return createCommunityResponse();
  }

  // ── Join community ───────────────────────────────────────────────────────────
  if (is(msg, /join.*communit/, /how.*communit/, /communit.*join/)) {
    return joinCommunityResponse();
  }

  // ── Leave community ──────────────────────────────────────────────────────────
  if (is(msg, /leave.*communit/, /exit.*communit/, /quit.*communit/)) {
    return leaveCommunityResponse();
  }

  // ── Recommend communities ────────────────────────────────────────────────────
  if (is(msg, /recommend.*communit/, /suggest.*communit/, /communit.*recommend/, /show.*communit/, /find.*communit/)) {
    return recommendCommunitiesResponse(user, communities);
  }

  // ── Join activity ────────────────────────────────────────────────────────────
  if (is(msg, /join.*activit/, /how.*activit/, /activit.*join/, /find.*activit/, /register.*activit/)) {
    return joinActivityResponse(activities);
  }

  // ── Leave activity ───────────────────────────────────────────────────────────
  if (is(msg, /leave.*activit/, /exit.*activit/, /withdraw.*activit/, /cancel.*activit/)) {
    return leaveActivityResponse();
  }

  // ── Recommend activities ─────────────────────────────────────────────────────
  if (is(msg, /recommend.*activit/, /suggest.*activit/, /activit.*recommend/, /show.*activit/, /good activit/)) {
    return recommendActivitiesResponse(user, activities);
  }

  // ── General recommendations ──────────────────────────────────────────────────
  if (is(msg, /recommend/, /suggest/, /what should i/, /good for me/, /best for me/, /personalise/, /personaliz/)) {
    return recommendationsResponse(user, activities, communities);
  }

  // ── Dashboard ────────────────────────────────────────────────────────────────
  if (is(msg, /dashboard/, /my stats/, /my progress/, /dashboard guide/)) {
    return dashboardResponse(user);
  }

  // ── Profile ──────────────────────────────────────────────────────────────────
  if (is(msg, /update.*profile/, /edit.*profile/, /change.*profile/, /profile.*update/, /profile.*edit/, /my profile/)) {
    return profileResponse();
  }

  // ── Notifications ────────────────────────────────────────────────────────────
  if (is(msg, /notif/, /bell/, /alert/)) {
    return notificationsResponse();
  }

  // ── Impact / Points / Rank ───────────────────────────────────────────────────
  if (is(msg, /impact/, /point/, /score/, /earn/, /rank/, /level/, /badge/, /achievement/)) {
    // Specific badges question
    if (is(msg, /badge/, /achievement/, /award/)) return badgesResponse(user);
    return impactResponse(user);
  }

  // ── Navigation ───────────────────────────────────────────────────────────────
  if (is(msg, /where.*is/, /navigate/, /go to/, /find.*page/, /how.*navigate/, /all pages/)) {
    return navigationResponse();
  }

  // ── Contact / Support ────────────────────────────────────────────────────────
  if (is(msg, /contact.*support/, /help.*support/, /contact.*us/, /support/, /need help/)) {
    return contactSupportResponse();
  }

  // ── Thanks ───────────────────────────────────────────────────────────────────
  if (is(msg, /thank/, /thanks/, /great/, /awesome/, /nice/, /good.*bot/, /helpful/)) {
    return user
      ? `You're welcome, **${user.name.split(' ')[0]}**! 😊 Happy to help anytime. Is there anything else you'd like to know?`
      : `You're welcome! 😊 Is there anything else I can help you with?`;
  }

  // ── Fallback ─────────────────────────────────────────────────────────────────
  return fallbackResponse();
}

export const QUICK_ACTIONS = [
  { label: 'How to use the app', prompt: 'How do I use this app?' },
  { label: 'Recommend Communities', prompt: 'Recommend communities for me' },
  { label: 'Recommend Activities', prompt: 'Recommend activities for me' },
  { label: 'Dashboard Guide', prompt: 'What is the Dashboard?' },
  { label: 'Volunteer Guide', prompt: 'Volunteer guide' },
  { label: 'NGO Guide', prompt: 'NGO guide' },
  { label: 'Contact Support', prompt: 'How do I contact support?' },
];
