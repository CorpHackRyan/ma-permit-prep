import { DOC_SECTIONS, type DocSection } from '../content/documents'

type Checked = Readonly<Record<string, boolean>>

const any = (section: DocSection, groupId: string, checked: Checked) =>
  section.groups.find((g) => g.id === groupId)?.options.some((o) => checked[o.id]) ?? false

/**
 * Is a document requirement satisfied? (RMV form LIC115)
 *  - Identity: one Option A document, OR one from each Option B column.
 *  - SSN: one item.
 *  - Residency: one document.
 */
export function sectionCovered(sectionId: DocSection['id'], checked: Checked): boolean {
  const section = DOC_SECTIONS.find((s) => s.id === sectionId)
  if (!section) return false
  if (sectionId === 'identity') {
    return any(section, 'identity-a', checked) || (any(section, 'identity-b1', checked) && any(section, 'identity-b2', checked))
  }
  return section.groups.some((g) => g.options.some((o) => checked[o.id]))
}

export function allCovered(checked: Checked): boolean {
  return DOC_SECTIONS.every((s) => sectionCovered(s.id, checked))
}
