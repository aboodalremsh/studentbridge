/**
 * controllers/aiController.js — AI Feature Controller
 *
 * Handles GROQ AI integrations:
 *
 *   sendMessage (chatbot)
 *     Fetches the student profile to build a personalised system prompt,
 *     then calls GROQ llama-3.1-8b-instant. Saves both the user message
 *     and the AI reply to chat_history.
 *
 *   analyzeCV
 *     Keyword-based CV scoring (runCVAnalysis). Checks for required sections,
 *     technical terms, action verbs, and length. Score range: 5-97.
 *
 *   getCareerAdvice
 *     Goal-aware advisor. GOAL_CONFIG maps each of 8 career goals to
 *     specific skill gaps and career path match percentages.
 *     Filters out gaps for skills the student already has.
 *     Falls back to generic advice if no goal is selected.
 */
const { pool }             = require('../config/db');
const { groq, GROQ_MODEL } = require('../config/groqClient');

async function getChatHistory(req, res) {
  try {
    const [messages] = await pool.query(
      'SELECT id, role, message, created_at FROM chat_history WHERE student_id = ? ORDER BY created_at ASC LIMIT 100',
      [req.user.id]
    );
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error loading chat history.' });
  }
}

async function sendMessage(req, res) {
  try {
    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ success: false, message: 'Message is empty.' });

    const studentId = req.user.id;

    await pool.query(
      'INSERT INTO chat_history (student_id, role, message) VALUES (?, "user", ?)',
      [studentId, message]
    );

    const [[profile]] = await pool.query('SELECT * FROM student_profiles WHERE user_id = ?', [studentId]);

    const name   = profile?.full_name?.split(' ')[0] || 'there';
    const skills = profile?.skills || 'not listed yet';
    const uni    = profile?.university || 'not listed';
    const major  = profile?.major || 'not listed';

    const systemPrompt = `You are StudentBridge Career AI — a friendly, concise career advisor inside the StudentBridge student platform.

You are talking to ${name}, a student at ${uni} studying ${major}.
Their skills: ${skills}.

Your role:
- Give practical career advice (CV, interviews, job search, skills)
- Recommend relevant courses and features inside StudentBridge
- Be encouraging and specific — use the student's profile when relevant
- Keep answers short and structured (bullet points are welcome)
- Avoid vague platitudes — be actionable

Platform features you can reference: Job Board, Learning Hub, CV Analyzer, AI Advisor, Roadmap, Assessments, Badges, Mentorship, Chat.`;

    console.log(`[sendMessage] Calling Groq model "${GROQ_MODEL}" for student ${studentId}`);

    const completion = await groq.chat.completions.create({
      model      : GROQ_MODEL,
      temperature: 0.4,
      max_tokens : 512,
      messages   : [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: message      },
      ],
    });

    const reply = completion.choices?.[0]?.message?.content?.trim()
      || 'Sorry, I could not generate a response right now.';

    console.log(`[sendMessage] Groq replied (${reply.length} chars)`);

    await pool.query(
      'INSERT INTO chat_history (student_id, role, message) VALUES (?, "assistant", ?)',
      [studentId, reply]
    );

    res.json({ success: true, reply });
  } catch (err) {
    const groqError = err?.error || err?.response?.data || err?.message || err;
    console.error('[sendMessage] GROQ ERROR:', groqError);
    res.status(500).json({ success: false, message: 'Error sending message.' });
  }
}

async function clearChat(req, res) {
  try {
    await pool.query('DELETE FROM chat_history WHERE student_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error clearing chat.' });
  }
}

