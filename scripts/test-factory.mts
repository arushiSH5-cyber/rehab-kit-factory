import { startKit, runKit, approveKit, editKit, simulateMistake, kitTasks } from "../src/lib/factory";
import { readKit } from "../src/lib/store";
import { PRESETS } from "../src/lib/presets";

const show = async (id: string, label: string) => {
  const k = await readKit(id);
  const t = await kitTasks(id);
  console.log(`\n== ${label}: status=${k?.status} check=${k?.check?.pass} art=${k?.art.map((a) => a.kind).join(",")}`);
  console.log("tasks:", t.map((x) => `${x.step}:${x.state}`).join("  "));
  return k!;
};

const id = await startKit(PRESETS.find((p) => p.id === "stroke")!.prescription);
console.log("kit", id, "ran:", await runKit(id));
let k = await show(id, "after run");
for (const r of k.check!.rows) console.log(r.pass ? "  ✅" : "  ❌", r.exercise, "|", r.name, "|", r.detail);
await approveKit(id, "Dr. Lee");
await show(id, "after approve");

await editKit(id, 0, "reps", 12);
console.log("ran:", await runKit(id));
k = await show(id, "after edit 10→12");
console.log("  plan reps now:", k.plan!.exercises[0].reps, "| art kept:", k.art.length);

await simulateMistake(id);
console.log("ran:", await runKit(id));
k = await show(id, "after simulated mistake");
console.log("timeline:\n" + k.timeline.map((t) => `  ${t.who.padEnd(15)} ${t.text}`).join("\n"));

const id2 = await startKit(PRESETS.find((p) => p.id === "speech")!.prescription);
console.log("\nspeech kit ran:", await runKit(id2));
const k2 = await show(id2, "speech (Hindi, library has no Hindi)");
for (const r of k2.check!.rows.filter((r) => !r.pass)) console.log("  ❌", r.detail);
