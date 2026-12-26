import { collection, config, fields, singleton } from "@keystatic/core";

// "owner/repo" switches the editor from local files to GitHub, so content can
// be edited on the live site. See README.md > Editing on the live site.
const repo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO as
  | `${string}/${string}`
  | undefined;

const image = (label: string, folder: string, description?: string) =>
  fields.image({
    label,
    description,
    directory: `public/images/${folder}`,
    publicPath: `/images/${folder}/`,
  });

const order = fields.integer({
  label: "Order",
  description: "Lower numbers appear first.",
  defaultValue: 10,
});

const isSample = fields.checkbox({
  label: "Sample entry",
  description:
    "Sample entries only show while Preview mode is on (Site settings). Untick once this holds real content.",
  defaultValue: false,
});

export default config({
  storage: repo ? { kind: "github", repo } : { kind: "local" },
  ui: {
    brand: { name: "Okonta" },
    navigation: {
      Work: ["projects", "categories"],
      "Social proof": ["testimonials", "clients"],
      Pages: ["settings", "about", "services", "posts"],
    },
  },
  singletons: {
    settings: singleton({
      label: "Site settings",
      path: "content/settings",
      format: { data: "yaml" },
      schema: {
        previewMode: fields.checkbox({
          label: "Preview mode",
          description:
            "Shows sample entries and 'to be added' notes, and hides the site from search engines. Turn OFF before launch.",
          defaultValue: true,
        }),
        brand: fields.text({
          label: "Brand name",
          description: "Shown in browser tabs, search results and shared links. The logo itself is artwork, so it does not change with this.",
          validation: { isRequired: true },
        }),
        name: fields.text({ label: "Your name", validation: { isRequired: true } }),
        role: fields.text({ label: "Professional title" }),
        intro: fields.text({ label: "Homepage introduction", multiline: true }),
        portrait: image("Professional photograph", "site", "Portrait orientation works best (4:5)."),
        email: fields.text({ label: "Email address" }),
        whatsapp: fields.text({
          label: "WhatsApp number",
          description: "Include the country code, for example +234 800 000 0000.",
        }),
        socials: fields.array(
          fields.object({
            label: fields.text({ label: "Name", description: "Instagram, LinkedIn, YouTube..." }),
            handle: fields.text({
              label: "Handle",
              description: "Shown beside the link on the contact page, for example @martins.growth.",
            }),
            url: fields.url({ label: "Profile link" }),
          }),
          { label: "Social media links", itemLabel: (p) => p.fields.label.value || "Link" },
        ),
        seoDescription: fields.text({
          label: "Search description",
          description: "Shown under the site name in Google. Aim for 150 characters.",
          multiline: true,
        }),
      },
    }),
    about: singleton({
      label: "About page",
      path: "content/about",
      format: { data: "yaml" },
      schema: {
        headline: fields.text({ label: "Headline" }),
        biography: fields.text({
          label: "Biography",
          description: "Leave a blank line between paragraphs.",
          multiline: true,
        }),
        skills: fields.array(
          fields.object({
            title: fields.text({ label: "Skill area" }),
            description: fields.text({ label: "Description", multiline: true }),
          }),
          { label: "Experience and skill areas", itemLabel: (p) => p.fields.title.value },
        ),
        approach: fields.array(
          fields.object({
            title: fields.text({ label: "Step" }),
            description: fields.text({ label: "Description", multiline: true }),
          }),
          { label: "Editing and marketing approach", itemLabel: (p) => p.fields.title.value },
        ),
        tools: fields.array(
          fields.object({
            name: fields.text({ label: "Tool" }),
            use: fields.text({ label: "Used for" }),
          }),
          { label: "Software and tools", itemLabel: (p) => p.fields.name.value },
        ),
      },
    }),
  },
  collections: {
    projects: collection({
      label: "Projects",
      path: "content/projects/*",
      slugField: "title",
      format: { data: "yaml" },
      columns: ["title", "category"],
      schema: {
        title: fields.slug({ name: { label: "Title", validation: { isRequired: true } } }),
        isSample,
        featured: fields.checkbox({ label: "Feature on the homepage", defaultValue: false }),
        order,
        category: fields.relationship({
          label: "Category",
          collection: "categories",
          validation: { isRequired: true },
        }),
        client: fields.text({ label: "Client" }),
        year: fields.text({ label: "Year" }),
        summary: fields.text({ label: "One-line summary", multiline: true }),
        videoFile: fields.file({
          label: "Video file",
          description:
            "A compressed MP4 (H.264), ideally under 50 MB. Plays directly on the site. See README.md > Adding videos.",
          directory: "public/videos",
          publicPath: "/videos/",
        }),
        videoUrl: fields.url({
          label: "Video link",
          description:
            "Used when there is no video file. YouTube, Vimeo, or a Google Drive link shared as 'Anyone with the link'.",
        }),
        thumbnail: image(
          "Thumbnail",
          "projects",
          "Optional for YouTube, which supplies its own. Any size: it is optimised automatically.",
        ),
        orientation: fields.select({
          label: "Video shape",
          options: [
            { label: "Landscape (16:9)", value: "landscape" },
            { label: "Vertical (9:16)", value: "vertical" },
          ],
          defaultValue: "landscape",
        }),
        date: fields.date({ label: "Date added", description: "Google needs this to list the video in search results.", defaultValue: { kind: "today" } }),
        duration: fields.text({ label: "Length", description: "Minutes and seconds, like 1:30." }),
        description: fields.text({
          label: "Project description",
          description: "Leave a blank line between paragraphs.",
          multiline: true,
        }),
        role: fields.array(fields.text({ label: "Role" }), {
          label: "My role",
          itemLabel: (p) => p.value,
        }),
        tools: fields.array(fields.text({ label: "Tool" }), {
          label: "Tools used",
          itemLabel: (p) => p.value,
        }),
        outcomes: fields.array(
          fields.object({
            value: fields.text({ label: "Result", description: "For example: 120K views" }),
            label: fields.text({ label: "What it measures" }),
          }),
          {
            label: "Outcomes",
            description: "Leave empty if there are no results to share. The section hides itself.",
            itemLabel: (p) => p.fields.value.value,
          },
        ),
        proof: fields.array(
          fields.object({
            image: image("Screenshot", "projects"),
            alt: fields.text({ label: "Describe the screenshot" }),
          }),
          { label: "Performance screenshots", itemLabel: (p) => p.fields.alt.value || "Screenshot" },
        ),
      },
    }),
    categories: collection({
      label: "Project categories",
      path: "content/categories/*",
      slugField: "name",
      format: { data: "yaml" },
      schema: {
        name: fields.slug({ name: { label: "Name", validation: { isRequired: true } } }),
        order,
      },
    }),
    services: collection({
      label: "Services",
      path: "content/services/*",
      slugField: "title",
      format: { data: "yaml" },
      schema: {
        title: fields.slug({ name: { label: "Title", validation: { isRequired: true } } }),
        order,
        summary: fields.text({ label: "Short summary", multiline: true }),
        description: fields.text({ label: "Full description", multiline: true }),
        includes: fields.array(fields.text({ label: "Item" }), {
          label: "What's included",
          itemLabel: (p) => p.value,
        }),
      },
    }),
    testimonials: collection({
      label: "Testimonials",
      path: "content/testimonials/*",
      slugField: "name",
      format: { data: "yaml" },
      schema: {
        name: fields.slug({ name: { label: "Client name", validation: { isRequired: true } } }),
        isSample,
        order,
        role: fields.text({ label: "Role and company" }),
        quote: fields.text({
          label: "Quote",
          description: "Leave empty if you are only adding a message screenshot.",
          multiline: true,
        }),
        photo: image("Photo (optional)", "testimonials"),
        screenshot: image("Message screenshot (optional)", "testimonials", "Crop out phone numbers and private details."),
      },
    }),
    clients: collection({
      label: "Client logos",
      path: "content/clients/*",
      slugField: "name",
      format: { data: "yaml" },
      schema: {
        name: fields.slug({ name: { label: "Company name", validation: { isRequired: true } } }),
        isSample,
        order,
        logo: image("Logo", "clients", "Transparent PNG. Only add logos you have approval to use."),
        url: fields.url({ label: "Website (optional)" }),
      },
    }),
    posts: collection({
      label: "Blog posts",
      path: "content/posts/*",
      slugField: "title",
      format: { contentField: "content" },
      entryLayout: "content",
      schema: {
        title: fields.slug({ name: { label: "Title", validation: { isRequired: true } } }),
        isSample,
        date: fields.date({ label: "Date", defaultValue: { kind: "today" }, validation: { isRequired: true } }),
        excerpt: fields.text({ label: "Short summary", multiline: true }),
        cover: image("Cover image (optional)", "posts"),
        content: fields.markdoc({
          label: "Content",
          options: { image: { directory: "public/images/posts", publicPath: "/images/posts/" } },
        }),
      },
    }),
  },
});
