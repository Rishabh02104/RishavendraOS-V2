# RishavendraOS V2

[Portfolio](https://rishavendra-os-v2.vercel.app/) · [Kaggle](https://www.kaggle.com/rishavendrasharma) · [LinkedIn](https://www.linkedin.com/in/rishavendra-sharma-94b8ba286/)

An interactive portfolio by Rishavendra Sharma. A Three.js particle brain connects five projects to the engineering decisions behind them. The work index offers the same projects without requiring 3D interaction.

- **Projects:** CareerForge.AI, road detection and measurement, Secure Voting, HireFlow and AI Job Agent.
- **Kaggle Hub:** eight independent learning notes on evaluation, debugging and model behavior.
- **Recruiter Mode:** a compact profile, project links, and a viewable and downloadable resume.

## Run locally

Use Node.js 22 and npm. Run `npm ci`, then `npm run dev` and open http://localhost:3000. Run `npm run build` to validate a production build.

The Next.js App Router entry point is `src/app/page.tsx`. Study content lives in `src/data/studies.ts`. The particle renderer and morph targets live in `src/app/Brain.tsx` and `src/app/sculptures.ts`. Motion can be paused and respects the system reduced-motion setting.
