<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/header-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/header-light.svg">
  <img alt="Vivek Bhadauriya — Software Engineer · Mobile · Backend · Web" src="./assets/header-dark.svg" width="100%">
</picture>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=20&duration=2600&pause=900&color=3DDC97&center=true&vCenter=true&width=640&height=48&lines=Native+Android+%E2%80%94+Java+%C2%B7+Kotlin;Firebase+%2B+Node+backends+I+own+end+to+end;SchoolTracify+%E2%80%94+live+on+the+Play+Store;Student+at+Amity%2C+founder+at+CViant">
    <img alt="Native Android, Firebase + Node backends, SchoolTracify live on the Play Store" src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=20&duration=2600&pause=900&color=00925A&center=true&vCenter=true&width=640&height=48&lines=Native+Android+%E2%80%94+Java+%C2%B7+Kotlin;Firebase+%2B+Node+backends+I+own+end+to+end;SchoolTracify+%E2%80%94+live+on+the+Play+Store;Student+at+Amity%2C+founder+at+CViant">
  </picture>
</p>

<p align="center">
  <a href="https://schooltracify.in"><img src="https://img.shields.io/badge/SchoolTracify-live-FFC53D?style=flat-square&labelColor=0a0a0a" alt="SchoolTracify live"></a>
  <a href="https://portfolio.vivekbhadauriya.workers.dev"><img src="https://img.shields.io/badge/Portfolio-visit-3DA9FC?style=flat-square&labelColor=0a0a0a" alt="Portfolio"></a>
  <a href="https://www.upwork.com/freelancers/~0114354fb572f39a8f"><img src="https://img.shields.io/badge/Upwork-hire_me-3DDC97?style=flat-square&logo=upwork&logoColor=3DDC97&labelColor=0a0a0a" alt="Hire on Upwork"></a>
  <a href="mailto:vivekbhadauriya.dev@gmail.com"><img src="https://img.shields.io/badge/Email-say_hi-3DA9FC?style=flat-square&logo=gmail&logoColor=3DA9FC&labelColor=0a0a0a" alt="Email"></a>
  <img src="https://komarev.com/ghpvc/?username=vivekbhadauriyadev&style=flat-square&color=0a0a0a&label=VISITORS" alt="Profile views">
</p>

<br>

### `>` whoami

Hi, I'm Vivek (most people call me Sam). I'm from Mainpuri, I'm doing my BCA at Amity, and I run CViant Technologies. Right now I'm its only engineer.

I didn't come from a science background. I did Class 12 in commerce. I wrote my first real Java on a Coding Ninjas course in 2023, and right after school I built my first app and put it live.

Now I build **SchoolTracify**, a school app for small schools like the ones around Mainpuri. Most of them still run on WhatsApp groups and paper registers, and the big ERPs expect an IT budget they don't have. I build every layer myself: the Android app, the Firebase backend, the web dashboard and the billing. It's slower, but when something breaks I know exactly where to look.

```kotlin
object Vivek {
    val role      = "Founder & only engineer @ CViant Technologies"
    val shipping  = "SchoolTracify: school ERP + live bus tracking"
    val core      = listOf("Android", "Java", "Kotlin")
    val backend   = listOf("Firebase", "Cloud Functions", "Node.js")
    val web       = listOf("Next.js", "React", "TypeScript")
    val learning  = listOf("Jetpack Compose", "Coroutines", "AI")
    val studying  = "BCA @ Amity University"
    val based     = "Mainpuri, India · remote"

    fun principle() = "The client is never trusted. Verify on the server."
}
```

<br>

### `>` featured build

<a href="https://schooltracify.in">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/featured-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/featured-light.svg">
    <img alt="SchoolTracify: school ERP with live bus tracking. Real app screens from a demo school." src="./assets/featured-dark.svg" width="100%">
  </picture>
</a>

<table>
  <tr>
    <td width="33%" valign="top">
      <b>📍 Phone GPS, not hardware</b><br>
      <sub>A small school can't buy a tracker for every bus. So the driver's phone is the tracker. The hard part was keeping the location fresh without killing the battery mid-route.</sub>
    </td>
    <td width="33%" valign="top">
      <b>🔐 Isolation is structural</b><br>
      <sub>Many schools share one database, and one school can never read another's records. The security rules enforce that, not the app code.</sub>
    </td>
    <td width="33%" valign="top">
      <b>💳 Server-verified billing</b><br>
      <sub>Razorpay payments with plans, coupons, invoices and renewals. Whether a school has paid is only ever decided on the server.</sub>
    </td>
  </tr>
</table>

<br>

<a href="https://portfolio.vivekbhadauriya.workers.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/portfolio-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="./assets/portfolio-light.svg">
    <img alt="Portfolio: Next.js site with a WebGL solar system, a Google sign-in guestbook and an AI scraper guard. Real screenshots." src="./assets/portfolio-dark.svg" width="100%">
  </picture>
