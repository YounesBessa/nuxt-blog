// Demo content: a few authors and articles. Paragraphs are separated by blank lines.

export const DEMO_USER = {
  username: 'demo',
  password: 'demo-password',
  displayName: 'Demo Writer',
}

// Other authors get a random password: they only exist to sign articles.
export const AUTHORS = [
  { username: 'camille', displayName: 'Camille Laurent' },
  { username: 'samir', displayName: 'Samir Haddad' },
  { username: 'lena', displayName: 'Lena Fischer' },
]

export const ARTICLES = [
  {
    author: 'camille',
    date: '2026-11-28',
    title: 'What I learned migrating a Nuxt 2 app to Nuxt 4',
    content: `Nuxt 2 reached its end of life a while ago, and our small blog was still running on it. I finally set aside a weekend to move it to Nuxt 4, and it went better than I feared.

The biggest change is the Composition API. Every page used asyncData and this.$axios; now each one calls useAsyncData with a service function. The pages got shorter, and TypeScript finally understands what the data looks like.

The new app/ directory took ten minutes to adopt: move pages, components and plugins into it, and the rest of the project stays where it was. Runtime config replaced the old env option, which means the API URL can now change without a rebuild.

My advice: migrate page by page, keep the old behaviour first, and only then improve things. A boring migration is a successful one.`,
  },
  {
    author: 'samir',
    date: '2026-11-19',
    title: 'Never store a password you can read',
    content: `The first version of this blog stored passwords exactly as users typed them. It worked, and that is the problem: anyone with a database dump could log in as anyone.

A password should be hashed with a slow, salted algorithm such as bcrypt or Argon2. The server never needs the original password again; at login it hashes what the user typed and compares the result.

Upgrading an existing database is easy. A migration reads every row whose password does not look like a hash, hashes it and writes it back. Users do not notice anything, and the plain-text copies are gone.

While you are at it, check what your API returns. A user list that includes the password column, even hashed, is an accident waiting to happen.`,
  },
  {
    author: 'lena',
    date: '2026-11-07',
    title: 'Three days in Lisbon on a developer budget',
    content: `Lisbon is a great city for a short trip: cheap coffee, fast Wi-Fi almost everywhere, and enough hills to make you forget your step counter.

I stayed in Graça, a quieter neighbourhood with a view over the river. Mornings were for work in a café, afternoons for walking. Tram 28 is famous, but walking the same route is faster and free.

Do not miss the LX Factory on a Sunday, a pastel de nata in Belém (yes, the queue is worth it), and the sunset from the Senhora do Monte viewpoint.

Total budget for three days, flights excluded: around 250 euros, most of it spent on food. No regrets.`,
  },
  {
    author: 'demo',
    date: '2026-10-30',
    title: 'Writing your first REST API with Express 5',
    content: `Express 5 is finally stable, and the best news is the smallest one: async route handlers now forward their errors to the error middleware. No more try/catch in every route.

Start with a single createApp function that receives its dependencies, such as the database layer and the configuration. Your server file calls it with the real database; your tests call it with an in-memory version.

Validate every request body at the edge. A schema library like zod turns invalid input into a clear 400 response, and the rest of your code can trust its data.

Finally, pick one response shape and stick to it: { data } for success, { error: { message } } for failures. Your front end will thank you.`,
  },
  {
    author: 'camille',
    date: '2026-10-14',
    title: 'Tailwind CSS 4: what changed for small projects',
    content: `Tailwind 4 removed most of the configuration I used to copy from project to project. There is no tailwind.config.js by default anymore: you import Tailwind in your CSS file and it scans your templates automatically.

Customisation moved to CSS too. Colours, fonts and spacing are declared with @theme, as CSS variables, which means you can also use them outside of utility classes.

For a Vite or Nuxt project, the official Vite plugin is all you need. The build is noticeably faster, and the generated CSS for a small blog stays under 20 kB.

If you have an old project that uses Tailwind class names without Tailwind installed (it happens), version 4 is the easiest way to make them work again.`,
  },
  {
    author: 'samir',
    date: '2026-09-22',
    title: 'Testing an API without a database',
    content: `Integration tests against a real database are valuable, but they are slow to set up and easy to skip. For most route tests, an in-memory repository is enough.

The trick is to keep SQL out of your routes. Routes call repo.articles.findById or repo.users.create; a MySQL implementation and an in-memory one share the same interface.

With Vitest and Supertest, a test creates the app with the in-memory repository, sends real HTTP requests and checks the status codes and bodies. The whole suite runs in about a second.

Keep a few end-to-end checks against the real database for the SQL itself, and let the fast tests cover the rules: validation, authentication and permissions.`,
  },
  {
    author: 'lena',
    date: '2026-09-03',
    title: 'A sourdough routine that fits a work week',
    content: `Sourdough has a reputation for being demanding. It does not have to be, as long as the fridge does the waiting for you.

Feed the starter on Thursday evening. Mix the dough on Friday after work, do three sets of folds during the evening, then put it in the fridge overnight. Saturday morning, shape it and leave it in the fridge again until dinner.

Bake straight from the fridge in a preheated Dutch oven: 20 minutes with the lid, 25 without. The cold dough is easier to score and gives a better rise.

Total hands-on time: about 30 minutes, spread over two days.`,
  },
  {
    author: 'demo',
    date: '2026-08-18',
    title: 'Why I keep a developer journal',
    content: `Every evening I write three lines in a plain text file: what I did, what blocked me, and what I will try tomorrow. It takes two minutes.

Six months later, that file is the most useful document I own. It answers questions like "how did I fix that Docker network issue?" and "when did we decide to drop that feature?".

It also makes stand-up meetings and performance reviews much easier, because I no longer rely on memory.

No special tool is needed. A Markdown file per month, kept in a private repository, works perfectly.`,
  },
]
