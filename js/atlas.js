// iPhone Duo: the phone's status capsule (time, battery, Wi-Fi) floats over the top-right corner of
// the page, so on the Duo the header keeps its buttons clear of it. Detected from the screen's shape
// (wider for its height than other iPhones); ?duo=1 or ?duo=0 forces it on or off.
(function detectDuo() {
  const q = new URLSearchParams(location.search).get('duo');
  try { if (q === '1' || q === '0') localStorage.setItem('atlas-duo', q); } catch (e) { /* storage blocked */ }
  let pref = null;
  try { pref = localStorage.getItem('atlas-duo'); } catch (e) { /* storage blocked */ }
  const short = Math.min(screen.width, screen.height), long = Math.max(screen.width, screen.height);
  const ios = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Outer screen about 453 x 667pt; the unfolded inner screen about 640 x 910pt. No other iPhone is
  // that wide for its height, and the smallest iPad is 744pt across.
  const outer = short >= 430 && short <= 480, inner = short >= 580 && short <= 720 && long < 1000;
  const auto = /iPhone ?Duo/i.test(navigator.userAgent) || (ios && (outer || inner) && short / long > 0.62);
  document.documentElement.classList.toggle('duo', pref === '1' || (pref !== '0' && auto));
})();

const UI = {
  en: {
    signIn: 'Sign in', skip: 'Skip to content', search: 'Search courses, modules, terms', home: 'Home', languageCourses: 'Languages', courses: 'Courses', allCourses: 'All courses', practice: 'Practice', account: 'Account', profile: 'Profile',
    flashcards: 'Flashcards', quizzes: 'Quizzes', playground: 'Playground', notes: 'Notes', support: 'Support', more: 'More', otherCourses: 'Other courses',
    soon: 'Soon', comingSoon: 'Coming soon', available: 'Available', modules: 'modules', moduleLower: 'module', units: 'units', unitsTitle: 'Units', unit: 'Unit', hours: 'hours', min: 'min', module: 'Module', term: 'Term',
    heroTitle: 'Learn computer science from zero.',
    studioTitle: 'Computer science,', studioEm: 'from zero.', heroLead: 'Start with your first line of Python. Work your way up to algorithms, databases and networks with code you can run in your browser.',
    sortLab: 'Algorithm lab', sortTitle: 'Selection sort', sortStep: 'Step through', sortReset: 'Replay', sortIntro: 'Find the smallest value and move it to the front.', sortMove: (v, n) => `Place ${v} in position ${n}. The first ${n} values are sorted.`, sortFinish: 'Sorted. Every value is in ascending order.',
    readerFocus: 'Focus mode', readerExit: 'Exit focus', trackPosition: (i, n) => `Module ${i} of ${n}`, browsePath: 'View beginner path',
    startPython: 'Start with Python', noExperience: 'No experience needed. Free, no account required.', continueCourse: (c) => `Continue ${c}`,
    startFrom: 'Where are you starting from?', catalogTitle: 'All courses by subject', catalogLead: 'Every course, grouped by what it teaches. Pick a subject to see its courses in detail.', catAll: 'All subjects', nCourses: (n) => `${n} course${n === 1 ? '' : 's'}`, nLive: (n) => `${n} ready`, subjectsTitle: 'Explore by subject', nSoon: (n) => `${n} coming soon`, catShowAll: 'Show all subjects', catMore: (n) => `${n} more`, catAvail: 'Availability', catAny: (n) => `All (${n})`, catLive: (n) => `Available now (${n})`, catSoonN: (n) => `Coming soon (${n})`, catAnyLevel: 'Any level', catEmpty: 'No courses match these filters.', catClear: 'Clear filters',
    s1Title: 'I’m brand new', s1Text: 'Never written a line of code? Start with Python. The first lesson is one line long.', s1Cta: 'Start Python',
    s2Title: 'I know a little code', s2Text: 'Comfortable with variables and loops? Pick up the tools every programmer uses: the command line, Git and building real websites.', s2Cta: 'Open Command Line',
    s3Title: 'I’m taking a CS class', s3Text: 'Study Java, Data Structures & Algorithms and Discrete Math alongside your class: auto-graded Java challenges, a quiz for every module and a video for every topic.', s3Cta: 'Open Java',
    pathTitle: 'The beginner path', pathLead: 'Three stages, in an order that makes sense. Go left to right, or jump to what you need.',
    stageCode: 'Start coding', stageCodeText: 'Write programs and use the tools every programmer uses.', stageBuild: 'Build things', stageBuildText: 'Make web pages people can open and store data that lasts.', stageUnderstand: 'Understand computers', stageUnderstandText: 'What happens underneath, how to stay safe, how AI works, and the math behind it all.', stageWord: (n) => `Stage ${n}`, stepN: (n) => `Step ${n}`, stepReady: 'Ready', stepSoon: 'Being written', stepDone: 'Complete',
    howTitle: 'How every module works',
    how1: 'Read', how1Text: 'A short lesson: why it matters, the key ideas and the mistakes to avoid.',
    how2: 'Run', how2Text: 'Examples you can edit and run in your browser. Nothing to install.',
    how3: 'Practice', how3Text: 'Coding challenges checked instantly, a quiz, and flashcards that come back right before you forget them.',
    how4: 'Watch', how4Text: 'A hand-picked video for every topic from university and teaching channels.',
    nextTitle: 'After the beginner path', nextLead: 'Bigger languages, algorithms and how real systems work.',
    startJava: 'Start the Java course', browse: 'Browse courses', continueTitle: 'Continue where you left off', continueBtn: 'Continue', startBtn: 'Start',
    certTitle: 'Course certificate', certLocked: 'Finish every module and pass every quiz with 60% or more to earn your certificate.', certModules: (a, b) => `${a} / ${b} modules complete`, certQuizzes: (a, b) => `${a} / ${b} quizzes passed`, certEarned: 'Certificate earned', certEarnedText: 'You finished every module and passed every quiz.', certView: 'View certificate', certOf: 'Certificate of completion', certThat: 'This certifies that', certDone: 'has completed the course', certDetail: (m, h, q) => `${m} modules · about ${h} hours · ${q}% average quiz score`, certOn: (d) => `Completed on ${d}`, certName: 'Name on the certificate', certPrint: 'Print or save as PDF', certNotYet: 'This certificate is not earned yet.', certBack: 'Back to the course', certFrom: 'CS Course Atlas',
    vizStep: 'Step through', vizHint: 'Run line by line and watch the variables change', vizSteps: (n) => `${n} steps recorded`, vizStepOf: (a, b) => `Step ${a} of ${b}`, vizBack: 'Back', vizNext: 'Next', vizFirst: 'First step', vizLast: 'Last step', vizClose: 'Close', vizAbout: (n) => `About to run line ${n}`, vizReturns: (f, v) => `${f}() returns <code>${v}</code>`, vizEnd: 'The program finished.', vizCrashed: (n) => `The program stopped with an error on line ${n}.`, vizGlobals: 'Global variables', vizNoVars: 'No variables yet', vizNothing: 'Nothing printed yet', vizCapped: 'Stopped after 600 steps. Try a smaller input to see the whole run.',
    notesDownload: 'Download all (.md)', pageKind: 'Page', challengeKind: 'Challenge', pgShare: 'Share', pgShareHint: 'Copy a link that opens this code in the playground', linkCopied: 'Link copied. Anyone who opens it sees this code.', copyThisLink: 'Copy this link:', pgShared: 'a shared link', pgBadLink: 'That code link is broken, so the playground opened as usual.', pgTooLong: 'This code is too long for a link (8,000 characters max).',
    gitNoRepo: (p) => `There is no Git repository in ${p}`, gitExtraRepo: (p) => `${p} should not be a Git repository`, gitHead: (a, b) => `You are on branch ${a}, expected ${b}`, gitNoBranch: (b) => `Branch ${b} is missing`, gitExtraBranch: (b) => `Branch ${b} should not exist`, gitCommits: (b, a, w) => `Commits on ${b}: ${a} (expected ${w})`, gitTracked: (b, a, w) => `Files committed on ${b}: ${a} (expected ${w})`, gitStatus: (a, w) => `git status -s shows ${a} (expected ${w})`, gitRepoNote: (r, h, n) => `[${r}: Git repository on branch ${h}, ${n} commit${n === 1 ? '' : 's'}]`,
    bkShort: 'Backup', bkTitle: 'Back up your progress', bkLead: 'Without an account, your progress lives only in this browser. Download a backup file to keep it safe or move it to another device; restoring merges it with what is here and never deletes anything.', bkSignedIn: 'You are signed in, so your progress already syncs to your account. A file backup is an extra copy you control.', bkDownload: 'Download backup', bkRestore: 'Restore from file', bkRestored: (n) => `Restored. ${n} new completed module${n === 1 ? '' : 's'} or solved challenge${n === 1 ? '' : 's'} added.`, bkBadFile: 'That file is not a CS Course Atlas backup.', scShort: 'Shortcuts', scTitle: 'Keyboard shortcuts', scSearch: 'Search', scHelp: 'Show this list', scRunPg: 'Run code in the playground', scRunCh: 'Check a challenge', scIndent: 'Indent in an editor', scQuizPick: 'Pick a quiz answer', scQuizNext: 'Next question', scFlip: 'Flip a flashcard', scSpace: 'Space', scRate: 'Flashcards: still learning / I know it', scStep: 'Visualizer: step back / forward', scClose: 'Close search or this dialog', celTitle: (c) => `You finished ${c}!`, celLead: (n) => `All ${n} modules done. Here is what you can do next:`, celCertLeft: (n) => `Pass ${n} more quiz${n === 1 ? '' : 'zes'} with 60% or more to earn the certificate.`, undefTip: 'Your function gave back `undefined`: it probably never `return`s its result. Add `return` before the value.', noneTip: 'Your function gave back `None`: it probably computes the answer but never `return`s it. Add `return` before the result.', chStepHint: 'Run your code line by line on the first test, in the playground', chStepComment: 'the first test of the challenge:', retryMissed: (n) => `Retry the ${n} I missed`, retryAll: 'Take the whole quiz', missedRound: 'missed questions', yourAnswer: 'Your answer', checkAnswer: 'Check answer', predictPlaceholder: 'Type exactly what the program prints…', predictRight: 'Exactly right. You read the code like the computer does.', predictEmpty: 'Type the output first.', predictCount: (a, b) => `You wrote ${a} line${a === 1 ? '' : 's'}; the program prints ${b}.`, predictLine: (n) => `Close: line ${n} is not what the program prints. Trace that part again.`, wholeCourse: (c) => `${c}: whole course`, wholeCourses: 'Whole courses', courseQuizBtn: 'Course review quiz', courseCardsBtn: 'All the course terms', cheatSheet: 'Cheat sheet', cheatSheetOf: (c) => `${c}: cheat sheet`, printSheet: 'Print or save as PDF', cheatLead: 'Every module on one page: the key ideas, the mistakes to avoid and the terms. Good for review before a quiz.', watchOut: 'Watch out for', dailyTitle: 'Today’s challenge', dailyGo: 'Solve it', termRan: (n) => `${n} command${n === 1 ? '' : 's'} ran in the practice terminal`, terminal: 'Terminal', startingFiles: 'Starting files', loadingWord: 'Loading…', emptyHome: '~/ (empty)', shellFailed: 'The practice terminal could not load. Check your connection and try again.', noCommands: 'No commands yet.', shMissing: (p) => `${p} is missing`, shExtra: (p) => `${p} should not be there`, shContent: (p) => `${p} has different contents`, shMode: (p, a, b) => `${p} has permissions ${a}, expected ${b}`, shNotExec: (p) => `${p} is not executable`, shExec: (p) => `${p} should not be executable`, shFilesLabel: 'Your files and folders end up right', shRepoLabel: 'Your files and Git repository end up right', shOutLabel: 'It prints the right output', nothingPrinted: '(nothing)',
    ofModules: (a, b) => `${a} of ${b} modules complete`, courseDone: 'Course complete. Nice work.',
    coursesTitle: 'Courses', coursesLead: 'New to programming? Follow the beginner path in order: all nine courses are ready. After it come Java and the next-level courses; the ones still being written show their outline, and you can vote for what you want next.',
    plannedTitle: 'Planned courses', plannedNote: 'Beginner courses first. Vote for the ones you want next.', javaTrack: 'Java course', studyTools: 'Study tools',
    toolFlash: 'Spaced review of the key terms.', toolQuiz: 'Check yourself after each module.', toolPlay: 'Run Java, C++, Python and JS.', toolNotes: 'Your notes, saved per module.',
    notifyMe: 'Notify me when it opens', notified: 'Saved: it will show up here when it opens',
    soonNotice: 'This course is being written. The outline below is final; lessons, examples and quizzes are not published yet.',
    totalTime: 'total', difficulty: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
    topics: 'topics', examples4: 'Examples in 4 languages', examples2: 'Examples in Java and Python', overview: 'Overview', examples: 'Examples', terms: 'Terms', quiz: 'Quiz',
    why: 'Why it matters', objectives: 'By the end you can', before: 'Before you start', pitfalls: 'Common mistakes', takeaways: 'Key takeaways', resources: 'Further reading',
    prereq: 'Builds on', seeExamples: 'See the examples →', fullProgram: 'Full program', output: 'Output', copy: 'Copy', copied: 'Copied', explanation: 'What’s happening',
    practiceProblems: 'Practice problems', selfCheck: 'Check yourself', selfCheckHint: 'Answer out loud first, then check the lesson and examples.', selfCheckLead: 'Answer each one in your head first, then open it to compare with the answer.', fullWorked: 'Full worked problem', paperExamples: 'Worked examples on paper', stepOfN: (a, b) => `Step ${a} of ${b}`, nextStep: 'Next step', showAllSteps: 'Show all steps', startOver: 'Start over', yourScratch: 'Your scratch paper', scratchPlaceholder: 'Work it out here, the way you would on paper…', notepad: 'Notepad', finalAnswer: 'Final answer', paperRight: 'Correct! Compare your working with the full solution below.', paperWrong: 'Not quite. Check your working, or open the hint.', paperEmpty: 'Type your final answer first.', answerLabel: 'Answer',
    markDone: 'Mark module complete', marked: 'Completed ✓', unmarked: 'Marked as not complete', prev: '← Previous', next: 'Next →', nextCourse: (c) => `Next course: ${c} →`, reviewBtn: 'Review', wholePath: 'Whole beginner path (9 courses)', courseFinished: (c) => `🎉 You finished ${c}! Every module is complete.`,
    question: (a, b) => `Question ${a} of ${b}`, correct: 'Correct.', notQuite: 'Not quite.', nextQ: 'Next question', finish: 'See score', retry: 'Try again',
    scoreText: (a, b) => `${a} of ${b} correct`, again: 'Still learning', gotIt: 'I know it', tapFlip: 'Tap to see the definition', cardOf: (a, b) => `Card ${a} of ${b}`,
    practiceLead: 'Check what stuck. Quizzes give instant feedback, flashcards drill the terms from each module, challenges check the code you write, and projects put it all together.', pickModule: 'Module',
    editProfile: 'Edit profile', signOut: 'Sign out', modulesComplete: 'Modules complete', streak: 'Study streak', days: 'days', quizAvg: 'Quiz average', across: 'across 4 quizzes',
    timeStudied: 'Time studied', thisMonth: 'this month', yourCourses: 'Your courses', progressUnit: (c) => `${c} progress by unit`, recent: 'Recent activity', prefs: 'Preferences',
    language: 'Language', languageSub: 'Lessons, quizzes and menus', theme: 'Theme', themeSub: 'Follows your device by default', system: 'System', light: 'Light', dark: 'Dark',
    exLang: 'Example language', exLangSub: 'Shown first in every code example', goal: 'Daily goal', goalSub: 'Used for your streak',
    comments: 'Show code comments', commentsSub: 'Inline explanations in examples', weekly: 'Weekly progress email', weeklySub: 'A short summary every Monday',
    methods: 'Sign-in methods', emailPw: 'Email and password', emailPwSub: 'Add a password to sign in without Google', setUp: 'Set up', connected: 'Connected',
    deleteTitle: 'Delete account', deleteText: 'Permanently removes your profile, progress and notes. This can’t be undone.', deleteBtn: 'Delete my account',
    signinTitle: 'Sign in', signinSub: 'Save your progress and pick up on any device.', google: 'Continue with Google', github: 'Continue with GitHub', orEmail: 'or use email', email: 'Email', password: 'Password',
    forgot: 'Forgot password?', newHere: 'New here?', create: 'Create an account', legal: 'By continuing you agree to the <a href="terms-of-use.html">Terms of Use</a> and <a href="privacy-policy.html">Privacy Policy</a>.',
    noResults: 'No matches', today: 'Today', yesterday: 'Yesterday', daysAgo: (n) => `${n} days ago`, completed: 'Completed', reviewed: 'Reviewed 12 flashcards', notFound: 'That page doesn’t exist.', notFoundText: 'The link may be old, or the address has a typo. Everything is still here:', heroLangs: 'languages',
    glossary: 'Glossary', roadmap: 'Roadmap', whatsComing: 'What’s coming', tryIt: 'Try it ▸', run: 'Run ▸', reset: 'Reset', running: 'Running…',
    pgLead: 'Write and run code right here. Everything runs in your browser, nothing is uploaded: Python, Java, C++, JavaScript, SQL, web pages and a practice terminal. Java and C++ download their compilers the first time you run them.',
    pgServer: 'Running this language needs the code server, which is on the roadmap. Here is the output this example prints:', pgServerNoExpected: 'Running this language needs the code server, which is on the roadmap. Switch to JavaScript or Python to run code now.',
    pgDone: (ms) => `Finished in ${ms} ms`, pgTimeout: 'Stopped after 3 seconds (infinite loop?)', pgEmpty: '(no output)', pgLoaded: (m) => `Loaded from ${m}`,
    notesLeadIn: 'One page of notes per module, saved to your account and synced to every device you sign in on.', notesLead: 'One page of notes per module, saved on this device. With an account they sync everywhere.', notePlaceholder: 'What clicked? What confused you? Write it in your own words.', myNotes: 'My notes', predictMode: 'Guess first', predictFirst: 'What will this program print? Decide first, then check.', showOutput: 'Show the output',
    savedDevice: 'Saved on this device', notesFor: 'Notes for', words: 'words',
    glossaryLead: (n) => `${n} terms from the published courses, each linked to the module that teaches it.`, filterTerms: 'Filter terms', all: 'All', fromModule: (m) => `From ${m} →`,
    roadmapLead: 'Where CS Course Atlas is going. Vote for what you want next.', live: 'Live', building: 'In progress', planned: 'Planned', vote: '▲ Vote', voted: '▲ Voted',
    achievements: 'Achievements', earned: (a, b) => `${a} of ${b} earned`,
    studyPlan: 'Study plan', planLead: 'Pick a course and how much time you have; we lay out the rest of it week by week.', hoursWeek: 'Hours per week', startOn: 'Start on', finishBy: 'Finish by', weeksLeft: 'weeks', modulesLeft: 'modules left', weekN: (n) => `Week ${n}`, thisWeek: 'This week', planHome: (d, c) => `At your pace you’ll finish ${c} by <b>${d}</b>.`, editPlan: 'Edit plan', allDone: 'Every module of this course is complete. Time for the next one.', addCalendar: 'Add to calendar', reminders: 'Weekly reminder', 
    videos: 'Videos', fullSeries: 'Full video series', courseSeries: 'Full course series', watchTopic: 'Watch a video on this topic', watchWait: 'Watch while you wait', videosLead: 'A full series for the module, then one video per topic. All from university or well-known teaching channels; they open on YouTube.', videoCount: (n) => `${n} videos`, onYoutube: 'YouTube', javaLoading: 'Loading Java (first run only, about 20 seconds)…', cppLoading: (p) => `Downloading the C/C++ compiler (first run only): ${p}%`, cppPreparing: 'Starting the C/C++ compiler…', compiling: 'Compiling…', compileFailed: 'Your code did not compile:', javaFailed: 'Could not load Java. Check your connection and try again.', cppFailed: 'Could not load the C++ compiler. Check your connection and try again.', cppNoExceptions: 'Tip: C++ exceptions (try, throw, catch) are not available in the browser playground. Check values with if statements instead.', javaBusy: 'Java is still running the previous program. Reload the page to stop it.', pgCompiledRan: (c, r) => `Compiled in ${c} ms, ran in ${r} ms`, pyLoading: 'Loading Python (first run only, a few seconds)…', pyTimeout: 'Stopped after 10 seconds (infinite loop?)', pyFailed: 'Could not load Python. Check your connection and try again.', pythonExamples: 'Runnable Python examples', jsExamples: 'Runnable JavaScript examples', cExamples: 'Runnable C examples', asmExamples: 'x86-64 Linux assembly (NASM)', asmHint: 'Runs on x86-64 Linux with NASM: assemble with nasm -f elf64, then link with ld (or with gcc when the program defines main). Browsers cannot run it, so there is no Try it button; the output below was recorded from a real run.', cppExamples: 'Runnable C++ examples', javaExamples: 'Runnable Java examples', challenges: 'Challenges', seeTables: 'See the tables', sqlMatch: 'Your result matches. Nice work!', sqlNoMatch: (a, b) => `Not quite: your query returned ${a} row(s); the expected result has ${b}. Compare the two below.`, yourResult: 'Your result', expectedResult: 'Expected result', noRowsReturned: '(no rows returned)', sqlDiffers: 'Not quite: you have the right number of rows, but some values differ. Compare the two below.', sqlError: 'Your query has an error:', challengesPageLead: 'Write code, run terminal and Git commands, or predict what a program prints, and get it checked instantly. Everything runs in your browser.', nextUnsolved: 'Next challenge', allSolvedCh: 'Every challenge solved. Impressive.', solvedWord: 'solved', hubChallengeText: 'Code, terminal, Git and predict-the-output challenges, checked instantly with clear feedback.', challengesLead: 'Write the function, then run the tests. They run in your browser and check your answer instantly.', solvedOf: (a, b) => `${a} of ${b} solved.`, solved: 'Solved', runTests: 'Run tests', yourCode: 'your code', hint: 'Hint', showSolution: 'Show a solution', solutionAfter: 'A solution unlocks after two tries.', runningTests: 'Running the tests…', codeError: 'Your code has an error before the tests could run:', allPassed: 'All tests passed. Nice work!', passedOf: (a, b) => `${a} of ${b} tests passed. Check the ones marked ✗.`, got: 'got', expected: 'expected', printedOutput: 'Your print output', challengeSolved: '🎉 Challenge solved!', challengeSolvedIn: (m) => `Solved a challenge in ${m}`, mixedReview: 'Mixed review', quizKeys: 'Tip: press 1–4 to answer, Enter for next', mixedReviewOption: (n) => `★ Mixed review (${n} module${n === 1 ? '' : 's'})`, mixDeckDone: 'You know every card in this review.', dueOption: (n) => `⏰ Due for review (${n})`, dueEmpty: 'Nothing is due right now. Cards you mark come back after 1, 3, 7, 16 and 35 days, right before you would forget them.', dueNext: (d) => `Next card comes back ${d}.`, dueDone: 'Review done for today. These cards will come back later.', dueWord: 'due today', reviewedOf: (a, b) => `${a} of ${b} reviewed`, dueChip: (n) => `${n} card${n === 1 ? '' : 's'} to review`, inDays: (n) => (n <= 1 ? 'tomorrow' : `in ${n} days`), loadingLessons: 'Loading lessons…', lessonsFailed: 'Could not load these lessons. Check your connection.', practiceHub: 'Practice home', hubQuizText: 'A short quiz for every module, with an explanation for every answer.', hubFlashText: 'Every key term as a card. Mark the ones you know and keep reviewing the rest.', taken: 'taken', average: 'average', cards: 'cards', known: 'known', suggested: 'Suggested next', takeQuiz: 'Take the quiz', reviewCards: 'Review the cards', quizzesLead: 'Pick a module and check what stuck. Every answer comes with an explanation, and your best score is saved.', timedMode: 'Timed', timedHint: `${30} seconds per question, like a real test`, timeUp: 'Time’s up.', secondsLeft: 'Seconds left', flashLead: 'Flip each card, then mark it. Cards you know come back for review right before you would forget them.', yourScores: 'Your best scores', notTaken: 'not taken', knownOf: (a, b) => `${a} of ${b} known`, knownBadge: 'known', shuffle: 'Shuffle', resetDeck: 'Reset deck', flashKeys: 'Space flips · ← still learning · → I know it', deckDone: 'You know every card in this module.', sideBeginner: 'Beginner path', sideNext: 'Next level', pathTotals: (m, h) => `${m} modules, about ${h} hours of lessons in all.`, alsoPlanned: 'Also on the way:', sqlExamples: 'Real SQLite queries', sqlLoading: 'Loading SQLite (first run only)…', sqlFailed: 'Could not load SQLite. Check your connection and try again.', syllabus: 'What you will learn', outlineNotice: 'This course is being written now. The outline below is final: each module will have a lesson, examples you can run, practice, a quiz and videos.', soonNoticePlanned: 'This course is planned. Vote for it so we know to write it sooner.', wantThis: '▲ I want this course', meanwhile: 'Get ready with these courses first', pathStep: 'beginner path step', levelWord: 'level', seeOutline: 'See outline', webExamples: 'Live web pages', preview: 'Live preview', rendered: 'Rendered', pgHtmlSample: 'A web page: edit it and press Run', showPw: 'Show password', hidePw: 'Hide password', show: 'Show', hide: 'Hide', signupSub: 'Free. Your progress, notes and quiz scores are saved and follow you to any device.', orSignupEmail: 'or sign up with email', createFree: 'Create free account', userHint: '3–32 characters: letters, numbers, dot, underscore or dash.', pwHint: 'At least 8 characters.', accountTitle: 'Account', displayName: 'Display name', saveChanges: 'Save changes', saved: 'Saved', changePw: 'Change password', currentPw: 'Current password', newPw: 'New password', pwChanged: 'Password changed', googleNoPw: (p) => `You sign in with ${p}, so there is no password to manage here.`, saveTitle: 'Keep your progress', saveText: 'It is only on this device right now. A free account saves it and syncs it everywhere.', expand: 'show modules', collapse: 'hide modules', fullSession: 'Full session', week1: 'week', coursesReady: 'courses ready', course: 'Course', trackCourse: (c) => `${c} course`, terminalExamples: 'Real terminal sessions', terminalHint: 'Run this in an empty folder. Lines starting with $ are what you type; the rest is what the computer printed when we ran the session for real. Copy gives you just the commands.', terminalOut: 'Terminal', report: 'Report a problem with this module', programs: 'programs', languagesWord: 'languages', waitLead: 'Series that cover these modules, each listed once.',
    signedInWith: (p) => `Signed in with ${p}`, syncedAt: (tm) => `Progress synced at ${tm}`, syncPending: 'Syncing progress…', day: 'day', acrossN: (n) => `across ${n} ${n === 1 ? 'quiz' : 'quizzes'}`, noQuizYet: 'No quizzes taken yet',
    modulesWithNotes: 'modules with notes', noActivity: 'Complete a module, take a quiz or write a note and it shows up here.', typeDelete: 'Type DELETE to confirm', deleteViaSupport: 'Ask support to delete it',
    privacy: 'Privacy', terms: 'Terms', contact: 'Contact', checkingSession: 'Checking your account…', emailOrUser: 'Email or username', username: 'Username', confirmPw: 'Confirm password',
    haveAccount: 'Have an account?', pwMismatch: 'The passwords don’t match.', working: 'One moment…', signinFailed: 'Sign-in didn’t complete. Please try again.', welcome: (n) => (n ? `Signed in as ${n}` : 'Signed in'),
    cfTitle: 'Confirm your email', cfText: (e) => `We sent a 6-digit code to <b>${e}</b>. Enter it here to confirm your account.`, cfCode: '6-digit code', cfBtn: 'Confirm', cfResend: 'Send a new code', cfSent: 'New code sent. Check your inbox (and spam).', cfDone: 'Email confirmed. Thank you!', cfLater: 'Later', emailConfirmed: 'Confirmed', emailNotConfirmed: 'Not confirmed', emailMeCode: 'Email me a code instead', emailCodeSent: 'If that account has a confirmed email, we sent it a 6-digit code. It works for 30 minutes.', needIdentity: 'Enter your email or username first.', projects: 'Projects', projectOne: 'Project', projectsLead: 'Build something real, one checked step at a time. Each step adds to the code from the last one, and the site tells you instantly when it works.', hubProjectText: 'Multi-step builds: each step is checked instantly and adds to the last.', projectSteps: (n) => `${n} steps`, projectMinutes: (n) => `≈ ${n} min`, projectDone: '🏁 Project complete!', projectDoneIn: (m) => `Finished the project ${m}`, startProject: 'Start project', continueProject: 'Continue', projectCompleteLabel: 'Complete', stepOf: (a, b) => `${a} of ${b} steps done`, projectsForCourse: 'Build a project', projectCourse: 'Course', allProjects: 'All projects', projectsHomeTitle: 'Build real projects', projectsHomeLead: 'Guided builds where every step is checked the moment you finish it. The fastest way to make what you learned stick.', projectNextTitle: 'Put it into practice', projectNextLead: 'Use what this course teaches to build something real, one checked step at a time.', projectContinue: 'Continue', rcTitle: 'Recovery codes', rcSub: 'Each code resets your password once if you forget it. Keep them somewhere safe, like a password manager or a printed page.', rcSaveTitle: 'Save your recovery codes', rcSaveText: 'If you ever forget your password, one of these codes lets you set a new one. Each works once. This is the only time they are shown.', rcCopy: 'Copy codes', rcCopied: 'Codes copied', rcDownload: 'Download .txt', rcDone: 'I saved them', rcLeft: (a, b) => `${a} of ${b} codes left.`, rcNone: 'You have no recovery codes yet. Make some so a forgotten password never locks you out.', rcLow: 'Running low: make a fresh set.', rcMake: 'Make new codes', rcMakeHint: 'Your old codes stop working when you make new ones.', rcFileHead: 'CS Course Atlas recovery codes', rcFileUse: 'Use one on the sign-in page: Forgot password? Each code works once.', recoverTitle: 'Reset your password', recoverSub: 'Use one of the recovery codes you saved when you created your account, or a code we email you.', recoveryCode: 'Recovery code', recoverBtn: 'Reset password', backToSignIn: 'Back to sign in', noCode: 'No recovery code?', contactUs: 'Contact support', pwReset: (n) => `Password reset. You are signed in (${n} recovery code${n === 1 ? '' : 's'} left).`, recoverOff: 'Password reset is being switched on. Until then, contact support and we will reset it for you.', codeHint: 'A recovery code like K7QM-3XRP-W9TD, or the 6-digit code from our email.',
    serverSlow: 'The server is waking up. Try again in a few seconds.', signedOut: 'Signed out', accountDeleted: 'Your account was deleted', savedAccount: 'Saved to your account'
  },
  es: {
    signIn: 'Iniciar sesión', skip: 'Saltar al contenido', search: 'Busca cursos, módulos, términos', home: 'Inicio', languageCourses: 'Lenguajes', courses: 'Cursos', allCourses: 'Todos los cursos', practice: 'Práctica', account: 'Cuenta', profile: 'Perfil',
    flashcards: 'Tarjetas', quizzes: 'Cuestionarios', playground: 'Editor', notes: 'Notas', support: 'Soporte', more: 'Más', otherCourses: 'Otros cursos',
    soon: 'Pronto', comingSoon: 'Próximamente', available: 'Disponible', modules: 'módulos', moduleLower: 'módulo', units: 'unidades', unitsTitle: 'Unidades', unit: 'Unidad', hours: 'horas', min: 'min', module: 'Módulo', term: 'Término',
    heroTitle: 'Aprende ciencias de la computación desde cero.',
    studioTitle: 'Informática,', studioEm: 'desde cero.', heroLead: 'Empieza con tu primera línea de Python. Avanza hasta algoritmos, bases de datos y redes con código que puedes ejecutar en tu navegador.',
    sortLab: 'Laboratorio de algoritmos', sortTitle: 'Ordenación por selección', sortStep: 'Avanzar', sortReset: 'Repetir', sortIntro: 'Busca el valor más pequeño y muévelo al principio.', sortMove: (v, n) => `Coloca ${v} en la posición ${n}. Los primeros ${n} valores están ordenados.`, sortFinish: 'Listo. Todos los valores están en orden ascendente.',
    readerFocus: 'Modo de lectura', readerExit: 'Salir del modo de lectura', trackPosition: (i, n) => `Módulo ${i} de ${n}`, browsePath: 'Ver la ruta para principiantes',
    startPython: 'Empieza con Python', noExperience: 'No necesitas experiencia. Gratis y sin cuenta.', continueCourse: (c) => `Continuar ${c}`,
    startFrom: '¿Desde dónde empiezas?', catalogTitle: 'Todos los cursos por tema', catalogLead: 'Todos los cursos, agrupados por lo que enseñan. Elige un tema para ver sus cursos en detalle.', catAll: 'Todos los temas', nCourses: (n) => `${n} curso${n === 1 ? '' : 's'}`, nLive: (n) => `${n} ${n === 1 ? 'disponible' : 'disponibles'}`, subjectsTitle: 'Explora por tema', nSoon: (n) => `${n} próximamente`, catShowAll: 'Ver todos los temas', catMore: (n) => `${n} más`, catAvail: 'Disponibilidad', catAny: (n) => `Todos (${n})`, catLive: (n) => `Disponibles ya (${n})`, catSoonN: (n) => `Próximamente (${n})`, catAnyLevel: 'Cualquier nivel', catEmpty: 'Ningún curso coincide con estos filtros.', catClear: 'Quitar filtros',
    s1Title: 'Soy completamente nuevo', s1Text: '¿Nunca has escrito código? Empieza con Python. La primera lección es de una sola línea.', s1Cta: 'Empezar Python',
    s2Title: 'Sé un poco de código', s2Text: '¿Ya manejas variables y ciclos? Aprende las herramientas que usa todo programador: la línea de comandos, Git y crear sitios web reales.', s2Cta: 'Abrir Línea de comandos',
    s3Title: 'Estoy en una clase de CS', s3Text: 'Estudia Java, Estructuras de datos y algoritmos y Matemáticas discretas junto a tu clase: retos de Java con calificación automática, un cuestionario por módulo y un video por tema.', s3Cta: 'Abrir Java',
    pathTitle: 'La ruta para principiantes', pathLead: 'Tres etapas en un orden lógico. Ve de izquierda a derecha o salta a lo que necesites.',
    stageCode: 'Empieza a programar', stageCodeText: 'Escribe programas y usa las herramientas de todo programador.', stageBuild: 'Construye cosas', stageBuildText: 'Crea páginas web que otros pueden abrir y guarda datos que perduran.', stageUnderstand: 'Entiende las computadoras', stageUnderstandText: 'Qué pasa por dentro, cómo protegerte, cómo funciona la IA y las matemáticas detrás de todo.', stageWord: (n) => `Etapa ${n}`, stepN: (n) => `Paso ${n}`, stepReady: 'Listo', stepSoon: 'En preparación', stepDone: 'Completado',
    howTitle: 'Cómo funciona cada módulo',
    how1: 'Lee', how1Text: 'Una lección corta: por qué importa, las ideas clave y los errores a evitar.',
    how2: 'Ejecuta', how2Text: 'Ejemplos que puedes editar y ejecutar en tu navegador. Nada que instalar.',
    how3: 'Practica', how3Text: 'Retos de código revisados al instante, un cuestionario y tarjetas que vuelven justo antes de que las olvides.',
    how4: 'Mira', how4Text: 'Un video elegido para cada tema, de canales universitarios y de enseñanza.',
    nextTitle: 'Después de la ruta para principiantes', nextLead: 'Lenguajes más grandes, algoritmos y cómo funcionan los sistemas reales.',
    startJava: 'Empezar el curso de Java', browse: 'Ver cursos', continueTitle: 'Continúa donde te quedaste', continueBtn: 'Continuar', startBtn: 'Empezar',
    certTitle: 'Certificado del curso', certLocked: 'Termina todos los módulos y aprueba cada cuestionario con 60% o más para obtener tu certificado.', certModules: (a, b) => `${a} / ${b} módulos completados`, certQuizzes: (a, b) => `${a} / ${b} cuestionarios aprobados`, certEarned: 'Certificado obtenido', certEarnedText: 'Terminaste todos los módulos y aprobaste cada cuestionario.', certView: 'Ver certificado', certOf: 'Certificado de finalización', certThat: 'Se certifica que', certDone: 'completó el curso', certDetail: (m, h, q) => `${m} módulos · unas ${h} horas · ${q}% de promedio en cuestionarios`, certOn: (d) => `Completado el ${d}`, certName: 'Nombre en el certificado', certPrint: 'Imprimir o guardar como PDF', certNotYet: 'Este certificado aún no se ha obtenido.', certBack: 'Volver al curso', certFrom: 'CS Course Atlas',
    vizStep: 'Paso a paso', vizHint: 'Ejecuta línea por línea y mira cómo cambian las variables', vizSteps: (n) => `${n} pasos registrados`, vizStepOf: (a, b) => `Paso ${a} de ${b}`, vizBack: 'Atrás', vizNext: 'Siguiente', vizFirst: 'Primer paso', vizLast: 'Último paso', vizClose: 'Cerrar', vizAbout: (n) => `A punto de ejecutar la línea ${n}`, vizReturns: (f, v) => `${f}() devuelve <code>${v}</code>`, vizEnd: 'El programa terminó.', vizCrashed: (n) => `El programa se detuvo con un error en la línea ${n}.`, vizGlobals: 'Variables globales', vizNoVars: 'Aún no hay variables', vizNothing: 'Aún no se imprimió nada', vizCapped: 'Se detuvo tras 600 pasos. Prueba con una entrada más pequeña para ver toda la ejecución.',
    notesDownload: 'Descargar todo (.md)', pageKind: 'Página', challengeKind: 'Reto', pgShare: 'Compartir', pgShareHint: 'Copia un enlace que abre este código en el editor', linkCopied: 'Enlace copiado. Quien lo abra verá este código.', copyThisLink: 'Copia este enlace:', pgShared: 'un enlace compartido', pgBadLink: 'Ese enlace de código está dañado, así que el editor se abrió como siempre.', pgTooLong: 'Este código es demasiado largo para un enlace (máximo 8.000 caracteres).',
    gitNoRepo: (p) => `No hay un repositorio de Git en ${p}`, gitExtraRepo: (p) => `${p} no debería ser un repositorio de Git`, gitHead: (a, b) => `Estás en la rama ${a}, se esperaba ${b}`, gitNoBranch: (b) => `Falta la rama ${b}`, gitExtraBranch: (b) => `La rama ${b} no debería existir`, gitCommits: (b, a, w) => `Commits en ${b}: ${a} (se esperaba ${w})`, gitTracked: (b, a, w) => `Archivos con commit en ${b}: ${a} (se esperaba ${w})`, gitStatus: (a, w) => `git status -s muestra ${a} (se esperaba ${w})`, gitRepoNote: (r, h, n) => `[${r}: repositorio de Git en la rama ${h}, ${n} commit${n === 1 ? '' : 's'}]`,
    bkShort: 'Respaldo', bkTitle: 'Respalda tu progreso', bkLead: 'Sin cuenta, tu progreso vive solo en este navegador. Descarga un archivo de respaldo para guardarlo o pasarlo a otro dispositivo; restaurarlo lo combina con lo que hay aquí y nunca borra nada.', bkSignedIn: 'Iniciaste sesión, así que tu progreso ya se sincroniza con tu cuenta. Un respaldo en archivo es una copia extra que tú controlas.', bkDownload: 'Descargar respaldo', bkRestore: 'Restaurar desde archivo', bkRestored: (n) => `Restaurado. Se agregaron ${n} módulo${n === 1 ? '' : 's'} completado${n === 1 ? '' : 's'} o reto${n === 1 ? '' : 's'} resuelto${n === 1 ? '' : 's'}.`, bkBadFile: 'Ese archivo no es un respaldo de CS Course Atlas.', scShort: 'Atajos', scTitle: 'Atajos de teclado', scSearch: 'Buscar', scHelp: 'Mostrar esta lista', scRunPg: 'Ejecutar código en el editor', scRunCh: 'Revisar un reto', scIndent: 'Sangría en un editor', scQuizPick: 'Elegir una respuesta', scQuizNext: 'Siguiente pregunta', scFlip: 'Voltear una tarjeta', scSpace: 'Espacio', scRate: 'Tarjetas: aún aprendiendo / la sé', scStep: 'Visualizador: paso atrás / adelante', scClose: 'Cerrar la búsqueda o este diálogo', celTitle: (c) => `¡Terminaste ${c}!`, celLead: (n) => `Completaste los ${n} módulos. Esto es lo que puedes hacer ahora:`, celCertLeft: (n) => `Aprueba ${n} cuestionario${n === 1 ? '' : 's'} más con 60% o más para obtener el certificado.`, undefTip: 'Tu función devolvió `undefined`: seguramente nunca hace `return` de su resultado. Agrega `return` antes del valor.', noneTip: 'Tu función devolvió `None`: seguramente calcula la respuesta pero nunca hace `return`. Agrega `return` antes del resultado.', chStepHint: 'Ejecuta tu código línea por línea con la primera prueba, en el editor', chStepComment: 'la primera prueba del reto:', retryMissed: (n) => `Repetir ${n === 1 ? 'la que fallé' : 'las ' + n + ' que fallé'}`, retryAll: 'Hacer todo el cuestionario', missedRound: 'preguntas falladas', yourAnswer: 'Tu respuesta', checkAnswer: 'Revisar respuesta', predictPlaceholder: 'Escribe exactamente lo que imprime el programa…', predictRight: 'Exacto. Leíste el código como lo hace la computadora.', predictEmpty: 'Primero escribe la salida.', predictCount: (a, b) => `Escribiste ${a} línea${a === 1 ? '' : 's'}; el programa imprime ${b}.`, predictLine: (n) => `Casi: la línea ${n} no es lo que imprime el programa. Vuelve a seguir esa parte.`, wholeCourse: (c) => `${c}: curso completo`, wholeCourses: 'Cursos completos', courseQuizBtn: 'Cuestionario de repaso del curso', courseCardsBtn: 'Todos los términos del curso', cheatSheet: 'Hoja de repaso', cheatSheetOf: (c) => `${c}: hoja de repaso`, printSheet: 'Imprimir o guardar como PDF', cheatLead: 'Todos los módulos en una página: las ideas clave, los errores a evitar y los términos. Útil para repasar antes de un cuestionario.', watchOut: 'Cuidado con', dailyTitle: 'Reto de hoy', dailyGo: 'Resolverlo', termRan: (n) => `${n} comando${n === 1 ? '' : 's'} en la terminal de práctica`, terminal: 'Terminal', startingFiles: 'Archivos iniciales', loadingWord: 'Cargando…', emptyHome: '~/ (vacío)', shellFailed: 'La terminal de práctica no se pudo cargar. Revisa tu conexión e inténtalo otra vez.', noCommands: 'Aún no hay comandos.', shMissing: (p) => `falta ${p}`, shExtra: (p) => `${p} no debería estar`, shContent: (p) => `${p} tiene otro contenido`, shMode: (p, a, b) => `${p} tiene permisos ${a}, se esperaba ${b}`, shNotExec: (p) => `${p} no es ejecutable`, shExec: (p) => `${p} no debería ser ejecutable`, shFilesLabel: 'Tus archivos y carpetas quedan bien', shRepoLabel: 'Tus archivos y tu repositorio de Git quedan bien', shOutLabel: 'Imprime la salida correcta', nothingPrinted: '(nada)',
    ofModules: (a, b) => `${a} de ${b} módulos completados`, courseDone: 'Curso completado. ¡Buen trabajo!',
    coursesTitle: 'Cursos', coursesLead: '¿Nuevo en programación? Sigue la ruta para principiantes en orden: los nueve cursos están listos. Después vienen Java y los cursos del siguiente nivel; los que aún se escriben muestran su temario y puedes votar por lo que quieras primero.',
    plannedTitle: 'Cursos planeados', plannedNote: 'Primero los de nivel principiante. Vota por los que quieres primero.', javaTrack: 'Curso de Java', studyTools: 'Herramientas de estudio',
    toolFlash: 'Repaso espaciado de los términos clave.', toolQuiz: 'Ponte a prueba después de cada módulo.', toolPlay: 'Ejecuta Java, C++, Python y JS.', toolNotes: 'Tus notas, guardadas por módulo.',
    notifyMe: 'Avísame cuando abra', notified: 'Guardado: aparecerá aquí cuando abra',
    soonNotice: 'Este curso se está escribiendo. El temario de abajo es definitivo; las lecciones, ejemplos y cuestionarios aún no se publican.',
    totalTime: 'en total', difficulty: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
    topics: 'temas', examples4: 'Ejemplos en 4 lenguajes', examples2: 'Ejemplos en Java y Python', overview: 'Resumen', examples: 'Ejemplos', terms: 'Términos', quiz: 'Cuestionario',
    why: 'Por qué importa', objectives: 'Al terminar podrás', before: 'Antes de empezar', pitfalls: 'Errores comunes', takeaways: 'Ideas clave', resources: 'Lecturas recomendadas',
    prereq: 'Se basa en', seeExamples: 'Ver los ejemplos →', fullProgram: 'Programa completo', output: 'Salida', copy: 'Copiar', copied: 'Copiado', explanation: 'Qué está pasando',
    practiceProblems: 'Ejercicios', selfCheck: 'Ponte a prueba', selfCheckHint: 'Responde primero en voz alta y luego revisa la lección y los ejemplos.', selfCheckLead: 'Responde cada una mentalmente primero y luego ábrela para comparar con la respuesta.', fullWorked: 'Problema resuelto completo', paperExamples: 'Ejemplos resueltos en papel', stepOfN: (a, b) => `Paso ${a} de ${b}`, nextStep: 'Siguiente paso', showAllSteps: 'Ver todos los pasos', startOver: 'Empezar de nuevo', yourScratch: 'Tu hoja de borrador', scratchPlaceholder: 'Resuélvelo aquí, como lo harías en papel…', notepad: 'Libreta', finalAnswer: 'Respuesta final', paperRight: '¡Correcto! Compara tu procedimiento con la solución completa de abajo.', paperWrong: 'Todavía no. Revisa tu procedimiento o abre la pista.', paperEmpty: 'Primero escribe tu respuesta final.', answerLabel: 'Respuesta',
    markDone: 'Marcar módulo como completado', marked: 'Completado ✓', unmarked: 'Marcado como no completado', prev: '← Anterior', next: 'Siguiente →', nextCourse: (c) => `Siguiente curso: ${c} →`, reviewBtn: 'Repasar', wholePath: 'Toda la ruta para principiantes (9 cursos)', courseFinished: (c) => `🎉 ¡Terminaste ${c}! Completaste todos los módulos.`,
    question: (a, b) => `Pregunta ${a} de ${b}`, correct: 'Correcto.', notQuite: 'No exactamente.', nextQ: 'Siguiente pregunta', finish: 'Ver resultado', retry: 'Intentar de nuevo',
    scoreText: (a, b) => `${a} de ${b} correctas`, again: 'Aún aprendiendo', gotIt: 'La sé', tapFlip: 'Toca para ver la definición', cardOf: (a, b) => `Tarjeta ${a} de ${b}`,
    practiceLead: 'Comprueba qué aprendiste. Los cuestionarios corrigen al instante, las tarjetas repasan los términos de cada módulo los retos revisan el código que escribes y los proyectos lo juntan todo.', pickModule: 'Módulo',
    editProfile: 'Editar perfil', signOut: 'Cerrar sesión', modulesComplete: 'Módulos completados', streak: 'Racha de estudio', days: 'días', quizAvg: 'Promedio en cuestionarios', across: 'en 4 cuestionarios',
    timeStudied: 'Tiempo de estudio', thisMonth: 'este mes', yourCourses: 'Tus cursos', progressUnit: (c) => `Progreso en ${c} por unidad`, recent: 'Actividad reciente', prefs: 'Preferencias',
    language: 'Idioma', languageSub: 'Lecciones, cuestionarios y menús', theme: 'Tema', themeSub: 'Sigue a tu dispositivo por defecto', system: 'Sistema', light: 'Claro', dark: 'Oscuro',
    exLang: 'Lenguaje de los ejemplos', exLangSub: 'Se muestra primero en cada ejemplo', goal: 'Meta diaria', goalSub: 'Se usa para tu racha',
    comments: 'Mostrar comentarios en el código', commentsSub: 'Explicaciones dentro de los ejemplos', weekly: 'Correo semanal de progreso', weeklySub: 'Un resumen breve cada lunes',
    methods: 'Métodos de inicio de sesión', emailPw: 'Correo y contraseña', emailPwSub: 'Agrega una contraseña para entrar sin Google', setUp: 'Configurar', connected: 'Conectado',
    deleteTitle: 'Eliminar cuenta', deleteText: 'Elimina para siempre tu perfil, tu progreso y tus notas. No se puede deshacer.', deleteBtn: 'Eliminar mi cuenta',
    signinTitle: 'Iniciar sesión', signinSub: 'Guarda tu progreso y continúa en cualquier dispositivo.', google: 'Continuar con Google', github: 'Continuar con GitHub', orEmail: 'o usa tu correo', email: 'Correo', password: 'Contraseña',
    forgot: '¿Olvidaste tu contraseña?', newHere: '¿Eres nuevo?', create: 'Crear una cuenta', legal: 'Al continuar aceptas los <a href="terms-of-use.html">Términos de uso</a> y la <a href="privacy-policy.html">Política de privacidad</a>.',
    noResults: 'Sin resultados', today: 'Hoy', yesterday: 'Ayer', daysAgo: (n) => `Hace ${n} días`, completed: 'Completaste', reviewed: 'Repasaste 12 tarjetas', notFound: 'Esa página no existe.', notFoundText: 'Puede que el enlace sea antiguo o que la dirección tenga un error. Todo sigue aquí:', heroLangs: 'idiomas',
    glossary: 'Glosario', roadmap: 'Hoja de ruta', whatsComing: 'Lo que viene', tryIt: 'Probar ▸', run: 'Ejecutar ▸', reset: 'Restablecer', running: 'Ejecutando…',
    pgLead: 'Escribe y ejecuta código aquí mismo. Todo corre en tu navegador y nada se sube: Python, Java, C++, JavaScript, SQL, páginas web y una terminal de práctica. Java y C++ descargan su compilador la primera vez que los ejecutas.',
    pgServer: 'Ejecutar este lenguaje requiere el servidor de código, que está en la hoja de ruta. Esta es la salida que imprime el ejemplo:', pgServerNoExpected: 'Ejecutar este lenguaje requiere el servidor de código, que está en la hoja de ruta. Cambia a JavaScript o Python para ejecutar código ahora.',
    pgDone: (ms) => `Terminó en ${ms} ms`, pgTimeout: 'Detenido después de 3 segundos (¿bucle infinito?)', pgEmpty: '(sin salida)', pgLoaded: (m) => `Cargado desde ${m}`,
    notesLeadIn: 'Una página de notas por módulo, guardada en tu cuenta y sincronizada en cada dispositivo donde inicies sesión.', notesLead: 'Una página de notas por módulo, guardada en este dispositivo. Con una cuenta se sincronizan en todas partes.', notePlaceholder: '¿Qué entendiste? ¿Qué te confundió? Escríbelo con tus palabras.', myNotes: 'Mis notas', predictMode: 'Adivina primero', predictFirst: '¿Qué imprimirá este programa? Decide primero y luego revisa.', showOutput: 'Mostrar la salida',
    savedDevice: 'Guardado en este dispositivo', notesFor: 'Notas de', words: 'palabras',
    glossaryLead: (n) => `${n} términos de los cursos publicados, cada uno enlazado al módulo que lo enseña.`, filterTerms: 'Filtrar términos', all: 'Todos', fromModule: (m) => `De ${m} →`,
    roadmapLead: 'Hacia dónde va CS Course Atlas. Vota por lo que quieres primero.', live: 'Disponible', building: 'En progreso', planned: 'Planeado', vote: '▲ Votar', voted: '▲ Votado',
    achievements: 'Logros', earned: (a, b) => `${a} de ${b} obtenidos`,
    studyPlan: 'Plan de estudio', planLead: 'Elige un curso y cuánto tiempo tienes; organizamos el resto semana a semana.', hoursWeek: 'Horas por semana', startOn: 'Empezar el', finishBy: 'Terminas el', weeksLeft: 'semanas', modulesLeft: 'módulos restantes', weekN: (n) => `Semana ${n}`, thisWeek: 'Esta semana', planHome: (d, c) => `A tu ritmo terminarás ${c} el <b>${d}</b>.`, editPlan: 'Editar plan', allDone: 'Completaste todos los módulos de este curso. Es hora del siguiente.', addCalendar: 'Agregar al calendario', reminders: 'Recordatorio semanal', 
    videos: 'Videos', fullSeries: 'Serie completa de videos', courseSeries: 'Serie completa del curso', watchTopic: 'Mira un video sobre este tema', watchWait: 'Mira mientras esperas', videosLead: 'Una serie completa del módulo y un video por tema. Todos de canales universitarios o de enseñanza reconocidos; se abren en YouTube (en inglés).', videoCount: (n) => `${n} videos`, onYoutube: 'YouTube', javaLoading: 'Cargando Java (solo la primera vez, unos 20 segundos)…', cppLoading: (p) => `Descargando el compilador de C/C++ (solo la primera vez): ${p}%`, cppPreparing: 'Iniciando el compilador de C/C++…', compiling: 'Compilando…', compileFailed: 'Tu código no compiló:', javaFailed: 'No se pudo cargar Java. Revisa tu conexión e inténtalo de nuevo.', cppFailed: 'No se pudo cargar el compilador de C++. Revisa tu conexión e inténtalo de nuevo.', cppNoExceptions: 'Consejo: las excepciones de C++ (try, throw, catch) no están disponibles en el playground del navegador. Revisa los valores con if.', javaBusy: 'Java sigue ejecutando el programa anterior. Recarga la página para detenerlo.', pgCompiledRan: (c, r) => `Compilado en ${c} ms, ejecutado en ${r} ms`, pyLoading: 'Cargando Python (solo la primera vez, unos segundos)…', pyTimeout: 'Detenido después de 10 segundos (¿bucle infinito?)', pyFailed: 'No se pudo cargar Python. Revisa tu conexión e inténtalo de nuevo.', pythonExamples: 'Ejemplos de Python ejecutables', jsExamples: 'Ejemplos de JavaScript ejecutables', cExamples: 'Ejemplos de C ejecutables', asmExamples: 'Ensamblador x86-64 para Linux (NASM)', asmHint: 'Se ejecuta en Linux x86-64 con NASM: ensambla con nasm -f elf64 y enlaza con ld (o con gcc cuando el programa define main). Los navegadores no pueden ejecutarlo, así que no hay botón Probar; la salida de abajo se grabó en una ejecución real.', cppExamples: 'Ejemplos de C++ ejecutables', javaExamples: 'Ejemplos de Java ejecutables', challenges: 'Retos', seeTables: 'Ver las tablas', sqlMatch: '¡Tu resultado coincide! Buen trabajo.', sqlNoMatch: (a, b) => `Todavía no: tu consulta devolvió ${a} fila(s); el resultado esperado tiene ${b}. Compara ambos abajo.`, yourResult: 'Tu resultado', expectedResult: 'Resultado esperado', noRowsReturned: '(no se devolvieron filas)', sqlDiffers: 'Todavía no: tienes el número correcto de filas, pero algunos valores son distintos. Compara ambos abajo.', sqlError: 'Tu consulta tiene un error:', challengesPageLead: 'Escribe código, ejecuta comandos de terminal y Git, o predice lo que imprime un programa, y obtén la revisión al instante. Todo corre en tu navegador.', nextUnsolved: 'Siguiente reto', allSolvedCh: 'Resolviste todos los retos. Impresionante.', solvedWord: 'resueltos', hubChallengeText: 'Retos de código, terminal, Git y de predecir la salida, revisados al instante con respuestas claras.', challengesLead: 'Escribe la función y luego ejecuta las pruebas. Corren en tu navegador y revisan tu respuesta al instante.', solvedOf: (a, b) => `${a} de ${b} resueltos.`, solved: 'Resuelto', runTests: 'Ejecutar pruebas', yourCode: 'tu código', hint: 'Pista', showSolution: 'Ver una solución', solutionAfter: 'Una solución se desbloquea tras dos intentos.', runningTests: 'Ejecutando las pruebas…', codeError: 'Tu código tiene un error antes de que corrieran las pruebas:', allPassed: '¡Todas las pruebas pasaron! Buen trabajo.', passedOf: (a, b) => `Pasaron ${a} de ${b} pruebas. Revisa las marcadas con ✗.`, got: 'obtuviste', expected: 'se esperaba', printedOutput: 'Lo que imprimiste', challengeSolved: '🎉 ¡Reto resuelto!', challengeSolvedIn: (m) => `Resolviste un reto en ${m}`, mixedReview: 'Repaso mixto', quizKeys: 'Consejo: pulsa 1–4 para responder y Enter para seguir', mixedReviewOption: (n) => `★ Repaso mixto (${n} módulo${n === 1 ? '' : 's'})`, mixDeckDone: 'Sabes todas las tarjetas de este repaso.', dueOption: (n) => `⏰ Para repasar (${n})`, dueEmpty: 'No hay nada pendiente ahora. Las tarjetas que marcas vuelven después de 1, 3, 7, 16 y 35 días, justo antes de que las olvides.', dueNext: (d) => `La próxima tarjeta vuelve ${d}.`, dueDone: 'Repaso terminado por hoy. Estas tarjetas volverán más adelante.', dueWord: 'para hoy', reviewedOf: (a, b) => `${a} de ${b} repasadas`, dueChip: (n) => `${n} tarjeta${n === 1 ? '' : 's'} para repasar`, inDays: (n) => (n <= 1 ? 'mañana' : `en ${n} días`), loadingLessons: 'Cargando lecciones…', lessonsFailed: 'No se pudieron cargar estas lecciones. Revisa tu conexión.', practiceHub: 'Inicio de práctica', hubQuizText: 'Un cuestionario corto por módulo, con una explicación para cada respuesta.', hubFlashText: 'Cada término clave como tarjeta. Marca las que sabes y sigue repasando las demás.', taken: 'hechos', average: 'promedio', cards: 'tarjetas', known: 'sabidas', suggested: 'Siguiente sugerido', takeQuiz: 'Hacer el cuestionario', reviewCards: 'Repasar las tarjetas', quizzesLead: 'Elige un módulo y comprueba qué aprendiste. Cada respuesta trae una explicación y se guarda tu mejor resultado.', timedMode: 'Con tiempo', timedHint: `${30} segundos por pregunta, como en un examen real`, timeUp: 'Se acabó el tiempo.', secondsLeft: 'Segundos restantes', flashLead: 'Voltea cada tarjeta y márcala. Las que sabes vuelven para repasar justo antes de que las olvides.', yourScores: 'Tus mejores resultados', notTaken: 'sin hacer', knownOf: (a, b) => `${a} de ${b} sabidas`, knownBadge: 'sabida', shuffle: 'Mezclar', resetDeck: 'Reiniciar mazo', flashKeys: 'Espacio voltea · ← aún aprendiendo · → la sé', deckDone: 'Sabes todas las tarjetas de este módulo.', sideBeginner: 'Ruta para principiantes', sideNext: 'Siguiente nivel', pathTotals: (m, h) => `${m} módulos, unas ${h} horas de lecciones en total.`, alsoPlanned: 'También en camino:', sqlExamples: 'Consultas reales de SQLite', sqlLoading: 'Cargando SQLite (solo la primera vez)…', sqlFailed: 'No se pudo cargar SQLite. Revisa tu conexión e inténtalo de nuevo.', syllabus: 'Lo que aprenderás', outlineNotice: 'Este curso se está escribiendo. El temario de abajo es definitivo: cada módulo tendrá una lección, ejemplos que puedes ejecutar, práctica, un cuestionario y videos.', soonNoticePlanned: 'Este curso está planeado. Vota por él para que sepamos escribirlo antes.', wantThis: '▲ Quiero este curso', meanwhile: 'Prepárate primero con estos cursos', pathStep: 'paso de la ruta', levelWord: 'nivel', seeOutline: 'Ver temario', webExamples: 'Páginas web en vivo', preview: 'Vista previa en vivo', rendered: 'Mostrado', pgHtmlSample: 'Una página web: edítala y pulsa Ejecutar', showPw: 'Mostrar contraseña', hidePw: 'Ocultar contraseña', show: 'Ver', hide: 'Ocultar', signupSub: 'Gratis. Tu progreso, notas y resultados se guardan y te siguen a cualquier dispositivo.', orSignupEmail: 'o regístrate con tu correo', createFree: 'Crear cuenta gratis', userHint: 'De 3 a 32 caracteres: letras, números, punto, guion bajo o guion.', pwHint: 'Al menos 8 caracteres.', accountTitle: 'Cuenta', displayName: 'Nombre visible', saveChanges: 'Guardar cambios', saved: 'Guardado', changePw: 'Cambiar contraseña', currentPw: 'Contraseña actual', newPw: 'Contraseña nueva', pwChanged: 'Contraseña cambiada', googleNoPw: (p) => `Inicias sesión con ${p}, así que aquí no hay contraseña que administrar.`, saveTitle: 'Conserva tu progreso', saveText: 'Por ahora solo está en este dispositivo. Una cuenta gratis lo guarda y lo sincroniza en todas partes.', expand: 'mostrar módulos', collapse: 'ocultar módulos', fullSession: 'Sesión completa', week1: 'semana', coursesReady: 'cursos listos', course: 'Curso', trackCourse: (c) => `Curso de ${c}`, terminalExamples: 'Sesiones reales de terminal', terminalHint: 'Ejecútalo en una carpeta vacía. Las líneas que empiezan con $ son lo que escribes; el resto es lo que imprimió la computadora al ejecutar la sesión de verdad. Copiar te da solo los comandos.', terminalOut: 'Terminal', report: 'Reportar un problema con este módulo', programs: 'programas', languagesWord: 'lenguajes', waitLead: 'Series que cubren estos módulos, cada una una sola vez.',
    signedInWith: (p) => `Sesión iniciada con ${p}`, syncedAt: (tm) => `Progreso sincronizado a las ${tm}`, syncPending: 'Sincronizando progreso…', day: 'día', acrossN: (n) => `en ${n} ${n === 1 ? 'cuestionario' : 'cuestionarios'}`, noQuizYet: 'Aún no haces cuestionarios',
    modulesWithNotes: 'módulos con notas', noActivity: 'Completa un módulo, haz un cuestionario o escribe una nota y aparecerá aquí.', typeDelete: 'Escribe DELETE para confirmar', deleteViaSupport: 'Pide a soporte que la elimine',
    privacy: 'Privacidad', terms: 'Términos', contact: 'Contacto', checkingSession: 'Revisando tu cuenta…', emailOrUser: 'Correo o usuario', username: 'Usuario', confirmPw: 'Confirmar contraseña',
    haveAccount: '¿Ya tienes cuenta?', pwMismatch: 'Las contraseñas no coinciden.', working: 'Un momento…', signinFailed: 'No se completó el inicio de sesión. Inténtalo de nuevo.', welcome: (n) => (n ? `Sesión iniciada como ${n}` : 'Sesión iniciada'),
    cfTitle: 'Confirma tu correo', cfText: (e) => `Enviamos un código de 6 dígitos a <b>${e}</b>. Escríbelo aquí para confirmar tu cuenta.`, cfCode: 'Código de 6 dígitos', cfBtn: 'Confirmar', cfResend: 'Enviar un código nuevo', cfSent: 'Código nuevo enviado. Revisa tu bandeja (y el spam).', cfDone: 'Correo confirmado. ¡Gracias!', cfLater: 'Después', emailConfirmed: 'Confirmado', emailNotConfirmed: 'Sin confirmar', emailMeCode: 'Mejor envíame un código por correo', emailCodeSent: 'Si esa cuenta tiene un correo confirmado, le enviamos un código de 6 dígitos. Funciona durante 30 minutos.', needIdentity: 'Primero escribe tu correo o usuario.', projects: 'Proyectos', projectOne: 'Proyecto', projectsLead: 'Construye algo real, un paso revisado a la vez. Cada paso se suma al código del anterior y el sitio te dice al instante si funciona.', hubProjectText: 'Construcciones de varios pasos: cada paso se revisa al instante y se suma al anterior.', projectSteps: (n) => `${n} pasos`, projectMinutes: (n) => `≈ ${n} min`, projectDone: '🏁 ¡Proyecto terminado!', projectDoneIn: (m) => `Terminaste el proyecto ${m}`, startProject: 'Empezar proyecto', continueProject: 'Continuar', projectCompleteLabel: 'Terminado', stepOf: (a, b) => `${a} de ${b} pasos hechos`, projectsForCourse: 'Construye un proyecto', projectCourse: 'Curso', allProjects: 'Todos los proyectos', projectsHomeTitle: 'Construye proyectos reales', projectsHomeLead: 'Proyectos guiados donde cada paso se revisa en cuanto lo terminas. La forma más rápida de que lo aprendido se quede.', projectNextTitle: 'Ponlo en práctica', projectNextLead: 'Usa lo que enseña este curso para construir algo real, paso a paso y con cada paso revisado.', projectContinue: 'Continuar', rcTitle: 'Códigos de recuperación', rcSub: 'Cada código restablece tu contraseña una vez si la olvidas. Guárdalos en un lugar seguro, como un gestor de contraseñas o una hoja impresa.', rcSaveTitle: 'Guarda tus códigos de recuperación', rcSaveText: 'Si alguna vez olvidas tu contraseña, uno de estos códigos te permite crear una nueva. Cada uno funciona una vez. Esta es la única vez que se muestran.', rcCopy: 'Copiar códigos', rcCopied: 'Códigos copiados', rcDownload: 'Descargar .txt', rcDone: 'Ya los guardé', rcLeft: (a, b) => `Te quedan ${a} de ${b} códigos.`, rcNone: 'Todavía no tienes códigos de recuperación. Crea algunos para que una contraseña olvidada nunca te deje fuera.', rcLow: 'Te quedan pocos: crea un juego nuevo.', rcMake: 'Crear códigos nuevos', rcMakeHint: 'Tus códigos anteriores dejan de funcionar cuando creas nuevos.', rcFileHead: 'Códigos de recuperación de CS Course Atlas', rcFileUse: 'Usa uno en la página de inicio de sesión: ¿Olvidaste tu contraseña? Cada código funciona una vez.', recoverTitle: 'Restablece tu contraseña', recoverSub: 'Usa uno de los códigos de recuperación que guardaste al crear tu cuenta, o un código que te enviamos por correo.', recoveryCode: 'Código de recuperación', recoverBtn: 'Restablecer contraseña', backToSignIn: 'Volver a iniciar sesión', noCode: '¿No tienes un código?', contactUs: 'Contacta a soporte', pwReset: (n) => `Contraseña restablecida. Iniciaste sesión (te quedan ${n} código${n === 1 ? '' : 's'}).`, recoverOff: 'El restablecimiento de contraseña se está activando. Mientras tanto, contacta a soporte y la restableceremos por ti.', codeHint: 'Un código de recuperación como K7QM-3XRP-W9TD, o el código de 6 dígitos de nuestro correo.',
    serverSlow: 'El servidor se está activando. Inténtalo en unos segundos.', signedOut: 'Sesión cerrada', accountDeleted: 'Tu cuenta fue eliminada', savedAccount: 'Guardado en tu cuenta'
  }
};
const store = {
  get(key, fallback) { try { const v = localStorage.getItem('atlas-' + key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem('atlas-' + key, JSON.stringify(value)); } catch (e) { /* storage unavailable: keep in memory */ } }
};
const state = {
  lang: store.get('lang', (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en'), user: null, authReady: false, syncedAt: null, done: new Set(store.get('done', [])),
  codeLang: store.get('codeLang', 'java'), notified: new Set(store.get('notified', [])), tab: 'overview', exIndex: 0, quiz: null, flash: null,
  notes: store.get('notes', {}), aces: new Set(store.get('aces', [])), langsSeen: new Set(store.get('langsSeen', ['java'])), votes: new Set(store.get('votes', [])),
  plan: store.get('plan', { hours: 4, start: new Date().toISOString().slice(0, 10) }), quizBest: store.get('quizBest', {}), cardsKnown: new Set(store.get('cardsKnown', [])), cardBox: store.get('cardBox', {}), predictMode: store.get('predictMode', false), paperShown: {}, revealed: new Set(), quizTimed: store.get('quizTimed', false), certs: store.get('certs', {}), solved: new Set(store.get('solved', [])), chTries: {}, chModule: null, quizModule: null, flashModule: null, activity: store.get('activity', []), pg: null, sideCollapsed: new Set(), noteModule: null, glossLetter: 'all', glossQuery: '', glossCourse: 'all'
};
let DATA = null;
const $ = (s, r = document) => r.querySelector(s);
const t = (k, ...a) => { const v = UI[state.lang][k] ?? UI.en[k]; return typeof v === 'function' ? v(...a) : v; };
const L = (o) => o == null ? '' : typeof o === 'string' ? o : (o[state.lang] ?? o.en ?? '');
const LL = (o) => (o && (o[state.lang] || o.en)) || [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Inline formatting for lesson text: `code` and **bold**. Bold needs a space or punctuation around it, so math
// such as 2**31 stays as written, and it never applies inside code.
const fmt = (s) => esc(s).split(/(`[^`]+`)/).map((part, i) => (i % 2 ? `<code class="ic">${part.slice(1, -1)}</code>`
  : part.replace(/(^|[\s(¿¡"'“‘])\*\*(\S(?:[^*\n]*?\S)?)\*\*(?=$|[\s.,;:!?)"'”’])/g, '$1<strong>$2</strong>'))).join('');
function rich(text) {
  return String(text || '').split(/\n\n+/).map((block) => {
    let html = '', list = [];
    const flush = () => { if (list.length) { html += '<ul>' + list.map((li) => `<li>${fmt(li)}</li>`).join('') + '</ul>'; list = []; } };
    block.split('\n').forEach((line) => { if (/^\s*-\s+/.test(line)) list.push(line.replace(/^\s*-\s+/, '')); else { flush(); if (line.trim()) html += `<p>${fmt(line)}</p>`; } });
    flush();
    return html;
  }).join('');
}
const LANGS = [['python', 'Python'], ['javascript', 'JavaScript'], ['html', 'HTML'], ['sql', 'SQL'], ['java', 'Java'], ['cpp', 'C++']];
// The playground adds a practice terminal (the simulated shell from js/mini-shell.js).
const PG_LANGS = [...LANGS.slice(0, 4), ['bash', 'Terminal'], ...LANGS.slice(4), ['c', 'C']];
const track = (id) => DATA.tracks.find((x) => x.id === id);
const trackIds = (tid) => (track(tid) ? track(tid).units.flatMap((u) => u.modules) : []);
const liveTracks = () => DATA.tracks.filter((x) => x.status === 'available');
const inPath = (id) => DATA.path.some((st) => st.id === id);
// Live courses on the beginner path, in path order.
const pathTracks = () => DATA.path.map((st) => track(st.id)).filter((tr) => tr && tr.status === 'available');
// Every live course, beginner path first (in path order), then the rest.
const orderedTracks = () => pathTracks().concat(liveTracks().filter((tr) => !inPath(tr.id)));
const liveIds = () => liveTracks().flatMap((x) => trackIds(x.id));
const isLive = (id) => track(DATA.modules[id]?.track)?.status === 'available';
// Lessons are loaded per course (data/lessons/<track>.json) the first time a page needs them.
const lessonLoads = {};
function loadLessons(tid) {
  const tr = track(tid);
  if (!tr || tr.status !== 'available') return Promise.resolve();
  if (!lessonLoads[tid]) {
    lessonLoads[tid] = fetch(`data/lessons/${tid}.json?v=${tr.lessons}`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((part) => { Object.assign(DATA.full, part); })
      .catch((err) => { delete lessonLoads[tid]; throw err; });
  }
  return lessonLoads[tid];
}
// A module page needs only its own lessons: fetch that module's small file unless its course is already loading.
const moduleLoads = {};
function loadModuleLessons(id) {
  const m = DATA.modules[id];
  if (DATA.full[id] || !m || !m.lessons) return Promise.resolve();
  if (lessonLoads[m.track]) return lessonLoads[m.track];
  if (!moduleLoads[id]) {
    moduleLoads[id] = fetch(`data/lessons/m-${id}.json?v=${m.lessons}`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((one) => { DATA.full[id] = one; })
      .catch((err) => { delete moduleLoads[id]; throw err; });
  }
  return moduleLoads[id];
}
// Several modules (mixed review, due cards): fetch each one's small file instead of whole courses.
function waitForModules(ids) {
  ids = [...new Set(ids)].filter((id) => DATA.modules[id] && !DATA.full[id] && track(DATA.modules[id].track)?.status === 'available');
  if (!ids.length) return null;
  const route = location.hash;
  Promise.all(ids.map(loadModuleLessons)).then(() => { if (location.hash === route) render(true); })
    .catch(() => { if (location.hash === route) $('#main').innerHTML = `<div class="loading">${t('lessonsFailed')} <button class="btn btn-sm" data-action="reload">${t('retry')}</button></div>`; });
  return `<div class="loading" aria-busy="true"><span class="spinner"></span>${t('loadingLessons')}</div>`;
}
function waitForModule(id) {
  if (DATA.full[id] || track(DATA.modules[id].track)?.status !== 'available') return null;
  const route = location.hash;
  loadModuleLessons(id).then(() => { if (location.hash === route) render(true); })
    .catch(() => { if (location.hash === route) $('#main').innerHTML = `<div class="loading">${t('lessonsFailed')} <button class="btn btn-sm" data-action="reload">${t('retry')}</button></div>`; });
  return `<div class="loading" aria-busy="true"><span class="spinner"></span>${t('loadingLessons')}</div>`;
}
// The glossary loads one small file with every term (data/glossary.json) instead of every course's lessons.
let glossaryLoad = null;
function waitForGlossary() {
  if (DATA.glossary) return null;
  const route = location.hash;
  glossaryLoad = glossaryLoad || fetch('data/glossary.json?v=' + DATA.glossaryVersion).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((g) => { DATA.glossary = g; });
  glossaryLoad.then(() => { if (location.hash === route) render(true); }).catch(() => { glossaryLoad = null; if (location.hash === route) $('#main').innerHTML = `<div class="loading">${t('lessonsFailed')} <button class="btn btn-sm" data-action="reload">${t('retry')}</button></div>`; });
  return `<div class="loading" aria-busy="true"><span class="spinner"></span>${t('loadingLessons')}</div>`;
}
const lessonsReady = (tids) => tids.every((tid) => trackIds(tid).every((id) => DATA.full[id]));
// Returns a loading screen (and re-renders when ready) if any of these courses' lessons are missing.
function waitForLessons(tids) {
  tids = tids.filter((tid) => track(tid)?.status === 'available');
  if (lessonsReady(tids)) return null;
  const route = location.hash;
  Promise.all(tids.map(loadLessons)).then(() => { if (location.hash === route) render(true); })
    .catch(() => { if (location.hash === route) $('#main').innerHTML = `<div class="loading">${t('lessonsFailed')} <button class="btn btn-sm" data-action="reload">${t('retry')}</button></div>`; });
  return `<div class="loading" aria-busy="true"><span class="spinner"></span>${t('loadingLessons')}</div>`;
}
const javaIds = () => trackIds('java');
// The course the learner is working in: the one they opened last, else the first available one.
function currentTrack() { const id = store.get('lastTrack', null); return track(id)?.status === 'available' ? id : liveTracks()[0].id; }
function routeTrack(route) {
  if (route.startsWith('m-')) return DATA.modules[route.slice(2)]?.track || currentTrack();
  if (route.startsWith('course-') && track(route.slice(7))?.status === 'available') return route.slice(7);
  return currentTrack();
}
const LANG_LABEL = { paper: 'Paper', java: 'Java', cpp: 'C++', c: 'C', python: 'Python', javascript: 'JavaScript', assembly: 'Assembly', bash: 'Terminal', html: 'HTML · CSS · JS', sql: 'SQL' };
const exampleLangs = (ex) => Object.keys(LANG_LABEL).filter((k) => ex.code && ex.code[k]);
// Selects lessons/quizzes grouped by course.
const moduleOptions = (selected) => orderedTracks().map((tr) => `<optgroup label="${esc(L(tr.title))}">${trackIds(tr.id).map((m) => `<option value="${m}" ${m === selected ? 'selected' : ''}>${esc(moduleTitle(m))}</option>`).join('')}</optgroup>`).join('');
const moduleTitle = (id) => (id.startsWith('project:') ? L((DATA.projects || []).find((p) => 'project:' + p.id === id)?.title) : L(DATA.modules[id]?.title)) || id;
// Everything that belongs to the learner, in one plain object: saved locally and, when signed in, to the account.
const progressSnapshot = () => ({ done: [...state.done], codeLang: state.codeLang, notified: [...state.notified], notes: state.notes, aces: [...state.aces],
  langsSeen: [...state.langsSeen], votes: [...state.votes], plan: state.plan, quizBest: state.quizBest, cardsKnown: [...state.cardsKnown], cardBox: state.cardBox, certs: state.certs, solved: [...state.solved], activity: state.activity.slice(-200), lang: state.lang });
const save = () => { const snap = progressSnapshot(); Object.entries(snap).forEach(([k, v]) => store.set(k, v)); scheduleSync(); };
function logActivity(kind, id, extra) { state.activity.push({ kind, id, at: Date.now(), ...(extra || {}) }); if (state.activity.length > 200) state.activity.splice(0, state.activity.length - 200); }
function toast(msg, ms = 1800) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast.timer); toast.timer = setTimeout(() => { el.hidden = true; }, ms); }
function nextModule(tid = currentTrack()) { return trackIds(tid).find((id) => !state.done.has(id)) || null; }
// A course certificate needs every module marked done and every module quiz passed (60%+).
const CERT_PASS = 0.6;
function certStatus(tid) {
  const ids = trackIds(tid), quizIds = ids.filter((m) => DATA.modules[m]?.counts?.quiz !== 0);
  const done = ids.filter((m) => state.done.has(m)).length, passed = quizIds.filter((m) => (state.quizBest[m] || 0) >= CERT_PASS).length;
  const earned = ids.length > 0 && done === ids.length && passed === quizIds.length;
  if (earned && !state.certs[tid]) { state.certs[tid] = Date.now(); save(); }
  return { earned, done, total: ids.length, passed, quizzes: quizIds.length, at: state.certs[tid] };
}
function certCard(tid) {
  const c = certStatus(tid);
  if (c.earned) return `<div class="card cert-card earned"><span class="cert-seal" aria-hidden="true">🎓</span><div class="info"><b>${t('certEarned')}</b><span class="muted">${t('certEarnedText')}</span></div><a class="btn btn-sm" href="#cert-${tid}">${t('certView')}</a></div>`;
  return `<div class="card cert-card"><span class="cert-seal" aria-hidden="true">🎓</span><div class="info"><b>${t('certTitle')}</b><span class="muted">${t('certLocked')}</span>
    <div class="cert-reqs"><span class="${c.done === c.total ? 'ok' : ''}">${c.done === c.total ? '✓' : '○'} ${t('certModules', c.done, c.total)}</span><span class="${c.passed === c.quizzes ? 'ok' : ''}">${c.passed === c.quizzes ? '✓' : '○'} ${t('certQuizzes', c.passed, c.quizzes)}</span></div></div></div>`;
}
// A printable one-page review of a course: each module's key ideas, common mistakes and terms.
function viewSheet(tid) {
  const tr = track(tid); if (!tr || tr.status !== 'available') return viewMissing();
  return `<section class="wrap sheet-page"><div class="crumbs no-print"><a href="#course-${tid}">${esc(L(tr.title))}</a><span>/</span><span style="color:var(--text)">${t('cheatSheet')}</span></div>
    <div class="page-head"><h1>${t('cheatSheetOf', esc(L(tr.title)))}</h1><button class="btn btn-ghost btn-sm no-print" data-action="cert-print">⎙ ${t('printSheet')}</button></div>
    <p class="lead no-print">${t('cheatLead')}</p>
    <div class="sheet">${tr.units.map((u) => u.modules.map((m) => { const c = DATA.full[m]; if (!c) return '';
      return `<article class="sheet-mod"><h2><span class="muted">${esc(L(u.title))} ·</span> <a href="#m-${m}">${esc(moduleTitle(m))}</a></h2>
        <h3>${t('takeaways')}</h3><ul>${LL(c.keyTakeaways).map((x) => `<li>${fmt(x)}</li>`).join('')}</ul>
        ${LL(c.pitfalls).length ? `<h3>${t('watchOut')}</h3><ul class="sheet-pit">${LL(c.pitfalls).map((x) => `<li>${fmt(x)}</li>`).join('')}</ul>` : ''}
        ${(c.definitions || []).length ? `<h3>${t('terms')}</h3><dl>${c.definitions.map((d) => `<dt>${esc(L(d.term))}</dt><dd>${fmt(L(d.definition))}</dd>`).join('')}</dl>` : ''}</article>`; }).join('')).join('')}</div></section>`;
}
function viewCert(tid) {
  const tr = track(tid); if (!tr || tr.status !== 'available') return viewMissing();
  const c = certStatus(tid);
  if (!c.earned) return `<section class="wrap"><h1>${t('certTitle')}</h1><p class="lead">${t('certNotYet')}</p>${certCard(tid)}<a class="btn btn-ghost" href="#course-${tid}">${t('certBack')}</a></section>`;
  const name = store.get('certName', '') || state.user?.name || state.user?.username || '';
  const ids = trackIds(tid), q = ids.map((m) => state.quizBest[m]).filter((x) => x != null), avg = q.length ? Math.round(100 * q.reduce((a, b) => a + b, 0) / q.length) : 0;
  // The certificate prints landscape; the style lives only while this page is shown.
  return `<section class="wrap cert-page"><style>@page { size: A4 landscape; margin: 10mm; }</style><div class="crumbs no-print"><a href="#course-${tid}">${esc(L(tr.title))}</a><span>/</span><span style="color:var(--text)">${t('certTitle')}</span></div>
    <div class="cert-tools no-print"><label class="muted" for="cert-name">${t('certName')}</label><input class="input" id="cert-name" value="${esc(name)}" maxlength="60" autocomplete="name"><button class="btn" data-action="cert-print">${t('certPrint')}</button></div>
    <div class="certificate" id="certificate"><div class="cert-inner">
      <div class="cert-brand"><span class="brand-mark">◆</span>${t('certFrom')}</div>
      <div class="cert-kicker">${t('certOf')}</div>
      <p class="cert-that">${t('certThat')}</p>
      <div class="cert-name" id="cert-name-out">${esc(name) || '&nbsp;'}</div>
      <p class="cert-that">${t('certDone')}</p>
      <div class="cert-course"><span class="cicon" data-track="${tid}">${esc(tr.icon)}</span>${esc(L(tr.title))}</div>
      <p class="cert-detail">${t('certDetail', ids.length, trackStats(tr).hours, avg)}</p>
      <div class="cert-foot"><span>${t('certOn', fmtDate(c.at, { year: 'numeric', month: 'long', day: 'numeric' }))}</span><span>${esc((location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, ''))}</span></div>
    </div></div></section>`;
}
function trackStats(tr) {
  const ids = tr.units.flatMap((u) => u.modules);
  const minutes = ids.reduce((s, id) => s + (DATA.modules[id]?.minutes || 0), 0);
  return { count: ids.length, units: tr.units.length, hours: Math.round(minutes / 60), done: ids.filter((id) => state.done.has(id)).length };
}
const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
function dot(id) { return `<span class="dot ${state.done.has(id) ? 'done' : id === nextModule(DATA.modules[id]?.track) ? 'next' : ''}"></span>`; }

/* ---------- Chrome: sidebar, bottom nav, dialog ---------- */
// Sidebar courses are collapsed rows. The course you are in opens on its own; any other course opens
// with its arrow (remembered). Inside an open course only the unit you are working in is expanded.
const CHEVRON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
function sideCourse(tr, route) {
  const ts = trackStats(tr), activeMod = route.startsWith('m-') ? route.slice(2) : null;
  const here = (activeMod && DATA.modules[activeMod]?.track === tr.id) || route === 'course-' + tr.id;
  const open = !state.sideCollapsed.has(tr.id) && (here || store.get('sideOpen', []).includes(tr.id));
  const focus = tr.units.find((u) => u.modules.includes(activeMod)) || tr.units.find((u) => u.modules.includes(nextModule(tr.id))) || tr.units[0];
  const units = open ? `<div class="side-units">${tr.units.map((u, i) => { const d = u.modules.filter((m) => state.done.has(m)).length;
    return `<details class="side-unit"${u === focus ? ' open' : ''}><summary><span class="sv">${CHEVRON}</span><span class="un">${i + 1}. ${esc(L(u.title))}</span><span class="cnt${d === u.modules.length ? ' full' : ''}">${d}/${u.modules.length}</span></summary>`
      + u.modules.map((id) => `<a class="mod-link${activeMod === id ? ' active' : ''}" href="#m-${id}">${dot(id)}${esc(moduleTitle(id))}</a>`).join('') + '</details>'; }).join('')}</div>` : '';
  return `<div class="side-course${open ? ' open' : ''}${here ? ' here' : ''}"><div class="side-head">
    <a class="course-switch" href="#course-${tr.id}"><span class="cmark" data-track="${tr.id}">${esc(tr.icon)}</span><span class="cs-txt"><b>${esc(L(tr.title))}</b><span>${ts.done ? t('ofModules', ts.done, ts.count) : ts.count + ' ' + t('modules')}</span>${ts.done ? `<i class="mini-bar"><i style="width:${pct(ts.done, ts.count)}%"></i></i>` : ''}</span></a>
    <button class="side-toggle" data-action="side-toggle" data-v="${tr.id}" aria-expanded="${open}" aria-label="${esc(L(tr.title))}: ${open ? t('collapse') : t('expand')}">${CHEVRON}</button></div>${units}</div>`;
}
// "Confirm your email" bar under the header, shown to signed-in people whose address is not confirmed yet.
// Built only when the account state changes, so typing in it survives page renders.
let confirmBarKey = '';
function updateConfirmBar() {
  const u = state.user, show = Boolean(u && u.emailVerified === false && auth.emailConfirmation && !state.confirmLater);
  const key = show ? `${u.email}|${state.lang}` : '';
  if (key === confirmBarKey) return;
  confirmBarKey = key;
  let bar = $('#confirm-bar');
  if (!show) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement('form'); bar.id = 'confirm-bar'; bar.className = 'confirm-bar'; bar.setAttribute('aria-labelledby', 'cf-title'); $('.shell').before(bar); }
  bar.innerHTML = `<span class="cf-icon" aria-hidden="true">✉</span><div class="cf-text"><b id="cf-title">${t('cfTitle')}</b><span>${t('cfText', esc(u.email))}</span></div>
    <div class="cf-form"><input id="cf-code" class="input code-input" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123456" aria-label="${t('cfCode')}" required>
    <button class="btn btn-sm" type="submit">${t('cfBtn')}</button><button type="button" class="link-btn" data-action="cf-resend">${t('cfResend')}</button></div>
    <span class="cf-status" id="cf-status" role="status"></span><button type="button" class="icon-btn cf-close" data-action="cf-later" aria-label="${t('cfLater')}">✕</button>`;
}
async function confirmEmail() {
  const status = $('#cf-status'), code = $('#cf-code').value.replace(/\D/g, '');
  status.className = 'cf-status'; status.textContent = t('working');
  try {
    await api('/api/auth/email/confirm', { method: 'POST', body: { code } });
    state.user = { ...state.user, emailVerified: true }; toast(t('cfDone'), 3000); render(true);
  } catch (e) { status.className = 'cf-status err'; status.textContent = e.message; }
}
async function resendConfirm() {
  const status = $('#cf-status');
  status.className = 'cf-status'; status.textContent = t('working');
  try {
    const r = await api('/api/auth/email/send-code', { method: 'POST', body: { lang: state.lang } });
    if (r.verified) { state.user = { ...state.user, emailVerified: true }; render(true); return; }
    status.className = 'cf-status ok'; status.textContent = t('cfSent');
  } catch (e) { status.className = 'cf-status err'; status.textContent = e.message; }
}
async function recoverByEmail() {
  const status = $('#recover-email-status'), who = ($('#si-email').value || '').trim();
  if (!who) { status.className = 'hint form-err'; status.textContent = t('needIdentity'); $('#si-email').focus(); return; }
  status.className = 'hint'; status.textContent = t('working');
  try { await api('/api/auth/recover/email', { method: 'POST', body: { email: who, lang: state.lang } }); status.className = 'hint form-ok'; status.textContent = t('emailCodeSent'); $('#si-code').focus(); }
  catch (e) { status.className = 'hint form-err'; status.textContent = e.status === 404 ? t('recoverOff') : e.message; }
}
const NAV_ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
  cards: '<rect x="3.5" y="7" width="14" height="10" rx="2"/><path d="M7 4h11.5a2 2 0 0 1 2 2v8"/>',
  code: '<path d="m8.5 7-5 5 5 5"/><path d="m15.5 7 5 5-5 5"/>',
  term: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5"/><path d="M12.5 14.5H17"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  pen: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17l-1 3Z"/><path d="m14.5 7.5 3 3"/>',
  book: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2V4.5Z"/><path d="M5 17.5a2 2 0 0 1 2-2h11.5"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>',
  spark: '<path d="M12 3.5 13.9 9.6 20 11.5l-6.1 1.9L12 19.5l-1.9-6.1L4 11.5l6.1-1.9L12 3.5Z"/>',
  tools: '<path d="M14.7 6.3a4 4 0 0 0 5 5l-1.9-.3-1.4-1.4-.3-1.9a4 4 0 0 0-1.4-1.4Z"/><path d="M14.7 6.3 5 16a2.1 2.1 0 0 0 3 3l9.7-9.7"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.5a2.4 2.4 0 1 1 3.5 2.1c-.8.5-1.2 1-1.2 1.9"/><path d="M12 16.7v.1"/>'
};
const navIco = (k) => `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${NAV_ICON[k]}</svg></span>`;
function renderChrome(route) {
  updateConfirmBar();
  document.documentElement.lang = state.lang;
  document.body.classList.toggle('signed-in', Boolean(state.user));
  const av = $('.avatar.sm'); if (av) av.textContent = state.user ? initials(state.user) : '';
  $('#search-input').placeholder = t('search');
  $('#lang-btn').textContent = state.lang === 'en' ? 'ES' : 'EN';
  $('#lang-btn').setAttribute('aria-label', state.lang === 'en' ? 'ES: cambiar a español' : 'EN: switch to English');
  $('#signin-open').textContent = t('signIn');
  $('#skip-link').textContent = t('skip');
  document.body.classList.toggle('discovery', route === 'home' || route === 'courses' || route === 'languages');
  document.body.classList.toggle('reading', route.startsWith('m-'));
  document.body.classList.toggle('focus-reading', route.startsWith('m-') && store.get('readerFocus', false));
  $('#primary-links').innerHTML = [['home','home'],['languages','languageCourses'],['courses','courses'],['practice','practice'],['playground','playground']].map(([url, label]) =>
    `<a href="#${url}"${route === url ? ' aria-current="page"' : ''}>${t(label)}</a>`).join('');
  const is = (r) => (route === r ? ' active' : '');
  const themeNow = document.documentElement.dataset.theme || 'system';
  const duoSeg = (opts, cur, action, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button aria-pressed="${v === cur}" data-action="${action}" data-v="${v}">${l}</button>`).join('')}</div>`;
  $('#sidebar').innerHTML = `
    ${document.documentElement.classList.contains('duo') ? `<div class="duo-prefs">${duoSeg([['en', 'English'], ['es', 'Español']], state.lang, 'set-lang', t('language'))}${duoSeg([['system', t('system')], ['light', t('light')], ['dark', t('dark')]], themeNow, 'set-theme', t('theme'))}</div>` : ''}
    <a class="nav-item${is('home')}" href="#home">${navIco('home')}${t('home')}</a>
    <a class="nav-item${is('languages')}" href="#languages">${navIco('code')}${t('languageCourses')}</a>
    <a class="nav-item${is('courses')}" href="#courses">${navIco('grid')}${t('allCourses')}</a>
    <div class="nav-label">${t('sideBeginner')}</div>
    ${pathTracks().map((tr) => sideCourse(tr, route)).join('')}
    <div class="nav-label">${t('sideNext')}</div>
    ${liveTracks().filter((tr) => !inPath(tr.id)).map((tr) => sideCourse(tr, route)).join('')}
    ${DATA.tracks.filter((x) => x.status !== 'available').map((x) => `<a class="nav-item${is('course-' + x.id)}" href="#course-${x.id}"><span class="ico">${esc(x.icon)}</span>${esc(L(x.title))}<span class="tag">${t('soon')}</span></a>`).join('')}
    <div class="nav-label">${t('practice')}</div>
    <a class="nav-item${is('practice')}" href="#practice">${navIco('target')}${t('practiceHub')}</a>
    <a class="nav-item${is('quizzes')}" href="#quizzes">${navIco('check')}${t('quizzes')}</a>
    <a class="nav-item${is('flashcards')}" href="#flashcards">${navIco('cards')}${t('flashcards')}</a>
    <a class="nav-item${is('challenges')}" href="#challenges">${navIco('code')}${t('challenges')}</a>
    <a class="nav-item${route === 'projects' || route.startsWith('project-') ? ' active' : ''}" href="#projects">${navIco('tools')}${t('projects')}</a>
    <a class="nav-item${is('playground')}" href="#playground">${navIco('term')}${t('playground')}</a>
    <a class="nav-item${is('plan')}" href="#plan">${navIco('cal')}${t('studyPlan')}</a>
    <a class="nav-item${is('notes')}" href="#notes">${navIco('pen')}${t('notes')}</a>
    <a class="nav-item${is('glossary')}" href="#glossary">${navIco('book')}${t('glossary')}</a>
    <div class="nav-label">${t('account')}</div>
    <a class="nav-item${is('profile')}" href="#profile">${navIco('user')}${t('profile')}</a>
    <a class="nav-item${is('roadmap')}" href="#roadmap">${navIco('spark')}${t('whatsComing')}</a>
    <a class="nav-item" href="contact-support.html">${navIco('help')}${t('support')}</a>
    <div class="side-foot"><a href="privacy-policy.html">${t('privacy')}</a><a href="terms-of-use.html">${t('terms')}</a><a href="contact-support.html">${t('contact')}</a><button class="link-btn" data-action="shortcuts">⌨ ${t('scShort')}</button><button class="link-btn" data-action="backup">⤓ ${t('bkShort')}</button></div>`;
  const tab = (href, ico, label, on) => `<a href="#${href}" class="${on ? 'active' : ''}"${on ? ' aria-current="page"' : ''}>${navIco(ico)}${label}</a>`;
  $('#bottom-nav').innerHTML = tab('home', 'home', t('home'), route === 'home')
    + tab('courses', 'grid', t('courses'), route === 'courses' || route === 'languages' || route.startsWith('course-') || route.startsWith('m-'))
    + tab('practice', 'check', t('practice'), (['practice', 'quizzes', 'flashcards', 'challenges', 'projects'].includes(route) || route.startsWith('project-'))) + tab('profile', 'user', t('account'), route === 'profile');
}

/* ---------- Views ---------- */
function courseCard(tr, big, step) {
  const s = trackStats(tr), live = tr.status === 'available';
  return `<a class="card course${live ? ' live' : ''}" href="#course-${tr.id}">
    ${step ? `<span class="step-tag">${t('stepN', step)}</span>` : ''}
    <div class="course-top"><span class="cicon" data-track="${tr.id}">${esc(tr.icon)}</span><div style="min-width:0"><h3>${esc(L(tr.title))}</h3><div class="muted">${s.units} ${t('units')} · ${s.count} ${t('modules')}${s.hours ? ` · ≈ ${s.hours} ${t('hours')}` : ''}</div></div></div>
    <p>${esc(L(tr.blurb))}</p>
    ${tr.level ? `<div class="levels"><span class="pill lvl-${tr.level}">${t('difficulty')[tr.level]}${tr.id === 'java' ? ' → ' + t('difficulty').advanced : ''}</span></div>` : ''}
    ${live ? `<div class="progress${s.done === s.count ? ' done' : ''}"><span style="width:${pct(s.done, s.count)}%"></span></div>
      <div class="facts"><span class="pill ok">${t('available')}</span><span class="muted">${t('ofModules', s.done, s.count)}</span></div>`
      : `<div class="facts"><span class="pill soon">${t('comingSoon')}</span>${big && state.notified.has(tr.id) ? `<span class="muted">${t('notified')}</span>` : ''}</div>`}
  </a>`;
}
const voteBtn = (id) => `<button class="vote" data-action="vote" data-id="course-${id}" aria-pressed="${state.votes.has('course-' + id)}">${state.votes.has('course-' + id) ? t('voted') : t('vote')}</button>`;
function plannedCard(p, step) {
  return `<div class="card planned-card">${step ? `<span class="step-tag">${t('stepN', step)}</span>` : ''}<div class="course-top"><span class="cicon" data-track="${p.id}">${esc(p.icon)}</span><div style="min-width:0"><h3><a class="stretch" href="#course-${p.id}">${esc(L(p.title))}</a></h3><span class="pill lvl-${p.level}">${t('difficulty')[p.level]}</span></div></div><p>${esc(L(p.blurb))}</p>
    <div class="facts"><span class="pill soon">${t(p.status === 'planned' ? 'planned' : p.outline && p.outline.length ? 'stepSoon' : 'planned')}</span>${voteBtn(p.id)}</div></div>`;
}
// A course id from the path: a track (live or outlined) or a planned course.
const anyCourse = (id) => track(id) || DATA.planned.find((p) => p.id === id);
const anyCard = (id, step) => (track(id) ? courseCard(track(id), true, step) : plannedCard(anyCourse(id), step));
// The beginner path on the home page, grouped into three stages of compact course tiles.
// Courses not listed in a stage (new ones added to DATA.path) land in the last stage.
const PATH_STAGES = [['code', ['python', 'cli', 'git']], ['build', ['web', 'sql']], ['understand', ['how-computers-work', 'cybersecurity', 'ai', 'discrete']]];
function pathStepper() {
  const ids = DATA.path.map((st) => st.id), placed = new Set(PATH_STAGES.flatMap(([, list]) => list));
  const stages = PATH_STAGES.map(([key, list], i) => [key, list.filter((id) => ids.includes(id)).concat(i === PATH_STAGES.length - 1 ? ids.filter((id) => !placed.has(id)) : [])]);
  const label = { code: 'stageCode', build: 'stageBuild', understand: 'stageUnderstand' };
  const tile = (id) => {
    const tr = track(id), c = anyCourse(id), live = tr && tr.status === 'available', s = live ? trackStats(tr) : null, done = s && s.count && s.done === s.count;
    const why = DATA.path.find((st) => st.id === id)?.why;
    return `<a class="path-tile${live ? '' : ' planned'}${done ? ' done' : ''}" href="#course-${id}" title="${esc(L(why) || '')}">
      <span class="cicon" data-track="${id}">${esc(c.icon)}</span>
      <span class="path-tile-text"><b>${esc(L(c.title))}</b><small>${!live ? t('stepSoon') : done ? '✓ ' + t('stepDone') : s.done ? t('ofModules', s.done, s.count) : `${s.count} ${t('modules')} · ≈ ${s.hours} h`}</small></span>
      ${live && s.done && !done ? `<span class="path-tile-bar"><span style="width:${pct(s.done, s.count)}%"></span></span>` : ''}</a>`;
  };
  return `<div class="path-stages">${stages.map(([key, list], i) => `<section class="path-stage"><div class="path-stage-head"><span class="path-stage-no">${t('stageWord', i + 1)}</span><h3>${t(label[key])}</h3><p>${t(label[key] + 'Text')}</p></div>
    <div class="path-tiles">${list.map(tile).join('')}</div></section>`).join('')}</div>`;
}
function unitCards(tr, live) {
  return `<div class="units">${tr.units.map((u, i) => `<div class="card unit"><div class="unit-top"><h3>${t('unit')} ${i + 1} · ${esc(L(u.title))}</h3><span class="pill">${u.modules.length} ${u.modules.length === 1 ? t('moduleLower') : t('modules')}</span></div><ul>` +
    u.modules.map((id) => (live
      ? `<li><a href="#m-${id}">${dot(id)}${esc(moduleTitle(id))}<span class="mins">${DATA.modules[id].minutes || ''} ${t('min')}</span></a></li>`
      : `<li><div><span class="dot"></span>${esc(moduleTitle(id))}<span class="mins">${t('soon')}</span></div></li>`)).join('') + '</ul></div>').join('')}</div>`;
}
// One unsolved challenge a day, from the course you are in (or the rest of the path); the same all day.
function dailyChallengeCard() {
  const order = [currentTrack(), ...orderedTracks().map((tr) => tr.id)].filter((id, i, a) => a.indexOf(id) === i);
  let pool = [];
  for (const tid of order) { pool = trackIds(tid).filter(isLive).flatMap((m) => Array.from({ length: DATA.modules[m].counts?.challenges || 0 }, (_, i) => [m, i])); if (pool.some(([m, i]) => !solvedIndex(m, i))) break; }
  const open = pool.filter(([m, i]) => !solvedIndex(m, i));
  if (!open.length) return '';
  const [m, i] = open[today() % open.length], title = DATA.full[m]?.challenges?.[i]?.title;
  if (!DATA.full[m]) loadModuleLessons(m).then(() => { if ((location.hash.slice(1) || 'home') === 'home') render(true); }).catch(() => {});
  return `<a class="card plan-home daily-ch" href="#m-${m}" data-goto-tab="challenges" data-goto-ch="${i}"><span class="cicon" style="width:34px;height:34px;font-size:13px">{ }</span><div class="info"><span class="muted">${t('dailyTitle')}</span><b>${title ? esc(L(title)) : esc(moduleTitle(m))}</b><span class="muted">${esc(moduleTitle(m))}</span></div><span class="btn btn-sm">${t('dailyGo')}</span></a>`;
}
// Whether challenge number i of module m is solved (keys use the challenge id, which needs the lessons).
const solvedIndex = (m, i) => { const ch = DATA.full[m]?.challenges?.[i]; return ch ? state.solved.has(chKey(m, ch)) : [...state.solved].filter((k) => k.startsWith(m + '/')).length > i; };
// The course catalog on the home page: every course (live, in progress or planned) grouped by subject
// (DATA.categories, from the build script). "All subjects" shows compact tiles per subject; picking one
// subject shows its courses as full cards. A new course only needs a category to land in the right place.
function courseCatalog(full) {
  const isLiveCourse = (id) => track(id)?.status === 'available';
  const status = state.catStatus || 'all', level = state.catLevel || 'all';
  // Availability and level filters apply to every subject; the counts on the buttons follow them.
  const keep = (id) => (status === 'all' || (status === 'live') === isLiveCourse(id)) && (level === 'all' || anyCourse(id).level === level);
  const all = DATA.categories.map((c) => ({ ...c, every: c.courses.filter(anyCourse) })).filter((c) => c.every.length);
  // Live courses first inside each subject, then the ones still on the way.
  const cats = all.map((c) => { const list = c.every.filter(keep); return { ...c, list: list.filter(isLiveCourse).concat(list.filter((id) => !isLiveCourse(id))) }; });
  const picked = cats.find((c) => c.id === state.homeCat);
  const everyId = all.flatMap((c) => c.every), shown = cats.reduce((n, c) => n + c.list.length, 0);
  const chip = (id, label, n) => `<button class="chip" data-action="home-cat" data-v="${id}" aria-pressed="${(picked ? picked.id : 'all') === id}">${esc(label)}<span class="chip-n">${n}</span></button>`;
  const opt = (k, v, label, on) => `<button class="seg-btn" data-action="cat-filter" data-k="${k}" data-v="${v}" aria-pressed="${on}">${esc(label)}</button>`;
  const tile = (id) => {
    const tr = track(id), c = anyCourse(id), live = isLiveCourse(id), s = live ? trackStats(tr) : null, done = s && s.count && s.done === s.count;
    return `<a class="cat-tile${live ? '' : ' soon'}${done ? ' done' : ''}" href="#course-${id}">
      <span class="cicon" data-track="${id}">${esc(c.icon)}</span>
      <span class="cat-tile-text"><b>${esc(L(c.title))}</b><small>${!live ? t(c.status === 'planned' ? 'planned' : 'comingSoon') : done ? '✓ ' + t('stepDone') : s.done ? t('ofModules', s.done, s.count) : `${s.count} ${t('modules')} · ≈ ${s.hours} h`}</small></span>
      <span class="pill lvl-${c.level}">${t('difficulty')[c.level]}</span>
      ${live && s.done && !done ? `<span class="path-tile-bar"><span style="width:${pct(s.done, s.count)}%"></span></span>` : ''}</a>`;
  };
  const count = (c) => { const soon = c.list.filter((id) => !isLiveCourse(id)).length; return t('nCourses', c.list.length) + (soon && soon < c.list.length ? ' · ' + t('nSoon', soon) : ''); };
  // On the home page each subject shows its first few courses; the rest are one click away.
  const LIMIT = 4;
  const group = (c) => { const cut = !full && c.list.length > LIMIT + 1 ? LIMIT : c.list.length;
    return `<section class="cat-group" aria-labelledby="cat-${c.id}"><div class="cat-head"><span class="cicon cat-ico" aria-hidden="true">${esc(c.icon)}</span><h3 id="cat-${c.id}">${esc(L(c.title))}</h3><span class="muted">${count(c)}</span></div>
    <div class="cat-tiles">${c.list.slice(0, cut).map(tile).join('')}</div>${cut < c.list.length ? `<button class="cat-more" data-action="home-cat" data-v="${c.id}">${t('catMore', c.list.length - cut)} →</button>` : ''}</section>`; };
  const filtered = status !== 'all' || level !== 'all';
  const body = !shown || (picked && !picked.list.length) ? `<div class="card cat-empty"><p>${t('catEmpty')}</p><button class="btn btn-sm btn-ghost" data-action="cat-filter" data-k="clear" data-v="all">${t('catClear')}</button></div>`
    : picked ? `<p class="muted cat-picked">${count(picked)}</p><div class="courses">${picked.list.map((id) => anyCard(id)).join('')}</div>`
    : `<div class="cat-groups">${cats.filter((c) => c.list.length).map(group).join('')}</div>`;
  return `<div class="section-head" id="catalog"><h2>${t('catalogTitle')}</h2>${full ? '' : `<a class="muted" href="#courses">${t('allCourses')} →</a>`}</div>
    <p class="muted section-lead">${t('catalogLead')}</p>
    <div class="cat-filters"><div class="seg" role="group" aria-label="${t('catAvail')}">${opt('status', 'all', t('catAny', everyId.length), status === 'all')}${opt('status', 'live', t('catLive', everyId.filter(isLiveCourse).length), status === 'live')}${opt('status', 'soon', t('catSoonN', everyId.filter((id) => !isLiveCourse(id)).length), status === 'soon')}</div>
      <div class="seg" role="group" aria-label="${t('levelWord')}">${opt('level', 'all', t('catAnyLevel'), level === 'all')}${['beginner', 'intermediate', 'advanced'].map((lv) => opt('level', lv, t('difficulty')[lv], level === lv)).join('')}</div>
      ${filtered ? `<button class="link-btn" data-action="cat-filter" data-k="clear" data-v="all">${t('catClear')}</button>` : ''}</div>
    <div class="chips cat-chips" role="group" aria-label="${t('catalogTitle')}">${chip('all', t('catAll'), shown)}${cats.map((c) => chip(c.id, L(c.title), c.list.length)).join('')}</div>
    ${body}`;
}
// Home shows one tile per subject; the full catalog with its filters lives on the Courses page.
function subjectGrid() {
  const cats = DATA.categories.map((c) => ({ ...c, list: c.courses.filter(anyCourse) })).filter((c) => c.list.length);
  return `<div class="section-head" id="subjects"><h2>${t('subjectsTitle')}</h2><a class="section-link" href="#courses">${t('allCourses')} →</a></div>
    <div class="subject-grid">${cats.map((c) => { const live = c.list.filter((id) => track(id)?.status === 'available').length;
      return `<button class="subject-tile" data-action="go-subject" data-v="${c.id}"><span class="subject-ico" aria-hidden="true">${esc(c.icon)}</span><b>${esc(L(c.title))}</b><span class="subject-n">${t('nCourses', c.list.length)}${live ? ' · ' + t('nLive', live) : ''}</span></button>`; }).join('')}</div>`;
}
const homeText = (en, es) => state.lang === 'es' ? es : en;
const HOME_FEATURED = ['python', 'web', 'data-analysis', 'machine-learning', 'systems-programming', 'game-dev'];
function homeCourseMatches() {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = normalize((state.homeQuery || '').trim()).split(/\s+/).filter(Boolean);
  return liveTracks().filter(tr => {
    if (state.homeLevel && state.homeLevel !== 'all' && tr.level !== state.homeLevel) return false;
    const text = normalize([tr.title.en, tr.title.es, tr.blurb.en, tr.blurb.es,
      ...trackIds(tr.id).map(id => moduleTitle(id))].join(' '));
    return words.every(word => text.includes(word));
  });
}
function homeCourseResults() {
  const matches = homeCourseMatches();
  const filtered = (state.homeQuery || '').trim() || (state.homeLevel && state.homeLevel !== 'all');
  const shown = filtered || state.homeShowAll ? matches : HOME_FEATURED.map(id => matches.find(tr => tr.id === id)).filter(Boolean);
  return `<p class="muted home-result-count" role="status">${homeText(`Showing ${shown.length} of ${matches.length} available courses`, `Mostrando ${shown.length} de ${matches.length} cursos disponibles`)}</p>
    ${shown.length ? `<div class="courses home-course-grid">${shown.map(tr => courseCard(tr)).join('')}</div>` : `<div class="card home-empty"><h3>${homeText('No courses match yet', 'No hay cursos que coincidan')}</h3><p>${homeText('Try a broader topic, such as Python, data, or games, or choose another level.', 'Prueba un tema más general, como Python, datos o juegos, o elige otro nivel.')}</p></div>`}
    ${!filtered && !state.homeShowAll && shown.length < matches.length ? `<button class="btn btn-ghost home-show-all" data-action="home-show-all">${homeText(`Show all ${matches.length} courses`, `Mostrar los ${matches.length} cursos`)}</button>` : ''}`;
}
function homeCourseFinder() {
  return `<section class="home-finder" aria-labelledby="home-find-title"><div class="section-head"><h2 id="home-find-title">${homeText('Find your next course', 'Encuentra tu próximo curso')}</h2><a class="section-link" href="#courses">${t('allCourses')} →</a></div>
    <p class="section-lead muted">${homeText('Learn a first language, build something useful, or go deeper into computer science. Every course below is ready to study.', 'Aprende tu primer lenguaje, crea algo útil o profundiza en informática. Todos estos cursos están listos para estudiar.')}</p>
    <div class="home-filters"><label class="home-search-label" for="home-course-search">${homeText('Search courses and topics', 'Buscar cursos y temas')}<input id="home-course-search" type="search" autocomplete="off" value="${esc(state.homeQuery || '')}" placeholder="${homeText('Try Python, networks, machine learning…', 'Prueba Python, redes, aprendizaje automático…')}"></label>
    <label for="home-course-level">${homeText('Experience level', 'Nivel de experiencia')}<select id="home-course-level" class="select">${['all', 'beginner', 'intermediate', 'advanced'].map(level => `<option value="${level}" ${level === (state.homeLevel || 'all') ? 'selected' : ''}>${level === 'all' ? homeText('All levels', 'Todos los niveles') : t('difficulty')[level]}</option>`).join('')}</select></label>
    <button class="btn btn-ghost" data-action="home-search-reset">${homeText('Clear filters', 'Borrar filtros')}</button></div>
    <div id="home-course-results">${homeCourseResults()}</div></section>`;
}
function refreshHomeCourses() {
  const results = $('#home-course-results');
  if (results) results.innerHTML = homeCourseResults();
}

// Language learning is a separate entry point from the subject catalog.
const CORE_LANGUAGE_COURSES = [
  ['python', 'Python', 'Your first language: readable syntax and practical problem solving.', 'Tu primer lenguaje: sintaxis clara y resolución práctica de problemas.'],
  ['javascript', 'JavaScript', 'Make websites interactive and understand asynchronous code.', 'Crea sitios interactivos y comprende el código asíncrono.'],
  ['java', 'Java', 'Learn object-oriented programming and build structured applications.', 'Aprende programación orientada a objetos y crea aplicaciones estructuradas.'],
  ['c', 'C', 'Understand pointers, memory, and how programs work close to the machine.', 'Comprende los punteros, la memoria y los programas cercanos a la máquina.'],
  ['cpp', 'C++', 'Build on the fundamentals with resource management, templates, and the STL.', 'Amplía los fundamentos con gestión de recursos, plantillas y la STL.']
];
const PLANNED_LANGUAGE_IDS = ['rust', 'go', 'typescript', 'swift-ios', 'kotlin-android', 'csharp', 'php', 'r', 'ruby', 'dart', 'lua', 'haskell'];
function languageSection(standalone = false) {
  const newlyAvailable = PLANNED_LANGUAGE_IDS.map(track).filter(tr => tr?.status === 'available').map(tr => [tr.id, L(tr.title), tr.blurb.en, tr.blurb.es]);
  const core = CORE_LANGUAGE_COURSES.concat(newlyAvailable).filter(([id]) => track(id)?.status === 'available');
  const planned = PLANNED_LANGUAGE_IDS.map(anyCourse).filter(c => c?.status === 'planned');
  const tag = standalone ? 'h1' : 'h2';
  return `<section class="language-start" aria-labelledby="language-start-title">
    <div class="section-head"><div><p class="home-eyebrow">${homeText('Start with a language', 'Empieza con un lenguaje')}</p><${tag} id="language-start-title">${homeText('Learn to code. Build from here.', 'Aprende a programar. Construye desde aquí.')}</${tag}></div>${standalone ? `<a class="section-link" href="#courses">${t('allCourses')} →</a>` : `<a class="section-link" href="#languages">${homeText('Explore languages', 'Explorar lenguajes')} →</a>`}</div>
    <p class="section-lead muted">${homeText('New to coding? Start with Python. Choose JavaScript for the web, Java for structured applications, or C and C++ to explore systems programming.', '¿Empiezas a programar? Comienza con Python. Elige JavaScript para la web, Java para aplicaciones estructuradas o C y C++ para explorar la programación de sistemas.')}</p>
    <div class="language-grid">${core.map(([id, name, en, es]) => `<a class="card language-card${id === 'python' ? ' recommended' : ''}" href="#course-${id}"><div class="course-top"><span class="cicon" data-track="${id}">${esc(track(id).icon)}</span><h3>${esc(name)}</h3></div><span class="pill ${id === 'python' ? 'accent' : 'ok'}">${id === 'python' ? homeText('Recommended first', 'Recomendado para empezar') : t('available')}</span><p>${homeText(en, es)}</p><span class="start-cta">${homeText('Explore course', 'Explorar curso')} →</span></a>`).join('')}</div>
    <div class="language-related"><h3>${homeText('Web, queries, scripting, and low-level code', 'Web, consultas, scripts y código de bajo nivel')}</h3><p class="muted">${homeText('Choose these for a specific task. HTML and CSS cover page structure and styling; SQL focuses on querying data.', 'Elige estos cursos para una tarea concreta. HTML y CSS cubren la estructura y el estilo; SQL se centra en consultar datos.')}</p><div class="course-links">${[['web', 'HTML & CSS'], ['sql', 'SQL'], ['cli', 'Bash / Linux'], ['assembly', 'x86-64 Assembly'], ['game-engines', 'GDScript / Godot']].filter(([id]) => track(id)?.status === 'available').map(([id, label]) => `<a class="chip-link" href="#course-${id}">${label} →</a>`).join('')}</div></div>
    ${planned.length ? `<div class="language-planned"><h3>${homeText('Language courses coming next', 'Próximos cursos de lenguajes')}</h3><p class="muted">${homeText('Rust is our next focus. These outlines are planned, with lessons still to come.', 'Rust es nuestro próximo enfoque. Estos temarios están planeados; las lecciones llegarán después.')}</p><div class="course-links">${planned.map(p => `<a class="chip-link" href="#course-${p.id}">${esc(L(p.title))} · ${t('planned')} →</a>`).join('')}</div></div>` : ''}
    ${standalone ? `<p class="muted language-theory">${homeText('Already know a language? Compare how languages work in', '¿Ya conoces un lenguaje? Compara cómo funcionan en')} <a class="section-link" href="#course-programming-languages">${esc(L(track('programming-languages').title))} →</a></p>` : ''}
  </section>`;
}

function viewHome() {
  const live = liveIds(), started = DATA.tracks.find((tr) => tr.id === currentTrack() && trackStats(tr).done) || liveTracks().find((tr) => trackStats(tr).done);
  const s = started ? trackStats(started) : null, next = started ? nextModule(started.id) : null;
  const first = DATA.path.find((st) => track(st.id)?.status === 'available')?.id || liveTracks()[0].id;
  const startCard = (n, href) => {
    const course = track(href.slice('#course-'.length));
    const snippets = ['print("Hello, world!")', '$ git status', 'class Main { }'];
    return `<a class="card start-card" href="${href}"><div class="starter-top">${navIco(['code','term','book'][n-1])}<span>${course.icon}</span></div>
      <h3>${t('s' + n + 'Title')}</h3><p>${t('s' + n + 'Text')}</p>
      <code class="starter-code">${esc(snippets[n-1])}</code><span class="start-cta">${t('s' + n + 'Cta')}</span></a>`;
  };
  const how = (n, ico) => `<div class="how"><span class="how-ico">${ico}</span><div><b>${t('how' + n)}</b><p>${t('how' + n + 'Text')}</p></div></div>`;
  return `<section class="wrap campus-home">
    <div class="hero"><div class="studio-stage"><div class="hero-text"><p class="home-eyebrow">${homeText(`${liveTracks().length} courses. Keep discovering.`, `${liveTracks().length} cursos. Sigue descubriendo.`)}</p><h1>${t('studioTitle')} <em>${homeText('your way.', 'a tu manera.')}</em></h1><p class="lead">${homeText('Start with a coding language. Practice with runnable examples, then explore apps, AI, systems, and game development at your own pace.', 'Empieza con un lenguaje de programación. Practica con ejemplos ejecutables y luego explora apps, IA, sistemas y videojuegos a tu ritmo.')}</p>
      <div class="hero-actions">${started && next ? `<a class="btn" href="#m-${next}">${t('continueCourse', esc(L(started.title)))}</a>` : `<a class="btn" href="#course-${first}">${t('startPython')}</a>`}<a class="btn btn-ghost" href="#languages">${homeText('Explore languages', 'Explorar lenguajes')}</a><a class="section-link" href="#courses">${t('browse')}</a></div>
      ${started ? '' : `<p class="hero-note">${t('noExperience')}</p>`}
      </div>
      ${sortLab()}</div>
      <div class="hero-facts">${[[liveTracks().length, t('coursesReady')], [live.length, t('modules')], [live.reduce((n, id) => n + (DATA.modules[id].counts?.examples || 0), 0), t('examples').toLowerCase()], [live.reduce((n, id) => n + (DATA.modules[id].counts?.challenges || 0), 0), t('challenges').toLowerCase()], ['EN · ES', t('heroLangs')]].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div></div>

    ${started ? `<a class="card continue" href="${next ? '#m-' + next : '#course-' + started.id}"><div class="info"><div class="muted">${t('continueTitle')}</div>
      <h3 style="margin-top:2px">${next ? esc(L(started.title)) + ' · ' + esc(moduleTitle(next)) : t('courseDone')}</h3>
      <div class="progress"><span style="width:${pct(s.done, s.count)}%"></span></div><div class="muted" style="margin-top:6px">${t('ofModules', s.done, s.count)}</div></div>
      <span class="btn">${t('continueBtn')}</span></a>` : ''}
    ${!state.user && state.authReady && (state.done.size || Object.values(state.notes).some((x) => x && x.trim())) ? `<div class="card save-card"><div class="info"><b>${t('saveTitle')}</b><span>${t('saveText')}</span></div><button class="btn btn-sm" data-action="open-signup">${t('createFree')}</button></div>` : ''}
    ${!started ? '' : (() => { const p = buildPlan(); return p.finish ? `<div class="card plan-home"><span class="cicon" style="width:34px;height:34px;font-size:15px">▤</span><div class="info">${t('planHome', fmtDate(p.finish, { month: 'long', day: 'numeric' }), planTitle())}</div><a class="btn btn-ghost btn-sm" href="#plan">${t('editPlan')}</a></div>` : ''; })()}
    ${started ? dailyChallengeCard() : ''}
    ${dueCount() ? `<div class="card plan-home due-home"><span class="cicon" style="width:34px;height:34px;font-size:15px">⏰</span><div class="info">${t('dueChip', dueCount())}</div><button class="btn btn-sm" data-action="go-flash" data-id="${DUE}">${t('reviewCards')}</button></div>` : ''}
    ${languageSection()}
    ${homeCourseFinder()}
    ${subjectGrid()}
    ${started ? '' : `<div class="section-head"><h2>${t('startFrom')}</h2></div>
    <div class="start-grid">${startCard(1, '#course-python')}${startCard(2, '#course-cli')}${startCard(3, '#course-java')}</div>`}
    <div class="section-head"><h2>${t('pathTitle')}</h2></div>
    <p class="muted section-lead">${t('pathLead')}</p>
    ${pathStepper()}
    ${homeProjects()}
    <div class="section-head"><h2>${t('howTitle')}</h2></div>
    <div class="how-grid">${how(1, '¶')}${how(2, '▶')}${how(3, '✓')}${how(4, '◉')}</div>
    </section>`;
}
// Each frame is one complete selection-sort pass, including passes with no swap.
const sortFrames = (() => {
  const frames = [[5, 2, 8, 3, 7, 1, 6, 4]];
  for (let i = 0; i < frames[0].length - 1; i++) {
    const values = [...frames[i]];
    let min = i;
    for (let j = i + 1; j < values.length; j++) if (values[j] < values[min]) min = j;
    [values[i], values[min]] = [values[min], values[i]];
    frames.push(values);
  }
  return frames;
})();
let sortPass = 0;
function sortLab() {
  const values = sortFrames[sortPass], last = sortPass === sortFrames.length - 1;
  const caption = last ? t('sortFinish') : sortPass ? t('sortMove', values[sortPass-1], sortPass) : t('sortIntro');
  return `<section class="sort-lab" aria-labelledby="sort-title"><div class="lab-top"><span>${navIco('term')}${t('sortLab')}</span><b>${sortPass} / ${sortFrames.length-1}</b></div>
    <h2 id="sort-title">${t('sortTitle')}</h2>
    <ol class="sort-chart">${values.map((v,i)=>`<li style="--height:${v*10}%" class="${i<sortPass||last?'placed':''}"><span>${v}</span></li>`).join('')}</ol>
    <div class="lab-bottom"><p aria-live="polite">${caption}</p><button class="lab-step" data-action="sort-step">${last?t('sortReset'):t('sortStep')}</button></div></section>`;
}
function viewCourses() {
  return `<section class="wrap course-directory"><header class="directory-title"><div><h1>${t('coursesTitle')}</h1><p class="lead">${t('coursesLead')}</p></div><button class="btn btn-ghost" data-action="browse-path">${t('browsePath')}</button></header>
    ${courseCatalog(true)}
    <div class="section-head" id="directory-path"><h2>${t('pathTitle')}</h2></div><p class="section-lead muted">${t('pathLead')}</p>
    <div class="courses">${DATA.path.map((st, i) => anyCard(st.id, i + 1)).join('')}</div></section>`;
}
function viewPlanned(p) {
  const mods = p.outline || [], topics = mods.reduce((n, m) => n + m.topics.length, 0), step = DATA.path.findIndex((st) => st.id === p.id);
  const voted = state.votes.has('course-' + p.id);
  return `<section class="wrap">
    <div class="crumbs"><a href="#courses">${t('courses')}</a><span>/</span><span style="color:var(--text)">${esc(L(p.title))}</span></div>
    <div class="course-hero" style="margin-top:12px"><span class="cicon" data-track="${p.id}">${esc(p.icon)}</span>
      <div style="min-width:0;flex:1"><h1 style="margin-top:0">${esc(L(p.title))}</h1><p class="lead">${esc(L(p.blurb))}</p></div></div>
    <div class="course-stats">${step >= 0 ? `<div><b>${step + 1}</b><span>${t('pathStep')}</span></div>` : ''}${mods.length ? `<div><b>${mods.length}</b><span>${t('modules')}</span></div><div><b>${topics}</b><span>${t('topics')}</span></div>` : ''}<div><b>${t('difficulty')[p.level]}</b><span>${t('levelWord')}</span></div></div>
    <div class="notice"><span class="pill soon">${t(p.status === 'planned' ? 'planned' : mods.length ? 'stepSoon' : 'planned')}</span>${p.nextUp ? `<span class="pill accent">${homeText('Next course to build', 'Próximo curso a desarrollar')}</span>` : ''}<p>${p.status === 'planned' ? homeText('The course is planned. Use the outline and prerequisites to prepare; lessons and exercises are not available yet.', 'El curso está planeado. Prepárate con el temario y los requisitos; las lecciones y los ejercicios aún no están disponibles.') : t(mods.length ? 'outlineNotice' : 'soonNoticePlanned')}</p>
      <button class="btn btn-sm${voted ? ' btn-ghost' : ''}" data-action="vote" data-id="course-${p.id}" aria-pressed="${voted}">${voted ? t('voted') : t('wantThis')}</button></div>
    ${p.prerequisites?.length ? `<section class="planned-prerequisites"><div class="section-head"><h2>${homeText('Recommended prerequisites', 'Requisitos recomendados')}</h2></div><p class="muted">${homeText('Complete these courses or bring equivalent knowledge.', 'Completa estos cursos o cuenta con conocimientos equivalentes.')}</p><div class="course-links">${p.prerequisites.map(id => `<a class="chip-link" href="#course-${id}">${esc(L(anyCourse(id).title))}${anyCourse(id).status === 'planned' ? ` · ${t('planned')}` : ''} →</a>`).join('')}</div></section>` : ''}
    ${mods.length ? `<div class="section-head"><h2>${t('syllabus')}</h2></div>
    <div class="outline">${mods.map((m, i) => `<div class="card outline-mod"><div class="outline-top"><span class="path-no">${i + 1}</span><div><h3>${esc(L(m.title))}</h3>${m.description ? `<p>${esc(L(m.description))}</p>` : ''}</div></div>
      <ul class="outline-topics">${m.topics.map((x) => `<li>${esc(typeof x === 'string' ? x : L(x))}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}
    ${p.finalProject ? `<section class="card planned-project"><span class="pill">${homeText('Final project', 'Proyecto final')}</span><h2>${esc(L(p.finalProject.title))}</h2><p>${esc(L(p.finalProject.description))}</p></section>` : ''}
    ${step >= 0 ? `<div class="section-head"><h2>${t('meanwhile')}</h2></div><div class="courses">${DATA.path.slice(0, step).filter((st) => track(st.id)?.status === 'available').map((st) => courseCard(track(st.id))).join('')}</div>` : ''}
  </section>`;
}
function viewCourse(id) {
  const tr = track(id); if (!tr) { const p = DATA.planned.find((x) => x.id === id); return p ? viewPlanned(p) : viewMissing(); }
  const s = trackStats(tr), live = tr.status === 'available', next = live ? nextModule(id) : null;
  if (live) store.set('lastTrack', id);
  return `<section class="wrap">
    <div class="crumbs"><a href="#courses">${t('courses')}</a><span>/</span><span style="color:var(--text)">${esc(L(tr.title))}</span></div>
    <div class="course-hero" style="margin-top:12px"><span class="cicon" data-track="${tr.id}">${esc(tr.icon)}</span>
      <div style="min-width:0;flex:1"><h1 style="margin-top:0">${esc(L(tr.title))}</h1><p class="lead">${esc(L(tr.blurb))}</p></div></div>
    <div class="course-stats"><div><b>${s.units}</b><span>${t('units')}</span></div><div><b>${s.count}</b><span>${t('modules')}</span></div>${s.hours ? `<div><b>≈ ${s.hours}</b><span>${t('hours')}</span></div>` : ''}${live ? `<div><b>${s.done}/${s.count}</b><span>${t('modulesComplete').toLowerCase()}</span></div>` : ''}</div>
    ${live ? `<div class="hero-actions"><a class="btn" href="#m-${next || trackIds(id)[0]}">${s.done ? t('continueBtn') : t('startBtn')}${next ? ': ' + esc(moduleTitle(next)) : ''}</a></div>`
      : `<div class="notice"><span class="pill soon">${t('comingSoon')}</span><p>${t('soonNotice')}</p><button class="btn btn-sm${state.notified.has(id) ? ' btn-ghost' : ''}" data-action="notify" data-id="${id}" ${state.notified.has(id) ? 'disabled' : ''}>${state.notified.has(id) ? t('notified') : t('notifyMe')}</button></div>`}
    ${live ? `<div class="course-links"><a class="chip-link" href="#sheet-${id}">▤ ${t('cheatSheet')}</a><button class="chip-link" data-action="go-quiz" data-id="course:${id}">✓ ${t('courseQuizBtn')}</button><button class="chip-link" data-action="go-flash" data-id="course:${id}">▭ ${t('courseCardsBtn')}</button></div>` : ''}
    <div class="section-head"><h2>${t('unitsTitle')}</h2></div>
    ${unitCards(tr, live)}
    ${live ? certCard(id) : ''}
    ${DATA.videos?.courses?.[id] ? `<div class="section-head"><h2>${t('courseSeries')}</h2></div>${vidCard(DATA.videos.courses[id], true)}` : ''}
    ${(() => { const ps = (DATA.projects || []).filter((p) => p.track === id); return ps.length ? `<div class="section-head"><h2>${t('projectsForCourse')}</h2><a class="muted" href="#projects">${t('allProjects')} →</a></div><div class="project-grid">${ps.map(projectCard).join('')}</div>` : ''; })()}
    ${!live && DATA.videos ? `<div class="section-head"><h2>${t('watchWait')}</h2></div><p class="muted" style="margin:-6px 0 14px">${t('waitLead')}</p><div class="vids grid-vids">${waitGroups(tr).map((g) => `<div class="wait-card card"><div class="wait-mods">${g.mods.map((m) => `<span>${esc(moduleTitle(m))}</span>`).join('')}</div>${vidCard(g.v, true)}</div>`).join('')}</div>` : ''}</section>`;
}
// A recorded terminal session: lines starting with "$ " are what you type, the rest is what Git prints.
function transcriptHtml(text) {
  let inCmd = false; // lines starting with "> " right after a command continue it (loops, here-documents)
  return String(text).split('\n').map((line) => {
    const ps = line.startsWith('$ ') ? '$' : inCmd && line.startsWith('> ') ? '>' : '';
    inCmd = Boolean(ps);
    return ps ? `<span class="t-cmd"><span class="t-ps">${ps}</span> ${esc(line.slice(2))}</span>` : `<span class="t-out">${esc(line)}</span>`;
  }).join('\n');
}
function viewMissing() { return `<section class="wrap missing"><span class="missing-code" aria-hidden="true">404</span><h1>${t('notFound')}</h1><p class="lead">${t('notFoundText')}</p>
  <div class="hero-actions"><a class="btn" href="#home">${t('home')}</a><a class="btn btn-ghost" href="#courses">${t('allCourses')}</a><a class="btn btn-ghost" href="#practice">${t('practice')}</a></div></section>`; }

// At the end of a course, point to the next live course on the beginner path (or Java after it).
function nextCourseLink(tid) {
  const order = DATA.path.map((st) => st.id).concat(DATA.next);
  const after = order.slice(order.indexOf(tid) + 1).map(track).find((tr) => tr && tr.status === 'available');
  return after ? `<a class="btn btn-wrap" href="#course-${after.id}">${t('nextCourse', esc(L(after.title)))}</a>` : '';
}
function moduleSkeleton(id, spinner) {
  const meta = DATA.modules[id], tr = track(meta.track), unit = tr?.units.find((u) => u.modules.includes(id));
  if (!tr || !unit) return spinner;
  return `<section class="wrap">
    <div class="crumbs"><a href="#course-${tr.id}">${esc(L(tr.title))}</a><span>/</span><span>${esc(L(unit.title))}</span><span>/</span><span style="color:var(--text)">${esc(moduleTitle(id))}</span></div>
    <h1>${esc(moduleTitle(id))}</h1><p class="lead">${fmt(L(meta.description))}</p>
    <div class="mod-meta"><span class="pill">${t('difficulty')[meta.difficulty] || meta.difficulty}</span>${meta.minutes ? `<span class="pill">≈ ${meta.minutes} ${t('min')}</span>` : ''}<span class="pill">${meta.topics.length} ${t('topics')}</span></div>
    ${spinner}</section>`;
}
function viewModule(id) {
  const meta = DATA.modules[id], c = DATA.full[id];
  if (!meta) return viewMissing();
  if (!c) return viewCourse(meta.track);
  const tr = track(meta.track), unit = tr.units.find((u) => u.modules.includes(id)), ids = trackIds(tr.id), idx = ids.indexOf(id);
  store.set('lastTrack', tr.id);
  const terminal = exampleLangs(c.examples.main).includes('bash'), onPaper = exampleLangs(c.examples.main).join() === 'paper';
  const sets = c.examples.sets;
  const tabs = [['overview', t('overview')], ['examples', t('examples'), sets.length + 1], ['terms', t('terms'), (c.definitions || []).length], ['practice', t('practice'), LL(c.practice).length], ['quiz', t('quiz'), (c.quiz || []).length], ...((c.challenges || []).length ? [['challenges', t('challenges'), c.challenges.length]] : []), ['videos', t('videos'), Object.keys(modVideos(id)?.topics || {}).length + (seriesFor(id) ? 1 : 0)]];
  let body;
  if (state.tab === 'overview') {
    body = `<div class="grid-2"><div>
      <div class="block prose"><h2>${t('why')}</h2>${rich(L(c.whyItMatters))}</div>
      <div class="block"><h2>${t('objectives')}</h2><ul class="checklist">${LL(c.objectives).map((o) => `<li class="card"><span class="tick"></span><span>${fmt(o)}</span></li>`).join('')}</ul></div>
      <div class="block prose"><h2>${t('before')}</h2>${(c.prerequisites || []).length ? `<p>${t('prereq')}: ${c.prerequisites.map((p) => (isLive(p) ? `<a style="color:var(--accent);font-weight:600" href="#m-${p}">${esc(moduleTitle(p))}</a>` : `<b>${esc(moduleTitle(p))}</b>`)).join(', ')}</p>` : ''}<ul>${LL(c.skillsNeeded).map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>
      <div class="block"><h2>${t('pitfalls')}</h2><ul class="pitfalls">${LL(c.pitfalls).map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></div>
    </div><aside class="card aside"><h3>${t('takeaways')}</h3><ol>${LL(c.keyTakeaways).map((x) => `<li>${fmt(x)}</li>`).join('')}</ol>
      <button class="btn" data-tab="examples" style="width:100%">${t('seeExamples')}</button>
      <div class="sep"></div><h3><label for="mod-note">${t('myNotes')}</label></h3><textarea id="mod-note" class="mod-note" data-id="${id}" placeholder="${t('notePlaceholder')}">${esc(state.notes[id] || '')}</textarea><div class="muted mod-note-status" id="mod-note-status">${(state.notes[id] || '').trim() ? (state.user ? t('savedAccount') : t('savedDevice')) : ''}</div>
      ${seriesFor(id) ? `<div class="sep"></div><h3>${t('fullSeries')}</h3>${vidCard(seriesFor(id), true)}` : ''}
      <div class="sep"></div><h3>${t('resources')}</h3><div class="res">${(c.resources || []).map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(L(r.label))} ↗</a>`).join('')}</div></aside></div>`;
  } else if (state.tab === 'examples') {
    const { ex, langs, lang } = selectedExample(id);
    const paper = lang === 'paper', code = paper ? '' : ex.code[lang], out = (ex.output && ex.output[lang]) || '';
    body = `<div class="chips" role="group" aria-label="${t('examples')}">${[terminal ? t('fullSession') : onPaper ? t('fullWorked') : t('fullProgram'), ...sets.map((s) => L(s.title) || s.topic)].map((label, i) => `<button class="chip" data-ex="${i}" aria-pressed="${i === state.exIndex}">${esc(label).replace(/`([^`]+)`/g, '<code>$1</code>')}</button>`).join('')}</div>
      <div class="ex-head"><h2>${state.exIndex === 0 ? (terminal ? t('fullSession') : onPaper ? t('fullWorked') : t('fullProgram')) : esc(L(ex.title))}</h2><p>${fmt(L(state.exIndex === 0 ? meta.description : ex.description))}</p></div>
      ${lang === 'bash' ? `<p class="term-hint">${t('terminalHint')}</p>` : lang === 'assembly' ? `<p class="term-hint">${t('asmHint')}</p>` : ''}
      ${paper ? paperHtml(L(ex.code.paper), `ex:${id}:${state.exIndex}`) : `      <div class="code-card"><div class="code-bar">${langs.map((k) => `<button class="lang" data-code-lang="${k}" aria-pressed="${k === lang}">${LANG_LABEL[k]}</button>`).join('')}<button class="lang copy" data-action="copy">${t('copy')}</button>${lang === 'python' ? `<button class="lang" data-action="try-step" data-id="${id}" title="${t('vizHint')}">⇥ ${t('vizStep')}</button>` : ''}${lang === 'bash' || lang === 'assembly' ? '' : `<button class="lang run" data-action="try-it" data-id="${id}">${t('run')}</button>`}</div>${runnerControls(lang)}
        ${lang === 'bash' ? `<details><summary>${state.lang === "es" ? "Código de la sesión" : "Session source"}</summary><pre tabindex="0" class="code"><code id="code-block" class="language-bash">${esc(code)}</code></pre></details><pre tabindex="0" class="code term">${transcriptHtml(out)}</pre>`
          : lang === 'html' ? `<pre tabindex="0" class="code"><code id="code-block" class="language-html">${esc(code)}</code></pre>
        <div class="output preview"><div class="output-label">${t('preview')}</div><iframe class="web-preview" sandbox="allow-scripts allow-forms allow-modals" title="${t('preview')}" src="preview.html" data-html="${esc(code)}"></iframe></div>`
          : `<pre tabindex="0" class="code"><code id="code-block" class="language-${lang}">${esc(code)}</code></pre>
        ${(() => { const veil = state.predictMode && !state.revealed.has(`${id}:${state.exIndex}:${lang}`);
          return `<div class="output${veil ? ' veiled' : ''}"><div class="output-label">${t('output')}<label class="predict-toggle"><input type="checkbox" data-action="predict-mode" ${state.predictMode ? 'checked' : ''}> ${t('predictMode')}</label></div>${veil ? `<div class="veil"><p>${t('predictFirst')}</p><button class="btn btn-sm" data-action="reveal-output" data-key="${id}:${state.exIndex}:${lang}">${t('showOutput')}</button></div>` : `<pre tabindex="0">${esc(out)}</pre>`}</div>`; })()}`}</div>`}
      ${state.exIndex > 0 ? `<div class="card explain prose"><h2 class="h3">${t('explanation')}</h2>${rich(L(ex.explanation))}</div>` : ''}
      ${(() => { const v = state.exIndex === 0 ? null : modVideos(id)?.topics[ex.topic]; const list = v ? null : seriesFor(id);
        return v || list ? `<div class="watch"><div class="watch-label">${v ? t('watchTopic') : t('fullSeries')}</div>${v ? vidCard(v) : vidCard(list, true)}</div>` : ''; })()}`;
  } else if (state.tab === 'terms') {
    body = `<div class="terms">${(c.definitions || []).map((d) => `<div class="card term"><h2 class="h3">${esc(L(d.term))}</h2><p>${fmt(L(d.definition))}</p></div>`).join('')}</div>`;
  } else if (state.tab === 'practice') {
    body = `<div class="block"><h2>${t('practiceProblems')}</h2><ol class="numbered">${LL(c.practice).map((x) => `<li class="card"><span>${fmt(x)}</span></li>`).join('')}</ol></div>
      <div class="block"><h2>${t('selfCheck')}</h2>${c.selfCheckAnswers ? `<p class="check-lead">${t('selfCheckLead')}</p>` : ''}${LL(c.selfCheck).map((q, i) => { const ans = c.selfCheckAnswers?.[i];
        return `<details class="card check"><summary>${fmt(q)}</summary>${ans ? `<div class="check-answer"><span class="check-label">${t('answerLabel')}</span><p>${fmt(L(ans))}</p></div>` : `<p>${t('selfCheckHint')}</p>`}</details>`; }).join('')}</div>`;
  } else if (state.tab === 'challenges' && (c.challenges || []).length) {
    state.chModule = id;
    const solvedN = c.challenges.filter((ch) => state.solved.has(chKey(id, ch))).length;
    body = `<p class="prose ch-lead">${t('challengesLead')} <b>${t('solvedOf', solvedN, c.challenges.length)}</b></p>${c.challenges.map((ch, i) => challengeHtml(id, ch, i)).join('')}`;
  } else if (state.tab === 'videos') {
    const mv = modVideos(id) || { series: null, topics: {} };
    body = `<p class="prose" style="color:var(--text-2);margin:0 0 16px">${t('videosLead')}</p>
      ${seriesFor(id) ? `<div class="vid-topic">${t('fullSeries')}</div>${vidCard(seriesFor(id), true)}` : ''}
      ${meta.topics.map((tp) => mv.topics[tp] ? `<div class="vid-topic">${esc(tp)}</div>${vidCard(mv.topics[tp])}` : '').join('')}`;
  } else {
    body = `<div style="max-width:720px">${quizHtml(id)}</div>`;
  }
  const done = state.done.has(id);
  return `<section class="wrap lesson-studio">
    <div class="crumbs"><a href="#course-${tr.id}">${esc(L(tr.title))}</a><span>/</span><span>${esc(L(unit.title))}</span><span>/</span><span style="color:var(--text)">${esc(moduleTitle(id))}</span></div>
    <header class="reader-heading"><div class="reader-toolbar"><span>${t('trackPosition',idx+1,ids.length)}</span><button class="focus-control" data-action="reader-focus" aria-pressed="${Boolean(store.get('readerFocus', false))}">${t(store.get('readerFocus',false)?'readerExit':'readerFocus')}</button></div><h1>${esc(moduleTitle(id))}</h1><p class="lead">${fmt(L(meta.description))}</p>
    <div class="mod-meta"><span class="pill">${t('difficulty')[meta.difficulty] || meta.difficulty}</span>${meta.minutes ? `<span class="pill">≈ ${meta.minutes} ${t('min')}</span>` : ''}<span class="pill">${meta.topics.length} ${t('topics')}</span><span class="pill ok">${terminal ? t('terminalExamples') : onPaper ? t('paperExamples') : exampleLangs(c.examples.main).includes('html') ? t('webExamples') : exampleLangs(c.examples.main).includes('sql') ? t('sqlExamples') : exampleLangs(c.examples.main).join() === 'javascript' ? t('jsExamples') : exampleLangs(c.examples.main).join() === 'c' ? t('cExamples') : exampleLangs(c.examples.main).join() === 'assembly' ? t('asmExamples') : exampleLangs(c.examples.main).join() === 'cpp' ? t('cppExamples') : exampleLangs(c.examples.main).join() === 'java' ? t('javaExamples') : exampleLangs(c.examples.main).length === 1 ? t('pythonExamples') : exampleLangs(c.examples.main).length === 2 ? t('examples2') : t('examples4')}</span>${done ? `<span class="pill accent">${t('marked')}</span>` : ''}</div>
    </header>
    <div class="tabs" role="tablist">${tabs.map(([k, label, n]) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="${state.tab === k}">${label}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</div>
    ${body}
    ${moduleProjectCard(tr.id)}
    <div class="mod-foot"><button class="btn${done ? ' btn-ghost' : ''}" data-action="toggle-done" data-id="${id}">${done ? t('marked') : t('markDone')}</button>
      <a class="report" href="contact-support.html?module=${id}">${t('report')}</a>
      <div class="pn">${idx > 0 ? `<a class="btn btn-ghost" href="#m-${ids[idx - 1]}">${t('prev')}</a>` : ''}${idx < ids.length - 1 ? `<a class="btn btn-ghost" href="#m-${ids[idx + 1]}">${t('next')}</a>` : nextCourseLink(tr.id)}</div></div>
  </section>`;
}

// "Mixed review" draws from every module you have completed (or, before that, your current course).
const MIX = 'mix';
const mixIds = () => { const done = orderedTracks().flatMap((tr) => trackIds(tr.id)).filter((id) => state.done.has(id)); return done.length ? done : trackIds(currentTrack()); };
// Spaced repetition (Leitner boxes): "Got it" moves a card up a box and schedules it further out; "Again" sends it back to box 1.
const DUE = 'due', BOX_DAYS = [0, 1, 3, 7, 16, 35];
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const dueKeys = () => Object.keys(state.cardBox).filter((k) => state.cardBox[k].due <= today() && isLive(k.split(':')[0]));
const dueCount = () => dueKeys().length;
const nextDue = () => { const ds = Object.entries(state.cardBox).filter(([k, v]) => v.due > today() && isLive(k.split(':')[0])).map(([, v]) => v.due); return ds.length ? Math.min(...ds) - today() : null; };
// "course:<id>" reviews a whole course: 15 random questions from all its modules, or every one of its terms.
const coursePick = (id) => (typeof id === 'string' && id.startsWith('course:') ? id.slice(7) : null);
const isMixLike = (id) => id === MIX || id === DUE || !!coursePick(id);
const validPick = (id) => id === MIX || id === DUE || (coursePick(id) ? track(coursePick(id))?.status === 'available' : isLive(id));
const pickTitle = (id) => (id === MIX ? t('mixedReview') : id === DUE ? t('dueOption', dueCount()) : coursePick(id) ? t('wholeCourse', L(track(coursePick(id)).title)) : moduleTitle(id));
const courseOptions = (selected) => `<optgroup label="${t('wholeCourses')}">${orderedTracks().map((tr) => `<option value="course:${tr.id}" ${selected === 'course:' + tr.id ? 'selected' : ''}>★ ${esc(t('wholeCourse', L(tr.title)))}</option>`).join('')}</optgroup>`;
function quizItems(id) {
  const ct = coursePick(id);
  if (ct) { if (!state.courseQuiz || state.courseQuiz.id !== id) state.courseQuiz = { id, items: shuffled(trackIds(ct).flatMap((m) => (DATA.full[m]?.quiz || []).map((q) => ({ ...q, mod: m })))).slice(0, 15) }; return state.courseQuiz.items; }
  if (id !== MIX) return (DATA.full[id].quiz || []).map((q) => ({ ...q, mod: id }));
  if (!state.mixQuiz) state.mixQuiz = shuffled(mixIds().flatMap((m) => (DATA.full[m].quiz || []).map((q) => ({ ...q, mod: m })))).slice(0, 10);
  return state.mixQuiz;
}
function moduleStudyCards(id) {
  const module = DATA.full[id];
  if (!module) return [];
  const recall = (module.selfCheckAnswers || []).map((answer, i) => ({
    term: { en: module.selfCheck.en[i], es: module.selfCheck.es[i] }, definition: answer
  }));
  return [...(module.definitions || []), ...recall];
}
function deckCards(id) {
  const of = (m) => moduleStudyCards(m).map((card, i) => ({ mod: m, i, card }));
  if (coursePick(id)) { if (!state.courseDeck || state.courseDeck.id !== id) state.courseDeck = { id, cards: trackIds(coursePick(id)).flatMap(of) }; return state.courseDeck.cards; }
  if (id === DUE) { if (!state.dueDeck) state.dueDeck = shuffled(dueKeys().map((k) => { const [m, i] = k.split(':'); return { mod: m, i: +i, card: moduleStudyCards(m)[i] }; }).filter((c) => c.card)); return state.dueDeck; }
  if (id !== MIX) return of(id);
  if (!state.mixDeck) state.mixDeck = mixIds().flatMap(of);
  return state.mixDeck;
}
const mixOption = (selected) => `<option value="${MIX}" ${selected === MIX ? 'selected' : ''}>${t('mixedReviewOption', mixIds().length)}</option>`;
const dueOption = (selected) => (dueCount() || selected === DUE ? `<option value="${DUE}" ${selected === DUE ? 'selected' : ''}>${t('dueOption', dueCount())}</option>` : '');
const QUIZ_SECONDS = 30;
// Timed mode: each question gets QUIZ_SECONDS; running out counts as a wrong answer and shows the explanation.
let quizTimer = null;
function armQuizTimer() {
  clearInterval(quizTimer); quizTimer = null;
  const q = state.quiz, box = $('#q-timer');
  if (!box || !q || q.picked != null || q.finished) return;
  if (q.deadlineFor !== q.i) { q.deadline = Date.now() + QUIZ_SECONDS * 1000; q.deadlineFor = q.i; }
  const tick = () => {
    if (!box.isConnected) { clearInterval(quizTimer); return; }
    const left = q.deadline - Date.now();
    if (left <= 0) { clearInterval(quizTimer); q.picked = -1; render(true); return; }
    box.style.setProperty('--left', (left / (QUIZ_SECONDS * 1000)).toFixed(3));
    box.classList.toggle('low', left < 8000);
    box.querySelector('b').textContent = Math.ceil(left / 1000);
  };
  tick(); quizTimer = setInterval(tick, 250);
}
// The questions of the current round: the whole quiz, or only the ones missed last time (q.only).
const roundItems = (q) => { const all = quizItems(q.id); return q.only ? q.only.map((n) => all[n]) : all; };
function quizHtml(id, timed) {
  if (!state.quiz || state.quiz.id !== id) { if (id === MIX) state.mixQuiz = null; if (coursePick(id)) state.courseQuiz = null; state.quiz = { id, i: 0, picked: null, score: 0, finished: false, missed: [] }; }
  const q = state.quiz, qs = roundItems(q);
  if (q.finished) {
    const missed = q.missed || [];
    return `<div class="card quiz"><div class="quiz-top"><span>${t('quiz')} · ${esc(pickTitle(id))}${q.only ? ' · ' + t('missedRound') : ''}</span></div><div class="score"><b>${q.score}/${qs.length}</b><span class="muted">${t('scoreText', q.score, qs.length)}</span></div>
      <div class="quiz-actions" style="justify-content:center;flex-wrap:wrap">${missed.length ? `<button class="btn" data-action="quiz-missed">${t('retryMissed', missed.length)}</button>` : ''}<button class="btn${missed.length ? ' btn-ghost' : ''}" data-action="quiz-retry">${t(q.only ? 'retryAll' : 'retry')}</button></div></div>`;
  }
  const item = qs[q.i], opts = LL(item.options);
  return `<div class="card quiz"><div class="quiz-top"><span>${t('quiz')} · ${esc(pickTitle(id))}${q.only ? ' · ' + t('missedRound') : ''}</span><span>${t('question', q.i + 1, qs.length)}</span></div>
    <div class="progress"><span style="width:${pct(q.i, qs.length)}%"></span></div>
    ${timed && q.picked == null ? `<div class="q-timer" id="q-timer" role="timer" aria-label="${t('secondsLeft')}"><span class="q-timer-bar"></span><b>${QUIZ_SECONDS}</b></div>` : ''}
    ${id === MIX || coursePick(id) ? `<div class="q-from">${esc(L(track(DATA.modules[item.mod].track).title))} · ${esc(moduleTitle(item.mod))}</div>` : ''}
    <h2>${fmt(L(item.question))}</h2>
    <div class="options">${opts.map((o, i) => {
      const cls = q.picked == null ? '' : i === item.correct ? ' right' : i === q.picked ? ' wrong' : '';
      return `<button class="option${cls}" data-action="quiz-pick" data-i="${i}" ${q.picked != null ? 'disabled' : ''}><span class="key">${'ABCDEF'[i]}</span><span>${fmt(o)}</span></button>`;
    }).join('')}</div>
    ${q.picked != null ? `<div class="feedback"><b style="color:${q.picked === item.correct ? 'var(--success)' : 'var(--danger)'}">${q.picked === item.correct ? t('correct') : q.picked === -1 ? t('timeUp') : t('notQuite')}</b> ${fmt(L(item.explanation))}</div>
      <div class="quiz-actions"><span class="muted kbd-hint">${t('quizKeys')}</span><button class="btn" data-action="quiz-next">${q.i < qs.length - 1 ? t('nextQ') : t('finish')}</button></div>` : ''}</div>`;
}
const cardKey = (id, i) => `${id}:${i}`;
const shuffled = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// "I know it" marks the card as known (synced with the account); "Still learning" un-marks it. Both move on.
function flashStep(knowIt) {
  const f = state.flash; if (!f) return;
  const entry = deckCards(f.id)[f.order[f.pos]], key = cardKey(entry.mod, entry.i);
  if (knowIt) state.cardsKnown.add(key); else state.cardsKnown.delete(key);
  const b = knowIt ? Math.min((state.cardBox[key]?.b || 0) + 1, BOX_DAYS.length - 1) : 1;
  state.cardBox[key] = { b, due: today() + (knowIt ? BOX_DAYS[b] : 0), at: Date.now() };
  if (f.id === DUE) { f.reviewed = (f.reviewed || 0) + 1; if (f.reviewed >= f.order.length) { f.finished = true; save(); render(true); return; } }
  f.pos = (f.pos + 1) % f.order.length; f.flipped = false;
  save(); render(true);
}
function deckStats(id) {
  const cards = deckCards(id);
  return { n: cards.length, known: cards.filter((c) => state.cardsKnown.has(cardKey(c.mod, c.i))).length };
}
function flashHtml(id) {
  if (!state.flash || state.flash.id !== id) { if (id === MIX) state.mixDeck = null; if (coursePick(id)) state.courseDeck = null; if (id === DUE) state.dueDeck = null; const n = deckCards(id).length; state.flash = { id, order: id === MIX ? shuffled([...Array(n).keys()]) : [...Array(n).keys()], pos: 0, flipped: false, shuffled: id === MIX }; }
  if (id === DUE && (!deckCards(id).length || state.flash.finished)) { const nd = nextDue();
    return `<div class="card due-empty"><span class="due-ico">${state.flash.finished ? '🎉' : '⏰'}</span><p>${t(state.flash.finished ? 'dueDone' : 'dueEmpty')}</p>${nd ? `<p class="muted">${t('dueNext', t('inDays', nd))}</p>` : ''}
      <button class="btn btn-sm" data-action="go-flash" data-id="${MIX}">${t('mixedReview')}</button></div>`; }
  const cards = deckCards(id), f = state.flash, entry = cards[f.order[f.pos]], card = entry.card, d = deckStats(id), known = state.cardsKnown.has(cardKey(entry.mod, entry.i));
  return `<div class="deck-top"><span class="muted">${t('cardOf', f.pos + 1, cards.length)}</span><span class="deck-known">${id === DUE ? t('reviewedOf', f.reviewed || 0, d.n) : t('knownOf', d.known, d.n)}</span></div>
    <div class="progress deck-progress${id !== DUE && d.known === d.n ? ' done' : ''}"><span style="width:${id === DUE ? pct(f.reviewed || 0, d.n) : pct(d.known, d.n)}%"></span></div>
    <div class="flash${f.flipped ? ' flipped' : ''}" id="flash" role="button" tabindex="0" aria-label="${t('tapFlip')}" data-action="flip">
      <div class="flash-inner"><div class="flash-face">${known ? `<span class="flash-badge">✓ ${t('knownBadge')}</span>` : ''}<div><div class="muted flash-course">${esc(L(track(DATA.modules[entry.mod].track).title))}${isMixLike(id) ? ' · ' + esc(moduleTitle(entry.mod)) : ''}</div><h2 class="h3">${esc(L(card.term))}</h2><p class="muted" style="margin-top:10px">${t('tapFlip')}</p></div></div>
      <div class="flash-face back"><p>${fmt(L(card.definition))}</p></div></div></div>
    <div class="flash-controls"><button class="btn btn-ghost" data-action="flash-again">← ${t('again')}</button><button class="btn" data-action="flash-next">${t('gotIt')} →</button></div>
    ${id !== DUE && d.known === d.n && d.n ? `<div class="deck-done">🎉 ${t(id === MIX ? 'mixDeckDone' : 'deckDone')} <button class="btn btn-sm" data-action="go-quiz" data-id="${id}">${t('takeQuiz')}</button></div>` : ''}
    <div class="deck-tools"><button class="lang" data-action="flash-shuffle" aria-pressed="${f.shuffled}">⇄ ${t('shuffle')}</button><button class="lang" data-action="flash-reset">${t('resetDeck')}</button><span class="muted kbd-hint">${t('flashKeys')}</span></div>`;
}
const practiceDefault = () => nextModule() || liveIds()[0];
function viewPractice() {
  const ids = liveIds(), qa = quizAverage();
  const totalCards = ids.reduce((n, id) => n + (DATA.modules[id].counts?.cards || DATA.modules[id].counts?.terms || 0), 0);
  const knownCards = [...state.cardsKnown].filter((k) => isLive(k.split(':')[0])).length;
  const quizzed = Object.keys(state.quizBest).filter(isLive).length;
  const suggestion = ids.find((id) => state.done.has(id) && !(id in state.quizBest)) || nextModule() || ids[0];
  return `<section class="wrap"><h1>${t('practice')}</h1><p class="lead">${t('practiceLead')}</p>
    <div class="practice-hub">
      <a class="card hub-card" href="#quizzes"><span class="hub-ico">✓</span><div class="hub-body"><h2>${t('quizzes')}</h2><p>${t('hubQuizText')}</p>
        <div class="hub-stats"><span><b>${ids.length}</b> ${t('quizzes').toLowerCase()}</span><span><b>${quizzed}</b> ${t('taken')}</span><span><b>${qa ? qa.avg + '%' : '—'}</b> ${t('average')}</span></div><div class="progress"><span style="width:${pct(quizzed, ids.length)}%"></span></div></div><span class="hub-go">→</span></a>
      <a class="card hub-card" href="#flashcards"><span class="hub-ico">▭</span><div class="hub-body"><h2>${t('flashcards')}</h2><p>${t('hubFlashText')}</p>
        <div class="hub-stats"><span><b>${totalCards}</b> ${t('cards')}</span><span><b>${knownCards}</b> ${t('known')}</span>${dueCount() ? `<span class="due-stat"><b>${dueCount()}</b> ${t('dueWord')}</span>` : ''}</div>
        <div class="progress"><span style="width:${pct(knownCards, totalCards)}%"></span></div></div><span class="hub-go">→</span></a>
      <a class="card hub-card" href="#challenges"><span class="hub-ico">{ }</span><div class="hub-body"><h2>${t('challenges')}</h2><p>${t('hubChallengeText')}</p>
        ${(() => { const total = liveIds().reduce((n, id) => n + (DATA.modules[id].counts?.challenges || 0), 0), solved = [...state.solved].filter((k) => isLive(k.split('/')[0])).length;
          return `<div class="hub-stats"><span><b>${total}</b> ${t('challenges').toLowerCase()}</span><span><b>${solved}</b> ${t('solvedWord')}</span></div><div class="progress"><span style="width:${pct(solved, total)}%"></span></div>`; })()}</div><span class="hub-go">→</span></a>
      ${(DATA.projects || []).length ? (() => { const ps = DATA.projects, steps = ps.reduce((n, p) => n + p.steps, 0), solved = ps.reduce((n, p) => n + projectSolved(p), 0), done = ps.filter((p) => projectSolved(p) === p.steps).length;
        return `<a class="card hub-card" href="#projects"><span class="hub-ico">🛠</span><div class="hub-body"><h2>${t('projects')}</h2><p>${t('hubProjectText')}</p><div class="hub-stats"><span><b>${ps.length}</b> ${t(ps.length === 1 ? 'projectOne' : 'projects').toLowerCase()}</span><span><b>${done}</b> ${t('projectCompleteLabel').toLowerCase()}</span></div><div class="progress"><span style="width:${pct(solved, steps)}%"></span></div></div><span class="hub-go">→</span></a>`; })() : ''}
    </div>
    <div class="card suggest"><div class="suggest-txt"><span class="muted">${t('suggested')}</span><b>${esc(moduleTitle(suggestion))}</b><span class="muted">${esc(L(track(DATA.modules[suggestion].track).title))}</span></div>
      <div class="suggest-actions"><button class="btn btn-sm" data-action="go-quiz" data-id="${suggestion}">${t('takeQuiz')}</button><button class="btn btn-sm btn-ghost" data-action="go-flash" data-id="${suggestion}">${t('reviewCards')}</button></div></div></section>`;
}
// ---- Guided projects: multi-step builds where every step is a challenge (same editors and graders) ----
// The index (DATA.projects) comes with atlas-data.json; the steps load from data/projects.json the first time.
let projectsLoad = null;
const projectKey = (id) => 'project:' + id;
const projectSolved = (p) => (DATA.full[projectKey(p.id)]?.challenges || []).filter((ch) => state.solved.has(chKey(projectKey(p.id), ch))).length
  || [...state.solved].filter((k) => k.startsWith(projectKey(p.id) + '/')).length;
function waitForProjects() {
  if (DATA.projectsFull) return null;
  const route = location.hash;
  projectsLoad = projectsLoad || fetch('data/projects.json?v=' + DATA.projectsVersion).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d) => { DATA.projectsFull = d.projects; d.projects.forEach((p) => { DATA.full[projectKey(p.id)] = { challenges: p.steps }; }); });
  projectsLoad.then(() => { if (location.hash === route) render(true); }).catch(() => { projectsLoad = null; if (location.hash === route) $('#main').innerHTML = `<div class="loading">${t('lessonsFailed')} <button class="btn btn-sm" data-action="reload">${t('retry')}</button></div>`; });
  return `<div class="loading" aria-busy="true"><span class="spinner"></span>${t('loadingLessons')}</div>`;
}
// Projects in progress first, then the rest in course order.
function projectsByPriority(list) {
  const order = new Map(orderedTracks().map((tr, i) => [tr.id, i]));
  const rank = (p) => { const d = projectSolved(p); return d > 0 && d < p.steps ? 0 : d === p.steps ? 2 : 1; };
  return [...list].sort((a, b) => rank(a) - rank(b) || (order.get(a.track) ?? 99) - (order.get(b.track) ?? 99));
}
function homeProjects() {
  const ps = projectsByPriority(DATA.projects || []).slice(0, 4);
  if (!ps.length) return '';
  return `<div class="section-head"><h2>${t('projectsHomeTitle')}</h2><a class="muted" href="#projects">${t('allProjects')} →</a></div>
    <p class="muted section-lead">${t('projectsHomeLead')}</p><div class="project-grid">${ps.map(projectCard).join('')}</div>`;
}
// End of every module page: the course's guided project, so practice is always one tap away.
function moduleProjectCard(trackId) {
  const ps = projectsByPriority((DATA.projects || []).filter((p) => p.track === trackId));
  if (!ps.length) return '';
  return `<section class="module-project"><div class="section-head"><h2>${t('projectNextTitle')}</h2>${ps.length > 1 ? `<a class="muted" href="#course-${trackId}">${t('projectsForCourse')} →</a>` : ''}</div>
    <p class="muted section-lead">${t('projectNextLead')}</p><div class="project-grid">${projectCard(ps[0])}</div></section>`;
}
function projectCard(p) {
  const done = projectSolved(p), tr = track(p.track);
  return `<a class="card project-card${done === p.steps ? ' complete' : ''}" href="#project-${p.id}">
    <span class="project-ico" aria-hidden="true">${esc(p.icon || '◆')}</span>
    <div class="project-body"><div class="project-top"><h3>${esc(L(p.title))}</h3>${done === p.steps ? `<span class="pill ok">✓ ${t('projectCompleteLabel')}</span>` : ''}</div>
      <p>${esc(L(p.blurb))}</p>
      <div class="project-meta"><span>${tr ? esc(L(tr.title)) : ''}</span><span>${LANG_LABEL[p.lang === 'js' ? 'javascript' : p.lang] || p.lang}</span><span>${t('projectSteps', p.steps)}</span>${p.minutes ? `<span>${t('projectMinutes', p.minutes)}</span>` : ''}</div>
      <div class="progress"><span style="width:${pct(done, p.steps)}%"></span></div></div></a>`;
}
function viewProjects() {
  const list = DATA.projects || [];
  const groups = orderedTracks().map((tr) => ({ tr, items: list.filter((p) => p.track === tr.id) })).filter((g) => g.items.length);
  return `<section class="wrap"><div class="crumbs"><a href="#practice">${t('practice')}</a><span>/</span><span style="color:var(--text)">${t('projects')}</span></div>
    <h1>${t('projects')}</h1><p class="lead">${t('projectsLead')}</p>
    ${groups.map((g) => `<div class="section-head"><h2>${esc(L(g.tr.title))}</h2></div><div class="project-grid">${g.items.map(projectCard).join('')}</div>`).join('')}</section>`;
}
function viewProject(id) {
  const p = (DATA.projects || []).find((x) => x.id === id), full = (DATA.projectsFull || []).find((x) => x.id === id);
  if (!p || !full) return viewMissing();
  const key = projectKey(id), done = projectSolved(p), tr = track(p.track);
  state.chModule = key;
  return `<section class="wrap project-page"><div class="crumbs"><a href="#projects">${t('projects')}</a><span>/</span><span style="color:var(--text)">${esc(L(p.title))}</span></div>
    <div class="project-hero"><span class="project-ico big" aria-hidden="true">${esc(p.icon || '◆')}</span><div><h1>${esc(L(p.title))}</h1><p class="lead">${esc(L(p.blurb))}</p>
      <div class="project-meta">${tr ? `<a href="#course-${tr.id}">${esc(L(tr.title))}</a>` : ''}<span>${t('projectSteps', p.steps)}</span>${p.minutes ? `<span>${t('projectMinutes', p.minutes)}</span>` : ''}</div></div></div>
    <div class="project-progress"><div class="progress"><span style="width:${pct(done, p.steps)}%"></span></div><span class="muted ch-lead"><b>${t('stepOf', done, p.steps)}</b></span></div>
    <ol class="project-steps-nav">${full.steps.map((st, i) => `<li class="${state.solved.has(chKey(key, st)) ? 'done' : ''}"><a href="#ch-${i}" data-action="jump-step" data-i="${i}">${i + 1}. ${esc(L(st.title))}</a></li>`).join('')}</ol>
    ${full.steps.map((st, i) => challengeHtml(key, st, i)).join('')}</section>`;
}

const solvedIn = (id) => [...state.solved].filter((k) => k.startsWith(id + '/')).length;
function viewChallenges() {
  const mods = orderedTracks().map((tr) => ({ tr, ids: trackIds(tr.id).filter((id) => DATA.modules[id].counts?.challenges) })).filter((g) => g.ids.length);
  const total = mods.reduce((n, g) => n + g.ids.reduce((m, id) => m + DATA.modules[id].counts.challenges, 0), 0);
  const solved = mods.reduce((n, g) => n + g.ids.reduce((m, id) => m + solvedIn(id), 0), 0);
  return `<section class="wrap"><div class="crumbs"><a href="#practice">${t('practice')}</a><span>/</span><span style="color:var(--text)">${t('challenges')}</span></div>
    <h1>${t('challenges')}</h1><p class="lead">${t('challengesPageLead')}</p>
    <div class="ch-total"><b>${solved}</b> / ${total} ${t('solvedWord')}<div class="progress"><span style="width:${pct(solved, total)}%"></span></div></div>
    ${(() => { const next = [currentTrack(), ...mods.map((g) => g.tr.id)].flatMap((tid) => trackIds(tid).filter((id) => DATA.modules[id].counts?.challenges)).find((id) => solvedIn(id) < DATA.modules[id].counts.challenges);
      return next ? `<a class="btn ch-next" href="#m-${next}" data-goto-tab="challenges">${t('nextUnsolved')}: ${esc(moduleTitle(next))} →</a>` : solved ? `<p class="ch-status ok">🎉 ${t('allSolvedCh')}</p>` : ''; })()}
    <div class="ch-courses">${mods.map(({ tr, ids }) => `<div class="card ch-course"><div class="board-title"><span class="cmark" data-track="${tr.id}">${esc(tr.icon)}</span>${esc(L(tr.title))}</div>
      ${ids.map((id) => { const n = DATA.modules[id].counts.challenges, d = solvedIn(id); return `<a class="ch-row" href="#m-${id}" data-goto-tab="challenges"><span>${esc(moduleTitle(id))}</span><span class="pill${d === n ? ' ok' : ''}">${d}/${n}</span></a>`; }).join('')}</div>`).join('')}</div></section>`;
}
function viewQuizzes() {
  if (!state.quizModule || !validPick(state.quizModule)) state.quizModule = practiceDefault();
  const id = state.quizModule;
  const board = orderedTracks().map((tr) => `<div class="board-course"><div class="board-title"><span class="cmark" data-track="${tr.id}">${esc(tr.icon)}</span>${esc(L(tr.title))}</div>
    ${trackIds(tr.id).map((m) => { const best = state.quizBest[m]; return `<button class="board-row${m === id ? ' active' : ''}" data-action="quiz-choose" data-id="${m}"><span>${esc(moduleTitle(m))}</span><span class="pill${best == null ? '' : best === 1 ? ' ok' : ' soon'}">${best == null ? t('notTaken') : Math.round(best * 100) + '%'}</span></button>`; }).join('')}</div>`).join('');
  return `<section class="wrap"><div class="crumbs"><a href="#practice">${t('practice')}</a><span>/</span><span style="color:var(--text)">${t('quizzes')}</span></div>
    <h1>${t('quizzes')}</h1><p class="lead">${t('quizzesLead')}</p>
    <div class="toolbar"><label class="muted" for="quiz-module">${t('pickModule')}</label><select class="select" id="quiz-module">${mixOption(id)}${courseOptions(id)}${moduleOptions(id)}</select><button class="lang timed-toggle" data-action="quiz-timed" aria-pressed="${!!state.quizTimed}" title="${t('timedHint')}">⏱ ${t('timedMode')}</button></div>
    <div class="quiz-layout"><div>${quizHtml(id, state.quizTimed)}</div><aside class="card scoreboard"><h2 class="h3">${t('yourScores')}</h2>${board}</aside></div></section>`;
}
function viewFlashcards() {
  if (!state.flashModule || !validPick(state.flashModule)) state.flashModule = dueCount() ? DUE : practiceDefault();
  const id = state.flashModule;
  return `<section class="wrap"><div class="crumbs"><a href="#practice">${t('practice')}</a><span>/</span><span style="color:var(--text)">${t('flashcards')}</span></div>
    <h1>${t('flashcards')}</h1><p class="lead">${t('flashLead')}</p>
    <div class="toolbar"><label class="muted" for="flash-module">${t('pickModule')}</label><select class="select" id="flash-module">${dueOption(id)}${mixOption(id)}${courseOptions(id)}${moduleOptions(id)}</select></div>
    <div class="deck">${flashHtml(id)}</div></section>`;
}
const initials = (u) => (String(u?.name || u?.username || u?.email || '?').trim().split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('') || '?').toUpperCase();
const dayKey = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function activeDays() { return new Set(state.activity.map((a) => dayKey(a.at))); }
function streakDays() {
  const days = activeDays(); let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // a streak survives until the end of today
  while (days.has(dayKey(d))) { n += 1; d.setDate(d.getDate() - 1); }
  return n;
}
function quizAverage() { const v = Object.values(state.quizBest); return v.length ? { avg: Math.round(100 * v.reduce((s, x) => s + x, 0) / v.length), n: v.length } : null; }
function relDay(ms) { const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) / 864e5); return days <= 0 ? t('today') : days === 1 ? t('yesterday') : t('daysAgo', days); }
// Where "keep going" should lead: the next unfinished module of the course you were last in
// (or any started course), else the Courses page.
function continueHref() {
  const order = [currentTrack(), ...liveTracks().map((tr) => tr.id)];
  for (const id of order) { const next = nextModule(id); if (next && trackStats(track(id)).done) return '#m-' + next; }
  const first = DATA.path.find((st) => track(st.id)?.status === 'available');
  return first ? '#course-' + first.id : '#courses';
}
function viewProfile() {
  const u = state.user, liveAll = liveIds(), s = { count: liveAll.length, done: liveAll.filter((m) => state.done.has(m)).length }, qa = quizAverage(), streak = streakDays(), days = activeDays();
  const seg = (opts, cur, action) => `<div class="seg">${opts.map(([v, label]) => `<button aria-pressed="${v === cur}" data-action="${action}" data-v="${v}">${label}</button>`).join('')}</div>`;
  const theme = document.documentElement.dataset.theme || 'system';
  const provider = { google: 'Google', github: 'GitHub', password: t('emailPw') }[u.authProvider] || u.authProvider || t('emailPw');
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return days.has(dayKey(d)); });
  const notesCount = Object.values(state.notes).filter((x) => x && x.trim()).length;
  const ach = achievements(), recent = state.activity.slice(-6).reverse();
  const actLine = (a) => a.kind === 'done' ? `<span class="kind">✓</span><span>${t('completed')} <b style="color:var(--text)">${esc(moduleTitle(a.id))}</b></span>`
    : a.kind === 'quiz' ? `<span class="kind">%</span><span>${t('quiz')}: ${esc(moduleTitle(a.id))} · ${a.score}/${a.n}</span>`
    : a.kind === 'project' ? `<span class="kind">🏁</span><span>${t('projectDoneIn', esc(moduleTitle(a.id)))}</span>`
    : a.kind === 'challenge' ? `<span class="kind">✓</span><span>${t('challengeSolvedIn', esc(moduleTitle(a.id)))}</span>`
    : `<span class="kind">✎</span><span>${t('notes')}: ${esc(moduleTitle(a.id))}</span>`;
  return `<section class="wrap">
    <div class="card profile-head">${u.avatarUrl ? `<img class="avatar" src="${esc(u.avatarUrl)}" alt="" referrerpolicy="no-referrer">` : `<div class="avatar" aria-hidden="true">${esc(initials(u))}</div>`}
      <div class="profile-id"><h1>${esc(u.name || u.username || u.email)}</h1><div class="muted">${[u.username ? '@' + u.username : '', u.email].filter(Boolean).map(esc).join(' · ')}</div>
        <div class="badges"><span class="pill${u.authProvider === 'google' ? ' google' : ''}">${t('signedInWith', provider)}</span><span class="pill sync" id="sync-pill">${syncLabel()}</span></div></div>
      <div class="profile-actions"><button class="btn btn-ghost" data-action="sign-out">${t('signOut')}</button></div></div>
    <div class="stats">
      <a class="card stat stat-link" href="${continueHref()}" aria-label="${t('modulesComplete')}: ${t('continueBtn')}"><div class="label">${t('modulesComplete')}<span class="stat-go">→</span></div><div class="value">${s.done} / ${s.count}</div><div class="progress"><span style="width:${pct(s.done, s.count)}%"></span></div></a>
      <a class="card stat stat-link" href="#plan"><div class="label">${t('streak')}<span class="stat-go">→</span></div><div class="value">${streak} ${streak === 1 ? t('day') : t('days')}</div><div class="week">${week.map((on) => `<span${on ? ' class="on"' : ''}></span>`).join('')}</div></a>
      <a class="card stat stat-link" href="#quizzes"><div class="label">${t('quizAvg')}<span class="stat-go">→</span></div><div class="value">${qa ? qa.avg + '%' : '—'}</div><div class="muted">${qa ? t('acrossN', qa.n) : t('noQuizYet')}</div></a>
      <a class="card stat stat-link" href="#notes"><div class="label">${t('notes')}<span class="stat-go">→</span></div><div class="value">${notesCount}</div><div class="muted">${t('modulesWithNotes')}</div></a></div>
    <div class="split"><div class="stack">
      <div class="card panel"><h2>${t('yourCourses')}</h2><div class="unit-progress">${DATA.tracks.map((tr) => { const ts = trackStats(tr), live = tr.status === 'available';
        return `<a href="#${live && state.certs[tr.id] ? 'cert' : 'course'}-${tr.id}"><div class="row-top"><span>${esc(L(tr.title))}${live && state.certs[tr.id] ? ` <span class="pill ok" title="${t('certEarned')}">🎓</span>` : ''}</span><span>${live ? `${ts.done} / ${ts.count}` : t('comingSoon')}</span></div><div class="progress${live && ts.done === ts.count ? ' done' : ''}"><span style="width:${live ? pct(ts.done, ts.count) : 0}%"></span></div></a>`; }).join('')}</div></div>
      ${liveTracks().filter((tr) => trackStats(tr).done > 0).map((tr) => `<div class="card panel"><h2>${t('progressUnit', L(tr.title))}</h2><div class="unit-progress">${tr.units.map((un, i) => { const d = un.modules.filter((m) => state.done.has(m)).length;
        return `<div><div class="row-top"><span>${i + 1} · ${esc(L(un.title))}</span><span>${d} / ${un.modules.length}</span></div><div class="progress${d === un.modules.length ? ' done' : ''}"><span style="width:${pct(d, un.modules.length)}%"></span></div></div>`; }).join('')}</div></div>`).join('')}
      <div class="card panel"><h2>${t('prefs')}</h2><div>
        <div class="setting"><div class="txt"><b>${t('language')}</b><span>${t('languageSub')}</span></div>${seg([['en', 'English'], ['es', 'Español']], state.lang, 'set-lang')}</div>
        <div class="setting"><div class="txt"><b>${t('theme')}</b><span>${t('themeSub')}</span></div>${seg([['system', t('system')], ['light', t('light')], ['dark', t('dark')]], theme, 'set-theme')}</div>
        <div class="setting"><div class="txt"><b>${t('exLang')}</b><span>${t('exLangSub')}</span></div><select class="select" id="pref-code-lang" aria-label="${t('exLang')}">${LANGS.map(([k, label]) => `<option value="${k}" ${k === state.codeLang ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
      </div></div></div>
    <div class="stack">
      <div class="card panel"><h2>${t('accountTitle')}</h2>
        <form id="profile-form" class="acct-form">
          <div class="field"><label for="pf-name">${t('displayName')}</label><input class="input" id="pf-name" maxlength="80" value="${esc(u.name || '')}" autocomplete="name"></div>
          <div class="field"><label for="pf-user">${t('username')}</label><input class="input" id="pf-user" maxlength="32" value="${esc(u.username || '')}" autocomplete="username"><small class="hint">${t('userHint')}</small></div>
          <div class="field"><label>${t('email')}</label><div class="readonly email-row">${esc(u.email || '—')}${u.emailVerified ? `<span class="pill ok">✓ ${t('emailConfirmed')}</span>` : auth.emailConfirmation ? `<span class="pill soon">${t('emailNotConfirmed')}</span>` : ''}</div></div>
          <div class="acct-actions"><button class="btn btn-sm" type="submit">${t('saveChanges')}</button><span class="form-status" id="profile-status" role="status"></span></div>
        </form>
        ${u.authProvider === 'password' ? `<div class="sep"></div><form id="password-form" class="acct-form"><h3>${t('changePw')}</h3>
          <div class="field"><label for="pw-cur">${t('currentPw')}</label><input class="input" id="pw-cur" type="password" autocomplete="current-password" required></div>
          <div class="field"><label for="pw-new">${t('newPw')}</label><input class="input" id="pw-new" type="password" autocomplete="new-password" minlength="8" required><small class="hint">${t('pwHint')}</small></div>
          <div class="field"><label for="pw-new2">${t('confirmPw')}</label><input class="input" id="pw-new2" type="password" autocomplete="new-password" required></div>
          <div class="acct-actions"><button class="btn btn-sm btn-ghost" type="submit">${t('changePw')}</button><span class="form-status" id="password-status" role="status"></span></div></form>
          <div class="sep"></div><form id="rc-form" class="acct-form"><h3 id="rc-section">${t('rcTitle')}</h3><p class="muted acct-note" style="margin:0">${t('rcSub')}</p>
          <p class="rc-left" id="rc-left" role="status">${(queueMicrotask(loadRecoveryLeft), '')}</p>
          <div class="field"><label for="rc-pass">${t('currentPw')}</label><input class="input" id="rc-pass" type="password" autocomplete="current-password" required><small class="hint">${t('rcMakeHint')}</small></div>
          <div class="acct-actions"><button class="btn btn-sm btn-ghost" type="submit">${t('rcMake')}</button><span class="form-status" id="rc-status" role="status"></span></div></form>`
        : `<p class="muted acct-note">${t('googleNoPw', { github: 'GitHub', google: 'Google' }[u.authProvider] || 'Google')}</p>`}</div>
      <div class="card panel"><h2 style="display:flex;justify-content:space-between;gap:10px">${t('achievements')}<span class="muted" style="font-weight:500">${t('earned', ach.filter((x) => x[3]).length, ach.length)}</span></h2>
        <div class="badges-grid">${ach.map(([ico, name, how, got]) => `<div class="badge${got ? ' earned' : ''}"><span class="medal">${ico}</span><b>${esc(name)}</b><span>${esc(how)}</span></div>`).join('')}</div></div>
      <div class="card panel"><h2>${t('recent')}</h2>${recent.length ? `<ul class="activity">${recent.map((a) => `<li>${actLine(a)}<span class="when">${relDay(a.at)}</span></li>`).join('')}</ul>` : `<p class="muted" style="margin:0">${t('noActivity')}</p>`}</div>
      <div class="card panel danger"><h2>${t('deleteTitle')}</h2><p class="muted" style="margin:0 0 12px;font-size:13.5px">${t('deleteText')}</p>
        <form id="delete-form" class="stack" style="gap:10px">${u.authProvider === 'password' ? `<div class="field"><label for="del-pass">${t('password')}</label><input class="input" id="del-pass" type="password" autocomplete="current-password" required></div>` : ''}
          <div class="field"><label for="del-confirm">${t('typeDelete')}</label><input class="input" id="del-confirm" autocomplete="off" required></div><button class="btn btn-danger" type="submit">${t('deleteBtn')}</button><div class="form-error" id="delete-error" role="alert"></div></form></div>
    </div></div></section>`;
}

const PG_PY = `# Python runs right here in your browser.
# Change the numbers, then press Run (or try Step through).
scores = [72, 95, 88, 61, 79]
average = sum(scores) / len(scores)
print("average:", round(average, 2))

for s in scores:
    letter = "A" if s >= 90 else "B" if s >= 80 else "C" if s >= 70 else "D"
    print(s, "->", letter)
`;
const PG_SQL = `-- SQL runs in your browser on a fresh SQLite database.
CREATE TABLE students (name TEXT, city TEXT, score REAL);
INSERT INTO students VALUES ('Ana', 'Austin', 91.5), ('Ben', 'Denver', 78), ('Chen', 'Austin', 85.5);

SELECT city, COUNT(*) AS students, ROUND(AVG(score), 1) AS average
FROM students
GROUP BY city
ORDER BY average DESC;
`;
const PG_JAVA = `public class Main {
    public static void main(String[] args) {
        int[] scores = {72, 95, 88};
        int total = 0;
        for (int s : scores) total += s;
        System.out.println("average: " + (double) total / scores.length);
    }
}
`;
const PG_CPP = `#include <iostream>
#include <vector>

int main() {
    std::vector<int> scores = {72, 95, 88};
    int total = 0;
    for (int s : scores) total += s;
    std::cout << "average: " << static_cast<double>(total) / scores.size() << "\\n";
}
`;
const PG_C = `#include <stdio.h>

int main(void) {
    int scores[] = {72, 95, 88};
    int n = sizeof scores / sizeof scores[0], total = 0;
    for (int i = 0; i < n; i++) total += scores[i];
    printf("average: %.2f\\n", (double) total / n);
    return 0;
}
`;
const PG_TERM = `# A practice terminal: nothing here touches your computer.
# Change these commands, then press Run.
pwd
ls
cat notes.txt | grep -i git
mkdir -p projects/site
echo "<h1>Hello</h1>" > projects/site/index.html
ls projects/site
for f in photos/*.jpg; do echo "found $f"; done
`;
const PG_TERM_SETUP = "printf '%s\\n' 'Learn Python' 'Practice Git every day' 'Read about git branches' > notes.txt\nmkdir photos\ntouch photos/beach.jpg photos/city.jpg\n";
const PG_HTML = `<!doctype html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 16px; }
    h1 { color: #4f46e5; }
    button { padding: 8px 14px; font-size: 16px; }
  </style>
</head>
<body>
  <h1>Hello, web!</h1>
  <p>You clicked <b id="count">0</b> times.</p>
  <button id="btn">Click me</button>
  <script>
    let clicks = 0;
    document.querySelector('#btn').addEventListener('click', () => {
      clicks += 1;
      document.querySelector('#count').textContent = clicks;
    });
  </script>
</body>
</html>
`;
const PG_SAMPLE = `// JavaScript runs right here in your browser.
// Try changing the numbers, then press Run.
const scores = [72, 95, 88, 61, 79];
const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
console.log('average:', average.toFixed(2));

const letter = (s) => s >= 90 ? 'A' : s >= 80 ? 'B' : s >= 70 ? 'C' : 'D';
for (const s of scores) console.log(s, '->', letter(s));`;
function viewPlayground() {
  if (!state.pg) state.pg = { lang: 'javascript', code: PG_SAMPLE, expected: '', from: '' };
  const pg = state.pg;
  return `<section class="wrap" style="max-width:1200px"><h1>${t('playground')}</h1><p class="lead">${t('pgLead')}</p>
    <div class="pg" style="margin-top:22px">
      <div class="pg-editor"><div class="code-bar">${PG_LANGS.map(([k, label]) => `<button class="lang" data-action="pg-lang" data-v="${k}" aria-pressed="${k === pg.lang}">${label}</button>`).join('')}
        <button class="lang" data-action="pg-reset" style="margin-left:auto">${t('reset')}</button><button class="lang run" data-action="pg-run">${t('run')}</button></div>
        ${pg.from ? `<div class="pg-from">${esc(t('pgLoaded', pg.from))}</div>` : ''}
        ${runnerControls(pg.lang, pg.input || '')}<textarea id="pg-code" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor">${esc(pg.code)}</textarea></div>
      <div class="pg-out"><div class="code-bar"><span class="output-label" style="padding:6px 8px">${t('output')}</span><span class="pg-status" id="pg-status"></span>${pg.lang === 'python' ? `<button class="lang" data-action="pg-step" title="${t('vizHint')}">⇥ ${t('vizStep')}</button>` : ''}<button class="lang" data-action="pg-share" title="${t('pgShareHint')}">🔗 ${t('pgShare')}</button></div><pre id="pg-out"><span class="info">${pg.lang === 'javascript' ? 'Ctrl/⌘ + Enter' : ''}</span></pre></div>
    </div></section>`;
}
let pgWorker = null;
// Shareable playground links: #code/<language>/<code as base64url>. Everything stays in the URL; nothing is uploaded.
const b64url = (str) => { let bin = ''; new TextEncoder().encode(str).forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64url = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
function decodeShared(route) {
  const [, lang, data] = route.split('/');
  try { if (PG_LANGS.some(([k]) => k === lang) && data) return { lang, code: unb64url(data).slice(0, 20000), expected: '', from: t('pgShared') }; } catch (e) { /* bad link */ }
  toast(t('pgBadLink')); return null;
}
function sharePlayground() {
  const pg = state.pg; pg.code = $('#pg-code').value;
  if (pg.code.length > 8000) { toast(t('pgTooLong'), 2600); return; }
  const url = location.origin + location.pathname + '#code/' + pg.lang + '/' + b64url(pg.code);
  const done = () => toast(t('linkCopied'));
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, () => window.prompt(t('copyThisLink'), url)); else window.prompt(t('copyThisLink'), url);
}
// ---- Sandboxed code runner ----
// Code people write (JavaScript, Python, C++ and challenge tests) never runs with this site's identity. It runs in
// workers inside runner.html, a hidden iframe sandboxed WITHOUT allow-same-origin: an opaque origin with no cookies,
// no localStorage, no IndexedDB, no Cache Storage (so it cannot tamper with the offline cache), and a security
// policy that only lets it download the language runtimes from jsDelivr. It cannot reach the account server.
// SandboxWorker mirrors the Worker API, so the runners below use it like a normal worker.
let runnerFrame = null, runnerReady = null, runnerReadyResolve = null, sandboxSeq = 0;
const sandboxWorkers = new Map();
function sandboxRunner() {
  if (!runnerReady) runnerReady = new Promise((resolve) => {
    runnerReadyResolve = resolve;
    runnerFrame = document.createElement('iframe');
    runnerFrame.setAttribute('sandbox', 'allow-scripts');
    runnerFrame.className = 'runner-frame'; runnerFrame.title = 'Code runner'; runnerFrame.tabIndex = -1;
    runnerFrame.setAttribute('aria-hidden', 'true');
    runnerFrame.src = 'runner.html';
    document.body.append(runnerFrame);
  });
  return runnerReady;
}
addEventListener('message', (e) => {
  if (!runnerFrame || e.source !== runnerFrame.contentWindow || !e.data || typeof e.data !== 'object') return;
  const m = e.data;
  if (m.ready) { runnerReadyResolve(); return; }
  const w = sandboxWorkers.get(m.id);
  if (w) w.emit(m.ev, m);
});
class SandboxWorker {
  constructor(src, opts = {}) {
    this.id = ++sandboxSeq; this.onmessage = null; this.onerror = null; this.listeners = new Set();
    sandboxWorkers.set(this.id, this);
    this.queue = sandboxRunner().then(() => runnerFrame.contentWindow.postMessage({ op: 'create', id: this.id, src, opts }, '*'));
  }
  postMessage(data) { this.queue = this.queue.then(() => runnerFrame.contentWindow.postMessage({ op: 'post', id: this.id, data }, '*')); }
  terminate() { sandboxWorkers.delete(this.id); this.queue.then(() => runnerFrame.contentWindow.postMessage({ op: 'terminate', id: this.id }, '*')); }
  addEventListener(type, fn) { if (type === 'message') this.listeners.add(fn); }
  removeEventListener(type, fn) { this.listeners.delete(fn); }
  emit(kind, m) {
    if (kind === 'message') { const ev = { data: m.data }; if (this.onmessage) this.onmessage(ev); this.listeners.forEach((fn) => fn(ev)); }
    else if (this.onerror) this.onerror({ message: m.message || 'Error', preventDefault() {} });
  }
}

// Java runs in the browser with CheerpJ (a full Java 17 runtime in WebAssembly): javac compiles, then the
// class runs. Loaded only the first time someone runs Java. Output arrives in CheerpJ's #console element.
const CHEERPJ_URL = 'https://cjrtnc.leaningtech.com/5.0/loader.js';
let javaLoading = null, javaRuns = 0, javaBusy = false;
function loadJava() {
  if (!javaLoading) javaLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = CHEERPJ_URL;
    s.onload = () => window.cheerpjInit({ version: 17, status: 'none' }).then(resolve, reject);
    s.onerror = reject;
    document.head.append(s);
  }).catch((e) => { javaLoading = null; throw e; });
  return javaLoading;
}
// Loop guard and challenge test builder, shared with scripts/verify_challenges.js (scripts/lib/java_tools.js).
let javaToolsCache = null;
const javaTools = () => javaToolsCache || (javaToolsCache = new Function(DATA.javaTools + '\nreturn { guardJavaLoops, buildJavaTests, parseJavaTests };')());
// Compiles the given files ({ 'Name.java': source }) and runs mainClass. Learner code gets the loop guard.
// Returns { error } (Java failed to load or is busy), { compileError }, or { output, timedOut, compileMs, runMs }.
async function javaCompileRun(files, mainClass, onStatus) {
  if (javaBusy) return { error: t('javaBusy') };
  javaBusy = true;
  try {
    onStatus(javaLoading ? t('compiling') : t('javaLoading'));
    try { await loadJava(); } catch (e) { return { error: t('javaFailed') }; }
    let con = $('#console');
    if (!con) { con = document.createElement('pre'); con.id = 'console'; con.hidden = true; document.body.append(con); }
    // CheerpJ's in-memory /str/ folder has no subfolders, so sources keep their class names; each run compiles to its own folder.
    const dir = `/files/r${++javaRuns}/`, paths = Object.entries(files).map(([name, src]) => { window.cheerpOSAddStringFile('/str/' + name, src); return '/str/' + name; });
    con.textContent = ''; onStatus(t('compiling'));
    const t0 = performance.now();
    const compiled = await window.cheerpjRunMain('com.sun.tools.javac.Main', '', '-d', dir, ...paths);
    const compileMs = Math.round(performance.now() - t0);
    if (compiled !== 0) return { compileError: con.textContent.replaceAll('/str/', '') };
    con.textContent = ''; onStatus(t('running'));
    const t1 = performance.now();
    await window.cheerpjRunMain(mainClass, dir);
    const output = con.textContent;
    return { output, timedOut: /AtlasLoopGuard/.test(output), compileMs, runMs: Math.round(performance.now() - t1) };
  } catch (e) { return { error: String(e && e.message || e) }; } finally { javaBusy = false; }
}
async function runJava(code, out, status) {
  out.textContent = '';
  // The file must be named after its public class.
  const cls = (code.match(/public\s+(?:final\s+|abstract\s+)*class\s+([A-Za-z_$][\w$]*)/) || code.match(/\bclass\s+([A-Za-z_$][\w$]*)/) || [])[1] || 'Main';
  const r = await javaCompileRun({ [cls + '.java']: javaTools().guardJavaLoops(code) }, cls, (msg) => { status.textContent = msg; });
  if (r.error) { out.innerHTML = `<span class="err">${esc(r.error)}</span>`; status.textContent = ''; return; }
  if (r.compileError != null) { out.innerHTML = `<span class="info">${t('compileFailed')}</span>\n<span class="err">${esc(r.compileError)}</span>`; status.textContent = ''; return; }
  const text = r.output, crash = text.search(/^Exception in thread /m);
  if (r.timedOut) {
    const printed = text.slice(0, crash).replace(/\n$/, '');
    out.innerHTML = esc(printed) + (printed ? '\n' : '') + `<span class="err">${t('pyTimeout')}</span>`;
    status.textContent = t('pyTimeout'); return;
  }
  // Uncaught exceptions print a stack trace: show it in red.
  out.innerHTML = crash < 0 ? esc(text) : esc(text.slice(0, crash)) + `<span class="err">${esc(text.slice(crash))}</span>`;
  if (!text) out.innerHTML = `<span class="info">${t('pgEmpty')}</span>`;
  status.textContent = t('pgCompiledRan', r.compileMs, r.runMs);
}
// Java challenges: the learner writes class Solution; AtlasTests (built from the challenge's tests) calls it.
async function runJavaChallenge(i, id, ch, key, box, code) {
  const J = javaTools(), spin = (msg) => { box.innerHTML = `<div class="ch-status"><span class="spinner"></span>${esc(msg === t('running') ? t('runningTests') : msg)}</div>`; };
  const r = await javaCompileRun({ 'Solution.java': J.guardJavaLoops(code), 'AtlasTests.java': J.buildJavaTests(ch.tests) }, 'AtlasTests', spin);
  state.chTries[key] = (state.chTries[key] || 0) + 1;
  if (r.error) box.innerHTML = `<div class="ch-status err">${esc(r.error)}</div>`;
  else if (r.compileError != null) box.innerHTML = `<div class="ch-status err">${t('compileFailed')}</div><pre class="ch-err">${esc(r.compileError.trim())}</pre>`;
  else {
    const { results, printed } = J.parseJavaTests(r.output, ch.tests), v = verdict(results);
    box.innerHTML = v.html + (r.timedOut ? `<div class="ch-status err">${t('pyTimeout')}</div>` : '')
      + (printed.trim() && !r.timedOut ? `<div class="ch-printed"><span class="muted">${t('printedOutput')}</span><pre>${esc(printed.trim())}</pre></div>` : '');
    if (v.all) markSolved(i, id, ch, key);
  }
  refreshChallengeHelp(i);
}
// C++ compiles with real Clang/LLVM built for WebAssembly (YoWASP), inside a worker that then runs the program
// with a small WASI layer. The compiler (about 100 MB unpacked) downloads once and is cached by the browser.
const CLANG_URL = 'https://cdn.jsdelivr.net/npm/@yowasp/clang@21.1.4-3/gen/bundle.js';
const WASI_SHIM_URL = 'https://cdn.jsdelivr.net/npm/@bjorn3/browser_wasi_shim@0.4.2/+esm';
let cppWorker = null;
function cppWorkerFor() {
  if (cppWorker) return cppWorker;
  // A classic worker with dynamic import(): the sandbox's opaque origin cannot start blob module workers.
  const src = `const libs = Promise.all([import('${CLANG_URL}'), import('${WASI_SHIM_URL}')]);
const stream = (ConsoleStdout, kind) => { const dec = new TextDecoder(); return new ConsoleStdout((b) => postMessage({ t: kind, v: dec.decode(b, { stream: true }) })); };
let lastPct = -1;
onmessage = async (e) => {
  let runClang, WASI, File, OpenFile, ConsoleStdout;
  try { const [clang, shim] = await libs; ({ runClang } = clang); ({ WASI, File, OpenFile, ConsoleStdout } = shim); }
  catch (x) { postMessage({ t: 'load-error', v: String(x && x.message || x) }); return; }
  let err = '';
  const dec = new TextDecoder();
  let files;
  try {
    // C uses C17; C++ uses C++20. Input is passed separately to WASI stdin.
    const isC = !!e.data.asC, src = e.data.code;
    files = await runClang(isC ? ['clang', '-std=c17', '-O1', 'main.c', '-o', 'main.wasm', '-lm'] : ['clang++', '-std=c++20', '-O1', '-fno-exceptions', 'main.cpp', '-o', 'main.wasm'], isC ? { 'main.c': src } : { 'main.cpp': src }, {
      stderr: (b) => { if (b) err += dec.decode(b, { stream: true }); },
      fetchProgress: ({ doneLength, totalLength }) => { const p = totalLength ? Math.floor(doneLength * 100 / totalLength) : 0; if (p !== lastPct) { lastPct = p; postMessage({ t: 'progress', p }); } }
    });
  } catch (x) { postMessage({ t: 'compile-error', v: err || String(x && x.message || x) }); return; }
  postMessage({ t: 'compiled', warn: err });
  const wasi = new WASI([], [], [new OpenFile(new File(new TextEncoder().encode(e.data.input || ''))), stream(ConsoleStdout, 'out'), stream(ConsoleStdout, 'err')]);
  try {
    const inst = await WebAssembly.instantiate(await WebAssembly.compile(files['main.wasm']), { wasi_snapshot_preview1: wasi.wasiImport });
    const code = wasi.start(inst);
    postMessage({ t: 'done', code });
  } catch (x) { postMessage({ t: 'crash', v: String(x && x.message || x) }); }
};
postMessage({ t: 'ready' });`;
  cppWorker = new SandboxWorker(src);
  return cppWorker;
}
function runCpp(code, out, status, asC = false, input = '', done = () => {}) {
  const w = cppWorkerFor();
  out.textContent = ''; status.textContent = t('cppPreparing');
  const t0 = performance.now();
  let t1 = 0, timer = null;
  const finish = (msg) => { clearTimeout(timer); w.onmessage = null; if (!out.textContent) out.innerHTML = `<span class="info">${t('pgEmpty')}</span>`; status.textContent = msg; done(); };
  w.onmessage = (e) => {
    const m = e.data;
    if (m.t === 'progress') status.textContent = t('cppLoading', m.p);
    else if (m.t === 'load-error') { w.terminate(); cppWorker = null; out.innerHTML = `<span class="err">${t('cppFailed')}</span>`; finish(''); }
    else if (m.t === 'compile-error') {
      const text = m.v.replace(/\/tmp\/[\w.-]+\.o: /g, '');
      out.innerHTML = `<span class="info">${t('compileFailed')}</span>\n<span class="err">${esc(text)}</span>${/__cxa_|exceptions? (are )?disabled|cannot use '(try|throw)'/.test(text) ? `\n<span class="info">${t('cppNoExceptions')}</span>` : ''}`;
      finish('');
    } else if (m.t === 'compiled') {
      t1 = performance.now(); status.textContent = t('running');
      timer = setTimeout(() => { w.terminate(); cppWorker = null; finish(t('pyTimeout')); }, 10000);
    } else if (m.t === 'out') out.insertAdjacentHTML('beforeend', esc(m.v));
    else if (m.t === 'err') out.insertAdjacentHTML('beforeend', `<span class="err">${esc(m.v)}</span>`);
    else if (m.t === 'crash') { out.insertAdjacentHTML('beforeend', `<span class="err">${esc(m.v)}</span>`); finish(''); }
    else if (m.t === 'done') finish(t('pgCompiledRan', Math.round(t1 - t0), Math.round(performance.now() - t1)));
  };
  w.onerror = (e) => { e.preventDefault(); w.terminate(); cppWorker = null; out.innerHTML = `<span class="err">${t('cppFailed')}</span>`; finish(''); };
  w.postMessage({ code, asC, input });
  return () => { clearTimeout(timer); w.onmessage = null; w.terminate(); cppWorker = null; };
}

const RUN_INPUT_LANGS = ['javascript', 'python', 'c', 'cpp'];
const runnerText = (en, es) => state.lang === 'es' ? es : en;
function runnerControls(lang, input = '') {
  return `<div class="runner-controls">${RUN_INPUT_LANGS.includes(lang) ? `<label>${runnerText('Program input (one response per line)', 'Entrada del programa (una respuesta por línea)')}<textarea class="runner-input" rows="2" spellcheck="false" placeholder="${runnerText('Enter input before running', 'Escribe la entrada antes de ejecutar')}">${esc(input)}</textarea></label>` : ''}<button class="lang" data-action="runner-stop" disabled>${runnerText('Stop', 'Detener')}</button><span class="runner-progress" role="status" aria-live="polite"></span>${lang === 'java' ? `<small>${runnerText('Java cannot be interrupted in this runtime. Loop guards remain active.', 'Este entorno no permite interrumpir Java. La protección de bucles sigue activa.')}</small>` : ''}</div>`;
}
let activeProgram = null;
function stopActiveProgram() {
  if (activeProgram?.cancel) activeProgram.cancel();
}
function startProgram(program, out, status, controls) {
  stopActiveProgram();
  const stop = controls.querySelector('[data-action="runner-stop"]');
  const progress = controls.querySelector('.runner-progress');
  const input = controls.querySelector('.runner-input')?.value || '';
  const started = performance.now();
  const session = { cancel: null };
  activeProgram = session;
  let finished = false;
  out.setAttribute('aria-busy', 'true');
  const update = () => { progress.textContent = `${status.textContent || (finished ? runnerText('Finished', 'Finalizado') : t('running'))} · ${Math.floor((performance.now() - started) / 1000)}s`; };
  const timer = setInterval(update, 1000);
  const done = () => {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    stop.disabled = true;
    out.setAttribute('aria-busy', 'false');
    update();
    if (activeProgram === session) activeProgram = null;
  };
  try {
    const cancel = runProgram({ ...program, input }, out, status, done);
    if (typeof cancel === 'function' && !finished) {
      session.cancel = () => { cancel(); status.textContent = runnerText('Stopped', 'Detenido'); done(); };
      stop.disabled = false;
    }
    update();
  } catch (error) {
    out.textContent = String(error.message || error);
    status.textContent = runnerText('Could not run', 'No se pudo ejecutar');
    done();
  }
}

// Keep the displayed example and the executed source in sync.
function selectedExample(id) {
  const examples = DATA.full[id].examples;
  const ex = state.exIndex === 0 ? examples.main : examples.sets[state.exIndex - 1];
  const langs = exampleLangs(ex);
  const lang = langs.includes(state.codeLang) ? state.codeLang : langs[0];
  return { ex, langs, lang };
}

function runExample(button, stepThrough = false) {
  const id = button.dataset.id;
  const { ex, lang } = selectedExample(id);
  const program = { lang, code: ex.code[lang], expected: ex.output?.[lang] || '', from: moduleTitle(id) };
  let panel = $('#example-run');
  // A panel from another example on the page belongs to that example: start a fresh one here.
  if (panel && panel.closest('.code-card') !== button.closest('.code-card')) { if (state.viz) vizClose(); panel = null; }
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'example-run';
    panel.className = 'output';
    panel.innerHTML = `<div class="output-label">${t('output')} <span id="example-status" class="pg-status" role="status"></span></div><pre id="example-out" tabindex="0" aria-live="polite"></pre>`;
    // Running replaces the recorded output (and its "guess first" veil) instead of adding a second box.
    const recorded = button.closest('.code-card').querySelector('.output:not(.preview)');
    if (recorded) recorded.replaceWith(panel); else button.closest('.code-card').append(panel);
  }
  if (stepThrough) {
    // Step through right here in the example, without leaving the lesson.
    traceProgram({ code: program.code, out: panel.querySelector('#example-out'), status: panel.querySelector('#example-status') });
    return;
  }
  if (state.viz) vizClose();
  startProgram(program, panel.querySelector('#example-out'), panel.querySelector('#example-status'), button.closest('.code-card').querySelector('.runner-controls'));
  panel.scrollIntoView({ block: 'nearest', behavior: motionPreference.matches ? 'auto' : 'smooth' });
}

function runPlayground() {
  if (state.viz) vizClose();
  const pg = state.pg, out = $('#pg-out'), status = $('#pg-status');
  pg.code = $('#pg-code').value;
  startProgram(pg, out, status, document.querySelector('.pg-editor .runner-controls'));
}
// Shared by the playground editor and the module's inline example output.
function runProgram(pg, out, status, done = () => {}) {
  if (pg.lang === 'python') return runPython(pg.code, out, status, pg.input, done);
  if (pg.lang === 'cpp' || pg.lang === 'c') return runCpp(pg.code, out, status, pg.lang === 'c', pg.input, done);
  if (pg.lang === 'javascript') return runJavaScript(pg.code, out, status, pg.input, done);
  if (pg.lang === 'html') {
    runHtml(pg.code, out, status);
    return () => { out.parentElement.querySelector('iframe.pg-frame')?.remove(); out.hidden = false; };
  }
  const task = pg.lang === 'sql' ? runSql(pg.code, out, status)
    : pg.lang === 'java' ? runJava(pg.code, out, status)
    : pg.lang === 'bash' ? runTerminal(pg.code, out, status) : null;
  if (!task) out.innerHTML = `<span class="info">${esc(pg.expected ? t('pgServer') : t('pgServerNoExpected'))}</span>${pg.expected ? '\n\n' + esc(pg.expected) : ''}`;
  Promise.resolve(task).catch(error => { out.textContent = String(error.message || error); status.textContent = runnerText('Could not run', 'No se pudo ejecutar'); }).finally(done);
}

function runTerminal(code, out, status) {
  out.innerHTML = `<span class="info">${t('loadingWord')}</span>`;
  return loadMiniShell().then((M) => {
    const r = M.runChallengeShell(PG_TERM_SETUP, code);
    out.innerHTML = r.error ? `<span class="err">${esc(r.error)}</span>` : r.transcript.map((x) => `<span class="t-cmd"><span class="t-ps">$</span> ${esc(x.cmd)}</span>\n${esc(x.out)}${x.err ? `<span class="err">${esc(x.err)}</span>` : ''}`).join('') || `<span class="info">${t('pgEmpty')}</span>`;
    status.textContent = t('termRan', r.transcript.length);
  }, () => { out.innerHTML = `<span class="err">${t('shellFailed')}</span>`; });
}

function runHtml(code, out, status) {
  // Web pages render in a sandboxed frame: scripts run, but the page cannot reach this site.
  let frame = out.parentElement.querySelector('iframe.pg-frame');
  if (!frame) {
    frame = document.createElement('iframe');
    frame.id = out.id === 'pg-out' ? 'pg-frame' : 'example-frame'; frame.className = 'web-preview pg-frame'; frame.title = t('preview');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals');
    out.hidden = true; out.after(frame);
  }
  showPreview(frame, code); status.textContent = t('rendered');
}

function runJavaScript(code, out, status, input = '', done = () => {}) {
  if (pgWorker) pgWorker.terminate();
  out.textContent = ''; status.textContent = t('running');
  const prelude = `const __input=${JSON.stringify(input ? input.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n') : [])};const prompt=()=>__input.length?__input.shift():null;const readline=prompt;` + "const __f=(v)=>typeof v==='string'?v:(()=>{try{return JSON.stringify(v)}catch(e){return String(v)}})();"
    + "console.log=console.info=console.warn=(...a)=>postMessage({t:'log',v:a.map(__f).join(' ')});console.error=(...a)=>postMessage({t:'err',v:a.map(__f).join(' ')});"
    + "const require=(m)=>{throw new Error('require(\"'+m+'\") is not available in the browser playground')};"
    // Like Node, finish only when no timers are left, so output from promises and timers is not cut off.
    + "const __pg=(()=>{const st=setTimeout,ct=clearTimeout,si=setInterval,ci=clearInterval,live=new Set();let sent=false;"
    + "const check=()=>st(()=>{if(!live.size&&!sent){sent=true;postMessage({t:'done'});}},0);"
    + "self.setTimeout=(f,ms,...a)=>{const id=st(()=>{live.delete(id);try{typeof f==='function'?f(...a):0;}finally{if(!live.size)check();}},ms);live.add(id);return id;};"
    + "self.clearTimeout=(id)=>{ct(id);if(live.delete(id)&&!live.size)check();};"
    + "self.setInterval=(f,ms,...a)=>{const id=si(f,ms,...a);live.add(id);return id;};"
    + "self.clearInterval=(id)=>{ci(id);if(live.delete(id)&&!live.size)check();};return {check};})();";
  const started = performance.now();
  // A leading 'use strict' must stay the first statement, so it moves in front of the prelude.
  const strict = /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*(['"])use strict\1/.test(code) ? "'use strict';" : '';
  const w = pgWorker = new SandboxWorker(strict + prelude + '\n' + code + "\n;__pg.check();");
  const finish = (msg) => { clearTimeout(timer); w.terminate(); if (!out.textContent) out.innerHTML = `<span class="info">${t('pgEmpty')}</span>`; status.textContent = msg; done(); };
  const timer = setTimeout(() => { finish(t('pgTimeout')); }, 3000);
  w.onmessage = (e) => {
    const m = e.data;
    if (m.t === 'done') finish(t('pgDone', Math.round(performance.now() - started)));
    else out.insertAdjacentHTML('beforeend', m.t === 'err' ? `<span class="err">${esc(m.v)}</span>\n` : esc(m.v) + '\n');
  };
  w.onerror = (e) => { e.preventDefault(); out.insertAdjacentHTML('beforeend', `<span class="err">${esc(e.message || 'Error')}</span>\n` + tipFrom(JS_TIPS, e.message)); finish(''); };
  return () => { clearTimeout(timer); w.terminate(); if (pgWorker === w) pgWorker = null; };
}
// Python runs in the browser with Pyodide (CPython compiled to WebAssembly). It is downloaded only the
// first time someone runs Python, inside a worker so a runaway loop can be stopped without freezing the page.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let pyWorker = null, pyReady = false;
function pythonWorker() {
  if (pyWorker) return pyWorker;
  const src = `importScripts('${PYODIDE_URL}pyodide.js');
const ready = loadPyodide({ indexURL: '${PYODIDE_URL}' }).then((py) => {
  py.setStdout({ batched: (s) => postMessage({ t: 'log', v: s }) });
  py.setStderr({ batched: (s) => postMessage({ t: 'err', v: s }) });
  py.setStdin({ stdin: () => null });
  postMessage({ t: 'ready' });
  return py;
});
ready.catch((err) => postMessage({ t: 'fail', v: String(err && err.message || err) }));
onmessage = async (e) => {
  const py = await ready;
  const code = typeof e.data === 'string' ? e.data : e.data.code;
  const input = typeof e.data === 'string' ? '' : e.data.input;
  const lines = input ? input.replace(/\\r\\n/g, '\\n').replace(/\\n$/, '').split('\\n') : [];
  py.setStdin({ stdin: () => lines.length ? lines.shift() : null });
  const scope = py.globals.get('dict')();
  try { await py.loadPackagesFromImports(code); await py.runPythonAsync(code, { globals: scope }); }
  catch (err) { postMessage({ t: 'err', v: String(err.message || err).trim().split('\\n').filter((l, i, a) => i === a.length - 1 || l.includes('File "<exec>"')).map((l) => l.trim().replace('File "<exec>", ', '')).join('\\n') }); }
  finally { scope.destroy(); postMessage({ t: 'done' }); }
};`;
  pyWorker = new SandboxWorker(src);
  pyWorker.addEventListener('message', (e) => { if (e.data.t === 'ready') pyReady = true; });
  return pyWorker;
}
// Runs Python in the shared Pyodide worker and collects its output (used to grade challenges).
function runPythonCapture(code, onStatus) {
  return new Promise((resolve) => {
    const w = pythonWorker();
    let out = '', err = '', timer = null;
    const stop = () => { clearTimeout(timer); w.removeEventListener('message', onMsg); };
    const arm = () => { clearTimeout(timer); timer = setTimeout(() => { stop(); w.terminate(); pyWorker = null; pyReady = false; resolve({ out, err, timeout: true }); }, 10000); };
    const onMsg = (e) => {
      const m = e.data;
      if (m.t === 'ready') { if (onStatus) onStatus('running'); arm(); }
      else if (m.t === 'log') out += m.v + '\n';
      else if (m.t === 'err') err += m.v + '\n';
      else if (m.t === 'fail') { stop(); w.terminate(); pyWorker = null; resolve({ failed: true }); }
      else if (m.t === 'done') { stop(); resolve({ out, err }); }
    };
    w.addEventListener('message', onMsg);
    if (onStatus) onStatus(pyReady ? 'running' : 'loading');
    if (pyReady) arm();
    w.postMessage(code);
  });
}
// Step-through visualizer for Python: the program runs once under sys.settrace in the Pyodide worker,
// recording every line it reaches with the variables of each active function call and how much it has
// printed so far. The page then lets you move through those steps like a slideshow.
const TRACE_PY = String.raw`
import sys, io, json
try:
    import pyodide_js
    await pyodide_js.loadPackagesFromImports(__SRC)
except Exception:
    pass
__steps, __out, __err = [], io.StringIO(), None
def __fmt(v):
    try:
        r = repr(v)
    except Exception:
        r = '?'
    return r if len(r) <= 120 else r[:117] + '...'
def __vars(f):
    out = []
    for k, v in list(f.f_locals.items()):
        if k.startswith('__') or type(v).__name__ in ('module', 'function', 'type', 'builtin_function_or_method'):
            continue
        out.append([k, __fmt(v), type(v).__name__])
    return out
class __Stop(BaseException):
    pass
def __tr(frame, event, arg):
    if frame.f_code.co_filename != '<atlas>':
        return None
    if event in ('line', 'return', 'exception'):
        if len(__steps) >= 600:
            raise __Stop()
        stack, f = [], frame
        while f is not None and f.f_code.co_filename == '<atlas>':
            stack.append({'fn': f.f_code.co_name, 'vars': __vars(f)})
            f = f.f_back
        step = {'line': frame.f_lineno, 'ev': event, 'stack': stack[::-1], 'out': len(__out.getvalue())}
        if event == 'return' and frame.f_code.co_name != '<module>':
            step['ret'] = __fmt(arg)
        if event == 'exception':
            step['exc'] = arg[0].__name__ + ': ' + str(arg[1])
        __steps.append(step)
    return __tr
__g = {'__name__': '__main__'}
__real = sys.stdout
try:
    __code = compile(__SRC, '<atlas>', 'exec')
    sys.stdout = __out
    sys.settrace(__tr)
    exec(__code, __g)
except __Stop:
    __err = 'stopped'
except SyntaxError as e:
    __err = 'SyntaxError: ' + str(e.msg) + ' (line ' + str(e.lineno) + ')'
except BaseException as e:
    __err = type(e).__name__ + ': ' + str(e)
finally:
    sys.settrace(None)
    sys.stdout = __real
print('__ATLAS_TRACE__' + json.dumps({'steps': __steps, 'out': __out.getvalue(), 'error': __err}))
`;
// Steps through Python line by line, in the playground by default or inside a module example
// (target: { code, out, status }).
async function traceProgram(target) {
  if (state.viz) vizClose();
  if (!target) { state.pg.code = $('#pg-code').value; target = { code: state.pg.code, out: $('#pg-out'), status: $('#pg-status') }; }
  const { out, status } = target, pg = { code: target.code };
  out.hidden = false;
  const r = await runPythonCapture(`__SRC = ${JSON.stringify(pg.code)}\n${TRACE_PY}`, (s) => { status.textContent = s === 'loading' ? t('pyLoading') : t('running'); });
  if (r.failed) { status.textContent = t('pyFailed'); return; }
  if (r.timeout) { status.textContent = t('pyTimeout'); return; }
  const line = r.out.split('\n').find((l) => l.startsWith('__ATLAS_TRACE__'));
  if (!line) { out.innerHTML = `<span class="err">${esc((r.err || r.out).trim())}</span>`; status.textContent = ''; return; }
  const trace = JSON.parse(line.slice('__ATLAS_TRACE__'.length));
  if (!trace.steps.length) { out.innerHTML = `<span class="err">${esc(trace.error || t('pgEmpty'))}</span>`; status.textContent = ''; return; }
  state.viz = { trace, i: 0, lines: pg.code.replace(/\s+$/, '').split('\n'), out, status };
  status.textContent = t('vizSteps', trace.steps.length);
  out.hidden = true;
  out.insertAdjacentHTML('afterend', '<div class="viz" id="pg-viz" tabindex="0"></div>');
  renderViz();
  const viz = $('#pg-viz');
  viz.focus({ preventScroll: true });
  // Bring the stepper's controls into view just below the sticky header (scroll-padding-top).
  viz.scrollIntoView({ block: 'start', behavior: motionPreference.matches ? 'auto' : 'smooth' });
}
function renderViz() {
  const v = state.viz, box = $('#pg-viz'); if (!v || !box) return;
  const steps = v.trace.steps, s = steps[v.i], prev = steps[v.i - 1], last = v.i === steps.length - 1;
  const prevVars = (fn, depth) => { const fr = prev?.stack[depth]; return fr && fr.fn === fn ? Object.fromEntries(fr.vars.map(([k, val]) => [k, val])) : {}; };
  const printed = v.trace.out.slice(0, last ? v.trace.out.length : s.out);
  box.innerHTML = `<div class="viz-bar"><button class="lang" data-action="viz-go" data-v="0" ${v.i ? '' : 'disabled'} aria-label="${t('vizFirst')}">⏮</button><button class="lang" data-action="viz-go" data-v="${v.i - 1}" ${v.i ? '' : 'disabled'}>◀ ${t('vizBack')}</button>
      <span class="viz-count">${t('vizStepOf', v.i + 1, steps.length)}</span><button class="lang" data-action="viz-go" data-v="${v.i + 1}" ${last ? 'disabled' : ''}>${t('vizNext')} ▶</button><button class="lang" data-action="viz-go" data-v="${steps.length - 1}" ${last ? 'disabled' : ''} aria-label="${t('vizLast')}">⏭</button>
      <button class="lang" data-action="viz-close" style="margin-left:auto" aria-label="${t('vizClose')}" title="${t('vizClose')}">✕</button></div>
    <input type="range" class="viz-range" id="viz-range" min="0" max="${steps.length - 1}" value="${v.i}" aria-label="${t('vizStepOf', v.i + 1, steps.length)}">
    <div class="viz-body"><ol class="viz-code">${v.lines.map((ln, n) => `<li class="${n + 1 === s.line ? (s.ev === 'line' ? 'now' : 'ret') : prev && n + 1 === prev.line ? 'was' : ''}"><span class="ln">${n + 1}</span><code>${esc(ln) || ' '}</code></li>`).join('')}</ol>
      <div class="viz-side"><div class="viz-note">${last && v.trace.error && v.trace.error !== 'stopped' ? `<span class="err">${t('vizCrashed', s.line)}</span>` : s.ev === 'line' ? t('vizAbout', s.line) : s.ev === 'return' ? (s.ret != null ? t('vizReturns', esc(s.stack[s.stack.length - 1].fn), esc(s.ret)) : t('vizEnd')) : `<span class="err">${esc(s.exc || '')}</span>`}</div>
        ${s.stack.map((fr, d) => { const pv = prevVars(fr.fn, d); return `<div class="viz-frame${d === s.stack.length - 1 ? ' top' : ''}"><div class="viz-fn">${fr.fn === '<module>' ? t('vizGlobals') : esc(fr.fn) + '()'}</div>
          ${fr.vars.length ? `<table>${fr.vars.map(([k, val, ty]) => `<tr class="${pv[k] !== val ? 'changed' : ''}"><th>${esc(k)}</th><td><code>${esc(val)}</code><span class="ty">${esc(ty)}</span></td></tr>`).join('')}</table>` : `<div class="muted viz-none">${t('vizNoVars')}</div>`}</div>`; }).join('')}
        <div class="viz-printed"><div class="viz-fn">${t('output')}</div><pre>${esc(printed) || `<span class="muted">${t('vizNothing')}</span>`}</pre>${last && v.trace.error && v.trace.error !== 'stopped' ? `<pre class="err">${esc(v.trace.error)}</pre>` : ''}${last && v.trace.error === 'stopped' ? `<p class="muted">${t('vizCapped')}</p>` : ''}</div></div></div>`;
  // Keep the current line visible by scrolling the code list only, never the page, so the
  // Back / Next buttons stay where the learner's thumb is.
  const list = box.querySelector('.viz-code'), cur = list?.querySelector('.now, .ret');
  if (cur) {
    const top = cur.offsetTop - list.offsetTop, bottom = top + cur.offsetHeight;
    if (top < list.scrollTop + 8) list.scrollTop = Math.max(0, top - 8);
    else if (bottom > list.scrollTop + list.clientHeight - 8) list.scrollTop = bottom - list.clientHeight + 8;
  }
}
function vizGo(i) { const v = state.viz; if (!v) return; v.i = Math.max(0, Math.min(v.trace.steps.length - 1, i)); renderViz(); }
function vizClose() { const v = state.viz; state.viz = null; $('#pg-viz')?.remove(); const out = v?.out || $('#pg-out'), status = v?.status || $('#pg-status'); if (out) out.hidden = false; if (status) status.textContent = ''; }
const chKey = (id, ch) => `${id}/${ch.id}`;
const chDraft = (id, ch) => (store.get('chDrafts', {})[chKey(id, ch)] ?? ch.starter);
// Paper courses (math and theory): worked problems written out step by step on a ruled notepad.
// Steps are separated by a line of three dashes. A step's lines are prose with `code` and **bold**;
// a line starting with "= " is a derivation line, "> " a margin note, "∴ " a boxed result, and "| " a row of a
// small table or diagram, kept in monospace with its spacing.
function paperLines(text) {
  return text.split('\n').map((line) => {
    if (!line.trim()) return '<div class="pl gap"></div>';
    if (line.startsWith('| ')) return `<div class="pl tbl">${esc(line)}</div>`;
    if (line.startsWith('= ')) return `<div class="pl eq">${fmt(line.slice(2))}</div>`;
    if (line.startsWith('> ')) return `<div class="pl note">${fmt(line.slice(2))}</div>`;
    if (line.startsWith('∴ ')) return `<div class="pl result">${fmt(line)}</div>`;
    return `<div class="pl">${fmt(line)}</div>`;
  }).join('');
}
function paperHtml(text, key, all) {
  const steps = String(text || '').split(/\n-{3,}\n/).map((x) => x.trim()).filter(Boolean);
  const shown = all ? steps.length : Math.min(state.paperShown[key] || 1, steps.length);
  return `<div class="paper" data-key="${esc(key)}"><div class="paper-sheet">${steps.map((st, n) => `<section class="paper-step"${n < shown ? '' : ' hidden'}><span class="paper-no">${n + 1}</span><div>${paperLines(st)}</div></section>`).join('')}</div>
    ${all || steps.length < 2 ? '' : `<div class="paper-bar"><span class="muted">${t('stepOfN', shown, steps.length)}</span>${shown < steps.length ? `<button class="btn btn-sm" data-action="paper-next" data-key="${esc(key)}">${t('nextStep')}</button><button class="btn btn-sm btn-ghost" data-action="paper-all" data-key="${esc(key)}" data-n="${steps.length}">${t('showAllSteps')}</button>` : `<button class="btn btn-sm btn-ghost" data-action="paper-reset" data-key="${esc(key)}">${t('startOver')}</button>`}</div>`}
    ${all ? '' : `<details class="paper-scratch"><summary>${t('yourScratch')}</summary><textarea class="paper-notes" data-scratch="${esc(key)}" placeholder="${t('scratchPlaceholder')}" spellcheck="false">${esc(store.get('paperScratch', {})[key] || '')}</textarea></details>`}</div>`;
}
// Paper challenges: the learner works on a notepad, then types a final answer that is compared with the accepted answers
// (numbers and fractions by value, anything else ignoring case, spaces and a trailing period).
const normAnswer = (x) => String(x).toLowerCase().normalize('NFKC').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/\s+/g, '').replace(/^(answer|respuesta)[:=]/, '').replace(/[.。]+$/, '');
function answerValue(x) {
  const m = normAnswer(x).match(/^(-?\d+(?:\.\d+)?)(?:\/(-?\d+(?:\.\d+)?))?$/);
  return m ? Number(m[1]) / (m[2] ? Number(m[2]) : 1) : null;
}
function answerMatches(given, accepted) {
  if (!normAnswer(given)) return false;
  return accepted.some((a) => {
    const n1 = answerValue(given), n2 = answerValue(a);
    return n1 !== null && n2 !== null ? Math.abs(n1 - n2) < 1e-9 * Math.max(1, Math.abs(n2)) : normAnswer(given) === normAnswer(a);
  });
}
function runPaperChallenge(i, id, ch, key, box) {
  const given = $('#ch-ans-' + i).value;
  state.chTries[key] = (state.chTries[key] || 0) + 1;
  const ok = answerMatches(given, ch.answer);
  box.innerHTML = `<div class="ch-status ${ok ? 'ok' : 'err'}">${ok ? '🎉 ' + t('paperRight') : given.trim() ? t('paperWrong') : t('paperEmpty')}</div>`;
  if (ok) markSolved(i, id, ch, key);
  refreshChallengeHelp(i);
}
function challengeHtml(id, ch, i) {
  const key = chKey(id, ch), solved = state.solved.has(key), tries = state.chTries[key] || 0;
  return `<div class="card challenge${solved ? ' solved' : ''}" id="ch-${i}">
    <div class="ch-head"><span class="ch-no">${i + 1}</span><h2 class="h3">${esc(L(ch.title))}</h2>${solved ? `<span class="pill ok">✓ ${t('solved')}</span>` : ''}</div>
    <p class="ch-prompt">${fmt(L(ch.prompt))}</p>
    ${ch.lang === 'bash' ? `<details class="ch-tables" open><summary>${t('startingFiles')}</summary><pre tabindex="0" class="code ch-setup" data-shell-setup="${i}"><code>${t('loadingWord')}</code></pre></details>` : ''}
    ${ch.lang === 'predict' ? `<div class="code-card ch-program"><div class="code-bar"><span class="lang is-on">${LANG_LABEL[ch.codeLang] || ch.codeLang}</span></div><pre tabindex="0" class="code"><code class="language-${ch.codeLang}">${esc(ch.code)}</code></pre></div>` : ''}
    ${ch.lang === 'sql' ? `<details class="ch-tables"><summary>${t('seeTables')}</summary><pre tabindex="0" class="code"><code>${esc(ch.setup)}</code></pre></details>` : ''}
    ${ch.lang === 'paper' ? `<div class="paper-pad"><label class="paper-pad-label" for="ch-code-${i}">${t('notepad')}</label><textarea class="ch-code paper-notes" id="ch-code-${i}" data-key="${esc(key)}" spellcheck="false" placeholder="${t('scratchPlaceholder')}">${esc(chDraft(id, ch))}</textarea>
      <div class="paper-answer"><label for="ch-ans-${i}">${esc(L(ch.answerLabel) || t('finalAnswer'))}</label><input id="ch-ans-${i}" class="paper-ans" autocomplete="off" spellcheck="false" data-ans="${i}"><button class="btn btn-sm" data-action="ch-run" data-i="${i}">${t('checkAnswer')}</button></div></div>` : `<div class="ch-editor"><div class="code-bar"><span class="lang is-on">${{ sql: 'SQL', html: 'HTML', css: 'HTML · CSS', js: 'JavaScript', java: 'Java', bash: t('terminal'), predict: t('yourAnswer') }[ch.lang] || 'Python'}</span><button class="lang" data-action="ch-reset" data-i="${i}">${t('reset')}</button>${!ch.lang ? `<button class="lang" data-action="ch-step" data-i="${i}" title="${t('chStepHint')}">⇥ ${t('vizStep')}</button>` : ''}<button class="lang run" data-action="ch-run" data-i="${i}">▶ ${ch.lang === 'predict' ? t('checkAnswer') : t('runTests')}</button></div>
      <textarea class="ch-code" id="ch-code-${i}" data-key="${esc(key)}" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="${esc(L(ch.title))}: ${ch.lang === 'predict' ? t('yourAnswer') : t('yourCode')}"${ch.lang === 'predict' ? ` placeholder="${t('predictPlaceholder')}"` : ''}>${esc(chDraft(id, ch))}</textarea></div>`}
    <div class="ch-result" id="ch-res-${i}" aria-live="polite"></div>
    <div class="ch-help"><details><summary>${t('hint')}</summary><p>${fmt(L(ch.hint))}</p></details>
      ${solved || tries >= 2 ? `<details><summary>${t('showSolution')}</summary>${ch.lang === 'paper' ? paperHtml(L(ch.solution), 'sol:' + key, true) : `<pre tabindex="0" class="code"><code>${esc(ch.solution)}</code></pre>`}</details>` : `<span class="muted ch-lock">${t('solutionAfter')}</span>`}</div>
  </div>`;
}
// SQL challenges: run the setup and the learner's statements in sql.js and compare the last result
// set with the reference solution's (as a set when row order does not matter).
async function runSqlChallenge(i, id, ch, key, box, code) {
  box.innerHTML = `<div class="ch-status"><span class="spinner"></span>${t('sqlLoading')}</div>`;
  let SQL; try { SQL = await loadSqlJs(); } catch (e) { box.innerHTML = `<div class="ch-status err">${t('sqlFailed')}</div>`; return; }
  const run = (sql) => { const db = new SQL.Database(); try { db.exec(ch.setup); const res = db.exec(sql); const last = res[res.length - 1]; return last ? { columns: last.columns, rows: last.values } : { columns: [], rows: [] }; } finally { db.close(); } };
  state.chTries[key] = (state.chTries[key] || 0) + 1;
  let mine;
  try { mine = run(code); } catch (e) { box.innerHTML = `<div class="ch-status err">${t('sqlError')}</div><pre class="ch-err">${esc(e.message)}</pre>${tipFrom(SQL_TIPS, e.message)}`; refreshChallengeHelp(i); return; }
  const want = run(ch.solution), norm = (rows) => (ch.ordered ? rows.map((r) => JSON.stringify(r)) : rows.map((r) => JSON.stringify(r)).sort()).join('\n');
  const ok = mine.rows.length > 0 && norm(mine.rows) === norm(want.rows);
  const table = (r) => (r.columns.length ? sqlTable(r.columns, r.rows) : t('noRowsReturned'));
  box.innerHTML = `<div class="ch-status ${ok ? 'ok' : 'err'}">${ok ? '🎉 ' + t('sqlMatch') : mine.rows.length === want.rows.length ? t('sqlDiffers') : t('sqlNoMatch', mine.rows.length, want.rows.length)}</div>
    <div class="ch-compare"><div><span class="muted">${t('yourResult')}</span><pre class="ch-err">${esc(table(mine))}</pre></div>${ok ? '' : `<div><span class="muted">${t('expectedResult')}</span><pre class="ch-err">${esc(table(want))}</pre></div>`}</div>`;
  if (ok) markSolved(i, id, ch, key);
  refreshChallengeHelp(i);
}
// Pages people write run in preview.html (its own document, so its own relaxed security policy) inside a
// sandboxed frame. The frame says when it is ready and gets the page to show through postMessage.
let previewRun = 0;
function showPreview(frame, html) { frame.dataset.html = html; frame.src = 'preview.html?r=' + (++previewRun); }
addEventListener('message', (e) => {
  if (!e.data || e.data.type !== 'atlas-preview-ready') return;
  const frame = [...document.querySelectorAll('iframe.web-preview')].find((f) => f.contentWindow === e.source);
  if (frame) e.source.postMessage({ type: 'atlas-preview', html: frame.dataset.html || '' }, '*');
});
const testList = (results) => `<ul class="ch-tests">${results.map((x) => `<li class="${x.ok ? 'ok' : 'bad'}"><span class="mk">${x.ok ? '✓' : '✗'}</span>${x.label ? esc(L(x.label)) : `<code>${esc(x.call)}</code>`}${x.ok ? '' : x.note ? `<span class="gw">${esc(x.note)}</span>` : `<span class="gw">${t('got')} <code>${esc(x.got)}</code>${x.want != null ? ` · ${t('expected')} <code>${esc(x.want)}</code>` : ''}</span>`}</li>`).join('')}</ul>`;
const verdict = (results) => { const passed = results.filter((x) => x.ok).length, all = passed === results.length; return { all, html: `<div class="ch-status ${all ? 'ok' : 'err'}">${all ? '🎉 ' + t('allPassed') : t('passedOf', passed, results.length)}</div>${testList(results)}` }; };
// HTML/CSS challenges render in a sandboxed frame with scripts disabled; the checks read its DOM and computed styles.
let webChecker = null;
function runWebChallenge(i, id, ch, key, box, code) {
  webChecker = webChecker || new Function(DATA.webChecks + '\nreturn runWebChecks;')();
  box.innerHTML = `<div class="ch-status"><span class="spinner"></span>${t('runningTests')}</div><iframe class="web-preview ch-frame" sandbox="allow-same-origin" title="${t('preview')}"></iframe>`;
  const frame = box.querySelector('iframe');
  frame.addEventListener('load', () => {
    const results = webChecker(frame.contentDocument, frame.contentWindow, ch.checks), v = verdict(results);
    state.chTries[key] = (state.chTries[key] || 0) + 1;
    box.firstElementChild.outerHTML = v.html + `<div class="muted ch-prev-label">${t('preview')}</div>`;
    if (v.all) markSolved(i, id, ch, key);
    refreshChallengeHelp(i);
  }, { once: true });
  frame.srcdoc = code;
}
// JavaScript challenges run in a throwaway worker with a time limit.
function runJsChallenge(i, id, ch, key, box, code) {
  const harness = `;postMessage((${JSON.stringify(ch.tests)}).map(([call, want]) => { try { const got = eval(call); const g = JSON.stringify(got); return { call, ok: g === JSON.stringify(JSON.parse(want)), got: g === undefined ? String(got) : g, want }; } catch (e) { return { call, ok: false, got: String(e), want }; } }));`;
  const w = new SandboxWorker(code + '\n' + harness);
  const done = () => { clearTimeout(timer); w.terminate(); state.chTries[key] = (state.chTries[key] || 0) + 1; refreshChallengeHelp(i); };
  const timer = setTimeout(() => { done(); box.innerHTML = `<div class="ch-status err">${t('pgTimeout')}</div>`; }, 3000);
  w.onmessage = (e) => { const v = verdict(e.data), bad = e.data.find((x) => !x.ok);
    box.innerHTML = v.html + (bad ? tipFrom(JS_TIPS, bad.got) || (bad.got === 'undefined' ? `<div class="err-tip">💡 ${fmt(t('undefTip'))}</div>` : '') : ''); done(); if (v.all) markSolved(i, id, ch, key); };
  w.onerror = (e) => { e.preventDefault(); box.innerHTML = `<div class="ch-status err">${t('codeError')}</div><pre class="ch-err">${esc(e.message || 'Error')}</pre>${tipFrom(JS_TIPS, e.message)}`; done(); };
}
// Command-line challenges run in a simulated shell (js/mini-shell.js), loaded the first time it is needed.
let shellLoading = null;
function loadMiniShell() {
  if (window.MiniShell) return Promise.resolve(window.MiniShell);
  shellLoading = shellLoading || new Promise((resolve, reject) => { const s = document.createElement('script'); s.src = 'js/mini-shell.js?v=' + (DATA.shellVersion || '1'); s.onload = () => resolve(window.MiniShell); s.onerror = () => { shellLoading = null; reject(new Error('load')); }; document.head.append(s); });
  return shellLoading;
}
// Shows what the home folder looks like before the learner starts: a tree, then the text files.
function shellTree(files, git) {
  if (!files.length) return t('emptyHome');
  const repoNote = (git || []).map((r) => { const n = Object.keys(r.branches).length ? r.branches[r.head]?.commits.length || 0 : 0; return `\n${t('gitRepoNote', r.repo, r.head, n)}${r.status.length ? '\n  git status -s:\n' + r.status.map((l) => '    ' + l).join('\n') : ''}`; }).join('');
  const tree = files.map((f) => '  '.repeat(f.path.replace(/\/$/, '').split('/').length - 1) + f.path.replace(/\/$/, '').split('/').pop() + (f.path.endsWith('/') ? '/' : ''));
  const texts = files.filter((f) => f.data && f.data.length < 2000).map((f) => `\n── ${f.path} ──\n${f.data.replace(/\n$/, '')}`);
  return '~/\n' + tree.map((l) => '  ' + l).join('\n') + repoNote + (texts.length ? '\n' + texts.join('\n') : '');
}
function fillShellSetups() {
  const boxes = document.querySelectorAll('[data-shell-setup]');
  if (!boxes.length) return;
  loadMiniShell().then((M) => boxes.forEach((b) => { const ch = DATA.full[state.chModule]?.challenges?.[+b.dataset.shellSetup]; if (ch) { const r = M.runChallengeShell(ch.setup || '', ''); b.firstChild.textContent = shellTree(r.files, r.git); } }))
    .catch(() => boxes.forEach((b) => { b.firstChild.textContent = t('shellFailed'); }));
}
async function runShellChallenge(i, id, ch, key, box, code) {
  let M; try { M = await loadMiniShell(); } catch (e) { box.innerHTML = `<div class="ch-status err">${t('shellFailed')}</div>`; return; }
  state.chTries[key] = (state.chTries[key] || 0) + 1;
  const g = M.gradeShell(ch, code);
  const term = g.got.error ? `<span class="t-err">${esc(g.got.error)}</span>` : g.got.transcript.length ? g.got.transcript.map((x) => `<span class="t-cmd"><span class="t-ps">$</span> ${esc(x.cmd)}</span>\n${esc(x.out)}${x.err ? `<span class="t-err">${esc(x.err)}</span>` : ''}`).join('') : `<span class="muted">${t('noCommands')}</span>`;
  const list = (a) => (Array.isArray(a) && a.length ? a.join(', ') : '—');
  const say = (p) => ({ missing: t('shMissing', p.p), extra: t('shExtra', p.p), content: t('shContent', p.p), mode: t('shMode', p.p, p.got, p.want), notExec: t('shNotExec', p.p), exec: t('shExec', p.p),
    noRepo: t('gitNoRepo', p.p), extraRepo: t('gitExtraRepo', p.p), head: t('gitHead', p.got, p.want), noBranch: t('gitNoBranch', p.p), extraBranch: t('gitExtraBranch', p.p),
    commits: t('gitCommits', p.p, list(p.got), list(p.want)), tracked: t('gitTracked', p.p, list(p.got), list(p.want)), status: t('gitStatus', list(p.got), list(p.want)) }[p.k]);
  const filesLabel = t(g.want.git.length ? 'shRepoLabel' : 'shFilesLabel');
  const results = [{ label: { en: filesLabel, es: filesLabel }, ok: !g.problems.length, note: g.problems.slice(0, 4).map(say).join(' · ') + (g.problems.length > 4 ? ' …' : '') }];
  if (ch.output) results.push({ label: { en: t('shOutLabel'), es: t('shOutLabel') }, ok: g.outputOk, got: g.got.out.trim() || t('nothingPrinted'), want: g.wantOut.trim() });
  const v = verdict(results);
  box.innerHTML = `${v.html}<div class="ch-printed"><span class="muted">${t('terminal')}</span><pre class="transcript">${term}</pre></div>`;
  if (v.all && !g.got.error) markSolved(i, id, ch, key);
  refreshChallengeHelp(i);
}
// Predict-the-output: compare the typed answer with the program's verified output, line by line.
// Trailing spaces and blank lines at the end do not matter; the expected lines stay hidden until solved or revealed.
const outLines = (x) => x.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '').split('\n');
function runPredictChallenge(i, id, ch, key, box, code) {
  state.chTries[key] = (state.chTries[key] || 0) + 1;
  const want = outLines(ch.solution), got = code.trim() ? outLines(code) : [];
  const ok = got.length === want.length && got.every((l, n) => l === want[n]);
  const firstBad = want.findIndex((l, n) => got[n] !== l);
  const rows = got.map((l, n) => `<li class="${want[n] === l ? 'ok' : 'bad'}"><span class="mk">${want[n] === l ? '✓' : '✗'}</span><code>${esc(l) || ' '}</code></li>`).join('');
  box.innerHTML = `<div class="ch-status ${ok ? 'ok' : 'err'}">${ok ? '🎉 ' + t('predictRight') : !got.length ? t('predictEmpty') : got.length !== want.length ? t('predictCount', got.length, want.length) : t('predictLine', firstBad + 1)}</div>${got.length ? `<ul class="ch-tests">${rows}</ul>` : ''}`;
  if (ok) markSolved(i, id, ch, key);
  refreshChallengeHelp(i);
}
function markSolved(i, id, ch, key) {
  if (state.solved.has(key)) return;
  state.solved.add(key); logActivity('challenge', id, { ch: ch.id }); save();
  const card = $('#ch-' + i); card.classList.add('solved');
  card.querySelector('.ch-head').insertAdjacentHTML('beforeend', `<span class="pill ok">✓ ${t('solved')}</span>`);
  toast(t('challengeSolved'));
  const list = DATA.full[id].challenges, lead = $('.ch-lead b'), n = list.filter((c) => state.solved.has(chKey(id, c))).length;
  if (id.startsWith('project:')) {
    if (lead) lead.textContent = t('stepOf', n, list.length);
    const bar = $('.project-progress .progress span'); if (bar) bar.style.width = pct(n, list.length) + '%';
    const navItem = document.querySelectorAll('.project-steps-nav li')[i]; if (navItem) navItem.classList.add('done');
    if (n === list.length) { logActivity('project', id); save(); toast(t('projectDone'), 3500); }
  } else if (lead) lead.textContent = t('solvedOf', n, list.length);
}
async function runChallenge(i) {
  const id = state.chModule, ch = DATA.full[id].challenges[i], key = chKey(id, ch), box = $('#ch-res-' + i), code = $('#ch-code-' + i).value;
  if (ch.lang === 'sql') return runSqlChallenge(i, id, ch, key, box, code);
  if (ch.lang === 'bash') return runShellChallenge(i, id, ch, key, box, code);
  if (ch.lang === 'paper') return runPaperChallenge(i, id, ch, key, box);
  if (ch.lang === 'predict') return runPredictChallenge(i, id, ch, key, box, code);
  if (ch.lang === 'html' || ch.lang === 'css') return runWebChallenge(i, id, ch, key, box, code);
  if (ch.lang === 'js') return runJsChallenge(i, id, ch, key, box, code);
  if (ch.lang === 'java') return runJavaChallenge(i, id, ch, key, box, code);
  const program = `${code}\n__TESTS = ${JSON.stringify(ch.tests)}\n${DATA.harness}`;
  const r = await runPythonCapture(program, (s) => { box.innerHTML = `<div class="ch-status"><span class="spinner"></span>${s === 'loading' ? t('pyLoading') : t('runningTests')}</div>`; });
  if (r.failed) { box.innerHTML = `<div class="ch-status err">${t('pyFailed')}</div>`; return; }
  if (r.timeout) { box.innerHTML = `<div class="ch-status err">${t('pyTimeout')}</div>`; return; }
  const lines = r.out.split('\n'), mark = lines.find((l) => l.startsWith('__ATLAS_RESULTS__'));
  const printed = lines.filter((l) => l && !l.startsWith('__ATLAS_RESULTS__')).join('\n');
  state.chTries[key] = (state.chTries[key] || 0) + 1;
  if (!mark) {
    box.innerHTML = `<div class="ch-status err">${t('codeError')}</div><pre class="ch-err">${esc((r.err || printed).trim())}</pre>${pyTip(r.err || printed)}`;
    refreshChallengeHelp(i);
    return;
  }
  const results = JSON.parse(mark.slice('__ATLAS_RESULTS__'.length)), passed = results.filter((x) => x.ok).length, all = passed === results.length;
  box.innerHTML = `<div class="ch-status ${all ? 'ok' : 'err'}">${all ? '🎉 ' + t('allPassed') : t('passedOf', passed, results.length)}</div>
    <ul class="ch-tests">${results.map((x) => `<li class="${x.ok ? 'ok' : 'bad'}"><span class="mk">${x.ok ? '✓' : '✗'}</span><code>${esc(x.call)}</code>${x.ok ? '' : `<span class="gw">${t('got')} <code>${esc(x.got)}</code> · ${t('expected')} <code>${esc(x.want)}</code></span>`}</li>`).join('')}</ul>
    ${pyTip((results.find((x) => !x.ok && /Error|Exception/.test(x.got)) || {}).got) || (results.some((x) => !x.ok && x.got === 'None' && x.want !== 'None') ? `<div class="err-tip">💡 ${fmt(t('noneTip'))}</div>` : '')}
    ${printed.trim() ? `<div class="ch-printed"><span class="muted">${t('printedOutput')}</span><pre>${esc(printed.trim())}</pre></div>` : ''}`;
  if (all) markSolved(i, id, ch, key);
  refreshChallengeHelp(i);
}
// Plain-language help for the Python errors beginners meet most, matched on the last "SomethingError: message" line.
const PY_TIPS = [
  [/NameError: name '([^']+)'/, { en: (m) => `Python does not know the name \`${m[1]}\` yet. Check the spelling (capitals matter) and that it is created with \`=\` or \`def\` before this line. Text needs quotes.`, es: (m) => `Python todavía no conoce el nombre \`${m[1]}\`. Revisa cómo está escrito (las mayúsculas importan) y que se cree con \`=\` o \`def\` antes de esta línea. El texto va entre comillas.` }],
  [/IndentationError|TabError/, { en: () => 'The lines inside an `if`, `for`, `while` or `def` must be indented the same amount (4 spaces), and the line before them must end with `:`.', es: () => 'Las líneas dentro de un `if`, `for`, `while` o `def` deben tener la misma sangría (4 espacios), y la línea anterior debe terminar en `:`.' }],
  [/SyntaxError/, { en: () => 'Python could not read this line. Look for a missing `:` after `if`/`for`/`def`, a missing closing quote or bracket, or `=` where you meant `==`.', es: () => 'Python no pudo leer esta línea. Busca un `:` que falte después de `if`/`for`/`def`, una comilla o paréntesis sin cerrar, o `=` donde querías `==`.' }],
  [/TypeError: .*NoneType/, { en: () => 'Something is `None`: often a function that forgot to `return` its result.', es: () => 'Algo es `None`: muchas veces una función que olvidó hacer `return` de su resultado.' }],
  [/TypeError: (can only concatenate|unsupported operand|can't multiply|'<' not supported)/, { en: () => 'You are mixing kinds of values, like text and a number. Convert first: `str(x)` for text, `int(x)` or `float(x)` for numbers.', es: () => 'Estás mezclando tipos de valores, como texto y número. Convierte primero: `str(x)` para texto, `int(x)` o `float(x)` para números.' }],
  [/TypeError: .*(missing \d+ required|takes \d+ positional)/, { en: () => 'A function was called with a different number of arguments than its `def` line lists.', es: () => 'Se llamó a una función con un número de argumentos distinto al de su línea `def`.' }],
  [/ZeroDivisionError/, { en: () => 'Something was divided by zero. Check the divisor (for example an empty list has `len` 0) before dividing.', es: () => 'Algo se dividió entre cero. Revisa el divisor (por ejemplo, una lista vacía tiene `len` 0) antes de dividir.' }],
  [/IndexError/, { en: () => 'You asked for a position past the end. A list of length n has indexes 0 to n − 1.', es: () => 'Pediste una posición más allá del final. Una lista de largo n tiene índices de 0 a n − 1.' }],
  [/KeyError: (.+)/, { en: (m) => `The dictionary has no key ${m[1]}. Check with \`in\` first, or use \`.get(key, default)\`.`, es: (m) => `El diccionario no tiene la clave ${m[1]}. Revisa con \`in\` primero o usa \`.get(clave, valor_por_defecto)\`.` }],
  [/AttributeError: '(\w+)' object has no attribute '(\w+)'/, { en: (m) => `A ${m[1]} has no \`.${m[2]}\`. Check the spelling, or whether the value is the type you expect.`, es: (m) => `Un ${m[1]} no tiene \`.${m[2]}\`. Revisa cómo está escrito o si el valor es del tipo que esperas.` }],
  [/ValueError: invalid literal for int/, { en: () => '`int()` can only convert text that looks like a whole number, such as "42".', es: () => '`int()` solo convierte texto que parece un número entero, como "42".' }],
  [/RecursionError/, { en: () => 'The function keeps calling itself. Make sure there is a base case that returns without calling again, and that each call gets closer to it.', es: () => 'La función se sigue llamando a sí misma. Asegúrate de que haya un caso base que regrese sin volver a llamar, y que cada llamada se acerque a él.' }],
];
const SQL_TIPS = [
  [/no such column: (\S+)/, { en: (m) => `There is no column \`${m[1]}\`. Check its spelling against the table (see the tables above), and put text values in single quotes: \`'Austin'\`, not \`Austin\` or \`"Austin"\`.`, es: (m) => `No existe la columna \`${m[1]}\`. Revisa cómo se escribe en la tabla (mira las tablas de arriba) y pon los textos entre comillas simples: \`'Austin'\`, no \`Austin\` ni \`"Austin"\`.` }],
  [/no such table: (\S+)/, { en: (m) => `There is no table \`${m[1]}\`. Check the spelling of the table name after FROM or JOIN.`, es: (m) => `No existe la tabla \`${m[1]}\`. Revisa cómo se escribe el nombre después de FROM o JOIN.` }],
  [/ambiguous column name: (\S+)/, { en: (m) => `Two tables have a column called \`${m[1]}\`; say which one you mean, like \`s.${m[1].split('.').pop()}\`.`, es: (m) => `Dos tablas tienen una columna llamada \`${m[1]}\`; di cuál quieres, como \`s.${m[1].split('.').pop()}\`.` }],
  [/misuse of aggregate|aggregate functions are not allowed in the WHERE/, { en: () => 'Aggregates like COUNT or SUM cannot go in WHERE; filter groups with HAVING after GROUP BY.', es: () => 'Las funciones de agregado como COUNT o SUM no van en WHERE; filtra grupos con HAVING después de GROUP BY.' }],
  [/near "(.+?)": syntax error|incomplete input/, { en: (m) => `SQLite could not read the query${m[1] ? ` near \`${m[1]}\`` : ''}. Check the order SELECT … FROM … WHERE … GROUP BY … ORDER BY, commas between columns, and closing quotes.`, es: (m) => `SQLite no pudo leer la consulta${m[1] ? ` cerca de \`${m[1]}\`` : ''}. Revisa el orden SELECT … FROM … WHERE … GROUP BY … ORDER BY, las comas entre columnas y las comillas de cierre.` }],
  [/UNIQUE constraint failed|PRIMARY KEY/, { en: () => 'A row with that key already exists; each primary key value must be unique.', es: () => 'Ya existe una fila con esa clave; cada valor de clave primaria debe ser único.' }],
];
const JS_TIPS = [
  [/(\w+) is not defined/, { en: (m) => `JavaScript does not know \`${m[1]}\`. Check the spelling (capitals matter) and declare it with \`const\` or \`let\` first.`, es: (m) => `JavaScript no conoce \`${m[1]}\`. Revisa cómo está escrito (las mayúsculas importan) y declárala antes con \`const\` o \`let\`.` }],
  [/Cannot read properties of (undefined|null)/, { en: (m) => `Something is \`${m[1]}\` where you expected an object or array: maybe a missing \`return\`, a misspelled property, or an index past the end.`, es: (m) => `Algo es \`${m[1]}\` donde esperabas un objeto o arreglo: quizá falta un \`return\`, una propiedad está mal escrita o un índice se pasa del final.` }],
  [/is not a function/, { en: () => 'You called something that is not a function. Check the method name (for example `toUpperCase`, `forEach`) and that the value is the type you expect.', es: () => 'Llamaste a algo que no es una función. Revisa el nombre del método (por ejemplo `toUpperCase`, `forEach`) y que el valor sea del tipo que esperas.' }],
  [/Unexpected token|Unexpected end of input|missing \) after/, { en: () => 'JavaScript could not read the code: look for a missing `)`, `}` or quote.', es: () => 'JavaScript no pudo leer el código: busca un `)`, `}` o una comilla que falte.' }],
  [/Assignment to constant variable/, { en: () => 'A `const` cannot be given a new value; use `let` if it needs to change.', es: () => 'A una `const` no se le puede dar otro valor; usa `let` si necesita cambiar.' }],
];
const tipFrom = (list, text) => { for (const [re, msg] of list) { const m = String(text || '').match(re); if (m) return `<div class="err-tip">💡 ${fmt(msg[state.lang === 'es' ? 'es' : 'en'](m))}</div>`; } return ''; };
function pyTip(text) {
  const last = String(text || '').trim().split('\n').reverse().find((l) => /(Error|Exception)\b/.test(l)) || '';
  for (const [re, msg] of PY_TIPS) { const m = last.match(re); if (m) return `<div class="err-tip">💡 ${fmt(msg[state.lang === 'es' ? 'es' : 'en'](m))}</div>`; }
  return '';
}
function refreshChallengeHelp(i) {
  const id = state.chModule, ch = DATA.full[id].challenges[i], key = chKey(id, ch);
  const lock = $('#ch-' + i + ' .ch-lock');
  if (lock && (state.solved.has(key) || (state.chTries[key] || 0) >= 2)) lock.outerHTML = `<details><summary>${t('showSolution')}</summary>${ch.lang === 'paper' ? paperHtml(L(ch.solution), 'sol:' + key, true) : `<pre tabindex="0" class="code"><code>${esc(ch.solution)}</code></pre>`}</details>`;
}
// SQL runs in the browser with sql.js (SQLite compiled to WebAssembly), loaded on first use. Each run
// starts from an empty database and prints results the same way the course examples do.
const SQLJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
let sqlJs = null;
function loadSqlJs() {
  if (!sqlJs) sqlJs = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SQLJS_URL + 'sql-wasm.js';
    s.onload = () => window.initSqlJs({ locateFile: (f) => SQLJS_URL + f }).then(resolve, reject);
    s.onerror = reject;
    document.head.append(s);
  }).catch((e) => { sqlJs = null; throw e; });
  return sqlJs;
}
function sqlTable(columns, rows) {
  const cells = rows.map((r) => r.map((v) => (v === null ? 'NULL' : String(v))));
  const widths = columns.map((c, i) => Math.max(c.length, ...cells.map((r) => r[i].length)));
  const line = '+' + widths.map((w) => '-'.repeat(w + 2)).join('+') + '+';
  const fmt = (vals) => '| ' + vals.map((v, i) => v.padEnd(widths[i])).join(' | ') + ' |';
  return [line, fmt(columns), line, ...cells.map(fmt), line].join('\n');
}
// Values print like the sqlite3 tool (and the recorded examples): REAL keeps its decimal point (78.0),
// INTEGER does not. sql.js returns INTEGER as BigInt when asked, so the two can be told apart.
function sqlValue(v) {
  if (typeof v !== 'number') return v === null ? null : String(v);
  if (!Number.isFinite(v)) return v > 0 ? 'inf' : v < 0 ? '-inf' : 'nan';
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-4 || a >= 1e16)) return v.toExponential().replace(/e([+-])(\d)$/, 'e$10$2');
  return Number.isInteger(v) ? v.toFixed(1) : String(v);
}
// After a statement fails to compile, skip to the end of it (quotes, comments and trigger bodies aware).
function skipSqlStatement(sql) {
  const trigger = /^(\s|--[^\n]*\n)*CREATE\s+(TEMP\w*\s+)?TRIGGER\b/i.test(sql);
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (c === "'" || c === '"' || c === '`' || c === '[') { const close = c === '[' ? ']' : c; i = sql.indexOf(close, i + 1); if (i < 0) return ''; }
    else if (c === '-' && sql[i + 1] === '-') { i = sql.indexOf('\n', i); if (i < 0) return ''; }
    else if (c === '/' && sql[i + 1] === '*') { i = sql.indexOf('*/', i + 2); if (i < 0) return ''; i++; }
    else if (c === ';' && (!trigger || /\bEND\s*$/i.test(sql.slice(0, i)))) return sql.slice(i + 1);
  }
  return '';
}
async function runSql(code, out, status) {
  out.textContent = ''; status.textContent = t('sqlLoading');
  let SQL;
  try { SQL = await loadSqlJs(); } catch (e) { status.textContent = t('sqlFailed'); return; }
  const started = performance.now(), db = new SQL.Database(), parts = [];
  const quietKw = ['BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE'], shownKw = ['SELECT', 'WITH', 'UPDATE', 'DELETE', 'EXPLAIN', ...quietKw];
  // Leading blank and comment lines are not part of what the tool echoes.
  const clean = (text) => text.replace(/^(\s*(--[^\n]*)?\n)+/, '').trim();
  const echo = (text) => { const lines = text.split('\n'); return 'sqlite> ' + lines[0] + lines.slice(1).map((l) => '\n   ...> ' + l).join(''); };
  let firstError = null;
  // Like the sqlite3 tool reading a file, an error is printed and the next statement still runs.
  const fail = (block, e) => { firstError = firstError || e.message; parts.push({ err: block + '\n', msg: 'Error: ' + e.message }); };
  try {
    db.run('PRAGMA foreign_keys = ON');
    let rest = code;
    while (rest.trim()) {
      const it = db.iterateStatements(rest);
      let stmt;
      for (;;) {
        try { const n = it.next(); if (n.done) { rest = ''; break; } stmt = n.value; } catch (e) {
          // The statement did not compile: show it the way the sqlite3 tool does, then go on after it.
          const left = it.getRemainingSQL(), after = skipSqlStatement(left);
          const text = clean(left.slice(0, left.length - after.length));
          const kw = text.replace(/^[(\s]+/, '').split(/[\s;]/)[0].toUpperCase();
          fail(shownKw.includes(kw) ? echo(text) : 'sqlite> ' + text.split('\n')[0] + (text.includes('\n') ? ' ...' : ''), e);
          rest = after; break;
        }
        const text = clean(stmt.getSQL()), kw = text.replace(/^[(\s]+/, '').split(/[\s;]/)[0].toUpperCase();
        const shown = shownKw.includes(kw), quiet = quietKw.includes(kw);
        const rows = [];
        try { while (stmt.step()) rows.push(stmt.get(null, { useBigInt: true }).map(sqlValue)); } catch (e) {
          stmt.free();
          fail(shown ? echo(text) : 'sqlite> ' + text.split('\n')[0] + (text.includes('\n') ? ' ...' : ''), e);
          continue;
        }
        const cols = stmt.getColumnNames();
        stmt.free();
        if (!shown) continue;
        let block = echo(text) + '\n';
        if (kw === 'EXPLAIN') block += 'QUERY PLAN' + rows.map((r) => '\n`--' + r[r.length - 1]).join('');
        else if (cols.length) block += rows.length ? sqlTable(cols, rows) : '(no rows)';
        else if (!quiet) { const n = db.getRowsModified(); block += `(${n} row${n === 1 ? '' : 's'} ${kw === 'UPDATE' ? 'updated' : 'deleted'})`; }
        parts.push(quiet ? { quiet: block.trimEnd() } : block);
      }
    }
  } finally { db.close(); }
  // Results are separated by blank lines; transaction lines (BEGIN, COMMIT, ...) sit directly under the line above.
  // Error parts print in red; they count as output, so the next result gets a blank line before it.
  out.innerHTML = parts.map((p, i) => (i === 0 ? '' : (typeof parts[i - 1] === 'object' && !parts[i - 1].err ? '\n' : '\n\n')) + (p.err ? esc(p.err) + `<span class="err">${esc(p.msg)}</span>` : esc(typeof p === 'object' ? p.quiet : p))).join('');
  if (firstError) out.insertAdjacentHTML('beforeend', tipFrom(SQL_TIPS, firstError));
  status.textContent = t('pgDone', Math.round(performance.now() - started));
  if (!out.textContent) out.innerHTML = `<span class="info">${t('pgEmpty')}</span>`;
}
function runPython(code, out, status, input = '', done = () => {}) {
  const w = pythonWorker();
  out.textContent = '';
  status.textContent = pyReady ? t('running') : t('pyLoading');
  let started = performance.now(), timer = null;
  const arm = () => { started = performance.now(); clearTimeout(timer); timer = setTimeout(() => { w.terminate(); pyWorker = null; pyReady = false; finish(t('pyTimeout')); }, 10000); };
  let errText = '';
  const finish = (msg) => { clearTimeout(timer); w.removeEventListener('message', onMsg); if (!out.textContent) out.innerHTML = `<span class="info">${t('pgEmpty')}</span>`; if (errText) out.insertAdjacentHTML('beforeend', pyTip(errText)); status.textContent = msg; done(); };
  const onMsg = (e) => {
    const m = e.data;
    if (m.t === 'err') errText += m.v + '\n';
    if (m.t === 'ready') { status.textContent = t('running'); arm(); }
    else if (m.t === 'fail') { w.terminate(); pyWorker = null; finish(t('pyFailed')); }
    else if (m.t === 'done') finish(t('pgDone', Math.round(performance.now() - started)));
    else out.insertAdjacentHTML('beforeend', m.t === 'err' ? `<span class="err">${esc(m.v)}</span>\n` : esc(m.v) + '\n');
  };
  w.addEventListener('message', onMsg);
  w.onerror = (e) => { e.preventDefault(); w.terminate(); pyWorker = null; finish(t('pyFailed')); };
  if (pyReady) arm();
  w.postMessage({ code, input });
  return () => { clearTimeout(timer); w.removeEventListener('message', onMsg); w.terminate(); pyWorker = null; pyReady = false; };
}
function viewNotes() {
  const ids = liveIds();
  if (!state.noteModule) state.noteModule = nextModule() || ids[0];
  const id = state.noteModule, text = state.notes[id] || '';
  const words = (x) => (x.trim() ? x.trim().split(/\s+/).length : 0);
  const hasNotes = Object.entries(state.notes).some(([k, v]) => v && v.trim() && DATA.modules[k]);
  return `<section class="wrap"><div class="page-head"><h1>${t('notes')}</h1>${hasNotes ? `<button class="btn btn-ghost btn-sm" data-action="notes-download">⤓ ${t('notesDownload')}</button>` : ''}</div><p class="lead">${state.user ? t('notesLeadIn') : t('notesLead')}</p>
    <div class="notes" style="margin-top:22px"><div class="card notes-list">${orderedTracks().map((tr) => `<div class="notes-course">${esc(L(tr.title))}</div>` + trackIds(tr.id).map((m) => `<button data-action="note-pick" data-id="${m}" aria-pressed="${m === id}">${dot(m)}<span>${esc(moduleTitle(m))}</span>${state.notes[m] ? `<span class="n">${words(state.notes[m])}</span>` : ''}</button>`).join('')).join('')}</div>
      <div class="card note-editor"><select class="select note-pick" id="note-module" aria-label="${t('module')}">${moduleOptions(id)}</select><div class="row-top"><b>${t('notesFor')} ${esc(moduleTitle(id))}</b><a class="muted" href="#m-${id}">${t('module')} →</a></div>
        <textarea id="note-text" placeholder="${t('notePlaceholder')}">${esc(text)}</textarea>
        <div class="muted" id="note-status">${text ? `${state.user ? t('savedAccount') : t('savedDevice')} · ${words(text)} ${t('words')}` : ''}</div></div></div></section>`;
}
function allTerms() {
  const out = [];
  liveIds().filter((id) => state.glossCourse === 'all' || DATA.modules[id].track === state.glossCourse).forEach((id) => ((DATA.glossary || {})[id] || DATA.full[id]?.definitions || []).forEach((d) => out.push({ id, term: L(d.term), def: L(d.definition) })));
  return out.sort((a, b) => a.term.localeCompare(b.term, state.lang));
}
function glossaryGrid() {
  const q = state.glossQuery.toLowerCase();
  const list = allTerms().filter((x) => (state.glossLetter === 'all' || x.term[0].toUpperCase() === state.glossLetter) && (!q || x.term.toLowerCase().includes(q) || x.def.toLowerCase().includes(q)));
  return list.length ? list.map((x) => `<div class="card term"><h2 class="h3">${esc(x.term)}</h2><p>${fmt(x.def)}</p><a class="from" href="#m-${x.id}">${esc(t('fromModule', moduleTitle(x.id)))}</a></div>`).join('') : `<p class="muted">${t('noResults')}</p>`;
}
function viewGlossary() {
  const terms = allTerms(), have = new Set(terms.map((x) => x.term[0].toUpperCase()));
  return `<section class="wrap"><h1>${t('glossary')}</h1><p class="lead">${t('glossaryLead', terms.length)}</p>
    <div class="toolbar"><input class="input" id="gloss-q" type="search" placeholder="${t('filterTerms')}" value="${esc(state.glossQuery)}" aria-label="${t('filterTerms')}">
      <select class="select" id="gloss-course" aria-label="${t('course')}"><option value="all">${t('allCourses')}</option>${orderedTracks().map((tr) => `<option value="${tr.id}" ${state.glossCourse === tr.id ? 'selected' : ''}>${esc(L(tr.title))}</option>`).join('')}</select></div>
    <div class="letters"><button data-action="gloss-letter" data-v="all" aria-pressed="${state.glossLetter === 'all'}">${t('all')}</button>${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c) => `<button data-action="gloss-letter" data-v="${c}" aria-pressed="${state.glossLetter === c}" ${have.has(c) ? '' : 'disabled'}>${c}</button>`).join('')}</div>
    <div class="terms" id="gloss-grid">${glossaryGrid()}</div></section>`;
}
const ROADMAP = [
  ['live', 'java', { en: 'Full Java course', es: 'Curso completo de Java' }, { en: '13 modules with lessons, examples in 4 languages, practice and quizzes.', es: '13 módulos con lecciones, ejemplos en 4 lenguajes, práctica y cuestionarios.' }, ['Courses']],
  ['live', 'beginner-path', { en: 'The complete beginner path', es: 'La ruta completa para principiantes' }, { en: 'Nine courses from zero: Python, Command Line, Git, Web Basics, SQL, How Computers Work, Cybersecurity, AI Fundamentals and Discrete Math, each with lessons, runnable examples, quizzes and videos.', es: 'Nueve cursos desde cero: Python, Línea de comandos, Git, Web básica, SQL, Cómo funcionan las computadoras, Ciberseguridad, Fundamentos de IA y Matemáticas discretas, cada uno con lecciones, ejemplos ejecutables, cuestionarios y videos.' }, ['Courses']],
  ['live', 'python', { en: 'Intro to Programming with Python course', es: 'Curso de Introducción a la programación con Python' }, { en: '8 beginner modules from your first print to a solid CS1, all runnable in the browser: variables, decisions, loops, functions, lists and dictionaries, files, exceptions and debugging, string processing, comprehensions and JSON, classes and inheritance, recursion, searching and sorting with step counts, and a capstone game.', es: '8 módulos para principiantes desde tu primer print hasta un CS1 sólido, todos ejecutables en el navegador: variables, decisiones, ciclos, funciones, listas y diccionarios, archivos, excepciones y depuración, procesamiento de texto, comprensiones y JSON, clases y herencia, recursión, búsqueda y ordenamiento contando pasos, y un juego como proyecto final.' }, ['Courses']],
  ['live', 'cli', { en: 'Command Line & Linux course', es: 'Curso de Línea de comandos y Linux' }, { en: '8 modules taught through real recorded terminal sessions, from your first cd to real automation: files, pipes, permissions and scripts, then find and regular expressions, sed, awk and sort, processes, jobs and signals, strict-mode scripts, getopts, cron, SSH and dotfiles, with auto-graded challenges in a practice terminal.', es: '8 módulos enseñados con sesiones reales de terminal grabadas, de tu primer cd a la automatización real: archivos, tuberías, permisos y scripts, y luego find y expresiones regulares, sed, awk y sort, procesos, trabajos y señales, scripts en modo estricto, getopts, cron, SSH y dotfiles, con desafíos autocorregidos en una terminal de práctica.' }, ['Courses']],
  ['live', 'web', { en: 'Web Basics course', es: 'Curso de Web básica' }, { en: '8 modules where every example is a live page, from your first tag to a shipped app: HTML, CSS and JavaScript, then accessible forms with validation, ARIA and keyboard support, flexbox, grid, container queries and responsive images, the DOM, event delegation, fetch and localStorage, modules, DevTools, performance and deployment, ending with a complete project.', es: '8 módulos donde cada ejemplo es una página en vivo, de tu primera etiqueta a una app publicada: HTML, CSS y JavaScript, y luego formularios accesibles con validación, ARIA y soporte de teclado, flexbox, grid, container queries e imágenes adaptables, el DOM, la delegación de eventos, fetch y localStorage, módulos, DevTools, rendimiento y publicación, terminando con un proyecto completo.' }, ['Courses']],
  ['live', 'sql', { en: 'SQL & Databases course', es: 'Curso de SQL y bases de datos' }, { en: '8 modules where every query runs on real SQLite in the browser, from your first SELECT to a full analytics project: filtering, grouping, joins and table design, then subqueries and recursive CTEs, window functions, NULL logic, upserts, cascading foreign keys and savepoints, and indexes, EXPLAIN QUERY PLAN, views and triggers, with auto-graded query challenges.', es: '8 módulos donde cada consulta se ejecuta en SQLite real dentro del navegador, desde tu primer SELECT hasta un proyecto de análisis completo: filtrar, agrupar, joins y diseño de tablas, y luego subconsultas y CTE recursivas, funciones de ventana, la lógica de NULL, upserts, llaves foráneas en cascada y puntos de guardado, e índices, EXPLAIN QUERY PLAN, vistas y triggers, con desafíos de consultas autocorregidos.' }, ['Courses']],
  ['live', 'how-computers-work', { en: 'How Computers Work course', es: 'Curso de Cómo funcionan las computadoras' }, { en: '8 beginner modules from bits to a web page, every idea simulated in runnable Python: binary and hex, how text, images and sound are stored, gates and an 8-bit ALU built from NAND alone, latches, machine code and a stored-program CPU with a cache, pipelines and cores, how the OS loads, schedules and isolates programs with virtual memory, inodes and permissions, and DNS, TCP and HTTP on a full page load.', es: '8 módulos para principiantes de los bits a una página web, cada idea simulada en Python ejecutable: binario y hexadecimal, cómo se guardan el texto, las imágenes y el sonido, compuertas y una ALU de 8 bits construida solo con NAND, latches, código máquina y una CPU de programa almacenado con caché, pipelines y núcleos, cómo el SO carga, planifica y aísla los programas con memoria virtual, inodos y permisos, y DNS, TCP y HTTP en la carga completa de una página.' }, ['Courses']],
  ['live', 'cybersecurity', { en: 'Cybersecurity Fundamentals course', es: 'Curso de Fundamentos de ciberseguridad' }, { en: '8 defensive modules, every idea built in runnable Python: password hashing and two-factor codes, encryption from Caesar to HTTPS, phishing, SQL injection and XSS, then the OWASP Top 10 with vulnerable-versus-fixed code, sessions, JWTs and OAuth with PKCE, certificate checks, firewalls, VPNs and packet reading, and logging, detection, threat modeling and incident response, ending with a capstone that secures a small app.', es: '8 módulos defensivos, cada idea construida en Python ejecutable: hash de contraseñas y códigos de dos pasos, cifrado de César a HTTPS, phishing, inyección SQL y XSS, y luego el OWASP Top 10 con código vulnerable frente a corregido, sesiones, JWT y OAuth con PKCE, revisión de certificados, firewalls, VPN y lectura de paquetes, y registros, detección, modelado de amenazas y respuesta a incidentes, con un proyecto final que protege una app pequeña.' }, ['Courses']],
  ['live', 'ai', { en: 'AI Fundamentals course', es: 'Curso de Fundamentos de inteligencia artificial' }, { en: '8 beginner modules where every idea runs in plain Python: data and features, nearest neighbors, regression and a neural network trained from scratch, how language models predict tokens, then labeling, cleaning, thresholds, leakage and per-group fairness checks, BFS, A*, minimax and Q-learning with an unbeatable tic-tac-toe agent, convolution filters, embeddings and diffusion, and retrieval, tool-using agents, evals and guardrails, ending with a responsible study assistant.', es: '8 módulos para principiantes donde cada idea se ejecuta en Python puro: datos y características, vecinos más cercanos, regresión y una red neuronal entrenada desde cero, cómo predicen tokens los modelos de lenguaje, y luego etiquetado, limpieza, umbrales, fugas de datos y revisión de equidad por grupo, BFS, A*, minimax y Q-learning con un agente de gato imposible de vencer, filtros de convolución, embeddings y difusión, y recuperación, agentes con herramientas, evaluaciones y salvaguardas, terminando con un asistente de estudio responsable.' }, ['Courses']],
  ['live', 'git', { en: 'Git course', es: 'Curso de Git' }, { en: '4 modules taught through real terminal sessions, each one run with real Git to record its output: commits, branches and pull requests, then history, bisect, reset, the reflog and the stash, then forks, cherry-pick backports, tagged releases, .gitignore and hooks, with auto-graded challenges in a practice terminal that runs a faithful Git simulation.', es: '4 módulos enseñados con sesiones reales de terminal, cada una ejecutada con Git real para grabar su salida: commits, ramas y pull requests, luego historial, bisect, reset, el reflog y el stash, y después forks, backports con cherry-pick, versiones etiquetadas, .gitignore y hooks, con desafíos autocorregidos en una terminal de práctica que simula Git con fidelidad.' }, ['Courses']],
  ['live', 'discrete', { en: 'Discrete Math course', es: 'Curso de Matemáticas discretas' }, { en: '12 modules of college discrete math worked by hand on paper: logic and proofs, sets and relations, induction and recursion, number theory and RSA, graph theory, counting and probability, then nested quantifiers and rules of inference, closures with Warshall\'s algorithm, partial orders and topological sorting, recurrences solved with characteristic equations and generating functions, derangements, Stirling and Catalan numbers, Huffman codes, minimum spanning trees, Dijkstra and augmenting paths, and Bayes, linearity of expectation, variance and Chebyshev bounds.', es: '12 módulos de matemáticas discretas universitarias resueltos a mano en papel: lógica y demostraciones, conjuntos y relaciones, inducción y recursión, teoría de números y RSA, teoría de grafos, conteo y probabilidad, y luego cuantificadores anidados y reglas de inferencia, cerraduras con el algoritmo de Warshall, órdenes parciales y ordenamiento topológico, recurrencias resueltas con ecuaciones características y funciones generadoras, desarreglos, números de Stirling y Catalan, códigos de Huffman, árboles generadores mínimos, Dijkstra y caminos aumentantes, y Bayes, linealidad de la esperanza, varianza y cotas de Chebyshev.' }, ['Courses']],
  ['live', 'networks', { en: 'Computer Networks course', es: 'Curso de Redes de computadoras' }, { en: '8 college-level modules, each simulated in runnable Python: packets and layers, IP and routing, TCP and UDP, DNS, HTTP and HTTPS, then Ethernet frames, CRC, ARP, VLANs and Wi-Fi, distance-vector, OSPF, BGP and IPv6, sliding windows, RTT timers, AIMD, CUBIC, BBR and QUIC, and socket framing, DNS messages, HTTP/2 and HTTP/3, CDNs and performance, ending with a key-value server project.', es: '8 módulos de nivel universitario, cada uno simulado en Python ejecutable: paquetes y capas, IP y enrutamiento, TCP y UDP, DNS, HTTP y HTTPS, y luego tramas Ethernet, CRC, ARP, VLAN y Wi-Fi, vector de distancias, OSPF, BGP e IPv6, ventanas deslizantes, temporizadores de RTT, AIMD, CUBIC, BBR y QUIC, y delimitación en sockets, mensajes DNS, HTTP/2 y HTTP/3, CDN y rendimiento, terminando con un proyecto de servidor clave-valor.' }, ['Courses']],
  ['live', 'javascript', { en: 'JavaScript in Depth course', es: 'Curso de JavaScript a fondo' }, { en: '8 modules on the language itself, every example runnable in the browser: types and equality, arrays, objects and JSON, closures, this and classes, the event loop with promises and async/await, then descriptors, prototypes and mixins, symbols, iterators, generators and Map/Set, ES modules, error patterns, immutability, strict mode and plain-assert testing, and functional patterns with microtasks, memoization, debounce and task queues.', es: '8 módulos sobre el lenguaje en sí, con todos los ejemplos ejecutables en el navegador: tipos e igualdad, arreglos, objetos y JSON, closures, this y clases, el ciclo de eventos con promesas y async/await, y luego descriptores, prototipos y mixins, símbolos, iteradores, generadores y Map/Set, módulos ES, patrones de errores, inmutabilidad, modo estricto y pruebas con aserciones simples, y patrones funcionales con microtareas, memoización, debounce y colas de tareas.' }, ['Courses']],
  ['live', 'data-analysis', { en: 'Data Analysis with Python course', es: 'Curso de Análisis de datos con Python' }, { en: '8 modules in plain, runnable Python: loading CSV and JSON, cleaning messy data, statistics and group-by, text charts, correlation and writing up findings, then joins and long/wide reshaping, dates, time zones, resampling and rolling windows, statistics for analysts with confidence intervals, A/B tests and Simpson\'s paradox, and KPI dashboards, reproducible reports and an end-to-end project.', es: '8 módulos en Python puro y ejecutable: cargar CSV y JSON, limpiar datos desordenados, estadística y agrupación, gráficas de texto, correlación y redactar conclusiones, y luego uniones y reorganización entre formato largo y ancho, fechas, zonas horarias, remuestreo y ventanas móviles, estadística para analistas con intervalos de confianza, pruebas A/B y la paradoja de Simpson, y tableros de KPI, informes reproducibles y un proyecto de principio a fin.' }, ['Courses']],
  ['live', 'c', { en: 'C Programming course', es: 'Curso de Programación en C' }, { en: '8 modules of strict, warning-free C17: types and integer division, arrays and null-terminated strings, pointers and malloc/free, structs, qsort and a linked list, then growable arrays, ownership and goto cleanup, linked lists, queues, hash tables, binary search trees and void * containers, macros, headers, static/extern and undefined behaviour, and bit masks, unions, function pointers, bsearch and safe parsing in an inventory project.', es: '8 módulos de C17 estricto y sin advertencias: tipos y división entera, arreglos y cadenas terminadas en nulo, punteros y malloc/free, structs, qsort y una lista enlazada, y luego arreglos crecientes, propiedad de la memoria y limpieza con goto, listas enlazadas, colas, tablas hash, árboles binarios de búsqueda y contenedores con void *, macros, cabeceras, static/extern y comportamiento indefinido, y máscaras de bits, uniones, punteros a función, bsearch y análisis seguro de texto en un proyecto de inventario.' }, ['Courses']],
  ['live', 'cpp', { en: 'C++ course', es: 'Curso de C++' }, { en: '8 modules of modern, exception-free C++: std::string and references, classes and virtual functions, RAII and smart pointers, move semantics and the standard library, then type deduction, specialisation, concepts and variadic templates, perfect forwarding, lambdas, optional, variant, constexpr and ranges, iterator categories, algorithms, comparators and complexity, and RAII patterns, Result types, operator overloading and composition in a library-loans project.', es: '8 módulos de C++ moderno sin excepciones: std::string y referencias, clases y funciones virtuales, RAII y punteros inteligentes, semántica de movimiento y la biblioteca estándar, y luego deducción de tipos, especialización, conceptos y plantillas variádicas, reenvío perfecto, lambdas, optional, variant, constexpr y rangos, categorías de iteradores, algoritmos, comparadores y complejidad, y patrones RAII, tipos Result, sobrecarga de operadores y composición en un proyecto de préstamos de biblioteca.' }, ['Courses']],
  ['live', 'backend', { en: 'Backend & APIs course', es: 'Curso de Backend y APIs' }, { en: '8 modules in runnable JavaScript: HTTP, REST APIs with validation and pagination, repositories, SQL, password hashing, tokens and authorization, middleware, rate limits, caching, tests and deployment, then schemas, migrations, transactions, N+1 queries and connection pools, cache invalidation, Redis, queues and idempotent retries, API versioning, cursor pagination, OpenAPI, GraphQL, webhooks and SSE, and contract tests, structured logs, metrics, tracing and canary releases, ending with a capstone API.', es: '8 módulos en JavaScript ejecutable: HTTP, APIs REST con validación y paginación, repositorios, SQL, hash de contraseñas, tokens y autorización, middleware, límites de peticiones, caché, pruebas y despliegue, y luego esquemas, migraciones, transacciones, consultas N+1 y pools de conexiones, invalidación de caché, Redis, colas y reintentos idempotentes, versionado de APIs, paginación con cursores, OpenAPI, GraphQL, webhooks y SSE, y pruebas de contrato, registros estructurados, métricas, trazas y publicaciones canario, terminando con una API como proyecto final.' }, ['Courses']],
  ['live', 'software-engineering', { en: 'Software Engineering course', es: 'Curso de Ingeniería de software' }, { en: '8 modules in runnable Python: unit tests, TDD and mocks, tracebacks, logging and error handling, clean code, SOLID and design patterns, user stories, code review and CI, then requirements and acceptance tests, Kanban and Monte Carlo forecasts, code smells, refactoring and technical debt, layered, hexagonal and event-driven architecture, and CI/CD, semantic versioning, docs and legacy code.', es: '8 módulos en Python ejecutable: pruebas unitarias, TDD y mocks, tracebacks, registros y manejo de errores, código limpio, SOLID y patrones de diseño, historias de usuario, revisión de código e integración continua, y luego requisitos y pruebas de aceptación, Kanban y pronósticos de Monte Carlo, malos olores, refactorización y deuda técnica, arquitectura en capas, hexagonal y dirigida por eventos, y CI/CD, versionado semántico, documentación y código heredado.' }, ['Courses']],
  ['live', 'docker', { en: 'Docker & Deployment course', es: 'Curso de Docker y despliegue' }, { en: '8 modules of runnable Python models next to the real commands and YAML: containers and images, Dockerfiles, layer caching and multi-stage builds, Compose with volumes, networks and healthchecks, CI/CD, rolling, blue-green and canary deploys, then OCI digests, overlay filesystems, BuildKit cache keys, multi-platform images and image signing, NAT, embedded DNS, overlay MTU and restore-tested backups, namespaces, cgroups, capabilities and rootless containers, and a Kubernetes capstone with rolling updates, probes and autoscaling.', es: '8 módulos de modelos ejecutables en Python junto a los comandos y el YAML reales: contenedores e imágenes, Dockerfiles, caché de capas y builds multi-etapa, Compose con volúmenes, redes y healthchecks, CI/CD, despliegues rolling, blue-green y canary, y luego digests OCI, sistemas de archivos overlay, claves de caché de BuildKit, imágenes multiplataforma y firma de imágenes, NAT, DNS integrado, MTU en overlay y respaldos con restauración probada, namespaces, cgroups, capabilities y contenedores rootless, y un proyecto final en Kubernetes con rolling updates, probes y autoescalado.' }, ['Courses']],
  ['live', 'machine-learning', { en: 'Machine Learning course', es: 'Curso de Aprendizaje automático' }, { en: '8 modules with every algorithm written from scratch in runnable Python: the workflow and baselines, linear and ridge regression with gradient descent, logistic regression, k-NN and decision trees with precision and recall, k-means, cross-validation, ensembles and fairness, then entropy, pruning, random forests and gradient boosting, SVMs with kernels and SMO, hierarchical clustering, PCA, Gaussian mixtures and anomaly detection, and lasso, nested cross-validation, leakage, calibration and an end-to-end project.', es: '8 módulos con cada algoritmo escrito desde cero en Python ejecutable: el flujo de trabajo y los modelos de referencia, regresión lineal y ridge con descenso de gradiente, regresión logística, k-NN y árboles de decisión con precisión y exhaustividad, k-means, validación cruzada, conjuntos de modelos y equidad, y luego entropía, poda, bosques aleatorios y gradient boosting, SVM con kernels y SMO, agrupamiento jerárquico, PCA, mezclas gaussianas y detección de anomalías, y lasso, validación cruzada anidada, fugas de datos, calibración y un proyecto de principio a fin.' }, ['Courses']],
  ['live', 'interview-prep', { en: 'Coding Interview Prep course', es: 'Curso de Preparación para entrevistas' }, { en: '8 modules of worked interview problems in runnable Python, each from brute force to the optimal pattern: hashing, two pointers and windows, binary search, stacks and intervals, trees, BFS, DFS and topological sort, backtracking, dynamic programming, greedy and how to communicate, then minimum windows, rain water, meeting rooms and prefix-remainder tricks, knapsack, LIS and interval DP explained aloud, the system design interview (requirements, estimates, APIs, caching, a URL shortener and a news feed), and STAR stories, trade-offs, debugging under pressure, a full mock interview, resumes and offers.', es: '8 módulos de problemas de entrevista resueltos en Python ejecutable, cada uno de la fuerza bruta al patrón óptimo: hashing, dos punteros y ventanas, búsqueda binaria, pilas e intervalos, árboles, BFS, DFS y orden topológico, backtracking, programación dinámica, algoritmos voraces y cómo comunicarte, y luego ventanas mínimas, agua de lluvia, salas de reuniones y trucos con residuos prefijos, la mochila, LIS y PD de intervalos explicadas en voz alta, la entrevista de diseño de sistemas (requisitos, estimaciones, API, caché, un acortador de URL y un feed de noticias), e historias STAR, compromisos, depuración bajo presión, una entrevista simulada completa, currículum y ofertas.' }, ['Courses']],
  ['live', 'os', { en: 'Operating Systems course', es: 'Curso de Sistemas operativos' }, { en: '8 modules of runnable Python simulators of what the kernel does: system calls, processes and fork/exec/wait, CPU schedulers with Gantt charts, races, locks, semaphores and deadlock, page tables, the TLB and a toy file system, then model-checked locks and memory fences, monitors, readers-writers, dining philosophers and the Banker\'s algorithm, four-level page tables, copy-on-write, clock replacement and thrashing, a journaled file system, disk scheduling and RAID, interrupts, DMA, drivers, protection, hypervisors and a tiny OS capstone.', es: '8 módulos de simuladores ejecutables en Python de lo que hace el kernel: llamadas al sistema, procesos y fork/exec/wait, planificadores de CPU con diagramas de Gantt, condiciones de carrera, candados, semáforos e interbloqueo, tablas de páginas, la TLB y un sistema de archivos de juguete, y luego candados verificados con modelos y barreras de memoria, monitores, lectores-escritores, filósofos comensales y el algoritmo del banquero, tablas de páginas de cuatro niveles, copia en escritura, reemplazo por reloj e hiperpaginación, un sistema de archivos con journal, planificación de disco y RAID, interrupciones, DMA, drivers, protección, hipervisores y un sistema operativo diminuto como proyecto final.' }, ['Courses']],
  ['live', 'architecture', { en: 'Computer Architecture course', es: 'Curso de Arquitectura de computadoras' }, { en: '8 modules of runnable Python simulators of the hardware: a RISC-V encoder and decoder, calls and stack frames, an ALU with flags, a single-cycle datapath, pipeline diagrams, cache simulators, the TLB, branch predictors, MESI and Amdahl\'s law, then forwarding and hazard-detection units, correlating predictors and BTBs, register renaming, Tomasulo\'s algorithm and the reorder buffer, VLIW bundles, cache replacement, write policies and AMAT, MSI and MESI traffic, memory consistency, vector units, GPU warps and coalescing, the roofline and a cycle-accurate pipelined CPU capstone.', es: '8 módulos de simuladores ejecutables en Python del hardware: un codificador y decodificador RISC-V, llamadas y marcos de pila, una ALU con banderas, una ruta de datos de un solo ciclo, diagramas de pipeline, simuladores de caché, la TLB, predictores de saltos, MESI y la ley de Amdahl, y luego unidades de adelantamiento y de detección de riesgos, predictores correlacionados y BTB, renombrado de registros, el algoritmo de Tomasulo y el búfer de reordenamiento, paquetes VLIW, reemplazo en cachés, políticas de escritura y AMAT, tráfico de MSI y MESI, consistencia de memoria, unidades vectoriales, warps de GPU y accesos coalescidos, el roofline y una CPU segmentada con precisión de ciclo como proyecto final.' }, ['Courses']],
  ['live', 'linear-algebra', { en: 'Linear Algebra for CS course', es: 'Curso de Álgebra lineal para computación' }, { en: '8 modules that pair 3Blue1Brown-style geometry with matrix code written from scratch in Python: vectors and dot products, transformations and determinants, Gaussian elimination and least squares, eigenvectors, PageRank and PCA, then the four fundamental subspaces, diagonalisation and Markov chains, projections, Gram–Schmidt and QR, and the spectral theorem, Cholesky, LU and the SVD.', es: '8 módulos que combinan la geometría al estilo de 3Blue1Brown con código de matrices escrito desde cero en Python: vectores y productos punto, transformaciones y determinantes, eliminación gaussiana y mínimos cuadrados, vectores propios, PageRank y PCA, y luego los cuatro subespacios fundamentales, la diagonalización y las cadenas de Markov, las proyecciones, Gram–Schmidt y QR, y el teorema espectral, Cholesky, LU y la SVD.' }, ['Courses']],
  ['live', 'statistics', { en: 'Statistics for CS course', es: 'Curso de Estadística para computación' }, { en: '8 modules of probability and statistics for programmers, checked with exact formulas and seeded Python simulations: Bayes and spam filters, expected cost of algorithms, binomial, Poisson and normal distributions, the CLT, confidence intervals and the bootstrap, permutation tests and A/B testing, then joint distributions, covariance and MGFs, Chebyshev and Hoeffding bounds, the delta method and t, chi-square and F tests, regression, diagnostics, ANOVA and logistic regression, and conjugate priors, Bayesian A/B tests, power analysis and false discovery rates in an end-to-end experiment.', es: '8 módulos de probabilidad y estadística para programadores, comprobados con fórmulas exactas y simulaciones con semilla en Python: Bayes y filtros de spam, costo esperado de algoritmos, distribuciones binomial, de Poisson y normal, el TCL, intervalos de confianza y el bootstrap, pruebas de permutación y pruebas A/B, y luego distribuciones conjuntas, covarianza y FGM, cotas de Chebyshev y Hoeffding, el método delta y las pruebas t, chi cuadrado y F, regresión, diagnóstico, ANOVA y regresión logística, y distribuciones a priori conjugadas, pruebas A/B bayesianas, análisis de potencia y tasas de falsos descubrimientos en un experimento completo.' }, ['Courses']],
  ['live', 'compilers', { en: 'Compilers & Interpreters course', es: 'Curso de Compiladores e intérpretes' }, { en: '8 modules that build one small language in runnable Python: a lexer, recursive-descent and Pratt parsers, a tree-walking interpreter with closures and type checking, bytecode, a VM, optimisation and garbage collection, then LL(1), SLR and LALR(1) parser generators with precedence and error recovery, CFGs, dominators and SSA, dataflow analysis, SCCP and loop optimisations, instruction selection, graph-colouring register allocation, stack frames, copying and generational GC, a JIT and an end-to-end compiler capstone.', es: '8 módulos que construyen un lenguaje pequeño en Python ejecutable: un analizador léxico, analizadores de descenso recursivo y de Pratt, un intérprete con closures y verificación de tipos, bytecode, una máquina virtual, optimización y recolección de basura, y luego generadores de analizadores LL(1), SLR y LALR(1) con precedencia y recuperación de errores, CFG, dominadores y SSA, análisis de flujo de datos, SCCP y optimización de bucles, selección de instrucciones, asignación de registros por coloreo de grafos, marcos de pila, recolección de basura por copia y generacional, un JIT y un compilador completo como proyecto final.' }, ['Courses']],
  ['live', 'distributed-systems', { en: 'Distributed Systems course', es: 'Curso de Sistemas distribuidos' }, { en: '8 modules of deterministic Python simulations: partial failure, retries and clocks, replication, quorums and CRDTs, Raft consensus and two-phase commit, consistent hashing, load balancing, queues and MapReduce, then NTP, hybrid logical clocks, causal broadcast and Chandy-Lamport snapshots, linearizability and causal consistency checkers, session guarantees, 2PC recovery, 3PC, sagas and TrueTime commit wait, phi accrual detectors, gossip, PBFT, deterministic simulation testing and a replicated store under partitions.', es: '8 módulos de simulaciones deterministas en Python: fallos parciales, reintentos y relojes, replicación, quórums y CRDT, consenso con Raft y commit en dos fases, hashing consistente, balanceo de carga, colas y MapReduce, y luego NTP, relojes lógicos híbridos, difusión causal e instantáneas de Chandy-Lamport, verificadores de linealizabilidad y de consistencia causal, garantías de sesión, recuperación del 2PC, 3PC, sagas y la espera de commit de TrueTime, detectores phi accrual, rumores, PBFT, pruebas de simulación determinista y un almacén replicado bajo particiones.' }, ['Courses']],
  ['live', 'theory', { en: 'Theory of Computation course', es: 'Curso de Teoría de la computación' }, { en: '8 advanced modules with runnable Python simulators: DFAs, NFAs and regex, the pumping lemma, grammars, PDAs and CYK, Turing machines and the halting problem, P, NP and NP-completeness, then Myhill–Nerode, Hopcroft minimisation and regex derivatives, Chomsky normal form and PDA–CFG equivalence, counter machines, mapping reductions, the Post Correspondence Problem and the recursion theorem, the Cook–Levin tableau, subset sum and 3-colouring reductions, approximation limits, PSPACE and Savitch.', es: '8 módulos avanzados con simuladores ejecutables en Python: AFD, AFN y expresiones regulares, el lema de bombeo, gramáticas, autómatas de pila y CYK, máquinas de Turing y el problema de la parada, P, NP y la NP-completitud, y luego Myhill–Nerode, la minimización de Hopcroft y las derivadas de expresiones regulares, la forma normal de Chomsky y la equivalencia entre autómatas de pila y GLC, las máquinas de contadores, las reducciones de correspondencia, el problema de correspondencia de Post y el teorema de recursión, el tablero de Cook–Levin, las reducciones a subset sum y 3-coloración, los límites de la aproximación, PSPACE y Savitch.' }, ['Courses']],
  ['live', 'digital-logic', { en: 'Digital Logic Design course', es: 'Curso de Diseño de lógica digital' }, { en: '8 modules with gate-level and RTL Python simulators: Boolean algebra and Karnaugh maps, multiplexers, adders and ALUs, flip-flops, counters and finite state machines, then Quine-McCluskey and hazards, fast adders, multipliers and floating point, timing, synchronizers and memory, and Verilog-style design of a small CPU.', es: '8 módulos con simuladores de compuertas y RTL en Python: álgebra booleana y mapas de Karnaugh, multiplexores, sumadores y ALU, flip-flops, contadores y máquinas de estados finitos, luego Quine-McCluskey y riesgos, sumadores rápidos, multiplicadores y punto flotante, temporización, sincronizadores y memoria, y diseño al estilo Verilog de una CPU pequeña.' }, ['Courses']],
  ['live', 'oop-design', { en: 'Object-Oriented Design course', es: 'Curso de Diseño orientado a objetos' }, { en: '8 modules in runnable Java 17: modelling with CRC cards, UML and value objects, SOLID principles in depth with dependency injection, design patterns in practice and interview-style case studies, then creational, structural and behavioral patterns in depth, domain-driven design with aggregates and bounded contexts, and testable design with seams, test doubles and a meeting-room booking capstone.', es: '8 módulos en Java 17 ejecutable: modelado con tarjetas CRC, UML y objetos valor, los principios SOLID a fondo con inyección de dependencias, patrones de diseño en la práctica y casos de estudio al estilo de entrevistas, y luego patrones creacionales, estructurales y de comportamiento a fondo, diseño guiado por el dominio con agregados y contextos delimitados, y diseño que se puede probar con costuras, dobles de prueba y un proyecto final de reservas de salas.' }, ['Courses']],
  ['live', 'programming-languages', { en: 'Programming Languages course', es: 'Curso de Lenguajes de programación' }, { en: '8 modules modelled in runnable Python: paradigms and evaluation with a tiny Lisp, functional programming, type systems with a type inferencer, and memory, scope, concurrency and logic programming with a borrow checker and a mini-Prolog, then a Scheme interpreter with closures, scope, letrec, tail calls and macros, the lambda calculus with Church encodings and the Y combinator, type checking and Hindley-Milner inference with soundness, and operational semantics, continuations, generators, memory and concurrency strategies with a call/cc capstone.', es: '8 módulos modelados en Python ejecutable: paradigmas y evaluación con un Lisp diminuto, programación funcional, sistemas de tipos con un inferidor de tipos, y memoria, alcance, concurrencia y programación lógica con un verificador de préstamos y un mini-Prolog, y luego un intérprete de Scheme con closures, alcance, letrec, llamadas de cola y macros, el cálculo lambda con codificaciones de Church y el combinador Y, verificación de tipos e inferencia Hindley-Milner con solidez, y semántica operacional, continuaciones, generadores, estrategias de memoria y concurrencia con un proyecto final con call/cc.' }, ['Courses']],
  ['live', 'systems-programming', { en: 'Systems Programming course', es: 'Curso de Programación de sistemas' }, { en: '8 modules in runnable C17: the build toolchain, gdb and sanitizers, memory layout, padding, bits and endianness, file descriptors, buffering and errno, fork, pipes and signals, then writing malloc with free lists, coalescing, size classes and arenas, sigaction, shared memory, message queues and epoll, pthreads, condition variables, atomics and lock-free stacks, and profiling, cache-friendly code, linkers and ELF, ending with a tiny HTTP server, with real POSIX code beside deterministic models.', es: '8 módulos en C17 ejecutable: la cadena de compilación, gdb y los sanitizers, la organización de la memoria, el relleno, los bits y el orden de bytes, los descriptores de archivo, el búfer y errno, fork, tuberías y señales, y luego escribir malloc con listas libres, fusión de bloques, clases de tamaño y arenas, sigaction, memoria compartida, colas de mensajes y epoll, pthreads, variables de condición, atómicos y pilas sin candados, y perfilado, código amigable con la caché, enlazadores y ELF, terminando con un pequeño servidor HTTP, con código POSIX real junto a modelos deterministas.' }, ['Courses']],
  ['live', 'hci', { en: 'Human-Computer Interaction course', es: 'Curso de Interacción humano-computadora' }, { en: '8 modules of live before-and-after web pages, from beginner to university level: mental models, heuristics, Hick\'s and Fitts\'s laws, visual hierarchy, WCAG contrast, forms, semantic HTML, keyboard focus and ARIA, card sorting, prototypes and usability metrics, then working memory, laws fitted to trial data, Gestalt and colour-blindness simulation, response times, microinteractions, validation timing, tree testing, heuristic evaluation, cognitive walkthroughs, SUS intervals, A/B statistics and funnels, voice, spatial and AI interfaces, dark-pattern audits, cross-cultural design and a redesign capstone.', es: '8 módulos con páginas web en vivo de antes y después, del nivel inicial al universitario: modelos mentales, heurísticas, las leyes de Hick y de Fitts, jerarquía visual, contraste WCAG, formularios, HTML semántico, foco del teclado y ARIA, clasificación de tarjetas, prototipos y métricas de usabilidad, y luego memoria de trabajo, leyes ajustadas a datos de ensayos, Gestalt y simulación de daltonismo, tiempos de respuesta, microinteracciones, el momento de validar, pruebas de árbol, evaluación heurística, recorridos cognitivos, intervalos del SUS, estadística A/B y embudos, interfaces de voz, espaciales y con IA, auditorías de patrones oscuros, diseño intercultural y un proyecto final de rediseño.' }, ['Courses']],
  ['live', 'ethics', { en: 'Ethics & Society in Computing course', es: 'Curso de Ética y sociedad en la computación' }, { en: '8 modules where ethical questions become computable in plain Python, from beginner to university level: real cases like Therac-25, the 737 MAX and COMPAS, frameworks and the ACM Code, k-anonymity, re-identification and differential privacy, fairness metrics that conflict, open-source licences, carbon and accessibility, then hazard analysis and whistleblowing, consent ledgers and privacy budgets, linkage attacks and retention, algorithm audits, Shapley explanations, impossibility results and recourse, impact assessments, moderation trade-offs and a Robodebt capstone.', es: '8 módulos donde las preguntas éticas se vuelven calculables en Python puro, del nivel inicial al universitario: casos reales como el Therac-25, el 737 MAX y COMPAS, marcos éticos y el Código de la ACM, k-anonimato, reidentificación y privacidad diferencial, métricas de equidad que chocan, licencias de código abierto, carbono y accesibilidad, y luego análisis de peligros y denuncia de irregularidades, registros de consentimiento y presupuestos de privacidad, ataques de vinculación y retención, auditorías de algoritmos, explicaciones de Shapley, resultados de imposibilidad y recurso, evaluaciones de impacto, dilemas de moderación y un caso integrador sobre Robodebt.' }, ['Courses']],
  ['live', 'numerical-computing', { en: 'Numerical Computing course', es: 'Curso de Cómputo numérico' }, { en: '8 modules in plain Python on how computers do math with real numbers: floating point and cancellation, root finding and splines, pivoted LU, conditioning and QR, quadrature, Monte Carlo, Runge-Kutta and stiff ODEs, then backward error, stable algorithms and interval arithmetic, sparse matrices, SOR and conjugate gradients, BFGS, Nelder–Mead and constrained optimization, and the FFT, variance reduction and the heat equation.', es: '8 módulos en Python puro sobre cómo hacen matemáticas las computadoras con números reales: punto flotante y cancelación, búsqueda de raíces y splines, LU con pivoteo, condicionamiento y QR, cuadratura, Monte Carlo, Runge-Kutta y EDO rígidas, y luego error hacia atrás, algoritmos estables y aritmética de intervalos, matrices dispersas, SOR y gradientes conjugados, BFGS, Nelder–Mead y optimización con restricciones, y la FFT, la reducción de varianza y la ecuación del calor.' }, ['Courses']],
  ['live', 'cloud-computing', { en: 'Cloud Computing course', es: 'Curso de Computación en la nube' }, { en: '8 vendor-neutral modules in plain Python models: IAM, regions and pricing, VMs, storage and VPC planning, load balancers, autoscaling, serverless, queues and Kubernetes, Terraform-style plans and observability, then erasure coding, object and block storage internals, replicas and failover, multi-region data, cold starts, streams, workflows and idempotent consumers, a policy engine with guardrails and boundaries, KMS rotation and compliance as code, FinOps, commitments and spot, SLO burn-rate alerts, failover game days and a capstone architecture.', es: '8 módulos neutrales respecto al proveedor, con modelos en Python puro: IAM, regiones y precios, VM, almacenamiento y planeación de VPC, balanceadores, autoescalado, serverless, colas y Kubernetes, planes al estilo Terraform y observabilidad, y luego codificación de borrado, el funcionamiento interno del almacenamiento de objetos y de bloque, réplicas y conmutación por error, datos multirregión, arranques en frío, streams, flujos de trabajo y consumidores idempotentes, un motor de políticas con barreras y límites, rotación de KMS y cumplimiento como código, FinOps, compromisos y spot, alertas de tasa de consumo de SLO, game days de conmutación y una arquitectura final.' }, ['Courses']],
  ['live', 'computer-graphics', { en: 'Computer Graphics course', es: 'Curso de Gráficos por computadora' }, { en: '8 modules of live canvas pages that render everything by hand, up to university level: pixels, Bresenham lines, triangle filling and anti-aliasing, transforms, cameras and clipping, a software rasteriser with a z-buffer, Phong shading, textures and GLSL, ray tracing and Bézier curves, then the full GPU pipeline, depth precision and perspective-correct interpolation, mipmaps, normal and shadow maps, HDR, BVHs, path tracing and PBR, B-splines, quaternions, skinning, particles and a capstone renderer.', es: '8 módulos de páginas con canvas en vivo que lo renderizan todo a mano, hasta nivel universitario: píxeles, líneas de Bresenham, relleno de triángulos y antialiasing, transformaciones, cámaras y recorte, un rasterizador por software con z-buffer, sombreado de Phong, texturas y GLSL, trazado de rayos y curvas de Bézier, y luego el pipeline completo de la GPU, precisión de profundidad e interpolación con corrección de perspectiva, mipmaps, mapas de normales y de sombras, HDR, BVH, trazado de caminos y PBR, B-splines, cuaterniones, skinning, partículas y un renderizador final.' }, ['Courses']],
  ['live', 'mobile-dev', { en: 'Mobile App Development course', es: 'Curso de Desarrollo de apps móviles' }, { en: '8 platform-neutral modules of live phone-sized mock apps, up to university level, with SwiftUI, Jetpack Compose, React Native and Flutter compared side by side: lifecycle, declarative UI, gestures, navigation, state and virtualised lists, retries, offline-first caching and tokens, permissions, push, testing and staged rollouts, then MVVM, MVI and process death, dependency injection, schema migrations, outboxes and CRDTs, background work and delta sync, frame budgets, recycling, image memory, the radio tail and cold starts, location, camera, accessibility audits, app links and a capstone app.', es: '8 módulos sin atarse a una plataforma, con apps de prueba en vivo del tamaño de un teléfono, hasta nivel universitario, y SwiftUI, Jetpack Compose, React Native y Flutter comparados lado a lado: ciclo de vida, UI declarativa, gestos, navegación, estado y listas virtualizadas, reintentos, caché offline-first y tokens, permisos, push, pruebas y lanzamientos graduales, y luego MVVM, MVI y muerte del proceso, inyección de dependencias, migraciones de esquema, outbox y CRDT, trabajo en segundo plano y sincronización delta, presupuestos de cuadro, reciclaje, memoria de imágenes, la cola de la radio y arranques en frío, ubicación, cámara, auditorías de accesibilidad, enlaces de app y una app final.' }, ['Courses']],
  ['live', 'game-dev', { en: 'Game Development course', es: 'Curso de Desarrollo de videojuegos' }, { en: '8 modules of playable canvas games built from scratch in plain JavaScript: the game loop with a fixed timestep, input, sprites and game states, vectors, platformer physics, collisions, tile maps and cameras, entities and components, spawning and difficulty, saves, particles and synthesised sound, enemy state machines, menus, balancing and publishing, then game feel (action maps, input buffers, replays, tuned jumps, smart cameras), slopes, level data and procedural caves and dungeons, an ECS, scene stacks, event buses and versioned saves, and audio, UI, accessibility, profiling and a capstone game built step by step.', es: '8 módulos de juegos jugables en canvas hechos desde cero con JavaScript puro: el ciclo de juego con paso fijo, la entrada, los sprites y los estados del juego, vectores, física de plataformas, colisiones, mapas de tiles y cámaras, entidades y componentes, aparición y dificultad, guardado, partículas y sonido sintetizado, máquinas de estados para enemigos, menús, balance y publicación, y luego sensación de juego (mapas de acciones, búferes de entrada, repeticiones, saltos ajustados, cámaras inteligentes), pendientes, datos de nivel y cuevas y mazmorras procedurales, un ECS, pilas de escenas, buses de eventos y partidas versionadas, y audio, interfaz, accesibilidad, perfilado y un juego final construido paso a paso.' }, ['Courses']],
  ['live', 'embedded-systems', { en: 'Embedded Systems course', es: 'Curso de Sistemas embebidos' }, { en: '8 modules in bare-metal C17 on simulated microcontrollers: registers, GPIO and startup code, timers, interrupts, PWM and the ADC, UART, I2C and SPI with CRC-framed protocols, schedulers and watchdogs, then the NVIC, atomicity and input capture, RTOS internals with RM/EDF analysis and priority inheritance, fixed-point filters and PID control, and low power, A/B updates, flash storage, fault handling and a sensor-node capstone.', es: '8 módulos en C17 bare metal sobre microcontroladores simulados: registros, GPIO y código de arranque, temporizadores, interrupciones, PWM y el ADC, UART, I2C y SPI con protocolos protegidos por CRC, planificadores y watchdogs, luego el NVIC, la atomicidad y la captura de entrada, el funcionamiento interno de un RTOS con análisis RM/EDF y herencia de prioridad, filtros en punto fijo y control PID, y bajo consumo, actualizaciones A/B, almacenamiento en flash, manejo de fallas y un proyecto final de nodo sensor.' }, ['Courses']],
  ['live', 'algorithms', { en: 'Algorithm Design & Analysis course', es: 'Curso de Diseño y análisis de algoritmos' }, { en: 'The upper-level algorithms course in 8 advanced modules worked by hand on paper: proofs of bounds and correctness, recurrences and divide and conquer, greedy algorithms and dynamic programming, network flow, randomised algorithms, NP-completeness and approximation, then Akra-Bazzi, median-of-medians selection, the FFT and adversary lower bounds, hashing, Karger\'s min cut and union-find, Johnson\'s reweighting, Hall and König, min-cost flow, linear programming and duality, LP rounding, Christofides, competitive analysis and a capstone.', es: 'El curso avanzado de algoritmos en 8 módulos avanzados resueltos a mano en papel: demostraciones de cotas y de corrección, recurrencias y divide y vencerás, algoritmos voraces y programación dinámica, flujo en redes, algoritmos aleatorizados, NP-completitud y aproximación, y luego Akra-Bazzi, selección por mediana de medianas, la FFT y cotas inferiores por adversario, hashing, el corte mínimo de Karger y union-find, la reponderación de Johnson, Hall y König, flujo de costo mínimo, programación lineal y dualidad, redondeo de PL, Christofides, análisis competitivo y un proyecto final.' }, ['Courses']],
  ['live', 'database-systems', { en: 'Database Systems course', es: 'Curso de Sistemas de bases de datos' }, { en: '8 advanced modules that build a database engine in miniature in Python: slotted pages, buffer pools, B+ trees and extendible hashing, external sorting, join algorithms and a cost-based optimiser, two-phase locking, deadlocks, isolation anomalies and MVCC, write-ahead logging and ARIES recovery, normal forms and LSM trees, then B+ tree deletion, linear hashing, LSM compaction, Bloom filters and latch crabbing, vectorized execution, hash joins, histograms and DP join ordering, intention locks, timestamp ordering, OCC and serializable snapshot isolation, partitioning, distributed joins, column compression, NewSQL and NoSQL, and a tiny database engine capstone.', es: '8 módulos avanzados que construyen un motor de bases de datos en miniatura en Python: páginas con ranuras, buffer pools, árboles B+ y hashing extensible, ordenamiento externo, algoritmos de join y un optimizador basado en costos, bloqueo en dos fases, interbloqueos, anomalías de aislamiento y MVCC, registro de escritura anticipada y recuperación ARIES, formas normales y árboles LSM, y luego borrado en árboles B+, hashing lineal, compactación LSM, filtros de Bloom y latch crabbing, ejecución vectorizada, hash joins, histogramas y orden de joins por programación dinámica, candados de intención, ordenamiento por marcas de tiempo, OCC y aislamiento serializable por instantáneas, particionado, joins distribuidos, compresión por columnas, NewSQL y NoSQL, y un pequeño motor de base de datos como proyecto final.' }, ['Courses']],
  ['live', 'parallel-programming', { en: 'Parallel & Concurrent Programming course', es: 'Curso de Programación paralela y concurrente' }, { en: '8 advanced modules with deterministic Python simulations: work, span and Brent\'s bound, Amdahl and Gustafson measured, work stealing, thread pools, condition variables and barriers, memory models and fences, CAS and the ABA problem, false sharing, parallel scan and sorting networks, MapReduce, GPU warps, actors, channels, async/await, linearizability and race detection, then work-span recurrences, scan-based radix sort, sample sort, list ranking and parallel BFS, happens-before and axiomatic memory models, lock-free progress and reclamation, a lock model checker, GPU tiling, bank conflicts, occupancy and warp-shuffle reductions, MPI collectives, BSP, a miniature Spark and a distributed heat-solver capstone.', es: '8 módulos avanzados con simulaciones deterministas en Python: trabajo, span y la cota de Brent, Amdahl y Gustafson medidos, robo de trabajo, pools de hilos, variables de condición y barreras, modelos de memoria y barreras de memoria, CAS y el problema ABA, falso compartimiento, scan paralelo y redes de ordenamiento, MapReduce, warps de GPU, actores, canales, async/await, linealizabilidad y detección de condiciones de carrera, y luego recurrencias de trabajo y span, radix sort con scan, sample sort, ranking de listas y BFS paralelo, happens-before y modelos de memoria axiomáticos, progreso sin candados y recuperación de memoria, un verificador de modelos para candados, tiling en GPU, conflictos de bancos, ocupación y reducciones con warp shuffle, colectivas de MPI, BSP, un Spark en miniatura y un solucionador de calor distribuido como proyecto final.' }, ['Courses']],
  ['live', 'cryptography', { en: 'Cryptography course', es: 'Curso de Criptografía' }, { en: '8 advanced modules built from scratch in Python: perfect secrecy, security games and IND-CPA, ECB, CBC and CTR, the birthday bound, length extension and HMAC, authenticated encryption and a padding-oracle attack, discrete logs, Diffie-Hellman, RSA with OAEP, Schnorr signatures, the TLS 1.3 key schedule, Shamir sharing and zero knowledge, then real AES-128 and AES-GCM against FIPS and NIST vectors, Feistel and meet-in-the-middle, number theory and attacks on RSA keys, side channels, P-256, X25519 and Ed25519 against their RFCs, ECDSA nonce failures, SIGMA, the RFC 8448 trace, OR-proofs, threshold signatures, a toy ML-KEM and an end-to-end encrypted messenger.', es: '8 módulos avanzados construidos desde cero en Python: secreto perfecto, juegos de seguridad e IND-CPA, ECB, CBC y CTR, la cota del cumpleaños, extensión de longitud y HMAC, cifrado autenticado y un ataque de oráculo de relleno, logaritmos discretos, Diffie-Hellman, RSA con OAEP, firmas de Schnorr, el calendario de claves de TLS 1.3, secreto compartido de Shamir y conocimiento cero, y luego AES-128 y AES-GCM reales contra vectores de FIPS y del NIST, Feistel y encuentro a medio camino, teoría de números y ataques a claves RSA, canales laterales, P-256, X25519 y Ed25519 contra sus RFC, fallas de nonce en ECDSA, SIGMA, la traza del RFC 8448, pruebas OR, firmas con umbral, un ML-KEM de juguete y un mensajero cifrado de extremo a extremo.' }, ['Courses']],
  ['live', 'deep-learning', { en: 'Deep Learning course', es: 'Curso de Aprendizaje profundo' }, { en: '8 advanced modules built from scratch in Python: MLPs as matrix operations, softmax cross-entropy, backpropagation and a micrograd-style autograd engine, SGD, momentum and Adam, initialisation, dropout and batch norm, CNNs, ResNets, RNNs, LSTMs and embeddings, attention, the transformer block and a character language model, then a tensor autograd with forward mode and gradient checking, convolution backprop, receptive fields and depthwise-separable blocks, BPTT, gradient clipping, teacher forcing and beam search, and VAEs, GANs and diffusion with warmup schedules, mixed precision and an honestly evaluated capstone.', es: '8 módulos avanzados construidos desde cero en Python: MLP como operaciones con matrices, softmax con entropía cruzada, retropropagación y un motor de autograd al estilo de micrograd, SGD, momento y Adam, inicialización, dropout y normalización por lotes, CNN, ResNet, RNN, LSTM y embeddings, atención, el bloque transformer y un modelo de lenguaje de caracteres, y luego un autograd con tensores con modo hacia adelante y verificación de gradientes, retropropagación en convoluciones, campos receptivos y bloques separables en profundidad, BPTT, recorte de gradientes, teacher forcing y búsqueda en haz, y VAE, GAN y difusión con calendarios con calentamiento, precisión mixta y un proyecto final evaluado con honestidad.' }, ['Courses']],
  ['live', 'nlp', { en: 'Natural Language Processing course', es: 'Curso de Procesamiento de lenguaje natural' }, { en: '8 advanced modules built from scratch in Python: Unicode normalisation, regex tokenisation and a full BPE trainer, Porter stemming, n-gram language models with Kneser-Ney smoothing and perplexity, spelling correction with edit distance, TF-IDF search, naive Bayes and logistic regression, F1 and error analysis, HMM tagging with Viterbi, NER with BIO tags, PPMI and word2vec, analogies and embedding bias, seq2seq with attention, BERT, decoding with beam search and top-p, prompting and in-context learning, RAG with BM25, evaluating LLM output and RLHF, then WordPiece and unigram tokenizers, morphology, forward-backward, CRFs and the structured perceptron, CKY, PCFG and dependency parsing, semantic roles and coreference, speculative decoding, IBM Model 1, chrF, TextRank and ROUGE, hybrid RAG and evaluation pitfalls with a QA capstone.', es: '8 módulos avanzados construidos desde cero en Python: normalización Unicode, tokenización con expresiones regulares y un entrenador BPE completo, stemming de Porter, modelos de lenguaje de n-gramas con suavizado de Kneser-Ney y perplejidad, corrección ortográfica con distancia de edición, búsqueda con TF-IDF, naive Bayes y regresión logística, F1 y análisis de errores, etiquetado con HMM y Viterbi, NER con etiquetas BIO, PPMI y word2vec, analogías y sesgo en embeddings, seq2seq con atención, BERT, decodificación con búsqueda en haz y top-p, prompting y aprendizaje en contexto, RAG con BM25, evaluación de la salida de un LLM y RLHF, y después tokenizadores WordPiece y unigrama, morfología, forward-backward, CRF y el perceptrón estructurado, análisis con CKY, PCFG y dependencias, roles semánticos y correferencia, decodificación especulativa, el modelo IBM 1, chrF, TextRank y ROUGE, RAG híbrido y trampas de evaluación con un proyecto final de preguntas y respuestas.' }, ['Courses']],
  ['live', 'computer-vision', { en: 'Computer Vision course', es: 'Curso de Visión por computadora' }, { en: '8 advanced modules built from scratch in JavaScript on generated images in live canvas pages, up to university level: the pinhole camera, Otsu, Canny and connected components, Harris corners, matching, homographies, RANSAC and stereo, CNNs, detection, segmentation, vision transformers, tracking, point clouds and diffusion, then scale space and Hough transforms, camera calibration, stitching, epipolar geometry and dense stereo, pyramidal optical flow, background mixtures, Kalman and Hungarian multi-object tracking, anchors, soft-NMS and COCO mAP, panoptic quality, watershed and honest evaluation.', es: '8 módulos avanzados construidos desde cero en JavaScript sobre imágenes generadas en páginas con canvas en vivo, hasta nivel universitario: la cámara estenopeica, Otsu, Canny y componentes conexas, esquinas de Harris, emparejamiento, homografías, RANSAC y estéreo, CNN, detección, segmentación, transformers de visión, seguimiento, nubes de puntos y difusión, y luego espacio de escalas y transformadas de Hough, calibración de cámaras, unión de panoramas, geometría epipolar y estéreo denso, flujo óptico piramidal, mezclas para el fondo, seguimiento de múltiples objetos con Kalman y el algoritmo húngaro, anclas, soft-NMS y mAP de COCO, calidad panóptica, watershed y evaluación honesta.' }, ['Courses']],
  ['live', 'capstone', { en: 'Senior Capstone Project course', es: 'Curso de Proyecto final de carrera' }, { en: '8 advanced modules that follow one realistic capstone, StudyBuddy, from idea to demo day in standard-library Python: choosing a project with a rubric, user stories as acceptance tests, proposals with measurable metrics, PERT estimates, risk registers and burn-downs, ADRs, sqlite migrations, API design, interval scheduling and cosine recommendations, accessibility, vertical slices and feature flags, test strategy and coverage, robust data, load estimates, STRIDE reviews, CI/CD and SLOs, documentation, demos and retrospectives, then research and proposals with a critical path, RACI, burn-ups and calibrated estimates, uneven contribution, mutation tests, user studies, bootstrap intervals and threats to validity, reports, slides, posters, licensing and interview stories, with the full 15-week timeline.', es: '8 módulos avanzados que siguen un proyecto final realista, StudyBuddy, desde la idea hasta el día de la demo en Python con la biblioteca estándar: elegir un proyecto con una rúbrica, historias de usuario como pruebas de aceptación, propuestas con métricas medibles, estimaciones PERT, registros de riesgos y burn-downs, ADR, migraciones sqlite, diseño de APIs, planificación por intervalos y recomendaciones por coseno, accesibilidad, rebanadas verticales y feature flags, estrategia de pruebas y cobertura, datos robustos, estimaciones de carga, revisiones STRIDE, CI/CD y SLO, documentación, demos y retrospectivas, y luego investigación y propuestas con ruta crítica, RACI, burn-ups y estimaciones calibradas, aporte desigual, pruebas de mutación, estudios con usuarios, intervalos bootstrap y amenazas a la validez, informes, diapositivas, pósteres, licencias e historias de entrevista, con la línea de tiempo completa de 15 semanas.' }, ['Courses']],
  ['live', 'game-design', { en: 'Game Design Fundamentals course', es: 'Curso de Fundamentos de diseño de videojuegos' }, { en: '8 modules worked by hand on paper, no code: formal elements, core loops, MDA and player motivation, paper prototypes, loot-table probability, DPS and cost curves, economies and difficulty curves, level design and tutorials, branching narrative, game feel and accessibility, playtesting with funnels and heatmaps, scope and the ethics of loot boxes; then feedback loops, progression curves, inflation, pity systems and survival margins, story structure, flags, quests, dialogue and environmental clues, motivation models, onboarding, assist options and fair monetization, and design specifications, prototype plans, balancing sheets, retention and pitching, ending in a capstone one-page design.', es: '8 módulos resueltos a mano en papel, sin código: elementos formales, ciclos principales, MDA y motivación del jugador, prototipos en papel, probabilidad de tablas de botín, DPS y curvas de costo, economías y curvas de dificultad, diseño de niveles y tutoriales, narrativa ramificada, sensación de juego y accesibilidad, pruebas con jugadores con embudos y mapas de calor, alcance y la ética de las cajas de botín; luego ciclos de retroalimentación, curvas de progresión, inflación, sistemas de garantía y márgenes de supervivencia, estructura de historias, banderas, misiones, diálogos y pistas ambientales, modelos de motivación, introducción al juego, opciones de asistencia y monetización justa, y especificaciones de diseño, planes de prototipos, hojas de balance, retención y presentaciones, con un proyecto final: un diseño de una página.' }, ['Courses']],
  ['live', 'game-math', { en: 'Math and Physics for Games course', es: 'Curso de Matemáticas y física para videojuegos' }, { en: '8 modules on live canvas pages in JavaScript: dot and cross products, atan2 aiming, projection and reflection, lerp and frame-rate-independent smoothing, local and world space, Euler versus Verlet, springs and impulses, launch angles, collision response, fixed timesteps and tunnelling, SAT, raycasts, broad phases, swept tests and character controllers, splines at constant speed, easing, seeded randomness and loot tables, noise and procedural caves, then transforms, look-at frames and mouse picking, rigid bodies with friction, joints, stacks and sleeping, contact manifolds, GJK, continuous collision and dynamic trees, and exact springs, interception, dice math and a tested physics sandbox.', es: '8 módulos en páginas con canvas en vivo en JavaScript: productos punto y cruz, apuntar con atan2, proyección y reflexión, lerp y suavizado independiente de los cuadros, espacio local y del mundo, Euler frente a Verlet, resortes e impulsos, ángulos de lanzamiento, respuesta a colisiones, paso fijo y efecto túnel, SAT, rayos, fases amplias, pruebas de barrido y controladores de personaje, splines a rapidez constante, suavizado, aleatoriedad con semilla y tablas de botín, ruido y cuevas procedurales, y luego transformaciones, marcos look-at y selección con el mouse, cuerpos rígidos con fricción, uniones, pilas y cuerpos que duermen, puntos de contacto, GJK, colisión continua y árboles dinámicos, y resortes exactos, intercepción, matemática de dados y un sandbox de física probado.' }, ['Courses']],
  ['live', 'game-engines', { en: 'Building Games with Godot course', es: 'Curso de Crear videojuegos con Godot' }, { en: '8 modules for Godot 4 with real GDScript and scene trees beside live JavaScript models: project layout, scenes and instancing, the node lifecycle, typed GDScript, signals and autoloads, animation, CharacterBody2D and move_and_slide, collision layers and Area2D, TileMapLayer and Camera2D, state machines, Control layouts, scene transitions, saving with JSON, tweens and audio, navigation agents, physics bodies, input maps and gamepads, profiling and exporting to itch.io, then AnimationTree and inverse kinematics, terrains, navigation costs and 3D scenes, shaders, particles, viewports and audio buses, and custom resources, editor plugins, world saves, headless tests and an original capstone game.', es: '8 módulos de Godot 4 con GDScript y árboles de escena reales junto a modelos en JavaScript en vivo: estructura del proyecto, escenas e instancias, el ciclo de vida de los nodos, GDScript tipado, señales y autoloads, animación, CharacterBody2D y move_and_slide, capas de colisión y Area2D, TileMapLayer y Camera2D, máquinas de estados, diseños con Control, transiciones de escena, guardado con JSON, tweens y audio, agentes de navegación, cuerpos físicos, mapas de entrada y gamepads, perfilado y exportación a itch.io, y luego AnimationTree y cinemática inversa, terrenos, costos de navegación y escenas 3D, shaders, partículas, viewports y buses de audio, y recursos personalizados, plugins del editor, guardado de mundos, pruebas sin ventana y un juego final original.' }, ['Courses']],
  ['live', 'game-ai', { en: 'AI for Games course', es: 'Curso de IA para videojuegos' }, { en: '8 modules on live canvas pages in JavaScript: game AI built for fun, hierarchical state machines, behaviour trees, utility AI and GOAP; seek, arrive, wander, pursuit and evasion, flocking, feelers and formations; grids, waypoints and navmeshes, A* and heuristics, the funnel algorithm, hierarchical pathfinding, flow fields and replanning; vision cones, hearing and memory, influence maps, minimax with alpha-beta, Monte Carlo tree search, Q-learning and fair difficulty adjustment, then triangle navmeshes, jump point search, D* Lite and velocity obstacles, graded detection, shared memory, cover queries and attack tokens, HTN planners, schedules, moods, gossip and barks, and hidden-information search, evolution, reward design, AI directors and a bot tournament.', es: '8 módulos en páginas con canvas en vivo en JavaScript: IA de juego pensada para divertir, máquinas de estados jerárquicas, árboles de comportamiento, IA de utilidad y GOAP; buscar, llegar, deambular, persecución y evasión, bandadas, antenas y formaciones; cuadrículas, puntos de ruta y mallas de navegación, A* y heurísticas, el algoritmo del embudo, búsqueda jerárquica, campos de flujo y replanificación; conos de visión, oído y memoria, mapas de influencia, minimax con alfa-beta, búsqueda de árbol Monte Carlo, Q-learning y ajuste de dificultad justo, y luego mallas de triángulos, jump point search, D* Lite y obstáculos de velocidad, detección gradual, memoria compartida, consultas de cobertura y fichas de ataque, planificadores HTN, horarios, ánimo, chismes y frases, y búsqueda con información oculta, evolución, diseño de recompensas, directores de IA y un torneo de bots.' }, ['Courses']],
  ['live', 'multiplayer-games', { en: 'Multiplayer Game Networking course', es: 'Curso de Redes para juegos multijugador' }, { en: '8 advanced modules on live pages in JavaScript that run a server and its clients over a seeded simulated network: latency, jitter and loss, architectures and transports, fixed-tick servers and bit-packed snapshots; client-side prediction, reconciliation, interpolation, lag compensation and dead reckoning; deterministic lockstep, rollback, interest management, ownership and clock sync; Elo matchmaking, dedicated-server fleets, anti-cheat validation, operations and testing under bad networks, then bit codes, ack bitfields, message channels and congestion, adaptive lockstep, rollback time sync, deterministic arithmetic, desync hunting and replays, relevancy, zone handoff, crash-safe saves and ratings with uncertainty, and fair cheat detection, load tests, live updates, chat moderation and a complete simulated match.', es: '8 módulos avanzados en páginas en vivo en JavaScript que ejecutan un servidor y sus clientes sobre una red simulada con semilla: latencia, jitter y pérdida, arquitecturas y transportes, servidores con ticks fijos y snapshots empaquetados en bits; predicción en el cliente, reconciliación, interpolación, compensación de lag y navegación por estima; lockstep determinista, rollback, gestión de interés, propiedad y sincronización de relojes; emparejamiento con Elo, flotas de servidores dedicados, validación antitrampas, operación y pruebas con redes malas, y luego códigos de bits, campos de acks, canales de mensajes y congestión, lockstep adaptativo, sincronía de tiempo en rollback, aritmética determinista, caza de desincronizaciones y repeticiones, relevancia, traspaso entre zonas, guardados a prueba de caídas y ratings con incertidumbre, y detección justa de trampas, pruebas de carga, actualizaciones en vivo, moderación del chat y una partida simulada completa.' }, ['Courses']],
  ['live', 'assembly', { en: 'x86-64 Assembly course', es: 'Curso de Ensamblador x86-64' }, { en: '10 modules of real NASM programs for x86-64 Linux, with outputs recorded from real runs: system calls, registers and memory, flags, jumps and procedures, addressing modes, stack frames and recursion under the System V ABI, arrays, strings and buffered output, calling printf and qsort from assembly with correct stack alignment and struct layout, then UTF-8, safe parsing, sorting and records, carry chains and 256-bit integers, SSE2 floating point and SIMD, files, processes and ELF, and reading compiler output, with a guided calculator project and a bytecode virtual machine as the capstone.', es: '10 módulos de programas NASM reales para Linux x86-64, con salidas grabadas de ejecuciones reales: llamadas al sistema, registros y memoria, banderas, saltos y procedimientos, modos de direccionamiento, marcos de pila y recursión bajo la ABI System V, arreglos, cadenas y salida con búfer, llamar a printf y qsort desde ensamblador con la alineación de pila y la disposición de structs correctas, y luego UTF-8, lectura segura de números, ordenamiento y registros, cadenas de acarreo y enteros de 256 bits, punto flotante y SIMD con SSE2, archivos, procesos y ELF, y leer el código del compilador, con una calculadora como proyecto guiado y una máquina virtual de bytecode como proyecto final.' }, ['Courses']],
  ['live', 'information-retrieval', { en: 'Information Retrieval & Search Engines course', es: 'Curso de Recuperación de información y buscadores' }, { en: '8 modules, intermediate to advanced, built from scratch in Python: tokenisation for search, inverted and positional indexes, Boolean merges with skip pointers, phrase queries, SPIMI construction and v-byte and gamma compression; tf-idf, cosine with top-k heaps, BM25, Dirichlet language models, spelling correction and autocomplete; MAP, nDCG, MRR, Rocchio feedback, A/B tests, interleaving and learning to rank; polite crawling, MinHash near-duplicates, PageRank and HITS, dense retrieval, IVF and HNSW-style vector search and hybrid search with re-ranking; then block postings, WAND, segments and shards, noisy-channel spelling, autocomplete, RM3 and facets, LambdaRank, click models, dense-retriever training and product quantisation, evaluation statistics, recommenders, diversity, spam and privacy, a capstone engine and a guided project.', es: '8 módulos, de nivel intermedio a avanzado, construidos desde cero en Python: tokenización para búsqueda, índices invertidos y posicionales, mezclas booleanas con punteros de salto, consultas de frase, construcción SPIMI y compresión con byte variable y gamma; tf-idf, coseno con montículos top-k, BM25, modelos de lenguaje con Dirichlet, corrección ortográfica y autocompletado; MAP, nDCG, MRR, retroalimentación de Rocchio, pruebas A/B, intercalado y aprendizaje de ranking; rastreo cortés, casi duplicados con MinHash, PageRank y HITS, recuperación densa, búsqueda vectorial con IVF y grafos al estilo HNSW, y búsqueda híbrida con reordenamiento; luego postings por bloques, WAND, segmentos y fragmentos, ortografía con canal ruidoso, autocompletado, RM3 y facetas, LambdaRank, modelos de clics, entrenamiento de recuperadores densos y cuantización por productos, estadística de la evaluación, recomendadores, diversidad, spam y privacidad, un motor de cierre y un proyecto guiado.' }, ['Courses']],
  ['live', 'formal-methods', { en: 'Formal Methods & Verification course', es: 'Curso de Métodos formales y verificación' }, { en: '8 advanced modules worked by hand on paper: specifications and contracts, Hoare logic, weakest preconditions, loop invariants and variants, Dafny, LTL and CTL model checking with the labelling algorithm, Peterson\'s algorithm in TLA+ style, SAT with Tseitin, DPLL and CDCL, SMT theories, bounded model checking, symbolic execution and the limits of verification, then procedure contracts, quantified invariants and separation logic, first-UIP learning, unification, BDDs and k-induction, Büchi automata, fairness, partial-order and symmetry reduction, linearizability and refinement, and abstract interpretation, CEGAR, proof terms and a capstone that verifies the alternating bit protocol.', es: '8 módulos avanzados resueltos a mano en papel: especificaciones y contratos, lógica de Hoare, precondiciones más débiles, invariantes y variantes de ciclo, Dafny, verificación de modelos con LTL y CTL y el algoritmo de etiquetado, el algoritmo de Peterson al estilo de TLA+, SAT con Tseitin, DPLL y CDCL, teorías SMT, verificación de modelos acotada, ejecución simbólica y los límites de la verificación, y luego contratos de procedimientos, invariantes cuantificados y lógica de separación, aprendizaje con el primer UIP, unificación, BDD y k-inducción, autómatas de Büchi, equidad, reducción de orden parcial y de simetría, linealizabilidad y refinamiento, e interpretación abstracta, CEGAR, términos de demostración y un proyecto final que verifica el protocolo del bit alternante.' }, ['Courses']],
  ['live', 'quantum-computing', { en: 'Quantum Computing course', es: 'Curso de Computación cuántica' }, { en: '8 advanced modules on simulators built from scratch in Python: qubits, the Born rule with seeded shots, the Bloch sphere and single-qubit gates; tensor products, CNOT, Bell states, CHSH, teleportation, superdense coding and no-cloning; phase kickback, Deutsch-Jozsa, Bernstein-Vazirani, Grover, the QFT and Shor factoring 15 and 21; noise channels, the bit-flip code and surface-code scaling, NISQ hardware, VQE and QAOA, post-quantum cryptography and honest limits; then density matrices, Choi matrices and tomography, phase estimation, Simon, quantum counting, Trotter simulation and Shor factoring 35 with one recycled qubit, the Shor and Steane codes, stabilisers, a surface-code decoder, magic states and resource models, training from shots, qubit routing, error mitigation, BB84 and repeaters, a noisy QAOA capstone and a guided circuit-simulator project.', es: '8 módulos avanzados sobre simuladores construidos desde cero en Python: qubits, la regla de Born con disparos con semilla, la esfera de Bloch y compuertas de un qubit; productos tensoriales, CNOT, estados de Bell, CHSH, teleportación, codificación superdensa y no clonación; retroceso de fase, Deutsch-Jozsa, Bernstein-Vazirani, Grover, la QFT y Shor factorizando 15 y 21; canales de ruido, el código de inversión de bit y el escalamiento del código de superficie, hardware NISQ, VQE y QAOA, criptografía poscuántica y límites honestos; luego matrices de densidad, matrices de Choi y tomografía, estimación de fase, Simon, conteo cuántico, simulación de Trotter y Shor factorizando 35 con un qubit reutilizado, los códigos de Shor y de Steane, estabilizadores, un decodificador del código de superficie, estados mágicos y modelos de recursos, entrenamiento con disparos, enrutamiento de qubits, mitigación de errores, BB84 y repetidores, un proyecto final con QAOA ruidoso y un proyecto guiado con un simulador de circuitos.' }, ['Courses']],
  ['live', 'bioinformatics', { en: 'Bioinformatics course', es: 'Curso de Bioinformática' }, { en: '8 modules, intermediate to advanced, in standard-library Python on synthetic sequences, with the biology taught from zero: DNA, RNA, proteins, the genetic code and mutations, GC skew, k-mers, ORFs and motif finding; edit distance, Needleman-Wunsch, Smith-Waterman with BLOSUM62, affine gaps and BLAST-style search; coverage, overlap and de Bruijn assembly, the BWT and FM-index read mapping; Jukes-Cantor distances, UPGMA and neighbour joining, parsimony, HMMs for CpG islands, GWAS and genetic privacy; then gene finding, Baum-Welch, profile HMMs, Gibbs sampling and E-value statistics, a read-to-variant pipeline with phasing, expression analysis, single cells, drift, FST and population structure, likelihood trees, RNA folding, protein structure, networks and responsible practice, a capstone and a guided project.', es: '8 módulos, de nivel intermedio a avanzado, en Python con la biblioteca estándar sobre secuencias sintéticas, con la biología enseñada desde cero: ADN, ARN, proteínas, el código genético y las mutaciones, el sesgo GC, k-meros, ORF y búsqueda de motivos; distancia de edición, Needleman-Wunsch, Smith-Waterman con BLOSUM62, huecos afines y búsqueda estilo BLAST; cobertura, ensamblaje con traslapes y De Bruijn, la BWT y el mapeo de lecturas con el índice FM; distancias de Jukes-Cantor, UPGMA y neighbour joining, parsimonia, HMM para islas CpG, GWAS y privacidad genética; luego búsqueda de genes, Baum-Welch, HMM de perfil, muestreo de Gibbs y estadística de valores E, un proceso de lecturas a variantes con fase, análisis de expresión, célula única, deriva, FST y estructura poblacional, árboles de verosimilitud, plegamiento de ARN, estructura de proteínas, redes y práctica responsable, un proyecto final y un proyecto guiado.' }, ['Courses']],
  ['live', 'robotics', { en: 'Robotics course', es: 'Curso de Robótica' }, { en: '8 advanced modules simulated in live canvas pages: configuration space, 2D transforms, forward and inverse kinematics with the Jacobian and differential-drive odometry; open and closed loops, PID tuning, dynamics, quintic and trapezoidal trajectories, windup and delay; sensor noise, Bayes, Kalman and particle filters, Monte Carlo localisation and occupancy grids; inflated C-space, A* with costs, PRM and RRT, pure pursuit, behaviour trees, ROS 2 concepts and robot safety; then six-axis arms with DH tables, singularities, impedance control and grasping, RRT*, trajectory optimisation and multi-robot planning, EKF localisation, ICP and pose-graph SLAM, LQR, MPC, Lyapunov functions, sim-to-real and a delivery-robot capstone.', es: '8 módulos avanzados simulados en páginas con canvas en vivo: espacio de configuraciones, transformaciones 2D, cinemática directa e inversa con el jacobiano y odometría diferencial; lazo abierto y cerrado, ajuste de PID, dinámica, trayectorias quínticas y trapezoidales, windup y retardo; ruido de sensores, filtros de Bayes, de Kalman y de partículas, localización Monte Carlo y cuadrículas de ocupación; espacio C inflado, A* con costos, PRM y RRT, persecución pura, árboles de comportamiento, conceptos de ROS 2 y seguridad de robots; y luego brazos de seis ejes con tablas DH, singularidades, control de impedancia y agarre, RRT*, optimización de trayectorias y planificación de varios robots, localización con EKF, ICP y SLAM con grafos de poses, LQR, MPC, funciones de Lyapunov, de la simulación a la realidad y un robot repartidor como proyecto final.' }, ['Courses']],
  ['live', 'calculus', { en: 'Calculus for CS course', es: 'Curso de Cálculo para computación' }, { en: '8 modules, intuition first and checked in plain Python: limits and Big-O growth, derivatives and backpropagation, Newton\'s method, gradient descent and game physics, integrals, numerical integration and series, then substitution, parts, partial fractions and improper integrals, convergence tests and Taylor series with error bounds, gradients, Jacobians, Lagrange multipliers and double integrals, and differential equations with RK4, phase portraits and an SIR epidemic model.', es: '8 módulos, primero la intuición y todo comprobado en Python puro: límites y crecimiento O grande, derivadas y retropropagación, el método de Newton, descenso de gradiente y física de juegos, integrales, integración numérica y series, y luego sustitución, partes, fracciones parciales e integrales impropias, criterios de convergencia y series de Taylor con cotas de error, gradientes, jacobianas, multiplicadores de Lagrange e integrales dobles, y ecuaciones diferenciales con RK4, retratos de fase y un modelo epidémico SIR.' }, ['Courses']],
  ['live', 'dsa', { en: 'Data Structures & Algorithms course', es: 'Curso de estructuras de datos y algoritmos' }, { en: '21 modules from arrays to string algorithms, with run-verified examples in Java and Python and complexity analysis throughout.', es: '21 módulos, de arreglos a algoritmos de cadenas, con ejemplos verificados en Java y Python y análisis de complejidad en todo momento.' }, ['Courses']],
  ['live', 'bilingual', { en: 'English and Spanish everywhere', es: 'Inglés y español en todo' }, { en: 'Every lesson, quiz and menu in both languages.', es: 'Cada lección, cuestionario y menú en ambos idiomas.' }, ['Access']],
  ['live', 'js-playground', { en: 'Playground for Python, JavaScript, SQL and web pages', es: 'Editor para Python, JavaScript, SQL y páginas web' }, { en: 'Run Python, JavaScript, SQL and HTML right in your browser; every example has a Try it button.', es: 'Ejecuta Python, JavaScript, SQL y HTML en tu navegador; cada ejemplo tiene un botón Pruébalo.' }, ['Tools']],
  ['live', 'exercises', { en: 'Auto-graded coding challenges', es: 'Retos de código con calificación automática' }, { en: 'Python, command-line, Git, SQL, HTML, CSS and JavaScript challenges in every beginner course, checked instantly in your browser.', es: 'Retos de Python, línea de comandos, Git, SQL, HTML, CSS y JavaScript en cada curso para principiantes, revisados al instante en tu navegador.' }, ['Practice']],
  ['live', 'offline', { en: 'Install and study offline', es: 'Instalar y estudiar sin conexión' }, { en: 'Add the site to your home screen. Lessons you have opened, and the Python and SQL runners, keep working without internet.', es: 'Agrega el sitio a tu pantalla de inicio. Las lecciones que abriste y los ejecutores de Python y SQL siguen funcionando sin internet.' }, ['Access']],
  ['live', 'srs', { en: 'Spaced-repetition review', es: 'Repaso con repetición espaciada' }, { en: 'Flashcards you know come back after 1, 3, 7, 16 and 35 days, right before you would forget them.', es: 'Las tarjetas que sabes vuelven después de 1, 3, 7, 16 y 35 días, justo antes de que las olvides.' }, ['Practice']],
  ['live', 'certificates', { en: 'Course certificates', es: 'Certificados de curso' }, { en: 'Finish every module and pass every quiz to earn a certificate you can print or save as a PDF.', es: 'Completa todos los módulos y aprueba cada cuestionario para obtener un certificado que puedes imprimir o guardar como PDF.' }, ['Account']],
  ['live', 'visualizers', { en: 'Step-through visualizer for Python', es: 'Visualizador paso a paso para Python' }, { en: 'In the playground, step through any Python program line by line and watch each variable and function call change.', es: 'En el editor, recorre cualquier programa de Python línea por línea y mira cómo cambian cada variable y cada llamada a función.' }, ['Tools']],
  ['live', 'interview', { en: 'Timed quizzes', es: 'Cuestionarios con tiempo' }, { en: '30 seconds per question, on one module or a mixed review of everything you have finished, like a real test.', es: '30 segundos por pregunta, en un módulo o en un repaso mixto de todo lo que terminaste, como en un examen real.' }, ['Practice']],
  ['live', 'sync', { en: 'Accounts and progress sync', es: 'Cuentas y progreso sincronizado' }, { en: 'Google or email sign-in; progress follows you between devices.', es: 'Inicio con Google o correo; tu progreso te sigue entre dispositivos.' }, ['Account']],
  ['live', 'runner', { en: 'Run Java and C++', es: 'Ejecutar Java y C++' }, { en: 'Real compilers (javac and Clang) run inside your browser, so every Java and C++ example opens in the playground and runs. Your code never leaves your device.', es: 'Compiladores reales (javac y Clang) corren dentro de tu navegador, así que cada ejemplo de Java y C++ se abre en el editor y se ejecuta. Tu código nunca sale de tu dispositivo.' }, ['Tools']],
  ['live', 'redesign', { en: 'New design on every device', es: 'Nuevo diseño en todos los dispositivos' }, { en: 'This design: faster, clearer, with a real phone layout and dark mode.', es: 'Este diseño: más rápido, más claro, con versión para teléfono y modo oscuro.' }, ['Design']],
  ['building', 'more-courses', { en: 'x86-64 Assembly', es: 'Ensamblador x86-64' }, { en: 'Rewritten to the same standard as Java, one course at a time.', es: 'Reescritos con el mismo nivel que Java, un curso a la vez.' }, ['Courses']],
  ['planned', 'tutor', { en: 'Hints from an AI tutor', es: 'Pistas de un tutor con IA' }, { en: 'Ask about any line of an example and get a hint, not the full answer.', es: 'Pregunta por cualquier línea de un ejemplo y recibe una pista, no la respuesta.' }, ['Learning']],
  ['planned', 'classrooms', { en: 'Classrooms for teachers', es: 'Aulas para docentes' }, { en: 'Assign modules, see class progress and quiz results.', es: 'Asigna módulos y ve el progreso y los resultados de la clase.' }, ['Teaching']],
  ['planned', 'discussions', { en: 'Questions on every module', es: 'Preguntas en cada módulo' }, { en: 'Ask and answer questions under each lesson.', es: 'Haz y responde preguntas debajo de cada lección.' }, ['Community']]
];
function viewRoadmap() {
  const col = (status, label) => { const items = ROADMAP.filter((r) => r[0] === status);
    return `<div class="road-col"><h2><span class="pill ${status === 'live' ? 'ok' : status === 'building' ? 'accent' : ''}">${label}</span><span class="count">${items.length}</span></h2>
      ${items.map(([st, id, title, desc, tags]) => `<div class="card feat"><h3>${esc(L(title))}</h3><p>${esc(L(desc))}</p><div class="tags">${tags.map((x) => `<span class="pill">${esc(x)}</span>`).join('')}</div>
        ${st !== 'live' ? `<button class="vote" data-action="vote" data-id="${id}" aria-pressed="${state.votes.has(id)}">${state.votes.has(id) ? t('voted') : t('vote')}</button>` : ''}</div>`).join('')}</div>`; };
  return `<section class="wrap" style="max-width:1200px"><h1>${t('roadmap')}</h1><p class="lead">${t('roadmapLead')}</p>
    ${DATA.planned.length ? `<div class="section-head"><h2>${homeText('Planned courses', 'Cursos planeados')}</h2></div><p class="muted">${homeText('Rust is next. Explore the prerequisites, eight-module outlines, and final projects.', 'Rust es el siguiente. Explora los requisitos, los ocho módulos y los proyectos finales.')}</p><div class="courses">${DATA.planned.map(p => plannedCard(p)).join('')}</div>` : ''}
    <div class="road" style="margin-top:24px">${col('live', t('live'))}${col('building', t('building'))}${col('planned', t('planned'))}</div></section>`;
}
function achievements() {
  const d = state.done.size, lt = liveTracks();
  const unitDone = lt.some((tr) => tr.units.some((u) => u.modules.every((m) => state.done.has(m))));
  const courseShare = (tr) => trackIds(tr.id).filter((m) => state.done.has(m)).length / trackIds(tr.id).length;
  const en = state.lang === 'en';
  return [
    ['✓', en ? 'First module' : 'Primer módulo', en ? 'Complete any module' : 'Completa un módulo', d >= 1],
    ['◆', en ? 'Unit cleared' : 'Unidad completa', en ? 'Finish a whole unit' : 'Termina una unidad', unitDone],
    ['½', en ? 'Halfway' : 'A la mitad', en ? 'Half of any course' : 'La mitad de un curso', lt.some((tr) => courseShare(tr) >= 0.5)],
    ['★', en ? 'Course graduate' : 'Curso terminado', en ? 'Every module of a course' : 'Todos los módulos de un curso', lt.some((tr) => courseShare(tr) === 1)],
    ['⑂', en ? 'Two courses' : 'Dos cursos', en ? 'Complete a module in two courses' : 'Completa un módulo en dos cursos', lt.filter((tr) => courseShare(tr) > 0).length >= 2],
    ['100', en ? 'Perfect quiz' : 'Cuestionario perfecto', en ? 'Score 5/5 on a quiz' : 'Saca 5/5', state.aces.size >= 1],
    ['4', en ? 'Polyglot' : 'Políglota', en ? 'View code in all 4 languages' : 'Ve código en los 4 lenguajes', state.langsSeen.size >= 4],
    ['✎', en ? 'Note taker' : 'Toma notas', en ? 'Write your first note' : 'Escribe tu primera nota', Object.values(state.notes).some((x) => x && x.trim())],
    ['5', en ? '5-day streak' : 'Racha de 5 días', en ? 'Study 5 days in a row' : 'Estudia 5 días seguidos', streakDays() >= 5],
    ['{ }', en ? 'First challenge' : 'Primer reto', en ? 'Solve a coding challenge' : 'Resuelve un reto de código', state.solved.size >= 1],
    ['10', en ? 'Problem solver' : 'Resuelve problemas', en ? 'Solve 10 challenges' : 'Resuelve 10 retos', state.solved.size >= 10],
    ['⟳', en ? 'It stuck' : 'Se quedó', en ? 'Remember 10 cards in a later review' : 'Recuerda 10 tarjetas en un repaso posterior', Object.values(state.cardBox).filter((c) => c.b >= 2).length >= 10],
    ['🎓', en ? 'Certified' : 'Certificado', en ? 'Earn a course certificate' : 'Obtén un certificado de curso', Object.keys(state.certs).length >= 1]
  ];
}

function vidCard(v, isList) {
  if (!v) return '';
  const url = isList ? `https://www.youtube.com/playlist?list=${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;
  const meta = [v.channel, isList && v.count ? t('videoCount', v.count) : v.length].filter(Boolean).join(' · ');
  return `<a class="card vid" href="${url}" target="_blank" rel="noopener"><span class="play${isList ? ' list' : ''}">${isList ? '☰' : '▶'}</span><span class="vt"><b>${esc(v.title)}</b><span>${esc(meta)}</span></span><span class="ext">${t('onYoutube')} ↗</span></a>`;
}
function waitGroups(tr) {
  const groups = new Map();
  tr.units.flatMap((u) => u.modules).forEach((m) => { const v = modVideos(m)?.series; if (!v) return; if (!groups.has(v.id)) groups.set(v.id, { v, mods: [] }); groups.get(v.id).mods.push(m); });
  return [...groups.values()];
}
const modVideos = (id) => (DATA.videos && DATA.videos.modules[id]) || null;
// The module's own series, or the whole course's series when the module has none yet.
const seriesFor = (id) => modVideos(id)?.series || DATA.videos?.courses?.[DATA.modules[id]?.track] || null;
const planTrack = () => (state.plan.track === 'path' || track(state.plan.track)?.status === 'available' ? state.plan.track : currentTrack());
// The plan covers one course, or the whole beginner path in order.
const planIds = () => (planTrack() === 'path' ? pathTracks().flatMap((tr) => trackIds(tr.id)) : trackIds(planTrack()));
const planTitle = () => (planTrack() === 'path' ? t('wholePath') : L(track(planTrack()).title));
function buildPlan() {
  const cap = Math.max(1, Number(state.plan.hours)) * 60, left = planIds().filter((id) => !state.done.has(id));
  const weeks = []; let cur = { mods: [], used: 0 };
  left.forEach((id) => { const m = DATA.modules[id].minutes || 90; if (cur.mods.length && cur.used + m > cap) { weeks.push(cur); cur = { mods: [], used: 0 }; } cur.mods.push(id); cur.used += m; });
  if (cur.mods.length) weeks.push(cur);
  const start = new Date((state.plan.start || new Date().toISOString().slice(0, 10)) + 'T12:00:00');
  weeks.forEach((w, i) => { w.from = new Date(start.getTime() + i * 7 * 864e5); w.to = new Date(w.from.getTime() + 6 * 864e5); });
  return { weeks, left, finish: weeks.length ? weeks[weeks.length - 1].to : null };
}
const fmtDate = (d, opts = { month: 'short', day: 'numeric' }) => new Intl.DateTimeFormat(state.lang === 'es' ? 'es' : 'en', opts).format(d);
function viewPlan() {
  const p = buildPlan();
  return `<section class="wrap"><h1>${t('studyPlan')}</h1><p class="lead">${t('planLead')}</p>
    <div class="card plan-controls">
      <div class="field"><label for="plan-track">${t('course')}</label><select class="select" id="plan-track"><option value="path" ${planTrack() === 'path' ? 'selected' : ''}>${t('wholePath')}</option>${orderedTracks().map((tr) => `<option value="${tr.id}" ${tr.id === planTrack() ? 'selected' : ''}>${esc(L(tr.title))}</option>`).join('')}</select></div>
      <div class="field"><label for="plan-hours">${t('hoursWeek')}</label><select class="select" id="plan-hours">${[2, 3, 4, 6, 8, 10, 15].map((h) => `<option value="${h}" ${Number(state.plan.hours) === h ? 'selected' : ''}>${h} h</option>`).join('')}</select></div>
      <div class="field"><label for="plan-start">${t('startOn')}</label><input class="select" id="plan-start" type="date" value="${state.plan.start}"></div>
      ${p.weeks.length ? `<button class="btn btn-ghost" style="margin-left:auto" data-action="calendar">${t('addCalendar')} ↓</button>` : ''}
    </div>
    ${p.weeks.length ? `<div class="plan-summary"><div><b>${fmtDate(p.finish, { month: 'long', day: 'numeric', year: 'numeric' })}</b><span>${t('finishBy')}</span></div><div><b>${p.weeks.length}</b><span>${p.weeks.length === 1 ? t('week1') : t('weeksLeft')}</span></div><div><b>${p.left.length}</b><span>${t('modulesLeft')}</span></div></div>
    <div class="weeks">${p.weeks.map((w, i) => `<div class="card week-card${i === 0 ? ' now' : ''}"><div class="wk"><b>${i === 0 ? t('thisWeek') : t('weekN', i + 1)}</b><span>${fmtDate(w.from)} – ${fmtDate(w.to)}</span></div>
      <div class="mods">${w.mods.map((m) => `<a href="#m-${m}">${planTrack() === 'path' ? `<span class="cmark mini" data-track="${DATA.modules[m].track}">${esc(track(DATA.modules[m].track).icon)}</span>` : ''}${esc(moduleTitle(m))}</a>`).join('')}</div><span class="load">${Math.round(w.used / 6) / 10} h</span></div>`).join('')}</div>`
      : `<div class="notice" style="background:var(--success-soft)"><p>${t('allDone')}</p></div>`}</section>`;
}
/* ---------- Accounts and sync ----------
 * The API lives on Render (js/app-config.js sets the base URL on the public hosts; locally it is
 * the same origin). Browsers often block the API's cookie because it is on another site, so the
 * session token is also kept here and sent as a Bearer header: that is what keeps people signed in.
 * Progress is stored under the `atlas` key of /api/user-state; other keys there are left untouched. */
const API = (window.__APP_CONFIG && window.__APP_CONFIG.apiBaseUrl) || '';
// Java programs (CheerpJ) run on this page and make their HTTP requests with window.fetch. Only api() below, which
// marks its requests with a private symbol, may reach the account server, so a Java program can never call it.
const APP_FETCH = Symbol('app-fetch');
(() => {
  const nativeFetch = window.fetch.bind(window), apiOrigins = new Set([new URL(API || location.origin).origin, 'https://cs-course-atlas-api.onrender.com']);
  const isApi = (u) => { try { const url = new URL(String(u && u.url || u), location.href); return apiOrigins.has(url.origin) && url.pathname.includes('/api/'); } catch (e) { return false; } };
  window.fetch = (input, init) => (isApi(input) && !(init && init[APP_FETCH]) ? Promise.reject(new TypeError('Blocked: only the site may call its account server.')) : nativeFetch(input, init));
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) { if (isApi(url)) throw new TypeError('Blocked: only the site may call its account server.'); return open.call(this, method, url, ...rest); };
})();
const auth = { token: store.get('session', ''), csrf: '', providers: null };
async function api(path, opts = {}) {
  const headers = { Accept: 'application/json' };
  if (opts.body) headers['Content-Type'] = 'application/json';
  if (auth.token) headers.Authorization = 'Bearer ' + auth.token;
  if (auth.csrf && opts.method && opts.method !== 'GET') headers['X-CSRF-Token'] = auth.csrf;
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), opts.timeout || 45000); // Render can take ~30 s to wake
  try {
    const r = await fetch(API + path, { method: opts.method || 'GET', headers, credentials: 'include', body: opts.body ? JSON.stringify(opts.body) : undefined, signal: ctrl.signal, [APP_FETCH]: true });
    let data = null; try { data = await r.json(); } catch (e) { /* not JSON */ }
    if (!r.ok) { const err = new Error((data && data.error) || `HTTP ${r.status}`); err.status = r.status; throw err; }
    return data || {};
  } finally { clearTimeout(timer); }
}
function applySession(d) {
  if (d && d.authenticated && d.user) {
    state.user = d.user; if (d.csrfToken) auth.csrf = d.csrfToken;
    if ('emailConfirmation' in d) auth.emailConfirmation = Boolean(d.emailConfirmation);
    if (d.sessionToken) { auth.token = d.sessionToken; store.set('session', auth.token); }
    return true;
  }
  return false;
}
function clearSession() { state.user = null; auth.token = ''; auth.csrf = ''; remoteState = null; store.set('session', ''); }
let remoteState = null, syncTimer = null;
function mergeProgress(a) {
  const union = (key) => (a[key] || []).forEach((x) => state[key].add(x));
  ['done', 'notified', 'aces', 'langsSeen', 'votes', 'cardsKnown', 'solved'].forEach(union);
  Object.entries(a.notes || {}).forEach(([k, v]) => { if (v && !(state.notes[k] || '').trim()) state.notes[k] = v; });
  Object.entries(a.certs || {}).forEach(([k, v]) => { if (v && (!state.certs[k] || v < state.certs[k])) state.certs[k] = v; });
  Object.entries(a.cardBox || {}).forEach(([k, v]) => { if (v && (!state.cardBox[k] || (v.at || 0) > (state.cardBox[k].at || 0))) state.cardBox[k] = v; });
  Object.entries(a.quizBest || {}).forEach(([k, v]) => { state.quizBest[k] = Math.max(v, state.quizBest[k] || 0); });
  const seen = new Set(state.activity.map((x) => `${x.kind}|${x.id}|${x.at}`));
  (a.activity || []).forEach((x) => { if (!seen.has(`${x.kind}|${x.id}|${x.at}`)) state.activity.push(x); });
  state.activity.sort((x, y) => x.at - y.at);
  if (a.plan && !store.get('planTouched', false)) state.plan = a.plan;
  if (a.codeLang && !store.get('codeLangTouched', false)) state.codeLang = a.codeLang;
}
async function pullProgress() {
  try {
    const r = await api('/api/user-state');
    remoteState = r.state && typeof r.state === 'object' && !Array.isArray(r.state) ? r.state : {};
    if (remoteState.atlas) mergeProgress(remoteState.atlas);
    save(); await pushProgress();
  } catch (e) { if (e.status === 401) clearSession(); }
}
function scheduleSync() { if (!state.user) return; clearTimeout(syncTimer); syncTimer = setTimeout(pushProgress, 1200); }
async function pushProgress() {
  if (!state.user) return;
  clearTimeout(syncTimer);
  try {
    await api('/api/user-state', { method: 'PUT', body: { state: { ...(remoteState || {}), atlas: { ...progressSnapshot(), updatedAt: Date.now() } } } });
    state.syncedAt = Date.now();
  } catch (e) { if (e.status === 401) { clearSession(); render(true); } state.syncedAt = null; }
  const pill = $('#sync-pill'); if (pill) pill.textContent = syncLabel();
}
const syncLabel = () => (state.syncedAt ? t('syncedAt', new Intl.DateTimeFormat(state.lang, { hour: 'numeric', minute: '2-digit' }).format(state.syncedAt)) : t('syncPending'));
// Google shows until the server says it is off (it is the usual way in); GitHub shows only once the server says it is on.
const GITHUB_MARK = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';
function oauthButtons() {
  const p = auth.providers || {}, google = p.google?.enabled !== false, github = p.github?.enabled === true;
  return (google ? `<button type="button" class="btn-google" data-action="oauth" data-v="google"><b>G</b>${t('google')}</button>` : '')
    + (github ? `<button type="button" class="btn-google btn-github" data-action="oauth" data-v="github">${GITHUB_MARK}${t('github')}</button>` : '');
}
// Updates just the provider buttons, so whatever someone is typing in the form stays put.
function refreshOAuthButtons() {
  const wrap = $('#google-wrap'); if (!wrap) return;
  wrap.querySelectorAll('.btn-google').forEach((b) => b.remove());
  wrap.insertAdjacentHTML('afterbegin', oauthButtons());
  wrap.hidden = !wrap.querySelector('.btn-google');
}
function startOAuth(provider) {
  const back = location.origin + location.pathname + (location.hash && location.hash !== '#profile' ? location.hash : '#home');
  location.href = `${API}/api/auth/oauth/${provider}/start?returnTo=${encodeURIComponent(back)}`;
}
async function initAuth() {
  const url = new URL(location.href), q = url.searchParams;
  const ticket = q.get('oauth_ticket'), oauth = q.get('oauth');
  if (oauth || ticket) { ['oauth', 'oauth_provider', 'oauth_ticket', 'oauth_error'].forEach((k) => q.delete(k)); history.replaceState(null, '', url.pathname + url.search + url.hash); }
  api('/api/auth/oauth/providers', { timeout: 20000 }).then((r) => { auth.providers = r.providers || null; refreshOAuthButtons(); }).catch(() => {});
  if (ticket) { try { applySession(await api('/api/auth/oauth/exchange-ticket', { method: 'POST', body: { ticket } })); } catch (e) { /* fall back to the cookie below */ } }
  if (!state.user && (auth.token || ticket || oauth || store.get('hadSession', false))) {
    try { if (!applySession(await api('/api/auth/session'))) clearSession(); } catch (e) { if (e.status === 401) clearSession(); }
  }
  state.authReady = true;
  store.set('hadSession', Boolean(state.user));
  if (oauth === 'error' || (oauth === 'success' && !state.user)) toast(t('signinFailed'));
  else if (oauth === 'success') toast(t('welcome', state.user.name || state.user.username || ''));
  if (state.user) await pullProgress();
  render(true);
}
function renderSignIn(err) {
  if (state.signinMode === 'recover') return renderRecover(err);
  const signup = state.signinMode === 'signup';
  const tab = (mode, label) => `<button type="button" role="tab" class="auth-tab" data-action="signin-mode" data-v="${mode}" aria-selected="${state.signinMode === mode}">${label}</button>`;
  const pw = (id, label, ac, hint) => `<div class="field"><label for="${id}">${label}</label><div class="pw-wrap"><input id="${id}" type="password" autocomplete="${ac}" required${signup ? ' minlength="8" maxlength="128"' : ''}><button type="button" class="pw-eye" data-action="pw-eye" data-v="${id}" aria-label="${t('showPw')}">${t('show')}</button></div>${hint ? `<small class="hint">${hint}</small>` : ''}</div>`;
  $('#signin-form').innerHTML = `
    <div class="signin-top"><div class="auth-tabs" role="tablist">${tab('login', t('signIn'))}${tab('signup', t('create'))}</div><button type="button" class="icon-btn" data-action="close-signin" aria-label="Close">✕</button></div>
    <h2 id="signin-title" class="sr-only">${signup ? t('create') : t('signinTitle')}</h2>
    <p class="muted" style="margin:0">${signup ? t('signupSub') : t('signinSub')}</p>
    <div id="google-wrap" class="google-wrap"${oauthButtons() ? '' : ' hidden'}>${oauthButtons()}<div class="or">${signup ? t('orSignupEmail') : t('orEmail')}</div></div>
    <div class="field"><label for="si-email">${signup ? t('email') : t('emailOrUser')}</label><input id="si-email" name="email" type="${signup ? 'email' : 'text'}" autocomplete="${signup ? 'email' : 'username'}" required></div>
    ${signup ? `<div class="field"><label for="si-user">${t('username')}</label><input id="si-user" name="username" autocomplete="username" minlength="3" maxlength="32" pattern="[A-Za-z0-9._\\-]+" required><small class="hint">${t('userHint')}</small></div>` : ''}
    ${pw('si-pass', t('password'), signup ? 'new-password' : 'current-password', signup ? t('pwHint') : '')}
    ${signup ? pw('si-pass2', t('confirmPw'), 'new-password', '') : ''}
    <div class="form-error" id="signin-error" role="alert">${err ? esc(err) : ''}</div>
    <button type="submit" class="btn" style="height:44px" id="signin-submit">${signup ? t('createFree') : t('signIn')}</button>
    ${signup ? '' : `<div class="signin-foot"><button type="button" class="link-btn" data-action="signin-mode" data-v="recover">${t('forgot')}</button></div>`}
    <p class="legal">${t('legal')}</p>`;
}
// Forgot password: a one-time recovery code (shown at sign-up, or made on the Account page) sets a new password.
function renderRecover(err) {
  const pw = (id, label, ac, hint) => `<div class="field"><label for="${id}">${label}</label><div class="pw-wrap"><input id="${id}" type="password" autocomplete="${ac}" required minlength="8" maxlength="128"><button type="button" class="pw-eye" data-action="pw-eye" data-v="${id}" aria-label="${t('showPw')}">${t('show')}</button></div>${hint ? `<small class="hint">${hint}</small>` : ''}</div>`;
  $('#signin-form').innerHTML = `
    <div class="signin-top"><button type="button" class="link-btn" data-action="signin-mode" data-v="login">← ${t('backToSignIn')}</button><button type="button" class="icon-btn" data-action="close-signin" aria-label="Close">✕</button></div>
    <h2 id="signin-title" class="recover-title">${t('recoverTitle')}</h2>
    <p class="muted" style="margin:0">${t('recoverSub')}</p>
    <div class="field"><label for="si-email">${t('emailOrUser')}</label><input id="si-email" name="email" type="text" autocomplete="username" required></div>
    <div class="field"><label for="si-code">${t('recoveryCode')}</label><input id="si-code" class="code-input" name="code" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="40" required><small class="hint">${t('codeHint')}</small>${auth.emailConfirmation !== false ? `<button type="button" class="link-btn email-code-btn" data-action="recover-email">✉ ${t('emailMeCode')}</button><small class="hint form-ok" id="recover-email-status" role="status"></small>` : ''}</div>
    ${pw('si-pass', t('newPw'), 'new-password', t('pwHint'))}
    ${pw('si-pass2', t('confirmPw'), 'new-password', '')}
    <div class="form-error" id="signin-error" role="alert">${err ? esc(err) : ''}</div>
    <button type="submit" class="btn" style="height:44px" id="signin-submit">${t('recoverBtn')}</button>
    <div class="signin-foot"><span>${t('noCode')} <a href="contact-support.html">${t('contactUs')}</a></span></div>`;
}
// Shows a fresh set of recovery codes once, with copy and download.
function showRecoveryCodes(codes) {
  let d = $('#rc-dialog');
  if (!d) { d = document.createElement('dialog'); d.id = 'rc-dialog'; d.className = 'rc-dialog'; d.setAttribute('aria-labelledby', 'rc-title'); document.body.append(d); }
  const text = `${t('rcFileHead')}\n${state.user ? (state.user.email || state.user.username || '') : ''}\n\n${codes.join('\n')}\n\n${t('rcFileUse')}\n`;
  d.innerHTML = `<div class="rc-head"><span class="rc-icon" aria-hidden="true">🔑</span><h2 id="rc-title">${t('rcSaveTitle')}</h2></div>
    <p class="muted">${t('rcSaveText')}</p>
    <ol class="rc-codes">${codes.map((c) => `<li><code>${esc(c)}</code></li>`).join('')}</ol>
    <div class="rc-actions"><button type="button" class="btn btn-sm btn-ghost" data-rc="copy">${t('rcCopy')}</button><button type="button" class="btn btn-sm btn-ghost" data-rc="download">${t('rcDownload')}</button><button type="button" class="btn btn-sm" data-rc="done">${t('rcDone')}</button></div>`;
  d.onclick = async (e) => {
    const b = e.target.closest('[data-rc]'); if (!b) return;
    if (b.dataset.rc === 'copy') { try { await navigator.clipboard.writeText(text); toast(t('rcCopied')); } catch (err) { /* clipboard blocked: the codes are still on screen */ } }
    else if (b.dataset.rc === 'download') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'cs-course-atlas-recovery-codes.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    else { d.close(); if ($('#rc-section')) loadRecoveryLeft(); }
  };
  d.oncancel = (e) => e.preventDefault(); // closed only on purpose, so nobody loses the codes by pressing Esc
  if (!d.open) d.showModal();
  d.querySelector('[data-rc="done"]').focus();
}
async function loadRecoveryLeft() {
  const box = $('#rc-left'); if (!box) return;
  try {
    const r = await api('/api/profile/recovery-codes');
    box.className = 'rc-left' + (r.left <= 2 ? ' low' : '');
    box.textContent = r.left ? `${t('rcLeft', r.left, r.total)}${r.left <= 2 ? ' ' + t('rcLow') : ''}` : t('rcNone');
  } catch (e) { box.textContent = ''; if (e.status === 404 && $('#rc-form')) $('#rc-form').hidden = true; } // server not updated yet
}
async function makeRecoveryCodes() {
  const status = $('#rc-status');
  status.className = 'form-status'; status.textContent = t('working');
  try {
    const r = await api('/api/profile/recovery-codes', { method: 'POST', body: { currentPassword: $('#rc-pass').value } });
    $('#rc-form').reset(); status.textContent = ''; showRecoveryCodes(r.recoveryCodes);
  } catch (e) { status.className = 'form-status err'; status.textContent = e.message; }
}
const USERNAME_RE = /^[A-Za-z0-9._-]{3,32}$/;
async function submitSignIn() {
  const signup = state.signinMode === 'signup', recover = state.signinMode === 'recover', v = (id) => ($('#' + id) ? $('#' + id).value : '');
  const btn = $('#signin-submit'), errBox = $('#signin-error');
  if (recover && v('si-pass').length < 8) { errBox.textContent = t('pwHint'); $('#si-pass').focus(); return; }
  if (recover && v('si-pass') !== v('si-pass2')) { errBox.textContent = t('pwMismatch'); $('#si-pass2').focus(); return; }
  if (signup && !USERNAME_RE.test(v('si-user'))) { errBox.textContent = t('userHint'); $('#si-user').focus(); return; }
  if (signup && v('si-pass').length < 8) { errBox.textContent = t('pwHint'); $('#si-pass').focus(); return; }
  if (signup && v('si-pass') !== v('si-pass2')) { errBox.textContent = t('pwMismatch'); $('#si-pass2').focus(); return; }
  btn.disabled = true; btn.textContent = t('working'); errBox.textContent = '';
  try {
    const d = recover ? await api('/api/auth/recover', { method: 'POST', body: { email: v('si-email'), code: v('si-code'), newPassword: v('si-pass'), confirmPassword: v('si-pass2') } })
      : signup ? await api('/api/auth/signup', { method: 'POST', body: { email: v('si-email'), username: v('si-user'), password: v('si-pass'), confirmPassword: v('si-pass2'), lang: state.lang } })
      : await api('/api/auth/login', { method: 'POST', body: { email: v('si-email'), password: v('si-pass') } });
    if (!applySession({ authenticated: true, ...d })) throw new Error(t('signinFailed'));
    store.set('hadSession', true); state.authReady = true;
    $('#signin').close(); toast(recover ? t('pwReset', d.recoveryCodesLeft || 0) : t('welcome', state.user.name || state.user.username || ''), recover ? 4000 : 1800);
    await pullProgress(); render(true);
    if (Array.isArray(d.recoveryCodes) && d.recoveryCodes.length) showRecoveryCodes(d.recoveryCodes);
  } catch (e) {
    const keep = { 'si-email': v('si-email'), 'si-user': v('si-user'), 'si-code': v('si-code') };
    renderSignIn(e.name === 'AbortError' ? t('serverSlow') : recover && e.status === 404 ? t('recoverOff') : e.message || t('signinFailed'));
    Object.entries(keep).forEach(([id, val]) => { if ($('#' + id)) $('#' + id).value = val; });
    if ($('#si-pass')) $('#si-pass').focus();
  }
}
async function saveProfile() {
  const status = $('#profile-status'), name = $('#pf-name').value.trim(), username = $('#pf-user').value.trim(), u = state.user;
  if (!USERNAME_RE.test(username)) { status.className = 'form-status err'; status.textContent = t('userHint'); return; }
  status.className = 'form-status'; status.textContent = t('working');
  try {
    // The API replaces every profile field, so send the current values of the ones this form does not edit.
    const r = await api('/api/profile', { method: 'POST', body: { profile: { name: name || username, username, goal: u.goal, avatarUrl: u.avatarUrl || '', socialHandle: u.socialHandle || '', socialStatus: u.socialStatus || '', messagingEnabled: Boolean(u.messagingEnabled) } } });
    state.user = { ...u, name: r.profile?.name || name, username: r.profile?.username || username };
    renderChrome(location.hash.slice(1) || 'home');
    const h = $('.profile-id h1'); if (h) h.textContent = state.user.name || state.user.username;
    status.className = 'form-status ok'; status.textContent = t('saved');
  } catch (e) { status.className = 'form-status err'; status.textContent = e.message; }
}
async function changePassword() {
  const status = $('#password-status'), cur = $('#pw-cur').value, next = $('#pw-new').value, again = $('#pw-new2').value;
  if (next.length < 8) { status.className = 'form-status err'; status.textContent = t('pwHint'); return; }
  if (next !== again) { status.className = 'form-status err'; status.textContent = t('pwMismatch'); return; }
  status.className = 'form-status'; status.textContent = t('working');
  try {
    await api('/api/profile/password', { method: 'POST', body: { currentPassword: cur, newPassword: next, confirmPassword: again } });
    $('#password-form').reset(); status.className = 'form-status ok'; status.textContent = t('pwChanged');
  } catch (e) { status.className = 'form-status err'; status.textContent = e.message; }
}
async function signOut() {
  try { await api('/api/auth/logout', { method: 'POST', body: {} }); } catch (e) { /* the local session is cleared either way */ }
  clearSession(); store.set('hadSession', false); location.hash = '#home'; render(); toast(t('signedOut'));
}
async function deleteAccount() {
  const err = $('#delete-error');
  try {
    await api('/api/profile/delete-account', { method: 'POST', body: { currentPassword: $('#del-pass')?.value || '', confirmation: $('#del-confirm').value } });
    clearSession(); store.set('hadSession', false); location.hash = '#home'; toast(t('accountDeleted'));
  } catch (e) { err.textContent = e.message; }
}
function downloadPlanCalendar() {
  const p = buildPlan(), stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const day = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const icsText = (x) => String(x).replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const events = p.weeks.map((w, i) => { const end = new Date(w.from.getTime() + 864e5);
    return ['BEGIN:VEVENT', `UID:atlas-${planTrack()}-week-${i + 1}-${day(w.from)}@cscourseatlas`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(w.from)}`, `DTEND;VALUE=DATE:${day(end)}`,
      `SUMMARY:${icsText(`${planTitle()} · ${t('weekN', i + 1)}`)}`, `DESCRIPTION:${icsText(w.mods.map(moduleTitle).join('\n'))}`, 'END:VEVENT'].join('\r\n'); });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CS Course Atlas//Study plan//EN', ...events, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `${planTrack()}-study-plan.ics`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}
/* ---------- Router ---------- */
let lastRoute = '';
// Which courses' full lessons a page needs before it can render.
function lessonsFor(route) {
  if (route.startsWith('m-')) return [DATA.modules[route.slice(2)]?.track].filter(Boolean);
  const tracksOf = (id) => coursePick(id) ? [coursePick(id)] : [...new Set((id === MIX ? mixIds() : id === DUE ? dueKeys().map((k) => k.split(':')[0]) : [id]).map((m) => DATA.modules[m].track))];
  if (route === 'quizzes') { if (!state.quizModule || !validPick(state.quizModule)) state.quizModule = practiceDefault(); return tracksOf(state.quizModule); }
  if (route === 'flashcards') { if (!state.flashModule || !validPick(state.flashModule)) state.flashModule = dueCount() ? DUE : practiceDefault(); return tracksOf(state.flashModule); }
  if (route.startsWith('sheet-')) return [route.slice(6)].filter((id) => track(id)?.status === 'available');
  return [];
}
// Syntax highlighting is only needed on pages with code, so the library is loaded the first time one opens.
const HLJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js';
// x86-64 assembly (NASM) is not in the default bundle: its language file loads the first time it is needed.
const HLJS_ASM_URL = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/languages/x86asm.min.js';
let hljsLoading = null, hljsAsmLoading = null;
const loadScript = (src) => new Promise((resolve) => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = resolve; document.head.append(s); });
function addCommentToggle(code) {
  if (!code.querySelector('.hljs-comment')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'lang code-comments-toggle';
  button.setAttribute('aria-pressed', 'true');
  const label = () => button.textContent = state.lang === 'es'
    ? (button.getAttribute('aria-pressed') === 'true' ? 'Ocultar comentarios' : 'Mostrar comentarios')
    : (button.getAttribute('aria-pressed') === 'true' ? 'Hide comments' : 'Show comments');
  button.addEventListener('click', () => {
    const hidden = code.classList.toggle('comments-hidden');
    // Keep visibility functional even when a returning visitor has older CSS.
    code.querySelectorAll('.hljs-comment').forEach(comment => { comment.hidden = hidden; });
    button.setAttribute('aria-pressed', String(!hidden));
    label();
  });
  label();
  code.parentElement.before(button);
}

function highlightCode() {
  // The example on screen plus any program shown in a predict-the-output challenge.
  const targets = () => [...document.querySelectorAll('pre.code > code')].filter((c) => !c.hidden && !c.dataset.highlighted);
  if (!targets().length) return;
  const paint = () => {
    if (!window.hljs) return;
    targets().forEach((code) => {
      window.hljs.highlightElement(code);
      addCommentToggle(code);
    });
  };
  const withAsm = () => {
    if (!window.hljs || window.hljs.getLanguage('assembly') || !targets().some((c) => c.classList.contains('language-assembly'))) return null;
    if (!hljsAsmLoading) hljsAsmLoading = loadScript(HLJS_ASM_URL).then(() => { if (window.hljs.getLanguage('x86asm')) window.hljs.registerAliases('assembly', { languageName: 'x86asm' }); });
    return hljsAsmLoading;
  };
  if (window.hljs) { const wait = withAsm(); if (wait) wait.then(paint); else paint(); return; }
  if (!hljsLoading) hljsLoading = loadScript(HLJS_URL);
  hljsLoading.then(() => { const wait = withAsm(); if (wait) wait.then(paint); else paint(); });
}
// Animate only newly rendered content. Nothing is hidden while waiting for a
// scroll observer, so keyboard navigation and unsupported browsers remain usable.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let entranceObserver;
const entranceAnimations = new Set();
function clearEntranceMotion() {
  entranceObserver?.disconnect();
  entranceAnimations.forEach(animation => animation.cancel());
  entranceAnimations.clear();
}
window.addEventListener('beforeprint', clearEntranceMotion);
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) clearEntranceMotion();
});
function animatePageEntrance(routeChanged) {
  clearEntranceMotion();
  if (!routeChanged || motionPreference.matches || !Element.prototype.animate) return;
  const main = $('#main');
  const reveal = (element, delay = 0) => {
    const animation = element.animate([
      { opacity: .35, transform: 'translateY(10px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 360, delay, easing: 'cubic-bezier(.2,.7,.2,1)' });
    entranceAnimations.add(animation);
    animation.onfinish = animation.oncancel = () => entranceAnimations.delete(animation);
  };
  // Animate section groups rather than hundreds of individual catalog entries.
  const selector = '.hero-text, .sort-lab, .language-start, .home-finder, .section-head, .cat-group, .planned-project';
  const sections = [...main.querySelectorAll(selector)].filter(section => !section.parentElement.closest(selector));
  if (!sections.length) { if (main.firstElementChild) reveal(main.firstElementChild); return; }
  if (!('IntersectionObserver' in window)) return;
  entranceObserver = new IntersectionObserver(entries => {
    let order = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entranceObserver.unobserve(entry.target);
      reveal(entry.target, Math.min(order++ * 45, 135));
    });
  }, { threshold: 0.05 });
  sections.forEach(section => entranceObserver.observe(section));
}
function render(keepScroll) {
  if (!DATA) return;
  stopActiveProgram();
  let route = location.hash.slice(1) || 'home';
  if (route.startsWith('code/')) { const shared = decodeShared(route); if (shared) { state.pg = shared; state.viz = null; } history.replaceState(null, '', '#playground'); route = 'playground'; }
  if (route === 'profile' && !state.user && !state.authReady) { renderChrome(route); $('#main').innerHTML = `<div class="loading">${t('checkingSession')}</div>`; lastRoute = route; return; }
  if (route === 'profile' && !state.user) {
    openSignIn();
    route = lastRoute && lastRoute !== 'profile' ? lastRoute : 'home';
    history.replaceState(null, '', '#' + route);
  }
  if (route !== lastRoute) { state.homeCat = state.pendingCat || 'all'; state.pendingCat = null; state.tab = state.pendingTab || 'overview'; state.pendingTab = null; state.exIndex = 0; state.sideCollapsed.clear(); }
  const needTracks = lessonsFor(route);   // also picks the default quiz/flashcard module
  const onePick = route === 'quizzes' ? state.quizModule : route === 'flashcards' ? state.flashModule : null;
  // A single module (its page, or one picked in Quizzes/Flashcards) needs only its own small lesson file.
  let loading = route.startsWith('m-') && DATA.modules[route.slice(2)] ? waitForModule(route.slice(2))
    : onePick && DATA.modules[onePick] ? waitForModule(onePick)
    : onePick === MIX ? waitForModules(mixIds()) : onePick === DUE ? waitForModules(dueKeys().map((k) => k.split(':')[0]))
    : route === 'glossary' ? waitForGlossary() : route === 'projects' || route.startsWith('project-') ? waitForProjects() : waitForLessons(needTracks);
  // A module whose lessons are still downloading shows its header right away (from the small index), so the page paints fast.
  if (loading && route.startsWith('m-') && DATA.modules[route.slice(2)]) loading = moduleSkeleton(route.slice(2), loading);
  const html = loading || (route === 'home' ? viewHome() : route === 'languages' ? `<section class="wrap">${languageSection(true)}</section>` : route === 'courses' ? viewCourses() : route === 'practice' ? viewPractice() : route === 'quizzes' ? viewQuizzes() : route === 'flashcards' ? viewFlashcards() : route === 'challenges' ? viewChallenges() : route === 'profile' ? viewProfile() : route === 'playground' ? viewPlayground() : route === 'notes' ? viewNotes() : route === 'glossary' ? viewGlossary() : route === 'roadmap' ? viewRoadmap() : route === 'plan' ? viewPlan()
    : route === 'projects' ? viewProjects() : route.startsWith('project-') ? viewProject(route.slice(8)) : route.startsWith('cert-') ? viewCert(route.slice(5)) : route.startsWith('sheet-') ? viewSheet(route.slice(6)) : route.startsWith('course-') ? viewCourse(route.slice(7)) : route.startsWith('m-') ? viewModule(route.slice(2)) : viewMissing());
  renderChrome(route);
  $('#main').innerHTML = html;
  armQuizTimer();
  fillShellSetups();
  if (state.pendingCh != null && $('#ch-' + state.pendingCh)) { const el = $('#ch-' + state.pendingCh); state.pendingCh = null; setTimeout(() => el.scrollIntoView({ block: 'start', behavior: motionPreference.matches ? 'auto' : 'smooth' }), 50); el.classList.add('flash-target'); }
  if (route === 'playground' && state.pgAutoStep) { state.pgAutoStep = false; traceProgram(); }
  highlightCode();
  document.body.classList.remove('drawer-open');
  if (route !== lastRoute && !keepScroll) window.scrollTo(0, 0);
  animatePageEntrance(route !== lastRoute);
  lastRoute = route;
}
function openSignIn(mode = 'login') { const d = $('#signin'); state.signinMode = mode; renderSignIn(); if (!d.open) d.showModal(); }

/* ---------- Events ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action],[data-tab],[data-ex],[data-code-lang]');
  if (!el) return;
  if (el.dataset.tab) { state.tab = el.dataset.tab; render(true); const tabs = $('.tabs'); if (tabs && tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView(); return; }
  if (el.dataset.ex != null) { state.exIndex = Number(el.dataset.ex); render(true); return; }
  if (el.dataset.codeLang) { state.codeLang = el.dataset.codeLang; state.langsSeen.add(el.dataset.codeLang); store.set('codeLangTouched', true); save(); render(true); return; }
  const a = el.dataset.action;
  if (a === 'sort-step') {
    sortPass = (sortPass + 1) % sortFrames.length;
    const lab = el.closest('.sort-lab');
    const template = document.createElement('template');
    template.innerHTML = sortLab();
    const next = template.content;
    lab.querySelector('.sort-chart').replaceWith(next.querySelector('.sort-chart'));
    lab.querySelector('.lab-top b').textContent = next.querySelector('.lab-top b').textContent;
    lab.querySelector('[aria-live]').textContent = next.querySelector('[aria-live]').textContent;
    el.textContent = next.querySelector('.lab-step').textContent;
    return;
  }
  if (a === 'browse-path') { $('#directory-path h2').setAttribute('tabindex','-1'); $('#directory-path h2').focus(); return; }
  if (a === 'reader-focus') {
    const on = document.body.classList.toggle('focus-reading');
    store.set('readerFocus',on); el.setAttribute('aria-pressed',String(on)); el.textContent=t(on?'readerExit':'readerFocus'); return;
  }
  if (a === 'reload') { location.reload(); return; }
  if (a === 'home-show-all') { state.homeShowAll = true; refreshHomeCourses(); $('#home-course-results .course')?.focus(); return; }
  if (a === 'home-search-reset') { state.homeQuery = ''; state.homeLevel = 'all'; state.homeShowAll = false; $('#home-course-search').value = ''; $('#home-course-level').value = 'all'; refreshHomeCourses(); $('#home-course-search').focus(); return; }
  if (a === 'cat-filter') { const k = el.dataset.k; if (k === 'clear') { state.catStatus = 'all'; state.catLevel = 'all'; } else state[k === 'status' ? 'catStatus' : 'catLevel'] = el.dataset.v; render(true); const again = document.querySelector(`[data-action="cat-filter"][data-k="${k}"][data-v="${el.dataset.v}"]`); if (again) again.focus(); return; }
  if (a === 'go-subject') { state.pendingCat = el.dataset.v; location.hash = '#courses'; return; }
  if (a === 'home-cat') { state.homeCat = el.dataset.v; render(true); const head = document.querySelector('#catalog'); if (el.classList.contains('cat-more') && head) head.scrollIntoView({ block: 'start' }); const again = document.querySelector(`[data-action="home-cat"][data-v="${el.dataset.v}"]`); if (again) again.focus(); return; }
  if (a === 'jump-step') { e.preventDefault(); $('#ch-' + el.dataset.i)?.scrollIntoView({ behavior: motionPreference.matches ? 'auto' : 'smooth', block: 'start' }); return; }
  if (a === 'cf-resend') { resendConfirm(); return; }
  if (a === 'cf-later') { state.confirmLater = true; updateConfirmBar(); return; }
  if (a === 'recover-email') { e.preventDefault(); recoverByEmail(); return; }
  if (a === 'side-toggle') {
    const id = el.dataset.v, opened = new Set(store.get('sideOpen', []));
    if (el.getAttribute('aria-expanded') === 'true') { opened.delete(id); state.sideCollapsed.add(id); } else { opened.add(id); state.sideCollapsed.delete(id); }
    store.set('sideOpen', [...opened]);
    const scroll = $('#sidebar').scrollTop; renderChrome(location.hash.slice(1) || 'home'); $('#sidebar').scrollTop = scroll;
  }
  else if (a === 'oauth') startOAuth(el.dataset.v);
  else if (a === 'close-signin') $('#signin').close();
  else if (a === 'signin-mode') { e.preventDefault(); const keep = $('#si-email')?.value || ''; state.signinMode = el.dataset.v; renderSignIn(); $('#si-email').value = keep; $('#si-email').focus(); }
  else if (a === 'open-signup') openSignIn('signup');
  else if (a === 'pw-eye') { const input = $('#' + el.dataset.v), show = input.type === 'password'; input.type = show ? 'text' : 'password'; el.textContent = show ? t('hide') : t('show'); el.setAttribute('aria-label', show ? t('hidePw') : t('showPw')); }
  else if (a === 'sign-out') signOut();
  else if (a === 'cert-print') window.print();
  else if (a === 'calendar') downloadPlanCalendar();
  else if (a === 'toggle-done') { const id = el.dataset.id; if (state.done.has(id)) state.done.delete(id); else { state.done.add(id); logActivity('done', id); } save(); render(true);
    const tr = track(DATA.modules[id].track), st = trackStats(tr);
    if (state.done.has(id) && st.done === st.count) celebrateCourse(tr); else toast(state.done.has(id) ? t('marked') : t('unmarked')); }
  else if (a === 'notify') { state.notified.add(el.dataset.id); save(); render(true); toast(t('notified')); }
  else if (a === 'copy') {
    const text = $('#code-block')?.textContent || '';
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast(t('copied')), selectCode); else selectCode();
  }
  else if (a === 'quiz-pick') { const q = state.quiz; q.picked = Number(el.dataset.i); if (q.picked === roundItems(q)[q.i].correct) q.score += 1; else (q.missed = q.missed || []).push(q.only ? q.only[q.i] : q.i); render(true); }
  else if (a === 'quiz-missed') { const q = state.quiz; state.quiz = { id: q.id, i: 0, picked: null, score: 0, finished: false, missed: [], only: [...q.missed] }; render(true); }
  else if (a === 'quiz-next') { const q = state.quiz, n = roundItems(q).length; if (q.picked === -1 && !(q.missed || []).includes(q.only ? q.only[q.i] : q.i)) (q.missed = q.missed || []).push(q.only ? q.only[q.i] : q.i);
    if (q.i < n - 1) { q.i += 1; q.picked = null; } else if (q.id === MIX || q.only || coursePick(q.id)) { q.finished = true; } else { q.finished = true; if (q.score === n) state.aces.add(q.id); state.quizBest[q.id] = Math.max(q.score / n, state.quizBest[q.id] || 0); logActivity('quiz', q.id, { score: q.score, n }); save(); } render(true); }
  else if (a === 'ch-run') runChallenge(Number(el.dataset.i));
  else if (a === 'ch-reset') { const i = Number(el.dataset.i), ch = DATA.full[state.chModule].challenges[i], area = $('#ch-code-' + i), drafts = store.get('chDrafts', {}); delete drafts[area.dataset.key]; store.set('chDrafts', drafts); area.value = ch.starter; $('#ch-res-' + i).innerHTML = ''; }
  else if (a === 'quiz-timed') { state.quizTimed = !state.quizTimed; store.set('quizTimed', state.quizTimed); state.quiz = null; state.mixQuiz = null; render(true); }
  else if (a === 'quiz-retry') { state.quiz = null; state.mixQuiz = null; state.courseQuiz = null; render(true); }
  else if (a === 'try-it' || a === 'try-step') runExample(el, a === 'try-step');
  else if (a === 'runner-stop') stopActiveProgram();
  else if (a === 'pg-run') runPlayground();
  else if (a === 'pg-lang') {
    state.viz = null;
    const code = $('#pg-code').value, byLang = { javascript: PG_SAMPLE, html: PG_HTML, bash: PG_TERM, python: PG_PY, sql: PG_SQL, java: PG_JAVA, cpp: PG_CPP, c: PG_C };
    state.pg.lang = el.dataset.v;
    // Switching languages swaps in that language's starter sample; your own code is kept.
    state.pg.code = Object.values(byLang).includes(code) || !code.trim() ? (byLang[el.dataset.v] || '') : code;
    render(true);
  }
  else if (a === 'pg-reset') { state.pg = null; state.viz = null; render(true); }
  else if (a === 'pg-step') traceProgram();
  else if (a === 'pg-share') sharePlayground();
  else if (a === 'shortcuts') openShortcuts();
  else if (a === 'reveal-output') { state.revealed.add(el.dataset.key); render(true); }
  else if (a === 'paper-next') { state.paperShown[el.dataset.key] = (state.paperShown[el.dataset.key] || 1) + 1; render(true); }
  else if (a === 'paper-all') { state.paperShown[el.dataset.key] = Number(el.dataset.n); render(true); }
  else if (a === 'paper-reset') { state.paperShown[el.dataset.key] = 1; render(true); }
  else if (a === 'predict-mode') { state.predictMode = el.checked; store.set('predictMode', state.predictMode); render(true); }
  else if (a === 'ch-step') {
    // Debug your own challenge code: open it in the playground with the first test call and step through it.
    const i = Number(el.dataset.i), ch = DATA.full[state.chModule].challenges[i], code = $('#ch-code-' + i).value.replace(/\s+$/, '');
    state.pg = { lang: 'python', code: `${code}\n\n# ${t('chStepComment')}\nprint(${ch.tests[0][0]})\n`, expected: '', from: L(ch.title) };
    state.viz = null; state.pgAutoStep = true; location.hash = '#playground';
  }
  else if (a === 'backup') openBackup();
  else if (a === 'backup-download') {
    const a2 = document.createElement('a');
    a2.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'cs-course-atlas', version: 1, savedAt: new Date().toISOString(), progress: progressSnapshot() }, null, 1)], { type: 'application/json' }));
    a2.download = `cs-course-atlas-progress-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a2); a2.click(); a2.remove();
    setTimeout(() => URL.revokeObjectURL(a2.href), 1000);
  }
  else if (a === 'backup-restore') $('#backup-file').click();
  else if (a === 'notes-download') {
    // One Markdown file, grouped by course in path order.
    const md = [`# ${t('notes')} · CS Course Atlas`, ''];
    orderedTracks().concat(DATA.tracks.filter((tr) => !orderedTracks().includes(tr))).forEach((tr) => {
      const mods = trackIds(tr.id).filter((m) => (state.notes[m] || '').trim());
      if (!mods.length) return;
      md.push(`## ${L(tr.title)}`, '');
      mods.forEach((m) => md.push(`### ${moduleTitle(m)}`, '', state.notes[m].trim(), ''));
    });
    const a2 = document.createElement('a');
    a2.href = URL.createObjectURL(new Blob([md.join('\n')], { type: 'text/markdown' }));
    a2.download = 'cs-course-atlas-notes.md'; document.body.append(a2); a2.click(); a2.remove();
    setTimeout(() => URL.revokeObjectURL(a2.href), 1000);
  }
  else if (a === 'viz-go') vizGo(+el.dataset.v);
  else if (a === 'viz-close') vizClose();
  else if (a === 'note-pick') { state.noteModule = el.dataset.id; render(true); }
  else if (a === 'gloss-letter') { state.glossLetter = el.dataset.v; render(true); }
  else if (a === 'vote') { const id = el.dataset.id; if (state.votes.has(id)) state.votes.delete(id); else state.votes.add(id); save(); render(true); }
  else if (a === 'flip') { state.flash.flipped = !state.flash.flipped; $('#flash').classList.toggle('flipped', state.flash.flipped); }
  else if (a === 'flash-next' || a === 'flash-again') { flashStep(a === 'flash-next'); }
  else if (a === 'flash-shuffle') { const f = state.flash; f.shuffled = !f.shuffled; f.order = f.shuffled ? shuffled(f.order) : [...f.order].sort((x, y) => x - y); f.pos = 0; f.flipped = false; render(true); }
  else if (a === 'flash-reset') { const f = state.flash; deckCards(f.id).forEach((c) => state.cardsKnown.delete(cardKey(c.mod, c.i))); f.pos = 0; f.flipped = false; save(); render(true); }
  else if (a === 'quiz-choose') { state.quizModule = el.dataset.id; state.quiz = null; render(true); window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'auto' : 'smooth' }); }
  else if (a === 'go-quiz') { state.quizModule = el.dataset.id; state.quiz = null; state.courseQuiz = null; if (location.hash === '#quizzes') render(true); else location.hash = '#quizzes'; }
  else if (a === 'go-flash') { state.flashModule = el.dataset.id; state.flash = null; if (location.hash === '#flashcards') render(true); else location.hash = '#flashcards'; }
  else if (a === 'set-lang') { state.lang = el.dataset.v; save(); render(true); }
  else if (a === 'set-theme') { const v = el.dataset.v; if (v === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v; store.set('theme', v); render(true); }
});
function selectCode() { const r = document.createRange(); r.selectNodeContents($('#code-block')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
document.addEventListener('input', (e) => {
  if (e.target.id === 'home-course-search') { state.homeQuery = e.target.value; state.homeShowAll = false; refreshHomeCourses(); return; }
  if (e.target.id === 'viz-range') { vizGo(+e.target.value); $('#viz-range').focus(); return; }
  if (e.target.id === 'cert-name') { store.set('certName', e.target.value.trim()); $('#cert-name-out').innerHTML = esc(e.target.value.trim()) || '&nbsp;'; return; }
  if (e.target.dataset?.scratch) { const pads = store.get('paperScratch', {}); pads[e.target.dataset.scratch] = e.target.value; store.set('paperScratch', pads); return; }
  if (e.target.classList?.contains('ch-code')) { const drafts = store.get('chDrafts', {}); drafts[e.target.dataset.key] = e.target.value; store.set('chDrafts', drafts); }
  if (e.target.id === 'mod-note') { const mid = e.target.dataset.id, fresh = !(state.notes[mid] || '').trim(); state.notes[mid] = e.target.value; if (fresh && e.target.value.trim()) logActivity('note', mid); save(); $('#mod-note-status').textContent = e.target.value.trim() ? (state.user ? t('savedAccount') : t('savedDevice')) : ''; return; }
  if (e.target.id === 'note-text') { const fresh = !(state.notes[state.noteModule] || '').trim(); state.notes[state.noteModule] = e.target.value; if (fresh && e.target.value.trim()) logActivity('note', state.noteModule); save(); const n = e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0; $('#note-status').textContent = n ? `${state.user ? t('savedAccount') : t('savedDevice')} · ${n} ${t('words')}` : ''; }
  if (e.target.id === 'gloss-course') { state.glossCourse = e.target.value; state.glossLetter = 'all'; render(true); }
  if (e.target.id === 'gloss-q') { state.glossQuery = e.target.value; $('#gloss-grid').innerHTML = glossaryGrid(); }
  if (e.target.classList.contains('runner-input') && e.target.closest('.pg-editor') && state.pg) state.pg.input = e.target.value;
  if (e.target.id === 'pg-code' && state.pg) state.pg.code = e.target.value;
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'home-course-level') { state.homeLevel = e.target.value; state.homeShowAll = false; refreshHomeCourses(); return; }
  if (e.target.id === 'quiz-module') { state.quizModule = e.target.value; state.quiz = null; state.mixQuiz = null; render(true); }
  if (e.target.id === 'flash-module') { state.flashModule = e.target.value; state.flash = null; state.mixDeck = null; render(true); }
  if (e.target.id === 'note-module') { state.noteModule = e.target.value; render(true); }
  if (e.target.id === 'pref-code-lang') { state.codeLang = e.target.value; store.set('codeLangTouched', true); save(); }
  if (e.target.id === 'plan-hours' || e.target.id === 'plan-start' || e.target.id === 'plan-track') { state.plan[e.target.id.slice(5)] = e.target.value; store.set('planTouched', true); save(); render(true); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList?.contains('paper-ans')) { e.preventDefault(); runChallenge(Number(e.target.dataset.ans)); return; }
  if (e.key === 'Tab' && !e.shiftKey && (e.target.classList?.contains('ch-code') || e.target.id === 'pg-code')) {
    e.preventDefault();
    const el = e.target, a = el.selectionStart;
    el.setRangeText('    ', a, el.selectionEnd, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.target.classList?.contains('ch-code') && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runChallenge(Number(e.target.id.replace('ch-code-', ''))); return; }
  if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); openShortcuts(); return; }
  if (e.key === 'Escape') closeSearch();
  if (state.viz && e.target.closest?.('#pg-viz') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); vizGo(state.viz.i + (e.key === 'ArrowRight' ? 1 : -1)); return; }
  if (e.target.id === 'search-input' && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
    const items = [...document.querySelectorAll('#search-results .result[href]')];
    if (!items.length) return;
    e.preventDefault();
    let i = items.findIndex((x) => x.classList.contains('kb'));
    if (e.key === 'Enter') { (items[i] || items[0]).click(); return; }
    items.forEach((x) => x.classList.remove('kb'));
    i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i <= 0 ? items.length - 1 : i - 1);
    items[i].classList.add('kb'); items[i].scrollIntoView({ block: 'nearest' });
  }
  if (e.target.id === 'flash' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); }
  // Quizzes: 1-4 or A-D pick an answer, Enter moves on (unless typing in a field).
  if ($('.quiz') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey && !$('#search').classList.contains('open')) {
    const k = e.key.toUpperCase(), opts = [...document.querySelectorAll('.quiz .option')];
    const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'ABCD'.indexOf(k);
    if (k.length === 1 && i >= 0 && opts[i] && !opts[i].disabled) { e.preventDefault(); opts[i].click(); return; }
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && $('[data-action="quiz-next"]')) { e.preventDefault(); $('[data-action="quiz-next"]').click(); return; }
  }
  // Flashcards page: Space flips, arrows rate the card (unless typing in a field).
  if (lastRoute === 'flashcards' && state.flash && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) {
    if (e.key === ' ' && e.target.id !== 'flash') { e.preventDefault(); $('#flash')?.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); flashStep(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); flashStep(false); }
  }
  if (e.target.id === 'pg-code') {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runPlayground(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const ta = e.target, st = ta.selectionStart; ta.setRangeText('    ', st, ta.selectionEnd, 'end'); state.pg.code = ta.value; }
  }
});
// Back up progress to a file and restore it (merged, never overwriting), for people without an account.
function openBackup() {
  let d = $('#backup');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'backup'; d.className = 'shortcuts'; document.body.append(d);
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('change', async (e) => {
      if (e.target.id !== 'backup-file' || !e.target.files[0]) return;
      const msg = $('#backup-msg');
      try {
        const data = JSON.parse(await e.target.files[0].text());
        if (data.app !== 'cs-course-atlas' || !data.progress || typeof data.progress !== 'object') throw new Error('format');
        const before = state.done.size + state.solved.size;
        mergeProgress(data.progress); save(); render(true);
        msg.className = 'ch-status ok'; msg.textContent = t('bkRestored', state.done.size + state.solved.size - before);
      } catch (err) { msg.className = 'ch-status err'; msg.textContent = t('bkBadFile'); }
      e.target.value = '';
    });
  }
  d.innerHTML = `<div class="sc-head"><h2>${t('bkTitle')}</h2><button class="icon-btn" data-close aria-label="${t('vizClose')}">✕</button></div>
    <p class="muted" style="margin:4px 0 14px">${state.user ? t('bkSignedIn') : t('bkLead')}</p>
    <div class="bk-actions"><button class="btn" data-action="backup-download">⤓ ${t('bkDownload')}</button><button class="btn btn-ghost" data-action="backup-restore">⤒ ${t('bkRestore')}</button></div>
    <input type="file" id="backup-file" accept="application/json,.json" hidden><div id="backup-msg" role="status" style="margin-top:12px"></div>`;
  d.showModal();
}
// Finishing the last module of a course: celebrate and point to what comes next.
function celebrateCourse(tr) {
  let d = $('#celebrate');
  if (!d) { d = document.createElement('dialog'); d.id = 'celebrate'; d.className = 'shortcuts celebrate'; document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]') || e.target.closest('a,[data-action]')) d.close(); }); }
  const c = certStatus(tr.id), next = nextCourseLink(tr.id);
  d.innerHTML = `<div class="cel-burst" aria-hidden="true">🎉</div><h2>${t('celTitle', esc(L(tr.title)))}</h2><p class="muted">${t('celLead', trackStats(tr).count)}</p>
    <div class="cel-steps">
      ${c.earned ? `<a class="btn" href="#cert-${tr.id}">🎓 ${t('certView')}</a>` : `<div class="cel-note">🎓 ${t('celCertLeft', c.quizzes - c.passed)}</div>`}
      <button class="btn btn-ghost" data-action="go-quiz" data-id="course:${tr.id}">✓ ${t('courseQuizBtn')}</button>
      ${next}
    </div><button class="link-btn cel-close" data-close>${t('vizClose')}</button>`;
  d.showModal();
}
// "?" shows every keyboard shortcut in a dialog.
function openShortcuts() {
  let d = $('#shortcuts');
  if (!d) { d = document.createElement('dialog'); d.id = 'shortcuts'; d.className = 'shortcuts'; document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); }
  const mac = /Mac|iPhone|iPad/.test(navigator.platform), mod = mac ? '⌘' : 'Ctrl';
  const rows = [[t('scSearch'), `${mod} K`], [t('scHelp'), '?'], [t('scRunPg'), `${mod} Enter`], [t('scRunCh'), `${mod} Enter`], [t('scIndent'), 'Tab'], [t('scQuizPick'), '1 – 4 · A – D'], [t('scQuizNext'), 'Enter'], [t('scFlip'), t('scSpace')], [t('scRate'), '← →'], [t('scStep'), '← →'], [t('scClose'), 'Esc']];
  d.innerHTML = `<div class="sc-head"><h2>${t('scTitle')}</h2><button class="icon-btn" data-close aria-label="${t('vizClose')}">✕</button></div><dl>${rows.map(([what, keys]) => `<div><dt>${esc(what)}</dt><dd>${keys.split(' · ').map((k) => `<kbd>${esc(k)}</kbd>`).join(' ')}</dd></div>`).join('')}</dl>`;
  d.showModal();
}
$('#skip-link').addEventListener('click', (e) => { e.preventDefault(); $('#main').focus(); });
// The logo is a real link to the home landing page (home.html, generated at deploy), so it works without JavaScript and in new tabs; in the app it just switches route.
$('#brand-link').addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); location.hash = '#home'; });
$('#menu-btn').addEventListener('click', () => document.body.classList.add('drawer-open'));
$('#scrim').addEventListener('click', () => document.body.classList.remove('drawer-open'));
$('#signin-open').addEventListener('click', () => openSignIn());
document.addEventListener('submit', (e) => {
  if (e.target.id === 'signin-form') { e.preventDefault(); submitSignIn(); }
  if (e.target.id === 'delete-form') { e.preventDefault(); deleteAccount(); }
  if (e.target.id === 'profile-form') { e.preventDefault(); saveProfile(); }
  if (e.target.id === 'password-form') { e.preventDefault(); changePassword(); }
  if (e.target.id === 'rc-form') { e.preventDefault(); makeRecoveryCodes(); }
  if (e.target.id === 'confirm-bar') { e.preventDefault(); confirmEmail(); }
});
$('#lang-btn').addEventListener('click', () => { state.lang = state.lang === 'en' ? 'es' : 'en'; save(); render(true); });
$('#theme-btn').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
  if (location.hash === '#profile') render(true);
});
window.addEventListener('hashchange', () => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); render(); });
// Offline support: the service worker caches the app, the lessons you open and the in-browser runtimes.
if ('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* ---------- Search ---------- */
function openSearch() { $('#search').classList.add('open'); $('#search-input').focus(); }
// Term names and challenge titles for search live in a small file loaded the first time someone searches.
let searchLoad = null;
function loadSearchList() {
  if (!DATA || DATA.search) return;
  searchLoad = searchLoad || fetch('data/search.json?v=' + DATA.searchVersion).then((r) => r.json()).then((x) => { DATA.search = x; const i = $('#search-input'); if (i.value.trim().length > 1) i.dispatchEvent(new Event('input')); }).catch(() => { searchLoad = null; });
}
// Terms come from the lesson files, so searching loads every course's lessons once.
function closeSearch() { $('#search').classList.remove('open'); $('#search-results').hidden = true; }
$('#search-btn').addEventListener('click', (e) => { e.stopPropagation(); openSearch(); });
$('#search-input').addEventListener('focus', loadSearchList);
$('#search-input').addEventListener('input', (e) => {
  loadSearchList();
  const q = e.target.value.trim().toLowerCase(), box = $('#search-results');
  if (q.length < 2 || !DATA) { box.hidden = true; return; }
  const hits = [];
  [...DATA.tracks, ...DATA.planned].forEach((tr) => { if (L(tr.title).toLowerCase().includes(q)) hits.push({ kind: t('courses'), label: L(tr.title), href: '#course-' + tr.id, soon: tr.status !== 'available' }); });
  Object.entries(DATA.modules).forEach(([id, m]) => {
    if (L(m.title).toLowerCase().includes(q) || m.topics.some((x) => x.toLowerCase().includes(q))) hits.push({ kind: t('module'), label: L(m.title), href: isLive(id) ? '#m-' + id : '#course-' + m.track, soon: !isLive(id) });
  });
  [['languages', t('languageCourses')], ['practice', t('practice')], ['quizzes', t('quizzes')], ['flashcards', t('flashcards')], ['challenges', t('challenges')], ['playground', t('playground')], ['notes', t('notes')], ['glossary', t('glossary')], ['plan', t('studyPlan')], ['roadmap', t('roadmap')]]
    .forEach(([r, label]) => { if (label && label.toLowerCase().includes(q)) hits.unshift({ kind: t('pageKind'), label, href: '#' + r }); });
  liveTracks().forEach((tr) => { const label = `${t('cheatSheet')} · ${L(tr.title)}`; if (label.toLowerCase().includes(q) || (t('cheatSheet').toLowerCase().includes(q) && q.length > 3)) hits.push({ kind: t('pageKind'), label, href: '#sheet-' + tr.id }); });
  const lx = (en, es) => (state.lang === 'es' ? es || en : en);
  (DATA.search?.challenges || []).forEach(([id, , en, es]) => { if (isLive(id) && lx(en, es).toLowerCase().includes(q)) hits.push({ kind: t('challengeKind'), label: `${lx(en, es)} · ${moduleTitle(id)}`, href: '#m-' + id, tab: 'challenges' }); });
  (DATA.search?.terms || []).forEach(([id, en, es]) => { if (lx(en, es).toLowerCase().includes(q)) hits.push({ kind: t('term'), label: `${lx(en, es)} · ${moduleTitle(id)}`, href: '#m-' + id, tab: 'terms' }); });
  box.innerHTML = hits.length ? hits.slice(0, 12).map((h) => `<a class="result" href="${h.href}" ${h.tab ? `data-goto-tab="${h.tab}"` : ''}><span class="kind">${esc(h.kind)}</span><span>${esc(h.label)}</span>${h.soon ? `<span class="soon">${t('soon')}</span>` : ''}</a>`).join('') : `<div class="result muted">${t('noResults')}</div>`;
  box.hidden = false;
});
$('#search-results').addEventListener('click', (e) => {
  const r = e.target.closest('.result[href]'); if (!r) return;
  const goto = r.dataset.gotoTab;
  $('#search-input').value = ''; closeSearch();
  if (goto) { if (r.getAttribute('href') === location.hash) { state.tab = goto; render(true); } else state.pendingTab = goto; }
});
document.addEventListener('click', (e) => { if (!e.target.closest('#search') && !e.target.closest('#search-btn')) closeSearch(); });
// Links can open a module on a specific tab (data-goto-tab="challenges").
document.addEventListener('click', (e) => { const a = e.target.closest('a[data-goto-tab]'); if (a && !a.closest('#search-results')) { state.pendingTab = a.dataset.gotoTab; state.pendingCh = a.dataset.gotoCh ?? null; } }, true);

/* ---------- Boot ---------- */
// Links from the generated SEO pages use ?route=/java&module=id; turn them into hash routes.
const ROUTE_HASH = { '/home': 'home', '/tracks': 'courses', '/java': 'course-java', '/dsa': 'course-dsa', '/git': 'course-git', '/assembly': 'course-assembly', '/discrete-math': 'course-discrete', '/python': 'course-python', '/command-line': 'course-cli', '/web': 'course-web', '/sql': 'course-sql', '/how-computers-work': 'course-how-computers-work', '/cybersecurity': 'course-cybersecurity', '/ai': 'course-ai', '/networks': 'course-networks', '/javascript': 'course-javascript', '/data-analysis': 'course-data-analysis', '/c': 'course-c', '/cpp': 'course-cpp', '/backend': 'course-backend', '/software-engineering': 'course-software-engineering', '/docker': 'course-docker', '/machine-learning': 'course-machine-learning', '/interview-prep': 'course-interview-prep', '/operating-systems': 'course-os', '/computer-architecture': 'course-architecture', '/linear-algebra': 'course-linear-algebra', '/statistics': 'course-statistics', '/compilers': 'course-compilers', '/distributed-systems': 'course-distributed-systems', '/theory': 'course-theory', '/calculus': 'course-calculus', '/digital-logic': 'course-digital-logic', '/oop-design': 'course-oop-design', '/programming-languages': 'course-programming-languages', '/systems-programming': 'course-systems-programming', '/hci': 'course-hci', '/ethics': 'course-ethics', '/numerical-computing': 'course-numerical-computing', '/cloud-computing': 'course-cloud-computing', '/computer-graphics': 'course-computer-graphics', '/mobile-dev': 'course-mobile-dev', '/game-dev': 'course-game-dev', '/embedded-systems': 'course-embedded-systems', '/algorithms': 'course-algorithms', '/database-systems': 'course-database-systems', '/parallel-programming': 'course-parallel-programming', '/cryptography': 'course-cryptography', '/deep-learning': 'course-deep-learning', '/nlp': 'course-nlp', '/computer-vision': 'course-computer-vision', '/capstone': 'course-capstone', '/game-design': 'course-game-design', '/game-math': 'course-game-math', '/game-engines': 'course-game-engines', '/game-ai': 'course-game-ai', '/multiplayer-games': 'course-multiplayer-games', '/information-retrieval': 'course-information-retrieval', '/formal-methods': 'course-formal-methods', '/quantum-computing': 'course-quantum-computing', '/robotics': 'course-robotics', '/bioinformatics': 'course-bioinformatics',
  '/flashcards': 'flashcards', '/quizzes': 'quizzes', '/challenges': 'challenges', '/playground': 'playground', '/notes': 'notes', '/support': 'roadmap', '/about': 'roadmap' };
function applyLegacyLink() {
  const url = new URL(location.href), q = url.searchParams, mod = q.get('module'), route = q.get('route');
  if (!mod && !route) return;
  const hash = mod ? 'm-' + mod : ROUTE_HASH[route] || 'home';
  q.delete('module'); q.delete('route');
  history.replaceState(null, '', url.pathname + url.search + '#' + hash);
}
// After the first page is on screen, quietly load the module the learner is most likely to open next
// (just that module's small file, not the whole course).
function prefetchLessons() {
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
  idle(() => { const next = nextModule(currentTrack()) || trackIds(currentTrack())[0]; if (next) loadModuleLessons(next).catch(() => {}); });
}
(function boot() {
  applyLegacyLink();
  fetch('data/atlas-data.json').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((data) => { DATA = data; DATA.full = {}; render(); initAuth(); prefetchLessons(); })
    .catch(() => { $('#main').innerHTML = '<div class="loading">Could not load the course data. Refresh the page to try again.</div>'; });
})();