async function analyzeCV(req, res) {
  try {
    const { cv_text } = req.body;
    if (!cv_text?.trim()) return res.status(400).json({ success: false, message: 'Please provide CV text.' });

    const analysis = runCVAnalysis(cv_text);

    await pool.query(
      `INSERT INTO cv_analysis_history (student_id, cv_text, score, strengths, weaknesses, missing_keywords, suggestions)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, cv_text, analysis.score,
        JSON.stringify(analysis.strengths),
        JSON.stringify(analysis.weaknesses),
        JSON.stringify(analysis.missing_keywords),
        JSON.stringify(analysis.suggestions),
      ]
    );

    await pool.query(
      'INSERT INTO student_points (student_id, points, reason) VALUES (?, 10, "Analyzed CV")',
      [req.user.id]
    );

    res.json({ success: true, analysis });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error analyzing CV.' });
  }
}

async function getCVHistory(req, res) {
  try {
    const [history] = await pool.query(
      'SELECT id, score, analyzed_at FROM cv_analysis_history WHERE student_id = ? ORDER BY analyzed_at DESC LIMIT 10',
      [req.user.id]
    );
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error loading CV history.' });
  }
}

function runCVAnalysis(text) {
  const t = text.toLowerCase();
  let score = 35;

  const sections = {
    contact:    /email|phone|linkedin|github/,
    education:  /university|degree|bachelor|master|gpa|major/,
    experience: /experience|work|internship|position|company|role/,
    skills:     /skills|technologies|languages|tools/,
    projects:   /project|built|developed|created|designed/,
  };

  const found = [], missing = [];
  Object.entries(sections).forEach(([name, regex]) => {
    if (regex.test(t)) { found.push(name); score += 8; }
    else { missing.push(name); }
  });

  const techWords  = ['javascript','react','node','python','sql','git','html','css','typescript','java','docker'];
  const foundTech  = techWords.filter(k => t.includes(k));
  score += Math.min(foundTech.length * 2, 16);

  const verbs      = ['developed','built','designed','implemented','managed','led','created','improved','increased'];
  const foundVerbs = verbs.filter(v => t.includes(v));
  score += Math.min(foundVerbs.length * 1.5, 12);

  const words = text.split(/\s+/).length;
  if (words >= 150 && words <= 700) score += 8;
  else if (words < 100) score -= 10;

  score = Math.min(Math.max(Math.round(score), 5), 97);

  const strengths = found.map(s => `✅ Has a ${s} section`);
  if (foundTech.length >= 3)  strengths.push(`✅ Good technical skills mentioned (${foundTech.slice(0,4).join(', ')})`);
  if (foundVerbs.length >= 3) strengths.push('✅ Uses strong action verbs');
  if (words >= 200 && words <= 600) strengths.push('✅ CV length is appropriate');

  const weaknesses = missing.map(s => `❌ Missing ${s} section`);
  if (foundTech.length < 3)  weaknesses.push('❌ Too few technical keywords mentioned');
  if (foundVerbs.length < 2) weaknesses.push('❌ Needs stronger action verbs (built, led, improved...)');
  if (words < 150)           weaknesses.push('❌ CV is too short — add more detail');

  const allTech = ['javascript','react','node','python','sql','mysql','git','html','css','typescript','docker','linux'];
  const missing_keywords = allTech.filter(k => !t.includes(k)).slice(0, 6);

  const suggestions = [
    '💡 Quantify achievements: "reduced load time by 40%" not just "improved performance"',
    '💡 Add links to GitHub and LinkedIn in your contact section',
    '💡 Tailor your skills section to the specific job you are applying to',
    '💡 Use a clean, single-column layout for ATS (applicant tracking system) compatibility',
  ];
  if (missing_keywords.length > 0) {
    suggestions.push(`💡 Consider adding these keywords: ${missing_keywords.slice(0,4).join(', ')}`);
  }

  return { score, strengths, weaknesses, missing_keywords, suggestions };
}

const GOAL_CONFIG = {
  'frontend-developer': {
    label         : 'Frontend Developer',
    requiredSkills: ['react', 'javascript', 'html', 'css', 'typescript'],
    skillGaps     : [
      { skill: 'React.js',      why: 'Core framework for every frontend role',              course: 'React for Beginners'        },
      { skill: 'TypeScript',    why: 'Now expected in most modern frontend jobs',            course: 'JavaScript Fundamentals'    },
      { skill: 'CSS / Tailwind',why: 'Needed for pixel-perfect UI implementation',          course: 'UI/UX Design Principles'    },
    ],
    careerPaths   : [
      { path: 'Frontend Developer',   match: 90 },
      { path: 'UI/UX Engineer',       match: 75 },
      { path: 'Full-Stack Developer', match: 65 },
    ],
  },
  'backend-developer': {
    label         : 'Backend Developer',
    requiredSkills: ['node', 'python', 'sql', 'express', 'api'],
    skillGaps     : [
      { skill: 'Node.js',   why: 'Most in-demand backend runtime for web APIs',             course: 'Node.js & Express API'      },
      { skill: 'SQL/MySQL', why: 'Essential for database design and queries',                course: 'Database Design with MySQL' },
      { skill: 'Python',    why: 'Widely used for scripting, automation and APIs',          course: 'Python Data Science'        },
    ],
    careerPaths   : [
      { path: 'Backend Developer',    match: 90 },
      { path: 'API Engineer',         match: 82 },
      { path: 'Full-Stack Developer', match: 70 },
    ],
  },
  'fullstack-developer': {
    label         : 'Full-Stack Developer',
    requiredSkills: ['react', 'node', 'sql', 'javascript', 'html'],
    skillGaps     : [
      { skill: 'React.js',  why: 'Required for the frontend half of full-stack roles',      course: 'React for Beginners'        },
      { skill: 'Node.js',   why: 'Required for the backend half of full-stack roles',       course: 'Node.js & Express API'      },
      { skill: 'SQL/MySQL', why: 'Database knowledge is mandatory for full-stack',          course: 'Database Design with MySQL' },
    ],
    careerPaths   : [
      { path: 'Full-Stack Developer', match: 90 },
      { path: 'Frontend Developer',   match: 78 },
      { path: 'Backend Developer',    match: 74 },
    ],
  },
  'data-scientist': {
    label         : 'Data Scientist',
    requiredSkills: ['python', 'sql', 'pandas', 'machine learning', 'statistics'],
    skillGaps     : [
      { skill: 'Python',        why: 'Primary language for all data science work',          course: 'Python Data Science'        },
      { skill: 'SQL',           why: 'Needed to extract and query datasets',                course: 'Database Design with MySQL' },
      { skill: 'Data Analysis', why: 'Core skill — pandas, numpy, matplotlib',             course: 'Python Data Science'        },
    ],
    careerPaths   : [
      { path: 'Data Scientist', match: 88 },
      { path: 'Data Analyst',   match: 80 },
      { path: 'ML Engineer',    match: 70 },
    ],
  },
  'ui-ux-designer': {
    label         : 'UI/UX Designer',
    requiredSkills: ['figma', 'css', 'design', 'html', 'prototyping'],
    skillGaps     : [
      { skill: 'Figma',        why: 'Industry-standard design tool for UI/UX',             course: 'UI/UX Design Principles'    },
      { skill: 'User Research',why: 'Understanding users is the core of good design',      course: 'UI/UX Design Principles'    },
      { skill: 'CSS',          why: 'Designers who can code are highly valued',            course: 'JavaScript Fundamentals'    },
    ],
    careerPaths   : [
      { path: 'UI/UX Designer',    match: 90 },
      { path: 'Product Designer',  match: 82 },
      { path: 'Frontend Developer',match: 60 },
    ],
  },
  'mobile-developer': {
    label         : 'Mobile Developer',
    requiredSkills: ['react native', 'javascript', 'flutter', 'dart', 'ios', 'android'],
    skillGaps     : [
      { skill: 'React Native',    why: 'Most popular cross-platform mobile framework',     course: 'React for Beginners'        },
      { skill: 'JavaScript',      why: 'Foundation for React Native development',          course: 'JavaScript Fundamentals'    },
      { skill: 'API Integration', why: 'Mobile apps always consume REST APIs',             course: 'Node.js & Express API'      },
    ],
    careerPaths   : [
      { path: 'Mobile Developer',       match: 88 },
      { path: 'React Native Developer', match: 84 },
      { path: 'Frontend Developer',     match: 65 },
    ],
  },
  'devops-engineer': {
    label         : 'DevOps Engineer',
    requiredSkills: ['docker', 'linux', 'git', 'ci/cd', 'aws'],
    skillGaps     : [
      { skill: 'Docker',         why: 'Containerization is the foundation of DevOps',     course: 'Node.js & Express API'      },
      { skill: 'Linux / Bash',   why: 'All servers run Linux — essential skill',          course: 'JavaScript Fundamentals'    },
      { skill: 'SQL / Databases',why: 'DevOps engineers manage and tune databases',       course: 'Database Design with MySQL' },
    ],
    careerPaths   : [
      { path: 'DevOps Engineer', match: 85 },
      { path: 'Cloud Engineer',  match: 78 },
      { path: 'Backend Developer',match: 65 },
    ],
  },
  'cybersecurity': {
    label         : 'Cybersecurity Analyst',
    requiredSkills: ['networking', 'linux', 'security', 'python', 'ethical hacking'],
    skillGaps     : [
      { skill: 'Linux',        why: 'All security work happens in Linux environments',    course: 'JavaScript Fundamentals'    },
      { skill: 'Python',       why: 'Used for scripting security tools and automation',   course: 'Python Data Science'        },
      { skill: 'SQL',          why: 'SQL injection is the most common web attack vector', course: 'Database Design with MySQL' },
    ],
    careerPaths   : [
      { path: 'Cybersecurity Analyst', match: 85 },
      { path: 'Penetration Tester',    match: 75 },
      { path: 'Security Engineer',     match: 70 },
    ],
  },
};

async function getCareerAdvice(req, res) {
  try {
    const studentId = req.user.id;

    
    const goal = req.query.goal || '';
    console.log(`[getCareerAdvice] student=${studentId}  goal="${goal}"`);

    const [[profile]]     = await pool.query('SELECT * FROM student_profiles WHERE user_id = ?', [studentId]);
    const [[appStats]]    = await pool.query(
      `SELECT COUNT(*) AS total, SUM(status='hired') AS hired FROM applications WHERE student_id = ?`,
      [studentId]
    );
    const [[{ courses }]] = await pool.query(
      'SELECT COUNT(*) AS courses FROM enrollments WHERE student_id = ?', [studentId]
    );
    const [[{ certs }]]   = await pool.query(
      'SELECT COUNT(*) AS certs FROM certificates WHERE student_id = ?', [studentId]
    );
    const [[{ points }]]  = await pool.query(
      'SELECT COALESCE(SUM(points),0) AS points FROM student_points WHERE student_id = ?', [studentId]
    );

    const fields     = ['full_name','university','major','bio','skills','cv_link'];
    const filled     = fields.filter(f => profile?.[f]?.toString().trim()).length;
    const completion = Math.round((filled / fields.length) * 100);

    
    const recommendations = [];
    if (completion < 80)           recommendations.push({ icon:'👤', title:'Complete your profile', desc:`Your profile is ${completion}% complete. A full profile gets 3× more views.`,    priority:'high'   });
    if (appStats.total === 0)      recommendations.push({ icon:'💼', title:'Start applying',         desc:'You haven\'t applied to any jobs yet. Browse the job board today!',              priority:'high'   });
    if (courses === 0)             recommendations.push({ icon:'📚', title:'Enroll in a course',     desc:'Learning Hub has free courses. Enrolling earns points and builds your profile.', priority:'medium' });
    if (certs === 0 && courses > 0)recommendations.push({ icon:'🏆', title:'Complete a course',      desc:'Finishing a course earns you a downloadable certificate and 100 points.',        priority:'medium' });

    
    const config        = GOAL_CONFIG[goal] || null;
    const studentSkills = (profile?.skills || '').toLowerCase();

    let skillGaps, careerPaths;

    if (config) {
      
      skillGaps = config.skillGaps.filter(gap => {
        const gapKey = gap.skill.toLowerCase().split('/')[0].trim().split(' ')[0];
        return !studentSkills.includes(gapKey);
      });

      if (skillGaps.length === 0) {
        skillGaps = [{
          skill : '🎉 All core skills covered!',
          why   : `You already have the key skills for ${config.label}. Focus on building projects!`,
          course: '',
        }];
      }

      
      const matchedCount = config.requiredSkills.filter(s => studentSkills.includes(s)).length;
      const ratio        = matchedCount / config.requiredSkills.length;

      careerPaths = config.careerPaths.map(p => ({
        ...p,
        match: Math.round(p.match * (0.5 + ratio * 0.5)),
      }));

    } else {
      
      const hasReact  = studentSkills.includes('react');
      const hasNode   = studentSkills.includes('node');
      const hasPython = studentSkills.includes('python');
      const hasSQL    = studentSkills.includes('sql');

      skillGaps   = [];
      careerPaths = [];

      if (!hasReact)  skillGaps.push({ skill:'React.js',  why:'Required in 78% of frontend job postings',          course:'React for Beginners'        });
      if (!hasNode)   skillGaps.push({ skill:'Node.js',   why:'Most needed backend skill for web developers',       course:'Node.js & Express API'      });
      if (!hasSQL)    skillGaps.push({ skill:'SQL/MySQL',  why:'Essential for almost every developer role',          course:'Database Design with MySQL' });
      if (!hasPython) skillGaps.push({ skill:'Python',    why:'Top language for data science and automation',       course:'Python Data Science'        });

      if (hasReact && hasNode) careerPaths.push({ path:'Full-Stack Developer', match:82 });
      if (hasReact)            careerPaths.push({ path:'Frontend Developer',   match:78 });
      if (hasNode || hasSQL)   careerPaths.push({ path:'Backend Developer',    match:74 });
      if (hasPython)           careerPaths.push({ path:'Data Science',         match:70 });
      if (careerPaths.length === 0) careerPaths.push({ path:'Junior Developer', match:55 });
    }

    res.json({
      success: true,
      advice : {
        completion,
        profileCompletion: completion,
        selectedGoal     : goal,
        recommendations,
        skillGaps,
        careerPaths,
        stats: { apps: appStats.total, courses, certs, points },
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error generating career advice.' });
  }
}

async function getJobMatch(req, res) {
  try {
    const [[profile]] = await pool.query('SELECT skills FROM student_profiles WHERE user_id = ?', [req.user.id]);
    const [[job]]     = await pool.query('SELECT title, requirements FROM jobs WHERE id = ?', [req.params.jobId]);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    const studentSkills = (profile?.skills || '').toLowerCase().split(',').map(s => s.trim());
    const required      = (job.requirements || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    const matched = required.filter(r => studentSkills.some(s => s.includes(r) || r.includes(s)));
    const missing = required.filter(r => !studentSkills.some(s => s.includes(r) || r.includes(s)));
    const pct     = required.length ? Math.round((matched.length / required.length) * 100) : 50;

    res.json({ success: true, match: { percentage: pct, matched, missing } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error.' });
  }
}

module.exports = { getChatHistory, sendMessage, clearChat, analyzeCV, getCVHistory, getCareerAdvice, getJobMatch };