</a>

<table>
  <tr>
    <td width="33%" valign="top">
      <b>🪐 Shaders, not stock images</b><br>
      <sub>The Sun, eight planets and their moons are drawn live in GLSL on one WebGL canvas — convection cells, cloud decks, Saturn's rings — and ease in as you scroll.</sub>
    </td>
    <td width="33%" valign="top">
      <b>✍️ A guestbook that's real</b><br>
      <sub>Google sign-in, with every read and write going through the server and ID tokens verified there. Database rules deny the browser outright.</sub>
    </td>
    <td width="33%" valign="top">
      <b>🛡️ Guarded against AI scrapers</b><br>
      <sub>Known AI crawlers get a 403 at the edge, headless browsers are detected client-side, and every hit lands on a live admin dashboard.</sub>
    </td>
  </tr>
</table>

<br>

### `>` toolbox

<sub>Only what I've used in real, shipped projects.</sub>

<p>
  <sub><b>MOBILE</b></sub><br>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=androidstudio%2Cjava%2Ckotlin&theme=dark"><img src="https://skillicons.dev/icons?i=androidstudio,java,kotlin&theme=light" height="42" alt="Android Studio, Java, Kotlin"></picture><br>
  <sub>Android SDK · foreground services · FCM push · Google Maps SDK</sub>
</p>

<p>
  <sub><b>BACKEND</b></sub><br>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=firebase%2Cgcp%2Cnodejs%2Cexpress%2Cpython&theme=dark"><img src="https://skillicons.dev/icons?i=firebase,gcp,nodejs,express,python&theme=light" height="42" alt="Firebase, Google Cloud, Node.js, Express, Python"></picture><br>
  <sub>Cloud Functions · Realtime Database · Firestore · security rules · REST · JWT · webhooks</sub>
</p>

<p>
  <sub><b>WEB</b></sub><br>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=nextjs%2Creact%2Cts%2Cjs%2Ctailwind&theme=dark"><img src="https://skillicons.dev/icons?i=nextjs,react,ts,js,tailwind&theme=light" height="42" alt="Next.js, React, TypeScript, JavaScript, Tailwind"></picture><br>
  <sub>Admin dashboards · role-based views · tables, filters, charts</sub>
</p>

<p>
  <sub><b>SHIPPING</b></sub><br>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://skillicons.dev/icons?i=git%2Cgithub%2Cgithubactions&theme=dark"><img src="https://skillicons.dev/icons?i=git,github,githubactions&theme=light" height="42" alt="Git, GitHub, GitHub Actions"></picture><br>
  <sub>Play Console releases · Razorpay payments · Firebase Hosting · Cloudflare Workers</sub>
</p>

<p>
  <sub><b>LEARNING NOW</b> (not in my projects yet)</sub><br>
  <sub>Jetpack Compose · Coroutines · MVVM · Room · PostgreSQL · Docker · AI and RAG</sub>
</p>

<br>

### `>` commit pulse

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vivekbhadauriyadev/vivekbhadauriyadev/output/pulse-dark.svg?v=2027c">
  <img alt="Commit pulse: this year's contributions and streaks, with a snake that eats each day that has commits" src="https://raw.githubusercontent.com/vivekbhadauriyadev/vivekbhadauriyadev/output/pulse-light.svg?v=2027c" width="100%">
</picture>

<br>

### `>` let's build

<p>
  Need an Android app, a backend or a dashboard that has to hold up with <b>real users</b>? Write to me.
  I'll tell you honestly if I can deliver it. I take work I can finish, and say no to work I can't.
</p>

<p>
  <a href="mailto:vivekbhadauriya.dev@gmail.com"><img src="https://img.shields.io/badge/vivekbhadauriya.dev@gmail.com-0a0a0a?style=for-the-badge&logo=gmail&logoColor=FFC53D" alt="Email"></a>
  <a href="https://www.upwork.com/freelancers/~0114354fb572f39a8f"><img src="https://img.shields.io/badge/Hire_on_Upwork-0a0a0a?style=for-the-badge&logo=upwork&logoColor=3DDC97" alt="Upwork"></a>
  <a href="https://schooltracify.in"><img src="https://img.shields.io/badge/schooltracify.in-0a0a0a?style=for-the-badge&logo=googlechrome&logoColor=3DA9FC" alt="SchoolTracify"></a>
  <a href="https://portfolio.vivekbhadauriya.workers.dev"><img src="https://img.shields.io/badge/Portfolio-0a0a0a?style=for-the-badge&logo=cloudflare&logoColor=F38020" alt="Portfolio"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/footer-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/footer-light.svg">
  <img alt="Thanks for stopping by — next stop: something real." src="./assets/footer-dark.svg" width="100%">
</picture>
