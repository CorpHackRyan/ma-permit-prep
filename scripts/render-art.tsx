/* Dev tool: renders every sign, diagram and mascot mood to HTML for visual review. Usage: npx tsx --tsconfig tsconfig.app.json --import ./scripts/css-stub-register.mjs scripts/render-art.tsx <outDir> */
/** @jsxRuntime automatic */
/** @jsxImportSource react */
import { renderToStaticMarkup } from 'react-dom/server'
import { writeFileSync } from 'node:fs'
import { SIGNS } from '../src/content/signs/catalog'
import { RoadSign } from '../src/content/signs/RoadSign'
import { DIAGRAMS } from '../src/content/diagrams/catalog'
import { Diagram } from '../src/content/diagrams/Diagram'
import { Mascot, type Mood } from '../src/components/Mascot'

const signs = SIGNS.map((s) => `<div class=c>${renderToStaticMarkup(<RoadSign id={s.id} size={110} />)}<span>${s.id}</span></div>`).join('')
const diagrams = DIAGRAMS.map((d) => `<div class=d>${renderToStaticMarkup(<Diagram id={d.id} />)}<span>${d.id}</span></div>`).join('')
const css = `body{font:11px sans-serif;margin:8px;background:#f6f5f1}.g{display:flex;flex-wrap:wrap;gap:6px}.c{width:120px;text-align:center}.d{width:300px}.d svg{width:300px}span{display:block}figure{margin:0}`
writeFileSync(process.argv[2] + '/signs.html', `<style>${css}</style><div class=g>${signs}</div>`)
writeFileSync(process.argv[2] + '/diagrams.html', `<style>${css}</style><div class=g>${diagrams}</div>`)
const moods: Mood[] = ['happy', 'cheer', 'cool', 'think', 'oops', 'sleepy']
writeFileSync(
  process.argv[2] + '/mascot.html',
  `<style>${css}</style><div class=g>${moods.map((m) => `<div class=d>${renderToStaticMarkup(<Mascot mood={m} size={220} />)}<span>${m}</span></div>`).join('')}</div>`,
)
