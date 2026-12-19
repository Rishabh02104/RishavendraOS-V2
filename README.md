![ RishavendraOS V2 | Interactive portfolio ](assets/cover.svg)

# RishavendraOS V2

[Portfolio](https://rishavendra-os-v2.vercel.app/) · [Kaggle](https://www.kaggle.com/rishavendrasharma) · [LinkedIn](https://www.linkedin.com/in/rishavendra-sharma-94b8ba286/)

An interactive portfolio by Rishavendra Sharma. A Three.js particle brain connects five projects to the engineering decisions behind them. The work index offers the same projects without requiring 3D interaction.

- **Projects:** CareerForge.AI, road detection and measurement, Secure Voting, HireFlow and AI Job Agent.
- **Kaggle Hub:** eight independent learning notes on evaluation, debugging and model behavior.
- **Recruiter Mode:** a compact profile, project links, and a viewable and downloadable resume.

## Three ways into the same work

**[Explore the brain](https://rishavendra-os-v2.vercel.app/)** for the visual experience. **[Jump to the work index](https://rishavendra-os-v2.vercel.app/#work)** for a direct route to the projects. **Open Recruiter Mode** for the profile, project links and resume without navigating the whole scene.

I kept [the original V1](https://rishavendra-os.vercel.app/) online in its [own repository](https://github.com/Rishabh02104/RishavendraOS). V2 asks a different question: can a portfolio feel like a scientific illustration and still be easy to skim?

## Anatomy of the scene

```mermaid
flowchart LR
  A[brain.bin] --> B[Decode and center points]
  B --> C[Spatial grid]
  B --> D[Morph targets]
  C --> E[Local fibers]
  D --> F[Vertex shader]
  E & F --> G[Interactive scene]
  H[Study data] --> I[Work index]
  H --> J[Kaggle Hub]
  H --> K[Recruiter Mode]
  I --> D
```

### 126,674 points, three transformations

The [binary asset](public/brain.bin) contains 760,044 bytes. Each point uses three signed 16-bit coordinates, so each position costs six bytes on disk. The [renderer](src/app/Brain.tsx) expands the coordinates into floating-point values, centers the geometry and reuses the samples across the scene.

| Visual idea | What it represents | Implementation detail |
| --- | --- | --- |
| Paper trail | CareerForge.AI | A fan of curled pages gives the resume project a recognizable silhouette. |
| Contour survey | Road measurement | Terrain-like lines suggest the geometry behind the image analysis. |
| Visual shares | Secure Voting | A layered composition illustrates the project's split-image concept. |

The [sculpture generator](src/app/sculptures.ts) uses a seeded sequence. Each sample has a corresponding position in each study, so changing focus midway through a transition doesn't require a new random cloud. The illustrations are navigation elements, not inference outputs.

### Why the connections stay local

Connecting arbitrary pairs creates long lines across separate folds. Instead, the renderer assigns points to spatial cells and looks up a previous sample in the same cell. It skips very short segments. This gives the surface fine lines without a full pairwise search.

The renderer also caps the pixel ratio at 1.75. On high-density screens that limits the framebuffer size while preserving detail. A resize observer adjusts the orthographic camera as the scene changes shape.

## Explore the content

- [Study data](src/data/studies.ts) contains the project narratives and eight independent [Kaggle studies](https://rishavendra-os-v2.vercel.app/#kaggle-hub).
- [The page](src/app/page.tsx) joins those studies to project repositories, demos and recruiter links.
- [The reactive grid](src/app/ReactiveGrid.tsx) handles the background separately from the brain. [Portfolio styles](src/app/portfolio.css) define the editorial layout.

## Run locally

Use Node.js 22 and npm. Run `npm ci`, then `npm run dev` and open http://localhost:3000. Run `npm run build` to validate a production build.

The Next.js App Router entry point is `src/app/page.tsx`. Study content lives in `src/data/studies.ts`. The particle renderer and morph targets live in `src/app/Brain.tsx` and `src/app/sculptures.ts`. Motion can be paused and respects the system reduced-motion setting.

## Before publishing a change

1. Pause motion, change focus and reset the scene. Verify the selected study stays readable.
2. Open the work index on a narrow screen without interacting with the brain. Check that each source link opens the intended repository.
3. Open Recruiter Mode, view the PDF and download it. Check that both actions use the same version.
4. Open the Kaggle Hub directly by its URL. Verify the notes still distinguish experiments from unverified results.

---

[Rishavendra Sharma](https://github.com/Rishabh02104) · [Portfolio V2](https://rishavendra-os-v2.vercel.app/) · [Kaggle learning notes](https://rishavendra-os-v2.vercel.app/#kaggle-hub)
