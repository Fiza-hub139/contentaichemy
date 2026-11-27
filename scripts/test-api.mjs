// Usage:
//   node scripts/test-api.mjs text
//   node scripts/test-api.mjs youtube "https://www.youtube.com/watch?v=VIDEO_ID"
// (start the dev server first: npm run dev)

const [mode = "text", arg] = process.argv.slice(2);

const SAMPLE = `Most people think productivity is about doing more. It is actually about doing fewer things, better.
Last year I cut my to-do list from twenty items to three. Every morning I pick the three tasks that would make the day a success, and I ignore everything else until those are finished.
The first week felt uncomfortable because I was leaving work undone. By the third week my output had doubled, and I was less tired at night.
The lesson is simple: focus is a limited resource, so spend it on the few things that matter. Start tomorrow with just three tasks.`;

const payload =
  mode === "youtube"
    ? { inputType: "youtube", content: arg ?? "" }
    : { inputType: "text", content: SAMPLE };

const res = await fetch("http://localhost:3000/api/repurpose", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

console.log("HTTP", res.status);
console.log(JSON.stringify(await res.json(), null, 2));
