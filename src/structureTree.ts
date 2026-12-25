import { officials, sortOfficialsByArabicName } from './game'
import type { Official } from './types'

export interface StructureBranch {
  id: string
  label: string
  officials: Official[]
  children: StructureBranch[]
}

const byId = new Map(officials.map((item) => [item.id, item]))

function take(ids: string[], used: Set<string>): Official[] {
  const list: Official[] = []
  for (const id of ids) {
    const official = byId.get(id)
    if (!official || used.has(id)) continue
    used.add(id)
    list.push(official)
  }
  return list
}

function takeWhere(used: Set<string>, predicate: (official: Official) => boolean): Official[] {
  const list = sortOfficialsByArabicName(officials.filter((item) => !used.has(item.id) && predicate(item)))
  for (const official of list) used.add(official.id)
  return list
}

function branch(id: string, label: string, people: Official[], children: StructureBranch[] = []): StructureBranch {
  return { id, label, officials: people, children }
}

export function presidentOfficial(): Official {
  const president = byId.get('ahmed-al-sharaa')
  if (!president) throw new Error('verified president is missing from the roster')
  return president
}

export function buildStructureTree(): StructureBranch[] {
  const used = new Set<string>(['ahmed-al-sharaa'])

  const presidency = branch(
    'presidency',
    'رئاسة الجمهورية',
    takeWhere(used, (item) => item.category === 'presidency'),
  )

  const foreign = branch(
    'foreign',
    'وزارة الخارجية والمغتربين',
    take(['asaad-al-shaibani'], used),
    [
      branch(
        'diplomacy',
        'الدبلوماسية والبعثات',
        takeWhere(used, (item) => item.category === 'diplomacy'),
      ),
    ],
  )

  const defensePeople = take(['murhaf-abu-qasra', 'mohammed-khair-shuaib'], used)
  const defense = branch('defense', 'وزارة الدفاع', defensePeople, [
    branch(
      'army-staff',
      'هيئة الأركان والمناطق العسكرية',
      takeWhere(
        used,
        (item) =>
          item.category === 'military_security' &&
          /أركان|المنطقة العسكرية|القوات الجوية|وزارة الدفاع/.test(item.title),
      ),
    ),
    branch(
      'corps',
      'الفيالق والفرق',
      takeWhere(used, (item) => item.category === 'military_security' && /فيلق|الفرقة/.test(item.title)),
    ),
  ])

  const interior = branch(
    'interior',
    'وزارة الداخلية',
    take(['anas-khattab', 'mulham-al-shantout', 'hussein-al-salama', 'noureddine-al-baba'], used),
    [
      branch(
        'internal-security',
        'الأمن الداخلي في المحافظات',
        takeWhere(used, (item) => item.category === 'military_security' && /الأمن الداخلي|مديرية الأمن الداخلي/.test(item.title)),
      ),
    ],
  )

  const energy = branch(
    'energy',
    'وزارة الطاقة',
    take(['mohammed-al-bashir', 'ghiyath-diab'], used),
  )
  const emergency = branch(
    'emergency',
    'وزارة الطوارئ وإدارة الكوارث',
    take(['raed-al-saleh', 'munir-mustafa'], used),
  )
  const awqaf = branch(
    'awqaf',
    'وزارة الأوقاف',
    take(['mohammed-abu-al-khair-shukri', 'hussam-haj-hussein'], used),
  )

  const otherMinisters = takeWhere(
    used,
    (item) => item.category === 'ministers' && /^(وزير|وزيرة)/.test(item.title),
  ).map((minister) => branch(`min-${minister.id}`, minister.title, [minister]))

  const leftoverMinisters = takeWhere(used, (item) => item.category === 'ministers')

  const government = branch('government', 'مجلس الوزراء', leftoverMinisters, [
    foreign,
    defense,
    interior,
    energy,
    emergency,
    awqaf,
    ...otherMinisters,
  ])

  const hasaka = branch(
    'hasaka',
    'محافظة الحسكة',
    take(['nour-el-din-issa', 'ahmad-al-hilali'], used),
  )
  const governors = branch(
    'governors',
    'المحافظات',
    takeWhere(used, (item) => item.category === 'governors'),
    [hasaka],
  )

  const authorities = branch(
    'authorities',
    'الهيئات والمصارف',
    takeWhere(used, (item) => item.category === 'authorities_banks'),
  )
  const companies = branch(
    'companies',
    'الشركات والمؤسسات الحكومية',
    takeWhere(used, (item) => item.category === 'state_companies'),
  )
  const judiciary = branch(
    'judiciary',
    'القضاء ومجلس الشعب',
    takeWhere(used, (item) => item.category === 'judiciary_assembly'),
  )

  const leftover = takeWhere(used, () => true)
  const leftoverBranch = leftover.length ? [branch('other', 'بقية القائمة الموثّقة', leftover)] : []

  return [presidency, government, governors, authorities, companies, judiciary, ...leftoverBranch]
}

export function branchIds(nodes: StructureBranch[]): string[] {
  return nodes.flatMap((node) => [node.id, ...branchIds(node.children)])
}

export function officialMatches(official: Official, query: string): boolean {
  if (!query) return true
  const hay = `${official.name} ${official.nameEn} ${official.title} ${official.categoryLabel}`.toLowerCase()
  return hay.includes(query)
}

export function branchMatches(node: StructureBranch, query: string): boolean {
  if (!query) return true
  if (node.label.includes(query) || node.label.toLowerCase().includes(query)) return true
  if (node.officials.some((item) => officialMatches(item, query))) return true
  return node.children.some((child) => branchMatches(child, query))
}
