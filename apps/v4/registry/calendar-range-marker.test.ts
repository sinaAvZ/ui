import { existsSync, readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

const appDir = fileURLToPath(new URL("../", import.meta.url))
const sources = ["base", "radix", "aria", "ui-sdk"].map(
  (base) => `registry/bases/${base}/ui/calendar.tsx`
)
sources.push("registry/new-york-v4/ui/calendar.tsx")
for (const style of readdirSync(resolve(appDir, "styles"))) {
  for (const dir of ["ui", "ui-rtl"]) {
    const source = `styles/${style}/${dir}/calendar.tsx`
    if (existsSync(resolve(appDir, source))) sources.push(source)
  }
}
const legacy = ["default", "new-york"].map(
  (style) => `public/r/styles/${style}/calendar.json`
)

// A range's muted/accent fill may be almost indistinguishable from the
// surrounding surface. Keep a second, non-fill cue on the middle days.
describe("calendar range middle marker", () => {
  it.each([...sources, ...legacy])(
    "%s carries a separate high-contrast marker",
    (file) => {
      const content = readFileSync(resolve(appDir, file), "utf-8")
      const source = file.endsWith(".json")
        ? JSON.parse(content).files[0].content
        : content
      const classes = source.match(
        /[^"\n]*data-\[range-middle=true\]:bg-(?:accent|muted)[^"\n]*/
      )?.[0]
      expect(classes).toBeDefined()
      for (const utility of [
        "relative",
        "after:absolute",
        "after:inset-0",
        "after:border-y",
        "after:border-current",
        "after:pointer-events-none",
      ]) {
        expect(classes).toContain(`data-[range-middle=true]:${utility}`)
      }
    }
  )
})
